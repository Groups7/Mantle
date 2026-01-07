import { gsap } from 'gsap'

gsap.config({
  force3D: true,
})

export const gsapConfig = {
  ease: 'power2.out',
  duration: 0.6,
  stagger: 0.1,
}

export { gsap }
