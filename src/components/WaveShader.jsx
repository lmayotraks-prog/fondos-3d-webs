import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'

// ─────────────────────────────────────────────────────────────────────────────
// Vertex Shader
// uDisperse → (0→1) en About:   los vértices explotan hacia afuera
// uReform   → (0→1) en Features: los vértices vuelven + forma cristalina limpia
// ─────────────────────────────────────────────────────────────────────────────
const vertexShader = `
  uniform float uTime;
  uniform float uScrollProgress;
  uniform float uDisperse;
  uniform float uReform;

  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vNormal;

  void main() {
    vUv = uv;
    vNormal = normal;

    // Ondas base (siempre activas, suaves en Hero)
    float baseAmp = 0.12;
    float wave1 = sin(position.x * 3.0 + uTime * 0.8) * baseAmp;
    float wave2 = sin(position.y * 2.5 - uTime * 0.6) * baseAmp;
    float wave3 = sin((position.x + position.y) * 2.0 + uTime) * (baseAmp * 0.5);

    // En About (uDisperse > 0): las ondas se vuelven caóticas y agresivas
    // Los vértices explotan hacia afuera siguiendo su normal
    float chaosAmp = 1.0 + uDisperse * 3.5;
    float chaoticWave = (wave1 + wave2 + wave3) * chaosAmp;

    // El factor de dispersión empuja cada vértice en dirección radial
    float dispersionFactor = uDisperse * (1.0 - uReform * 0.95) * 0.9;

    // En Features (uReform > 0): la forma se cristaliza (ondas mínimas, forma limpia)
    float reformFactor = uReform;
    float cleanWave = (wave1 + wave2 + wave3) * (1.0 - reformFactor * 0.7);

    float elevation = mix(cleanWave, chaoticWave, uDisperse * (1.0 - uReform));
    vElevation = elevation;

    vec3 newPosition = position + normal * (elevation + dispersionFactor * 0.4);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
  }
`

// ─────────────────────────────────────────────────────────────────────────────
// Fragment Shader
// Hero:     color morado suave y uniforme
// About:    transición a rojo/magenta caótico (crisis)
// Features: transición a dorado cristalino (solución)
// CTA:      blanco puro brillante (revelación)
// ─────────────────────────────────────────────────────────────────────────────
const fragmentShader = `
  uniform float uTime;
  uniform float uScrollProgress;
  uniform float uDisperse;
  uniform float uReform;

  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vNormal;

  void main() {
    // Paleta de colores por tramo
    vec3 heroColor    = vec3(0.48, 0.18, 0.74);   // morado
    vec3 chaosColor   = vec3(0.85, 0.10, 0.45);   // magenta/crisis
    vec3 reformColor  = vec3(1.0,  0.82, 0.25);   // dorado/solución
    vec3 ctaColor     = vec3(1.0,  1.0,  1.0);    // blanco puro

    // Mezcla de color por tramo de scroll
    vec3 baseColor = heroColor;
    baseColor = mix(baseColor, chaosColor,  uDisperse * (1.0 - uReform));
    baseColor = mix(baseColor, reformColor, uReform);
    // El CTA se acerca a blanco a medida que el scroll llega al final
    float ctaProgress = clamp((uScrollProgress - 0.85) / 0.15, 0.0, 1.0);
    baseColor = mix(baseColor, ctaColor, ctaProgress * 0.6);

    // Variación de brillo por elevación (cresta = más brillante)
    float colorMix = clamp((vElevation + 0.3) * 2.0, 0.0, 1.0);
    vec3 darkColor   = baseColor * 0.25;
    vec3 brightColor = baseColor * 2.0;
    vec3 color = mix(darkColor, brightColor, colorMix);

    // Fresnel suave en los bordes (efecto holográfico)
    float fresnel = 1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0)));
    color += baseColor * fresnel * 0.4;

    // Pulso rítmico
    float pulse = sin(uTime * 1.5) * 0.08 + 0.92;
    color *= pulse;

    gl_FragColor = vec4(color, 0.93);
  }
`

export default function WaveShaderSphere({ scrollProgress, shaderUniforms }) {
  const meshRef = useRef()
  const matRef  = useRef()

  // Los uniforms incluyen los de dispersión que llegan de Experience
  const uniforms = useMemo(() => ({
    uTime:           { value: 0 },
    uScrollProgress: { value: 0 },
    uDisperse:       shaderUniforms?.disperse ?? { value: 0 },
    uReform:         shaderUniforms?.reform   ?? { value: 0 },
  }), [shaderUniforms])

  useFrame((state) => {
    uniforms.uTime.value           = state.clock.elapsedTime
    uniforms.uScrollProgress.value = scrollProgress.current
    // uDisperse y uReform son las mismas refs que actualiza Experience.jsx
    // → no hay que copiarlos, ya apuntan al mismo objeto

    if (meshRef.current) {
      // Rotación base suave — se detiene parcialmente al dispersarse
      const disperse = uniforms.uDisperse.value
      const speed = 0.12 * (1 - disperse * 0.6)
      meshRef.current.rotation.y = state.clock.elapsedTime * speed
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.07) * 0.2 * (1 - disperse * 0.5)
    }
  })

  return (
    // Float da el efecto "flotante" suave que tanto aporta a la sensación premium
    <Float speed={1.0} rotationIntensity={0.0} floatIntensity={0.5}>
      <mesh ref={meshRef} position={[0, 0, 0]}>
        {/* Subdivisión alta (64) para que las ondas del shader se vean suaves */}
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
    </Float>
  )
}
