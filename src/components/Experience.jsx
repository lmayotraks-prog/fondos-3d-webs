import { useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment } from '@react-three/drei'
import { EffectComposer, Bloom, ChromaticAberration, Vignette, Noise } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'
import Particles from './Particles'
import WaveShader from './WaveShader'

// ─────────────────────────────────────────────────────────────────────────────
// mapRange: convierte el progreso global (0→1) en un mini-progreso (0→1) para
// un tramo específico de la página. Permite que cada sección tenga su propia
// animación independiente sin interferir con las demás.
// ─────────────────────────────────────────────────────────────────────────────
function mapRange(value, start, end) {
  if (value <= start) return 0
  if (value >= end) return 1
  return (value - start) / (end - start)
}

// Anillos orbitantes — ahora reaccionan también al scroll
function Rings({ scrollProgress }) {
  const ring1 = useRef()
  const ring2 = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const p = scrollProgress.current

    if (ring1.current) {
      ring1.current.rotation.x = t * 0.5
      ring1.current.rotation.z = t * 0.15
      // Se expanden con el scroll (efecto "explosión" en About)
      const scale = 1 + mapRange(p, 0.25, 0.55) * 0.6 - mapRange(p, 0.55, 0.85) * 0.3
      ring1.current.scale.setScalar(THREE.MathUtils.lerp(ring1.current.scale.x, scale, 0.06))
    }
    if (ring2.current) {
      ring2.current.rotation.y = t * 0.4
      ring2.current.rotation.z = -t * 0.2
      const scale = 1 + mapRange(p, 0.25, 0.55) * 0.4 - mapRange(p, 0.55, 0.85) * 0.2
      ring2.current.scale.setScalar(THREE.MathUtils.lerp(ring2.current.scale.x, scale, 0.06))
    }
  })

  return (
    <>
      <mesh ref={ring1}>
        <torusGeometry args={[2.0, 0.012, 16, 180]} />
        <meshStandardMaterial color="#a855f7" roughness={0} metalness={1} emissive="#a855f7" emissiveIntensity={1} />
      </mesh>
      <mesh ref={ring2}>
        <torusGeometry args={[2.5, 0.008, 16, 200]} />
        <meshStandardMaterial color="#FFD23F" roughness={0} metalness={1} emissive="#FFD23F" emissiveIntensity={0.8} />
      </mesh>
    </>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Experience: escena completa. Recibe scrollProgress (ref, sin re-renders)
// y mousePos (ref) del App.jsx. En cada frame (useFrame) mapea ambos valores
// a transformaciones concretas de la escena.
// ─────────────────────────────────────────────────────────────────────────────
export default function Experience({ scrollProgress, mousePos, isLowEnd }) {
  const { camera } = useThree()
  const groupRef = useRef()
  const lightPurpleRef = useRef()
  const lightGoldRef = useRef()

  // Uniforms que pasamos al shader — actualizados en useFrame sin re-renders
  const shaderUniforms = useMemo(() => ({
    disperse: { value: 0 },
    reform:   { value: 0 },
  }), [])

  useFrame((state, delta) => {
    const p = scrollProgress.current

    // ── Los 4 tramos del storytelling ──────────────────────────────────────
    // Tramo 1: Hero      (0% → 25%)  → objeto centrado, cámara fija
    // Tramo 2: About     (25% → 55%) → esfera se dispersa, cámara orbita
    // Tramo 3: Features  (55% → 85%) → se reconstruye, cámara vuelve
    // Tramo 4: CTA       (85% → 100%)→ zoom dramático hacia el objeto

    const disperseT = mapRange(p, 0.25, 0.55) // 0→1 en About
    const reformT   = mapRange(p, 0.55, 0.85) // 0→1 en Features
    const ctaT      = mapRange(p, 0.85, 1.0)  // 0→1 en CTA

    // Pasar valores al WaveShader via ref (sin re-render)
    shaderUniforms.disperse.value = THREE.MathUtils.lerp(shaderUniforms.disperse.value, disperseT, 0.06)
    shaderUniforms.reform.value   = THREE.MathUtils.lerp(shaderUniforms.reform.value,   reformT,   0.06)

    // ── Parallax de cursor ─────────────────────────────────────────────────
    // El grupo 3D sigue levemente al mouse. Suave, no exagerado (~5° máx).
    if (groupRef.current && mousePos) {
      const targetX = mousePos.current.y * 0.08
      const targetY = mousePos.current.x * 0.08
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, 0.04)
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetY, 0.04)
    }

    // ── Movimiento de cámara por scroll ────────────────────────────────────
    // Hero: cámara frontal fija
    // About: orbita ligeramente
    // CTA: zoom dramático hacia el objeto
    const heroRadius   = 5
    const angle        = disperseT * Math.PI * 0.3
    const orbitRadius  = heroRadius - disperseT * 0.8 + reformT * 0.5

    const targetCamX   = Math.sin(angle) * orbitRadius * 0.6
    const targetCamY   = 1.5 - disperseT * 1.2 + reformT * 0.8
    const targetCamZ   = Math.cos(angle) * orbitRadius - ctaT * 2.0

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, 0.04)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 0.04)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 0.04)
    camera.lookAt(0, 0, 0)

    // ── Luces que cambian de color e intensidad por sección ────────────────
    if (lightPurpleRef.current) {
      // En About la luz púrpura se intensifica (caos), en CTA vuelve
      const intensity = 6 + disperseT * 8 - reformT * 4
      lightPurpleRef.current.intensity = THREE.MathUtils.lerp(lightPurpleRef.current.intensity, intensity, 0.05)
    }
    if (lightGoldRef.current) {
      // En Features la luz dorada crece (solución/revelación)
      const intensity = 4 + reformT * 10 - ctaT * 3
      lightGoldRef.current.intensity = THREE.MathUtils.lerp(lightGoldRef.current.intensity, intensity, 0.05)
    }
  })

  return (
    <>
      {/* Iluminación dinámica */}
      <ambientLight intensity={0.1} />
      <directionalLight position={[5, 8, 5]} intensity={1.5} castShadow />
      <pointLight ref={lightPurpleRef} position={[-4, 2, -4]} color="#7B2FBE" intensity={6}  distance={12} />
      <pointLight ref={lightGoldRef}   position={[4, -2, 4]}  color="#FFD23F" intensity={4}  distance={10} />
      <pointLight                      position={[0, 5, 0]}   color="#ffffff" intensity={2}  distance={8} />

      <Environment preset="night" />

      {/* Partículas — scroll-driven (se pasa scrollProgress) */}
      <Particles count={isLowEnd ? 2000 : 8000} scrollProgress={scrollProgress} />

      {/* Grupo principal: todo lo que sigue al parallax del cursor */}
      <group ref={groupRef}>
        <Rings scrollProgress={scrollProgress} />

        {/* Esfera con shader GLSL — recibe los uniforms de dispersión */}
        <WaveShader scrollProgress={scrollProgress} shaderUniforms={shaderUniforms} />
      </group>

      {/* Suelo reflectante */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#050505" roughness={0.02} metalness={0.95} transparent opacity={0.7} />
      </mesh>

      {/* Post-processing — reducido en gama baja */}
      <EffectComposer>
        <Bloom intensity={1.4} luminanceThreshold={0.3} luminanceSmoothing={0.9} mipmapBlur />
        <ChromaticAberration blendFunction={BlendFunction.NORMAL} offset={[0.0012, 0.0012]} />
        {!isLowEnd && <Noise blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.25} />}
        <Vignette offset={0.3} darkness={0.7} blendFunction={BlendFunction.NORMAL} />
      </EffectComposer>
    </>
  )
}
