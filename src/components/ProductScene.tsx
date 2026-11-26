import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, RoundedBox } from '@react-three/drei'
import { finishColors } from '../data/products'
import type { Product } from '../types'
import { WheelModel } from './WheelModel'

const carbon = { color: '#292d2f', roughness: 0.32, metalness: 0.65 } as const
const alcantara = { color: '#17191b', roughness: 0.95, metalness: 0.02 } as const

function Seat({ accent }: { accent: string }) {
  return (
    <group>
      <RoundedBox args={[0.72, 1.08, 0.25]} radius={0.13} smoothness={4} position={[0, 0.2, 0]} castShadow>
        <meshStandardMaterial {...alcantara} />
      </RoundedBox>
      <RoundedBox args={[0.48, 0.25, 0.21]} radius={0.08} smoothness={4} position={[0, 0.92, -0.02]} castShadow>
        <meshStandardMaterial {...alcantara} />
      </RoundedBox>
      <RoundedBox args={[0.76, 0.2, 0.75]} radius={0.08} smoothness={4} position={[0, -0.45, 0.22]} castShadow>
        <meshStandardMaterial {...alcantara} />
      </RoundedBox>
      <RoundedBox args={[0.18, 0.9, 0.34]} radius={0.08} smoothness={4} position={[-0.31, 0.18, 0.08]} castShadow>
        <meshStandardMaterial {...alcantara} />
      </RoundedBox>
      <RoundedBox args={[0.18, 0.9, 0.34]} radius={0.08} smoothness={4} position={[0.31, 0.18, 0.08]} castShadow>
        <meshStandardMaterial {...alcantara} />
      </RoundedBox>
      {[-0.24, 0.24].map((x) => (
        <mesh key={x} position={[x, 0.23, 0.138]}>
          <boxGeometry args={[0.018, 0.78, 0.012]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.12} />
        </mesh>
      ))}
      <mesh position={[0, 0.9, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.07, 0.018, 8, 20, Math.PI]} />
        <meshStandardMaterial color={accent} />
      </mesh>
    </group>
  )
}

