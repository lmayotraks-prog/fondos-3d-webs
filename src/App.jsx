import { useState, useEffect, useRef, useCallback } from 'react'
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

export default function App() {
  const [loaded, setLoaded] = useState(false)
  const scrollProgress = useRef(0)
  const cursorRef = useRef()
  const followerRef = useRef()
  const progressRef = useRef()

  const handleLoaded = useCallback(() => {
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return

    // ── Smooth scroll con Lenis ──
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add((time) => lenis.raf(time * 1000))
    gsap.ticker.lagSmoothing(0)

    // ── Progreso de scroll ──
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight
      const p = Math.min(window.scrollY / total, 1)
      scrollProgress.current = p
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${p})`
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    // ── Cursor personalizado ──
    let mouseX = 0, mouseY = 0, followerX = 0, followerY = 0
    const onMouseMove = (e) => {
      mouseX = e.clientX; mouseY = e.clientY
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate(${mouseX - 6}px, ${mouseY - 6}px)`
      }
    }
    const animateFollower = () => {
      followerX += (mouseX - followerX - 20) * 0.12
      followerY += (mouseY - followerY - 20) * 0.12
      if (followerRef.current) {
        followerRef.current.style.transform = `translate(${followerX}px, ${followerY}px)`
      }
      requestAnimationFrame(animateFollower)
    }
    window.addEventListener('mousemove', onMouseMove)
    const rafId = requestAnimationFrame(animateFollower)

    // Cursor crece sobre elementos interactivos
    const interactives = document.querySelectorAll('button, a, .card')
    interactives.forEach(el => {
      el.addEventListener('mouseenter', () => {
        gsap.to(followerRef.current, { width: 70, height: 70, duration: 0.3 })
        gsap.to(cursorRef.current, { opacity: 0, duration: 0.2 })
      })
      el.addEventListener('mouseleave', () => {
        gsap.to(followerRef.current, { width: 40, height: 40, duration: 0.3 })
        gsap.to(cursorRef.current, { opacity: 1, duration: 0.2 })
      })
    })

    return () => {
      lenis.destroy()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('mousemove', onMouseMove)
      cancelAnimationFrame(rafId)
      ScrollTrigger.getAll().forEach(t => t.kill())
    }
  }, [loaded])

  return (
    <>
      {/* ── Pantalla de carga cinematográfica ── */}
      {!loaded && <Loader onComplete={handleLoaded} />}

      {/* Barra de progreso */}
      <div className="scroll-progress" ref={progressRef} />

      {/* Cursor */}
      <div className="cursor" ref={cursorRef} />
      <div className="cursor-follower" ref={followerRef} />

      {/* Canvas 3D fijo */}
      <div className="canvas-wrapper" style={{ opacity: loaded ? 1 : 0, transition: 'opacity 0.5s' }}>
        <Canvas
          shadows
          camera={{ position: [0, 1.5, 5], fov: 50 }}
          gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={['#050505']} />
          <fog attach="fog" args={['#050505', 10, 22]} />
          <Experience scrollProgress={scrollProgress} />
        </Canvas>
      </div>

      {/* HTML sobre el canvas */}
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
