import { useEffect, useRef } from 'react'
import { useProgress } from '@react-three/drei'
import gsap from 'gsap'

// ─────────────────────────────────────────────────────────────────────────────
// Loader — usa useProgress de @react-three/drei para leer el progreso REAL
// de carga de assets Three.js (geometrías, entornos, texturas) en vez de
// un contador animado simulado. Esto garantiza que el loader termina exactamente
// cuando la escena 3D ya tiene todo cargado y está lista para mostrarse.
// ─────────────────────────────────────────────────────────────────────────────
export default function Loader({ onComplete }) {
  const { progress, active } = useProgress()
  const overlayRef   = useRef()
  const barRef       = useRef()
  const percentRef   = useRef()
  const logoRef      = useRef()
  const hasExited    = useRef(false)

  // Actualizar la barra y el número cada vez que cambia el progreso real
  useEffect(() => {
    if (barRef.current) {
      barRef.current.style.width = `${progress}%`
    }
    if (percentRef.current) {
      percentRef.current.textContent = `${Math.round(progress)}%`
    }
  }, [progress])

  // Entrada del logo con GSAP
  useEffect(() => {
    if (!logoRef.current) return
    gsap.from(logoRef.current, {
      opacity: 0,
      y: 30,
      duration: 0.8,
      ease: 'power3.out',
      delay: 0.2,
    })
  }, [])

  // Cuando la carga termina (active=false, progress=100), ejecutar la salida
  useEffect(() => {
    if (!active && progress >= 99 && !hasExited.current) {
      hasExited.current = true

      // Pequeña pausa para que el usuario vea el 100% antes de la transición
      gsap.to(overlayRef.current, {
        scaleY: 0,
        transformOrigin: 'top center',
        duration: 1.1,
        ease: 'power4.inOut',
        delay: 0.5,
        onComplete,
      })
    }
  }, [active, progress, onComplete])

  // Fallback: si después de 4s la carga no terminó (entorno sin assets pesados),
  // cerramos el loader de todas formas para no bloquear al usuario.
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!hasExited.current) {
        hasExited.current = true
        gsap.to(overlayRef.current, {
          scaleY: 0,
          transformOrigin: 'top center',
          duration: 1.1,
          ease: 'power4.inOut',
          onComplete,
        })
      }
    }, 4000)
    return () => clearTimeout(timeout)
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

        <span ref={percentRef} className="loader-percent">0%</span>
      </div>

      {/* Líneas decorativas de esquina */}
      <div className="loader-corner loader-corner--tl" />
      <div className="loader-corner loader-corner--tr" />
      <div className="loader-corner loader-corner--bl" />
      <div className="loader-corner loader-corner--br" />
    </div>
  )
}
