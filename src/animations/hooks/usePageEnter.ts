import { useEffect, useRef } from 'react'
import { gsap, gsapConfig } from '../gsap'

export function usePageEnter() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    gsap.fromTo(
      container,
      {
        opacity: 0,
        y: 20,
      },
      {
        opacity: 1,
        y: 0,
        duration: gsapConfig.duration,
        ease: gsapConfig.ease,
      }
    )
  }, [])

  return containerRef
}
