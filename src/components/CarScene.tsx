import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { DRACOLoader, GLTFLoader } from 'three-stdlib'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import * as THREE from 'three'

const MODEL_URL = `${import.meta.env.BASE_URL}models/cartunez-bmw/bmw-m6-gt3.glb`

export type CameraView = 'front' | 'profile' | 'rear' | 'three-quarter'
export type RimFinish = 'original' | 'silver' | 'graphite' | 'bronze'
export type StudioMode = 'midnight' | 'day'

interface CarSceneProps {
  view: CameraView
  rimFinish: RimFinish
  studio: StudioMode
  autoRotate: boolean
  resetSignal: number
  onReady: () => void
}

const rimColors: Record<Exclude<RimFinish, 'original'>, string> = {
  silver: '#b7bdc5',
  graphite: '#30343a',
  bronze: '#ae8154',
}

function BMWModel({ rimFinish, studio, onReady }: Pick<CarSceneProps, 'rimFinish' | 'studio' | 'onReady'>) {
  const gl = useThree((state) => state.gl)
  const invalidate = useThree((state) => state.invalidate)
  const gltf = useLoader(GLTFLoader, MODEL_URL, (loader) => {
    loader.setDRACOLoader(new DRACOLoader().setDecoderPath(`${import.meta.env.BASE_URL}draco/`).setWorkerLimit(1))
  })

  const model = useMemo(() => {
    const scene = gltf.scene.clone(true)
    const rims: { material: THREE.MeshStandardMaterial; original: THREE.Color }[] = []
    const bounds = new THREE.Box3()
    scene.updateMatrixWorld(true)

    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      const sourceMaterials = Array.isArray(object.material) ? object.material : [object.material]
      const objectMaterials = sourceMaterials.map((material) => {
        if (material.name === 'material_18' && material instanceof THREE.MeshStandardMaterial) {
          const clone = material.clone()
          rims.push({ material: clone, original: clone.color.clone() })
          return clone
        }
        return material
      })

      object.material = Array.isArray(object.material) ? objectMaterials : objectMaterials[0]

      if (sourceMaterials.some((material) => material.name === 'floor' || material.name === 'carshadow')) {
        object.visible = false
        return
      }

      object.castShadow = true
      object.receiveShadow = true
      bounds.union(new THREE.Box3().setFromObject(object))

      for (const material of objectMaterials) {
        for (const value of Object.values(material)) {
          if (value instanceof THREE.Texture) value.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
        }
      }
    })

    const size = bounds.getSize(new THREE.Vector3())
    const center = bounds.getCenter(new THREE.Vector3())
    const scale = 4.6 / Math.max(size.x, size.z)
    scene.position.sub(new THREE.Vector3(center.x, bounds.min.y, center.z))

    const group = new THREE.Group()
    group.add(scene)
    group.scale.setScalar(scale)
    group.rotation.y = Math.PI
    return { group, rims }
  }, [gl, gltf.scene])

  useEffect(() => {
    for (const rim of model.rims) {
      if (rimFinish === 'original') rim.material.color.copy(rim.original)
      else rim.material.color.set(rimColors[rimFinish])
      rim.material.roughness = 0.24
      rim.material.metalness = 0.92
    }
    invalidate()
  }, [invalidate, model, rimFinish])

  useEffect(() => {
    onReady()
  }, [onReady])

  return (
    <>
      <primitive object={model.group} dispose={null} />
      <ContactShadows position={[0, 0.012, 0]} opacity={studio === 'day' ? 0.42 : 0.62} scale={8} blur={2.5} far={2.4} resolution={512} frames={1} color="#03060b" />
    </>
  )
}

