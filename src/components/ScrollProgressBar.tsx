import { useEffect, useRef } from 'react'

export function ScrollProgressBar() {
  const trackRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const { scrollTop, scrollHeight, clientHeight } = document.documentElement
      const max = scrollHeight - clientHeight
      const ratio = max > 0 ? scrollTop / max : 0
      if (barRef.current) barRef.current.style.transform = `scaleX(${ratio})`
      trackRef.current?.setAttribute('aria-valuenow', String(Math.round(ratio * 100)))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <div
      ref={trackRef}
      className="scroll-progress fixed inset-x-0 top-0 z-[60] h-0.5 bg-border/40"
      role="progressbar"
      aria-valuenow={0}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Scroll progress"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-gradient-to-r from-accent to-accent-2"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  )
}
