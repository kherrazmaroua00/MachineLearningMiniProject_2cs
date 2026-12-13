import { Suspense, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { SceneId } from '../data/slides'
import {
  BarsScene, BitsScene, CloudScene, ClosingScene, FunnelScene, HdbscanScene,
  HeroScene, LeadScene, MatrixScene, MorphScene, PipelineScene, RulesScene,
  type SceneState,
} from './scenes'

const CAMERAS: Record<SceneId, [number, number, number]> = {
  hero: [0, 0.6, 11],
  bits: [0, 0, 13],
  pipeline: [0, 0.4, 11],
  morph: [0, 0.6, 13.5],
  cloud: [0, 0.6, 13.5],
  hdbscan: [0, 0.6, 13.5],
  bars: [0, 2.2, 11.5],
  rules: [0, 0.4, 11],
  funnel: [0, -0.6, 12],
  lead: [0, 0.4, 10.5],
  matrix: [0, 9.2, 8.4],
  closing: [0, 0.4, 10.5],
}

/** Pushes the camera towards the active scene's framing and keeps the subject
 *  off the side where the text panel sits. */
function CameraRig({ scene, resetKey }: { scene: SceneId; resetKey: number }) {
  const { camera } = useThree()
  const target = useRef(new THREE.Vector3())
  const look = useRef(new THREE.Vector3())
  const last = useRef(-1)

  useFrame((_, dt) => {
    const base = CAMERAS[scene]
    target.current.set(base[0], base[1], base[2])
    look.current.set(0, 0, 0)
    if (last.current !== resetKey) {
      last.current = resetKey
      camera.position.copy(target.current)
    }
    camera.position.lerp(target.current, Math.min(1, dt * 1.8))
    camera.lookAt(look.current)
  })
  return null
}

const SCALES: Record<SceneId, number> = {
  hero: 1, bits: 0.58, pipeline: 0.62, morph: 0.5, cloud: 0.5, hdbscan: 0.5,
  bars: 0.58, rules: 0.6, funnel: 0.68, lead: 0.9, matrix: 0.58, closing: 1,
}

function SceneSwitch({ scene, slide, state }: { scene: SceneId; slide: string; state: SceneState }) {
  switch (scene) {
    case 'hero': return <HeroScene />
    case 'bits': return <BitsScene />
    case 'pipeline': return <PipelineScene state={state} />
    case 'morph': return <MorphScene state={state} />
    case 'cloud': return <CloudScene state={state} />
    case 'hdbscan': return <HdbscanScene />
    case 'bars': return <BarsScene slide={slide} />
    case 'rules': return <RulesScene state={state} />
    case 'funnel': return <FunnelScene />
    case 'lead': return <LeadScene state={state} />
    case 'matrix': return <MatrixScene />
    case 'closing': return <ClosingScene />
  }
}

export default function Stage3D({
  scene, slide, side, dark, state, resetKey, orbit,
}: {
  scene: SceneId
  slide: string
  side: 'left' | 'right' | 'full'
  dark: boolean
  state: SceneState
  resetKey: number
  orbit: boolean
}) {
  return (
    <Canvas
      className="absolute inset-0"
      dpr={[1, 1.6]}
      gl={{ antialias: true, alpha: true }}
      camera={{ fov: 38, position: [0, 0.6, 12] }}
      raycaster={{ params: { Points: { threshold: 0.16 } } as never }}
    >
      <color attach="background" args={[dark ? '#0B1F3A' : '#F6F8FD']} />
      <fog attach="fog" args={[dark ? '#0B1F3A' : '#F6F8FD', 16, 34]} />
      <hemisphereLight args={[dark ? '#2B4C86' : '#FFFFFF', dark ? '#06122A' : '#CBD5E1', dark ? 0.9 : 1.05]} />
      <directionalLight position={[6, 8, 6]} intensity={dark ? 1.1 : 1.5} castShadow={false} />
      <directionalLight position={[-7, 3, -4]} intensity={dark ? 0.6 : 0.5} color={dark ? '#60A5FA' : '#BFD2F2'} />
      <CameraRig scene={scene} resetKey={resetKey} />
      <Suspense fallback={null}>
        <group position={[side === 'left' ? 3.3 : side === 'right' ? -3.3 : 0, 0, 0]} scale={SCALES[scene] * (side === 'full' ? 1.05 : 1)}>
          <SceneSwitch scene={scene} slide={slide} state={state} />
        </group>
      </Suspense>
      {orbit && (
        <OrbitControls
          makeDefault
          enablePan={false}
          enableZoom
          minDistance={5}
          maxDistance={22}
          dampingFactor={0.08}
          target={[side === 'left' ? 3.2 : side === 'right' ? -3.2 : 0, 0, 0]}
        />
      )}
    </Canvas>
  )
}