function Studio({ mode }: { mode: StudioMode }) {
  const gl = useThree((state) => state.gl)
  const invalidate = useThree((state) => state.invalidate)
  const day = mode === 'day'

  useEffect(() => {
    gl.toneMappingExposure = day ? 1.35 : 1.08
    invalidate()
  }, [day, gl, invalidate])

  return (
    <>
      <color attach="background" args={[day ? '#252c34' : '#07090c']} />
      <fog attach="fog" args={[day ? '#252c34' : '#07090c', 11, 24]} />
      <ambientLight intensity={day ? 1.1 : 0.35} />
      <hemisphereLight args={[day ? '#f4f7ff' : '#b8c9e8', '#15171b', day ? 1.7 : 0.65]} />
      <directionalLight
        position={[4, 7, -4]}
        intensity={day ? 4.2 : 3.2}
        color={day ? '#ffffff' : '#e8efff'}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0003}
      />
      <directionalLight position={[-5, 3, 3]} intensity={day ? 2.4 : 1.7} color={day ? '#ffffff' : '#7695c9'} />
      <spotLight position={[0, 4, 5]} intensity={day ? 12 : 28} angle={0.55} penumbra={1} color="#d91424" />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={day ? 3 : 4} color="#ffffff" scale={[7, 3, 1]} position={[0, 6, -1]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={3} color={day ? '#ffffff' : '#dce7ff'} scale={[4, 2, 1]} position={[-5, 2, 0]} rotation={[0, Math.PI / 2, 0]} />
        <Lightformer form="rect" intensity={day ? 2 : 3.5} color={day ? '#ffffff' : '#d91424'} scale={[3, 4, 1]} position={[5, 2, 1]} rotation={[0, -Math.PI / 2, 0]} />
      </Environment>
      <mesh position={[0, -0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[6.2, 96]} />
        <meshStandardMaterial color={day ? '#3b434d' : '#11151b'} roughness={0.55} metalness={0.28} />
      </mesh>
    </>
  )
}

function AutoRotateFrames({ autoRotate }: { autoRotate: boolean }) {
  const invalidate = useThree((state) => state.invalidate)
  useFrame(() => {
    if (autoRotate) invalidate()
  })
  return null
}

function CameraControls({ view, autoRotate, resetSignal }: Pick<CarSceneProps, 'view' | 'autoRotate' | 'resetSignal'>) {
  const controls = useRef<OrbitControlsImpl>(null)
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const gl = useThree((state) => state.gl)
  const invalidate = useThree((state) => state.invalidate)
  const radius = size.width < 560 ? 7.9 : 6.7

  useEffect(() => {
    const positions: Record<CameraView, [number, number, number]> = {
      front: [0, 1.35, -radius],
      profile: [radius, 1.35, 0],
      rear: [0, 1.45, radius],
      'three-quarter': [radius * 0.68, 1.85, radius * 0.73],
    }
    camera.position.set(...positions[view])
    camera.lookAt(0, 0.65, 0)
    controls.current?.target.set(0, 0.65, 0)
    controls.current?.update()
    gl.domElement.dataset.view = view
    gl.domElement.dataset.camera = camera.position.toArray().map((value) => value.toFixed(2)).join(',')
    invalidate()
  }, [camera, gl, invalidate, radius, resetSignal, view])

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.065}
      rotateSpeed={0.55}
      zoomSpeed={0.65}
      minDistance={5.2}
      maxDistance={10.5}
      minPolarAngle={0.7}
      maxPolarAngle={1.48}
      target={[0, 0.65, 0]}
      autoRotate={autoRotate}
      autoRotateSpeed={0.7}
    />
  )
}

function SceneMetadata({ rimFinish, studio }: Pick<CarSceneProps, 'rimFinish' | 'studio'>) {
  const gl = useThree((state) => state.gl)
  useEffect(() => {
    gl.domElement.dataset.model = 'bmw-m6-gt3'
    gl.domElement.dataset.rim = rimFinish
    gl.domElement.dataset.studio = studio
  }, [gl, rimFinish, studio])
  return null
}

export function CarScene(props: CarSceneProps) {
  return (
    <Canvas
      className="car-canvas"
      frameloop="demand"
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [4.6, 1.85, 4.9], fov: 38, near: 0.1, far: 40 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.outputColorSpace = THREE.SRGBColorSpace
      }}
      aria-label="Interactive BMW M6 GT3 reference study. Drag to rotate the car."
    >
      <Studio mode={props.studio} />
      <Suspense fallback={null}>
        <BMWModel rimFinish={props.rimFinish} studio={props.studio} onReady={props.onReady} />
      </Suspense>
      <AutoRotateFrames autoRotate={props.autoRotate} />
      <CameraControls view={props.view} autoRotate={props.autoRotate} resetSignal={props.resetSignal} />
      <SceneMetadata rimFinish={props.rimFinish} studio={props.studio} />
    </Canvas>
  )
}
