import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CPK, type MolData } from './data'

const RADIUS: Record<string, number> = { C: 0.3, N: 0.3, O: 0.3, S: 0.35, F: 0.26, Cl: 0.34, Br: 0.36 }

type Props = {
  mol: MolData
  scale?: number
  spin?: number
  wire?: boolean
  tint?: string
  position?: [number, number, number]
}

/** Ball-and-stick molecule built from RDKit MMFF94 conformer coordinates. */
export default function Molecule3D({ mol, scale = 1, spin = 0.12, wire = false, tint, position = [0, 0, 0] }: Props) {
  const group = useRef<THREE.Group>(null)

  const { centred, radius } = useMemo(() => {
    const c = new THREE.Vector3()
    mol.pos.forEach((p) => c.add(new THREE.Vector3(p[0], p[1], p[2])))
    c.multiplyScalar(1 / mol.pos.length)
    const centred = mol.pos.map((p) => new THREE.Vector3(p[0], p[1], p[2]).sub(c))
    const radius = Math.max(...centred.map((v) => v.length()))
    return { centred, radius }
  }, [mol])

  const k = scale / radius

  const bonds = useMemo(
    () =>
      mol.bonds.map(([a, b, order]) => {
        const va = centred[a].clone().multiplyScalar(k)
        const vb = centred[b].clone().multiplyScalar(k)
        const mid = va.clone().add(vb).multiplyScalar(0.5)
        const dir = vb.clone().sub(va)
        const len = dir.length()
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())
        return { mid, len, quat, order }
      }),
    [centred, k, mol.bonds],
  )

  useFrame((_, dt) => {
    if (group.current) group.current.rotation.y += dt * spin
  })

  const atomScale = wire ? 0.45 : 1

  return (
    <group ref={group} position={position}>
      {centred.map((v, i) => {
        const el = mol.el[i]
        const col = tint ?? CPK[el] ?? '#64748B'
        return (
          <mesh key={`a${i}`} position={v.clone().multiplyScalar(k)}>
            <sphereGeometry args={[(RADIUS[el] ?? 0.3) * k * 1.25 * atomScale, 24, 18]} />
            <meshStandardMaterial
              color={col}
              roughness={0.32}
              metalness={0.08}
              emissive={wire ? new THREE.Color(col) : new THREE.Color('#000000')}
              emissiveIntensity={wire ? 0.45 : 0}
            />
          </mesh>
        )
      })}
      {bonds.map((b, i) => (
        <mesh key={`b${i}`} position={b.mid} quaternion={b.quat}>
          <cylinderGeometry args={[0.055 * k * (wire ? 0.6 : 1), 0.055 * k * (wire ? 0.6 : 1), b.len, 12]} />
          <meshStandardMaterial
            color={tint ?? '#94A3B8'}
            roughness={0.45}
            metalness={0.1}
            emissive={wire ? new THREE.Color(tint ?? '#60A5FA') : new THREE.Color('#000000')}
            emissiveIntensity={wire ? 0.4 : 0}
          />
        </mesh>
      ))}
    </group>
  )
}
