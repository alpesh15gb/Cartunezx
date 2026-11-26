import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'

interface WheelModelProps {
  color?: string
  split?: boolean
  animate?: boolean
}

export function WheelModel({ color = '#73777b', split = false, animate = false }: WheelModelProps) {
  const group = useRef<THREE.Group>(null)
  const spokeCount = split ? 14 : 10

  useFrame((_, delta) => {
    if (animate && group.current) group.current.rotation.z += delta * 0.055
  })

  return (
    <group ref={group} rotation={[0.08, -0.3, -0.12]} scale={1.04}>
      <mesh castShadow receiveShadow>
        <torusGeometry args={[1.08, 0.33, 28, 96]} />
        <meshStandardMaterial color="#111214" roughness={0.82} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0, 0.255]}>
        <torusGeometry args={[1.13, 0.018, 8, 96]} />
        <meshStandardMaterial color="#303236" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0, -0.16]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.94, 0.94, 0.25, 64]} />
        <meshStandardMaterial color="#17191b" roughness={0.42} metalness={0.72} />
      </mesh>
      <mesh position={[0, 0, 0.18]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.76, 0.76, 0.045, 64]} />
        <meshStandardMaterial color="#6c7074" roughness={0.38} metalness={0.9} />
      </mesh>
      {Array.from({ length: 20 }, (_, index) => {
        const angle = (index / 20) * Math.PI * 2
        return (
          <mesh key={index} position={[Math.sin(angle) * 0.58, Math.cos(angle) * 0.58, 0.209]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.008, 10]} />
            <meshBasicMaterial color="#202225" />
          </mesh>
        )
      })}
      <RoundedBox args={[0.22, 0.6, 0.19]} radius={0.055} smoothness={4} position={[0.57, 0.02, 0.25]} castShadow>
        <meshStandardMaterial color="#c6ff2e" roughness={0.32} metalness={0.45} />
      </RoundedBox>
      <mesh position={[0, 0, 0.27]}>
        <torusGeometry args={[0.9, 0.065, 16, 80]} />
        <meshPhysicalMaterial color={color} roughness={0.23} metalness={0.95} clearcoat={0.65} clearcoatRoughness={0.2} />
      </mesh>
      {Array.from({ length: spokeCount }, (_, index) => {
        const angle = (index / spokeCount) * Math.PI * 2
        if (split) {
          return (
            <group key={index} rotation={[0, 0, angle]}>
              <mesh position={[-0.08, 0.5, 0.29]} rotation={[0, 0, -0.13]} castShadow>
                <boxGeometry args={[0.1, 0.72, 0.12]} />
                <meshPhysicalMaterial color={color} roughness={0.24} metalness={0.95} clearcoat={0.5} />
              </mesh>
              <mesh position={[0.1, 0.49, 0.29]} rotation={[0, 0, 0.15]} castShadow>
                <boxGeometry args={[0.095, 0.71, 0.12]} />
                <meshPhysicalMaterial color={color} roughness={0.24} metalness={0.95} clearcoat={0.5} />
              </mesh>
            </group>
          )
        }
        return (
          <mesh key={index} position={[Math.sin(angle) * 0.48, Math.cos(angle) * 0.48, 0.29]} rotation={[0, 0, -angle]} castShadow>
            <boxGeometry args={[0.135, 0.72, 0.13]} />
            <meshPhysicalMaterial color={color} roughness={0.23} metalness={0.95} clearcoat={0.65} clearcoatRoughness={0.18} />
          </mesh>
        )
      })}
      <mesh position={[0, 0, 0.31]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.19, 0.19, 0.16, 32]} />
        <meshPhysicalMaterial color={color} roughness={0.24} metalness={0.95} />
      </mesh>
      <mesh position={[0, 0, 0.405]}>
        <cylinderGeometry args={[0.085, 0.085, 0.018, 32]} />
        <meshStandardMaterial color="#141618" roughness={0.5} metalness={0.5} />
      </mesh>
      {Array.from({ length: 5 }, (_, index) => {
        const angle = (index / 5) * Math.PI * 2
        return (
          <mesh key={index} position={[Math.sin(angle) * 0.135, Math.cos(angle) * 0.135, 0.405]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.024, 0.024, 0.02, 10]} />
            <meshStandardMaterial color="#c8cbcc" metalness={0.9} roughness={0.25} />
          </mesh>
        )
      })}
    </group>
  )
}
