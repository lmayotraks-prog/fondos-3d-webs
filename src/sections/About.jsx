import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function About() {
  const sectionRef = useRef()

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to('.about__label', {
        scrollTrigger: { trigger: sectionRef.current, start: 'top 75%', toggleActions: 'play none none reverse' },
        opacity: 1, x: 0, duration: 0.8, ease: 'power3.out',
      })
      gsap.to('.about__title', {
        scrollTrigger: { trigger: sectionRef.current, start: 'top 70%', toggleActions: 'play none none reverse' },
        opacity: 1, y: 0, duration: 1, ease: 'power4.out', delay: 0.15,
      })
      gsap.to('.about__body', {
        scrollTrigger: { trigger: sectionRef.current, start: 'top 65%', toggleActions: 'play none none reverse' },
        opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', delay: 0.3,
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section className="section about" ref={sectionRef}>
      <div className="about__text">
        <p className="about__label">Nuestra visión</p>
        <h2 className="about__title">
          Creamos experiencias<br/>que no se olvidan
        </h2>
        <p className="about__body">
          Combinamos tecnología de vanguardia con diseño de alta dirección para construir
          webs que transforman visitantes en creyentes. Cada pixel tiene un propósito.
          Cada animación cuenta una historia. Cada interacción crea un recuerdo.
        </p>
      </div>
      {/* El lado derecho lo ocupa el Canvas 3D que está fijo en el fondo */}
      <div style={{ width: '40%' }} />
    </section>
  )
}
