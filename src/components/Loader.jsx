import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

export default function Loader({ onComplete }) {
  const overlayRef = useRef()
  const barRef = useRef()
  const percentRef = useRef()
  const logoRef = useRef()
  const [percent, setPercent] = useState(0)

  useEffect(() => {
    // Simular carga progresiva con easing
    const tl = gsap.timeline()

    // Animar número contador
    const counter = { val: 0 }
    tl.to(counter, {
      val: 100,
      duration: 2.4,
      ease: 'power2.inOut',
      onUpdate: () => {
        const v = Math.round(counter.val)
        setPercent(v)
        if (barRef.current) barRef.current.style.width = v + '%'
      },
    })

    // Logo entra
    tl.from(logoRef.current, { opacity: 0, y: 30, duration: 0.6, ease: 'power3.out' }, 0)

    // Cuando llega al 100%, la pantalla se abre como un iris
    tl.to(overlayRef.current, {
      scaleY: 0,
      transformOrigin: 'top center',
      duration: 1,
      ease: 'power4.inOut',
      delay: 0.3,
      onComplete,
    })

    return () => tl.kill()
  }, [onComplete])

  return (
    <div ref={overlayRef} className="loader-overlay">
      <div className="loader-inner">
        <div ref={logoRef} className="loader-logo">
          <span className="loader-logo-text">UNIVERSO</span>
          <span className="loader-logo-sub">3D Experience</span>
        </div>

        <div className="loader-bar-track">
          <div ref={barRef} className="loader-bar-fill" />
        </div>

        <span ref={percentRef} className="loader-percent">{percent}%</span>
      </div>

      {/* Líneas decorativas de esquina */}
      <div className="loader-corner loader-corner--tl" />
      <div className="loader-corner loader-corner--tr" />
      <div className="loader-corner loader-corner--bl" />
      <div className="loader-corner loader-corner--br" />
    </div>
  )
}
