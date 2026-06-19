import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Vertex Shader — ondas sinusoidales combinadas
const vertexShader = `
  uniform float uTime;
  uniform float uScrollProgress;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    vUv = uv;
    float wave1 = sin(position.x * 3.0 + uTime * 0.8) * 0.12;
    float wave2 = sin(position.y * 2.5 - uTime * 0.6) * 0.09;
    float wave3 = sin((position.x + position.y) * 2.0 + uTime) * 0.06;
    float elevation = wave1 + wave2 + wave3;
    elevation *= (1.0 + uScrollProgress * 2.0);
    vElevation = elevation;
    vec3 newPosition = position + normal * elevation;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
  }
`

// Fragment Shader — gradiente de color por elevación + fresnel
const fragmentShader = `
  uniform float uTime;
  uniform float uScrollProgress;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    // Color base que interpola entre morado y dorado con el scroll
    vec3 purpleColor = vec3(0.48, 0.18, 0.74);
    vec3 goldColor   = vec3(1.0,  0.82, 0.25);
    vec3 baseColor   = mix(purpleColor, goldColor, uScrollProgress);

    // Variación de color por elevación (cresta = más claro, valle = más oscuro)
    float colorMix = (vElevation + 0.25) * 2.0;
    vec3 darkColor  = baseColor * 0.3;
    vec3 brightColor = baseColor * 1.8;
    vec3 color = mix(darkColor, brightColor, colorMix);

    // Pulso de brillo sinusoidal
    float pulse = sin(uTime * 1.5) * 0.1 + 0.9;
    color *= pulse;

    gl_FragColor = vec4(color, 0.92);
  }
`

export default function WaveShaderSphere({ scrollProgress }) {
  const meshRef = useRef()
  const matRef = useRef()

  const uniforms = useMemo(() => ({
    uTime:           { value: 0 },
    uScrollProgress: { value: 0 },
  }), [])

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime
    uniforms.uScrollProgress.value = scrollProgress.current
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.12
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.07) * 0.2
    }
  })

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <icosahedronGeometry args={[1.3, 64]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
        wireframe={false}
      />
    </mesh>
  )
}
