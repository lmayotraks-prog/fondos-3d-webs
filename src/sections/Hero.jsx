import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function Hero() {
  const sectionRef = useRef()

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Entrada inicial cinematográfica
      const tl = gsap.timeline({ delay: 0.3 })
      tl.to('.hero__eyebrow', { opacity: 1, y: 0, duration: 1, ease: 'power3.out' })
        .to('.hero__title',   { opacity: 1, y: 0, duration: 1.2, ease: 'power4.out' }, '-=0.6')
        .to('.hero__sub',     { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, '-=0.7')
        .to('.hero__scroll-hint', { opacity: 1, duration: 1 }, '-=0.3')

      // Al hacer scroll, la sección hero desaparece
      gsap.to('.hero__title, .hero__eyebrow, .hero__sub', {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
        y: -80,
        opacity: 0,
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section className="section hero" ref={sectionRef} style={{ minHeight: '100vh', position: 'relative' }}>
      <p className="hero__eyebrow">Bienvenido al universo</p>
      <h1 className="hero__title">Tu Mundo<br/>En 3D</h1>
      <p className="hero__sub">
        Una experiencia inmersiva diseñada para marcas que se atreven a ir más allá de lo convencional.
      </p>
      <div className="hero__scroll-hint">
        <span>Scroll</span>
        <div className="scroll-line" />
      </div>
    </section>
  )
}
