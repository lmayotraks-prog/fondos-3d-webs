import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function CTA() {
  const sectionRef = useRef()
  const btnRef = useRef()

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to('.cta__title', {
        scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' },
        opacity: 1, scale: 1, duration: 1.2, ease: 'back.out(1.5)',
      })
      gsap.to('.cta__btn', {
        scrollTrigger: { trigger: sectionRef.current, start: 'top 65%' },
        opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', delay: 0.4,
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  // Efecto magnético en el botón
  const handleMouseMove = (e) => {
    if (!btnRef.current) return
    const rect = btnRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    gsap.to(btnRef.current, { x: x * 0.25, y: y * 0.25, duration: 0.4, ease: 'power2.out' })
  }

  const handleMouseLeave = () => {
    gsap.to(btnRef.current, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)' })
  }

  return (
    <section
      className="section cta"
      ref={sectionRef}
      style={{ minHeight: '100vh', background: 'radial-gradient(ellipse at center, rgba(123,47,190,0.15) 0%, transparent 70%)' }}
    >
      <h2 className="cta__title">
        ¿Listo para ir<br/><span>más allá?</span>
      </h2>
      <button
        ref={btnRef}
        className="cta__btn"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <span>Comenzar el proyecto</span>
        <span>→</span>
      </button>
    </section>
  )
}
