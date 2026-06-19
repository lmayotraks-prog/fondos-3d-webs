import { useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Float, Environment } from '@react-three/drei'
import { EffectComposer, Bloom, ChromaticAberration, Vignette, Noise } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'
import Particles from './Particles'
import WaveShader from './WaveShader'

// Anillo orbitante doble
function Rings() {
  const ring1 = useRef()
  const ring2 = useRef()
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (ring1.current) { ring1.current.rotation.x = t * 0.5; ring1.current.rotation.z = t * 0.15 }
    if (ring2.current) { ring2.current.rotation.y = t * 0.4; ring2.current.rotation.z = -t * 0.2 }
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

export default function Experience({ scrollProgress }) {
  const { camera } = useThree()
  const cameraTarget = useRef(new THREE.Vector3(0, 0, 0))

  useFrame(() => {
    const p = scrollProgress.current
    const angle = p * Math.PI * 1.5
    const radius = 5 - p * 1.5
    camera.position.lerp(
      new THREE.Vector3(
        Math.sin(angle) * radius,
        1.5 - p * 2.5,
        Math.cos(angle) * radius
      ),
      0.04
    )
    camera.lookAt(cameraTarget.current)
  })

  return (
    <>
      {/* Iluminación */}
      <ambientLight intensity={0.1} />
      <directionalLight position={[5, 8, 5]} intensity={1.5} castShadow />
      <pointLight position={[-4, 2, -4]} color="#7B2FBE" intensity={6} distance={12} />
      <pointLight position={[4, -2, 4]}  color="#FFD23F" intensity={4} distance={10} />
      <pointLight position={[0, 5, 0]}   color="#ffffff" intensity={2} distance={8} />

      <Environment preset="night" />
      <Particles count={8000} />
      <Rings />

      {/* ✨ SHADER PERSONALIZADO — la esfera con ondas GLSL */}
      <Float speed={0.8} rotationIntensity={0.2} floatIntensity={0.5}>
        <WaveShader scrollProgress={scrollProgress} />
      </Float>

      {/* Suelo con reflejo de espejo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial
          color="#050505"
          roughness={0.02}
          metalness={0.95}
          transparent
          opacity={0.7}
        />
      </mesh>

      {/* 🎬 POST-PROCESSING — bloom, aberración cromática, grano, viñeta */}
      <EffectComposer>
        {/* Bloom — hace que las luces brillen y se "derramen" */}
        <Bloom
          intensity={1.4}
          luminanceThreshold={0.3}
          luminanceSmoothing={0.9}
          mipmapBlur
        />
        {/* Aberración cromática — efecto de lente de cámara */}
        <ChromaticAberration
          blendFunction={BlendFunction.NORMAL}
          offset={[0.0012, 0.0012]}
        />
        {/* Grano de película analógica */}
        <Noise
          blendFunction={BlendFunction.SOFT_LIGHT}
          opacity={0.25}
        />
        {/* Viñeta — oscurece los bordes como en fotografía profesional */}
        <Vignette
          offset={0.3}
          darkness={0.7}
          blendFunction={BlendFunction.NORMAL}
        />
      </EffectComposer>
    </>
  )
}
