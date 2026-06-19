import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// mapRange local — mismo patrón que en Experience y en el Scene.jsx de referencia
function mapRange(value, start, end) {
  if (value <= start) return 0
  if (value >= end) return 1
  return (value - start) / (end - start)
}

export default function Particles({ count = 6000, scrollProgress }) {
  const mesh = useRef()

  // useMemo garantiza que los buffers solo se calculan UNA VEZ, no en cada render.
  // originalPositions guarda las posiciones esféricas iniciales para poder
  // lerp de vuelta a ellas durante la reconstrucción (tramo Features).
  const { positions, originalPositions, colors } = useMemo(() => {
    const positions         = new Float32Array(count * 3)
    const originalPositions = new Float32Array(count * 3)
    const colors            = new Float32Array(count * 3)

    const colorOptions = [
      new THREE.Color('#7B2FBE'),
      new THREE.Color('#a855f7'),
      new THREE.Color('#FFD23F'),
      new THREE.Color('#ffffff'),
      new THREE.Color('#4f1188'),
    ]

    for (let i = 0; i < count; i++) {
      // Distribución esférica (más natural y densa que cubo random)
      const r     = 4 + Math.random() * 12
      const theta = Math.random() * Math.PI * 2
      const phi   = Math.acos(2 * Math.random() - 1)

      const x = r * Math.sin(phi) * Math.cos(theta)
      const y = r * Math.sin(phi) * Math.sin(theta)
      const z = r * Math.cos(phi)

      positions[i * 3]     = x
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = z

      // Copia exacta para poder lerp de vuelta
      originalPositions[i * 3]     = x
      originalPositions[i * 3 + 1] = y
      originalPositions[i * 3 + 2] = z

      const c = colorOptions[Math.floor(Math.random() * colorOptions.length)]
      colors[i * 3]     = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    }
    return { positions, originalPositions, colors }
  }, [count])

  useFrame((state) => {
    if (!mesh.current || !scrollProgress) return

    const p = scrollProgress.current

    // Tramos que afectan a las partículas
    const disperseT = mapRange(p, 0.25, 0.55) // About:    0→1
    const reformT   = mapRange(p, 0.55, 0.85) // Features: 0→1

    // La cantidad de dispersión es la combinación de ambos tramos.
    // Al entrar en Features, reformT crece y "cancela" la dispersión.
    const dispersionAmount = disperseT * (1 - reformT * 0.95)

    const posAttr = mesh.current.geometry.attributes.position

    for (let i = 0; i < count; i++) {
      const ox = originalPositions[i * 3]
      const oy = originalPositions[i * 3 + 1]
      const oz = originalPositions[i * 3 + 2]

      // Vector radial normalizado (dirección "hacia afuera" desde el centro)
      const len  = Math.sqrt(ox * ox + oy * oy + oz * oz) || 1
      const dirX = ox / len
      const dirY = oy / len
      const dirZ = oz / len

      // Las partículas se alejan en dirección radial (efecto explosión controlada)
      const spread = dispersionAmount * 5.5

      // Aplicamos el offset sobre la posición original para que la vuelta
      // sea siempre perfecta (lerp hacia el origen)
      posAttr.array[i * 3]     = ox + dirX * spread
      posAttr.array[i * 3 + 1] = oy + dirY * spread
      posAttr.array[i * 3 + 2] = oz + dirZ * spread
    }

    posAttr.needsUpdate = true

    // Rotación de fondo suave — se hace más lenta durante la dispersión
    const rotSpeed = 0.04 * (1 - dispersionAmount * 0.7)
    mesh.current.rotation.y = state.clock.elapsedTime * rotSpeed
    mesh.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.02) * 0.1
  })

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        vertexColors
        transparent
        opacity={0.75}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}
