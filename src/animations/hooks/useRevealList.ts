import { useEffect, useRef } from 'react'
import { gsap, gsapConfig } from '../gsap'

export function useRevealList() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const children = container.children
    if (!children.length) return

    gsap.fromTo(
      children,
      {
        opacity: 0,
        y: 30,
        scale: 0.95,
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: gsapConfig.duration,
        ease: gsapConfig.ease,
        stagger: gsapConfig.stagger,
        delay: 0.2,
      }
    )
  }, [])

  return containerRef
}
