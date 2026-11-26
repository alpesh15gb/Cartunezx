import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, Float, Lightformer, OrbitControls } from '@react-three/drei'
import { WheelModel } from './WheelModel'

interface WheelSceneProps {
  color: string
}

export function WheelScene({ color }: WheelSceneProps) {
  return (
    <Canvas
      className="wheel-canvas"
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 5.3], fov: 38 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 5, 5]} intensity={3.2} color="#ffffff" castShadow />
      <directionalLight position={[-4, -2, 3]} intensity={2.2} color="#c6ff2e" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={4} color="#ffffff" scale={[5, 5, 1]} position={[0, 5, 2]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={3} color="#d9e2e6" scale={[4, 2, 1]} position={[-4, 1, 2]} rotation={[0, Math.PI / 2, 0]} />
        <Lightformer form="rect" intensity={2} color="#c6ff2e" scale={[2, 5, 1]} position={[4, 0, 1]} rotation={[0, -Math.PI / 2, 0]} />
      </Environment>
      <Float speed={1.1} rotationIntensity={0.12} floatIntensity={0.22}>
        <WheelModel color={color} animate />
      </Float>
      <ContactShadows position={[0, -1.55, 0]} opacity={0.55} scale={7} blur={2.8} far={4} color="#000000" />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        autoRotate
        autoRotateSpeed={0.55}
        minPolarAngle={Math.PI / 2.8}
        maxPolarAngle={Math.PI / 1.8}
      />
    </Canvas>
  )
}
