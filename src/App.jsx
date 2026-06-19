import { useState, useEffect, useRef, useCallback, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import Experience from './components/Experience'
import Loader from './components/Loader'
import Hero from './sections/Hero'
import About from './sections/About'
import Features from './sections/Features'
import CTA from './sections/CTA'
import './index.css'

gsap.registerPlugin(ScrollTrigger)

// ─────────────────────────────────────────────────────────────────────────────
// Detección de capacidad del dispositivo (solo se evalúa una vez al cargar)
// Si el dispositivo tiene menos de 4 núcleos lógicos, consideramos "gama baja"
// y reducimos partículas y algunos efectos de post-processing.
// ─────────────────────────────────────────────────────────────────────────────
const isLowEnd = typeof navigator !== 'undefined' && navigator.hardwareConcurrency < 4

export default function App() {
  const [loaded, setLoaded] = useState(false)

  // scrollProgress: ref mutable con el progreso global del scroll (0→1).
  // Usamos ref (NO state) porque useFrame lo lee 60 veces/segundo y NO
  // queremos que cada actualización provoque un re-render de React.
  const scrollProgress = useRef(0)

  // mousePos: igual, ref para el parallax de cursor en la escena 3D.
  // Valores normalizados de -1 a 1 en cada eje.
  const mousePos = useRef({ x: 0, y: 0 })

  // Refs de UI
  const cursorRef    = useRef()
  const followerRef  = useRef()
  const progressRef  = useRef()

  const handleLoaded = useCallback(() => {
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return

    // ── Smooth scroll con Lenis ─────────────────────────────────────────────
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })

    // Conectar Lenis con GSAP ScrollTrigger para que el scroll suavizado
    // sea el mismo que usan los triggers. Sin esto se desincronizarían.
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add((time) => lenis.raf(time * 1000))
    gsap.ticker.lagSmoothing(0)

    // ── Progreso de scroll vía ScrollTrigger ────────────────────────────────
    // Usamos ScrollTrigger.onUpdate (no window.scroll) para que sea
    // 100% consistente con el scroll suavizado de Lenis.
    const trigger = ScrollTrigger.create({
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        scrollProgress.current = self.progress
        if (progressRef.current) {
          progressRef.current.style.transform = `scaleX(${self.progress})`
        }
      },
    })

    // ── Parallax de cursor — normalizado a [-1, 1] ──────────────────────────
    const onMouseMove = (e) => {
      // Normalizar: centro = 0, bordes = ±1
      mousePos.current.x = (e.clientX / window.innerWidth  - 0.5) * 2
      mousePos.current.y = (e.clientY / window.innerHeight - 0.5) * 2

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate(${e.clientX - 6}px, ${e.clientY - 6}px)`
      }
    }

    // Cursor follower con lag (lerp manual en rAF)
    let followerX = 0, followerY = 0
    let mouseX = 0, mouseY = 0
    let rafId

    const animateFollower = () => {
      mouseX = (mousePos.current.x + 1) / 2 * window.innerWidth
      mouseY = (mousePos.current.y + 1) / 2 * window.innerHeight
      followerX += (mouseX - followerX - 20) * 0.12
      followerY += (mouseY - followerY - 20) * 0.12
      if (followerRef.current) {
        followerRef.current.style.transform = `translate(${followerX}px, ${followerY}px)`
      }
      rafId = requestAnimationFrame(animateFollower)
    }
    window.addEventListener('mousemove', onMouseMove)
    rafId = requestAnimationFrame(animateFollower)

    // Cursor crece sobre elementos interactivos
    const interactives = document.querySelectorAll('button, a, .card')
    interactives.forEach(el => {
      el.addEventListener('mouseenter', () => {
        gsap.to(followerRef.current, { width: 70, height: 70, duration: 0.3 })
        gsap.to(cursorRef.current,   { opacity: 0, duration: 0.2 })
      })
      el.addEventListener('mouseleave', () => {
        gsap.to(followerRef.current, { width: 40, height: 40, duration: 0.3 })
        gsap.to(cursorRef.current,   { opacity: 1, duration: 0.2 })
      })
    })

    return () => {
      lenis.destroy()
      trigger.kill()
      window.removeEventListener('mousemove', onMouseMove)
      cancelAnimationFrame(rafId)
      ScrollTrigger.getAll().forEach(t => t.kill())
      gsap.ticker.remove((time) => lenis.raf(time * 1000))
    }
  }, [loaded])

  return (
    <>
      {/* ── Pantalla de carga ──────────────────────────────────────────── */}
      {!loaded && <Loader onComplete={handleLoaded} />}

      {/* ── Barra de progreso de scroll ───────────────────────────────── */}
      <div className="scroll-progress" ref={progressRef} />

      {/* ── Cursor personalizado ──────────────────────────────────────── */}
      <div className="cursor"          ref={cursorRef}   />
      <div className="cursor-follower" ref={followerRef} />

      {/* ── Canvas 3D fijo — ocupa toda la pantalla permanentemente ───── */}
      <div
        className="canvas-wrapper"
        style={{ opacity: loaded ? 1 : 0, transition: 'opacity 0.8s ease' }}
      >
        <Canvas
          shadows
          camera={{ position: [0, 1.5, 5], fov: 50 }}
          gl={{
            antialias: !isLowEnd,          // desactivar AA en gama baja
            alpha: false,
            powerPreference: 'high-performance',
          }}
          // frameloop="always" — la escena necesita render cada frame (scroll + mouse)
          frameloop="always"
        >
          <color attach="background" args={['#050505']} />
          <fog   attach="fog"        args={['#050505', 10, 22]} />

          {/* Suspense: mientras carga el entorno, la escena no revela nada */}
          <Suspense fallback={null}>
            <Experience
              scrollProgress={scrollProgress}
              mousePos={mousePos}
              isLowEnd={isLowEnd}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* ── HTML sobre el canvas — generan el alto de página para el scroll */}
      {loaded && (
        <div className="scroll-content">
          <Hero />
          <About />
          <Features />
          <CTA />
        </div>
      )}
    </>
  )
}