function ProductModel({ product, finish }: { product: Product; finish: string }) {
  const accent = finish === 'Black / Red' ? '#ff4d3d' : '#c6ff2e'

  if (product.visual === 'wheel' || product.visual === 'split-wheel') {
    return <WheelModel color={finishColors[finish] || '#73777b'} split={product.visual === 'split-wheel'} />
  }

  if (product.visual === 'aero') {
    return (
      <group rotation={[-0.2, 0.28, -0.12]} position={[0, -0.1, 0]}>
        <RoundedBox args={[2.3, 0.18, 0.72]} radius={0.07} smoothness={4} position={[0, -0.45, 0.15]} castShadow>
          <meshStandardMaterial {...carbon} />
        </RoundedBox>
        {[-0.88, 0.88].map((x) => (
          <RoundedBox key={x} args={[1.55, 0.14, 0.36]} radius={0.05} smoothness={4} position={[x, -0.05, -0.35]} rotation={[0, 0, x * -0.12]} castShadow>
            <meshStandardMaterial {...carbon} />
          </RoundedBox>
        ))}
        <mesh position={[0, -0.34, 0.54]}>
          <boxGeometry args={[1.9, 0.025, 0.02]} />
          <meshStandardMaterial color="#c6ff2e" emissive="#c6ff2e" emissiveIntensity={0.25} />
        </mesh>
      </group>
    )
  }

  if (product.visual === 'wing') {
    return (
      <group rotation={[-0.18, 0.35, -0.08]}>
        <RoundedBox args={[2.45, 0.13, 0.65]} radius={0.04} smoothness={4} position={[0, 0.55, 0]} castShadow>
          <meshStandardMaterial {...carbon} />
        </RoundedBox>
        {[-0.7, 0.7].map((x) => (
          <group key={x}>
            <RoundedBox args={[0.09, 0.85, 0.12]} radius={0.025} smoothness={3} position={[x, 0.04, -0.1]} rotation={[0, 0, x * -0.12]} castShadow>
              <meshStandardMaterial color="#121415" metalness={0.8} roughness={0.3} />
            </RoundedBox>
            <RoundedBox args={[0.06, 0.48, 0.55]} radius={0.025} smoothness={3} position={[x * 1.63, 0.55, 0]} castShadow>
              <meshStandardMaterial {...carbon} />
            </RoundedBox>
          </group>
        ))}
      </group>
    )
  }

  if (product.visual === 'headlight') {
    return (
      <group rotation={[0.04, -0.22, -0.08]}>
        <RoundedBox args={[2.25, 0.7, 0.38]} radius={0.23} smoothness={5} castShadow>
          <meshPhysicalMaterial color="#252a2e" roughness={0.2} metalness={0.75} clearcoat={1} />
        </RoundedBox>
        {[-0.57, 0.57].map((x) => (
          <group key={x}>
            <mesh position={[x, -0.03, 0.23]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.235, 0.235, 0.06, 40]} />
              <meshPhysicalMaterial color="#eaf6ff" emissive="#d9efff" emissiveIntensity={1.8} roughness={0.12} metalness={0.25} />
            </mesh>
            <mesh position={[x, -0.03, 0.265]}>
              <torusGeometry args={[0.24, 0.025, 10, 40]} />
              <meshStandardMaterial color="#9da6ab" metalness={0.95} roughness={0.2} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.23, 0.24]} rotation={[0, 0, 0.04]}>
          <boxGeometry args={[1.75, 0.035, 0.025]} />
          <meshStandardMaterial color="#f4fbff" emissive="#e8f7ff" emissiveIntensity={3} />
        </mesh>
      </group>
    )
  }

  if (product.visual === 'lightbar') {
    return (
      <group rotation={[-0.08, 0.2, 0]}>
        <RoundedBox args={[2.4, 0.5, 0.32]} radius={0.1} smoothness={4} castShadow>
          <meshStandardMaterial color="#191c1e" metalness={0.75} roughness={0.35} />
        </RoundedBox>
        <RoundedBox args={[2.12, 0.3, 0.04]} radius={0.05} smoothness={4} position={[0, 0, 0.18]}>
          <meshStandardMaterial color="#f3fbff" emissive="#e9f7ff" emissiveIntensity={2.4} roughness={0.18} />
        </RoundedBox>
        {Array.from({ length: 12 }, (_, index) => (
          <mesh key={index} position={[-0.91 + index * 0.165, 0, 0.207]}>
            <circleGeometry args={[0.045, 16]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        ))}
      </group>
    )
  }

  if (product.visual === 'seat') {
    return (
      <group rotation={[-0.08, -0.14, 0]} position={[0, 0.05, 0]} scale={0.9}>
        <group position={[-0.5, 0, 0]} rotation={[0, 0.18, 0]}>
          <Seat accent={accent} />
        </group>
        <group position={[0.5, 0, -0.18]} rotation={[0, -0.18, 0]}>
          <Seat accent={accent} />
        </group>
      </group>
    )
  }

  return (
    <group rotation={[0.05, -0.25, -0.12]}>
      <mesh castShadow>
        <torusGeometry args={[0.72, 0.085, 18, 72]} />
        <meshStandardMaterial {...alcantara} />
      </mesh>
      <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.23, 0.23, 0.12, 32]} />
        <meshStandardMaterial color="#24282a" metalness={0.7} roughness={0.35} />
      </mesh>
      {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, index) => (
        <mesh key={angle} position={[Math.sin(angle) * 0.34, Math.cos(angle) * 0.34, 0.02]} rotation={[0, 0, -angle]} castShadow>
          <boxGeometry args={[0.13, 0.58, 0.08]} />
          <meshStandardMaterial color={index === 0 ? '#c6ff2e' : '#292d30'} metalness={0.75} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.03, 24]} />
        <meshStandardMaterial color="#c6ff2e" />
      </mesh>
    </group>
  )
}

interface ProductSceneProps {
  product: Product
  finish?: string
}

export function ProductScene({ product, finish = product.finishes[0] }: ProductSceneProps) {
  return (
    <Canvas className="product-canvas" frameloop="demand" dpr={[1, 1.5]} camera={{ position: [0, 0, 5.3], fov: 36 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 5]} intensity={3.4} castShadow />
      <directionalLight position={[-4, -1, 3]} intensity={1.8} color="#c6ff2e" />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={3} color="#ffffff" scale={[4, 4, 1]} position={[0, 4, 3]} rotation={[Math.PI / 3, 0, 0]} />
        <Lightformer form="rect" intensity={2} color="#c6ff2e" scale={[2, 3, 1]} position={[-4, 0, 2]} rotation={[0, Math.PI / 2, 0]} />
      </Environment>
      <ProductModel product={product} finish={finish} />
      <ContactShadows position={[0, -1.25, 0]} opacity={0.45} scale={5} blur={2.3} far={3.5} frames={1} />
    </Canvas>
  )
}
