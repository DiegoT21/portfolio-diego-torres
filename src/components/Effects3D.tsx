import { lazy, Suspense, useEffect, useState } from 'react'

const Scene3D = lazy(() => import('./Scene3D'))

function usePrefersMotion() {
  const [ok, setOk] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setOk(!mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return ok
}

/** Lazy WebGL background (three.js is split into its own chunk and skipped for reduced-motion users). */
export function Background3D() {
  const motionOk = usePrefersMotion()
  const [ready, setReady] = useState(false)

  // let the page paint and become interactive first; three.js loads when the browser is idle
  useEffect(() => {
    const start = () => setReady(true)
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(start, { timeout: 1500 })
      return () => window.cancelIdleCallback(id)
    }
    const id = globalThis.setTimeout(start, 400)
    return () => globalThis.clearTimeout(id)
  }, [])

  if (!motionOk || !ready) return null
  return (
    <Suspense fallback={null}>
      <Scene3D />
    </Suspense>
  )
}

/**
 * Delegated 3D tilt + glare for every `.card-hover` and `.tilt` element.
 * Sets --rx/--ry (rotation) and --gx/--gy (glare position) as the pointer moves.
 */
export function TiltController() {
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduced) return

    let active: HTMLElement | null = null
    let frame = 0

    const reset = (el: HTMLElement) => {
      el.style.setProperty('--rx', '0deg')
      el.style.setProperty('--ry', '0deg')
      el.dataset.tilting = 'false'
    }

    const onMove = (event: PointerEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>('.card-hover, .tilt')
      if (active && active !== target) reset(active)
      active = target ?? null
      if (!target) return

      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const rect = target.getBoundingClientRect()
        const px = (event.clientX - rect.left) / rect.width
        const py = (event.clientY - rect.top) / rect.height
        // wide cards tilt less so they don't feel floppy
        const max = rect.width > 700 ? 2.5 : target.classList.contains('tilt') ? 14 : 8
        target.style.setProperty('--ry', `${(px - 0.5) * 2 * max}deg`)
        target.style.setProperty('--rx', `${(0.5 - py) * 2 * max}deg`)
        target.style.setProperty('--gx', `${px * 100}%`)
        target.style.setProperty('--gy', `${py * 100}%`)
        target.dataset.tilting = 'true'
      })
    }

    const onLeave = () => {
      if (active) reset(active)
      active = null
    }

    document.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return null
}
