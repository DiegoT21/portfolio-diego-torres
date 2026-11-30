import { useEffect, useRef } from 'react'

export function MouseGlow() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const el = ref.current
    if (!el) return

    let frame = 0
    let x = 0
    let y = 0
    // only a transform changes, so the gradient is never repainted
    const apply = () => {
      frame = 0
      el.style.transform = `translate3d(${x - 260}px, ${y - 260}px, 0)`
    }
    const onMove = (event: PointerEvent) => {
      x = event.clientX
      y = event.clientY
      if (!frame) frame = requestAnimationFrame(apply)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden
      className="mouse-glow pointer-events-none fixed left-0 top-0 z-0 hidden h-[520px] w-[520px] md:block motion-reduce:hidden"
    />
  )
}
