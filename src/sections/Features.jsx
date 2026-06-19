import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const FEATURES = [
  {
    icon: '🌌',
    title: 'Universos 3D Inmersivos',
    body: 'Tus usuarios no visitan una página web, entran a un mundo construido especialmente para ellos.',
  },
  {
    icon: '⚡',
    title: 'Rendimiento de Élite',
    body: 'WebGL nativo con React Three Fiber. 60fps garantizados. Sin compromisos en velocidad ni calidad.',
  },
  {
    icon: '✨',
    title: 'Animaciones Cinematográficas',
    body: 'GSAP + Lenis crean transiciones que se sienten como un film de Hollywood. Cada scroll es una obra de arte.',
  },
]

export default function Features() {
  const sectionRef = useRef()

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to('.features__title', {
        scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' },
        opacity: 1, y: 0, duration: 1, ease: 'power4.out',
      })

      gsap.to('.card', {
        scrollTrigger: { trigger: '.features__grid', start: 'top 75%' },
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.18,
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section className="section features" ref={sectionRef}>
      <div className="features__header">
        <h2 className="features__title">Lo que hacemos diferente</h2>
      </div>
      <div className="features__grid">
        {FEATURES.map((f) => (
          <div className="card" key={f.title}>
            <span className="card__icon">{f.icon}</span>
            <h3 className="card__title">{f.title}</h3>
            <p className="card__body">{f.body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
