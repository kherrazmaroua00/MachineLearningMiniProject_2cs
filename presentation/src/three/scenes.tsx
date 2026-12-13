import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import Molecule3D from './Molecule3D'
import {
  CLUSTER_COLORS, FUNNEL, PURITY, SIDECHECK, V2METRICS, roundSprite,
  useEnrich, useMolecules, useRules, useSpace,
} from './data'

export type SceneState = {
  stage: number
  morph: number
  isolate: number | null
  overlay: boolean
  kinaseOnly: boolean
  setHover: (h: { x: number; y: number; text: string } | null) => void
}

const COBALT = '#1E40AF'
const MOSS = '#059669'
const AMBER = '#D97706'

/* ------------------------------------------------------------------ dust */
export function Dust({ count = 420, color = '#60A5FA', radius = 14 }) {
  const ref = useRef<THREE.Points>(null)
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const a = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = radius * (0.35 + 0.65 * Math.random())
      const th = Math.random() * Math.PI * 2
      const ph = Math.acos(2 * Math.random() - 1)
      a[i * 3] = r * Math.sin(ph) * Math.cos(th)
      a[i * 3 + 1] = r * Math.cos(ph) * 0.5
      a[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th)
    }
    g.setAttribute('position', new THREE.BufferAttribute(a, 3))
    return g
  }, [count, radius])
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.012
  })
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial map={roundSprite()} alphaTest={0.2} size={0.07} color={color} transparent opacity={0.55} sizeAttenuation depthWrite={false} />
    </points>
  )
}

/* ------------------------------------------------------------------- hero */
export function HeroScene() {
  const mols = useMolecules()
  if (!mols) return null
  return (
    <group>
      <Molecule3D mol={mols.imatinib} scale={3.4} spin={0.14} wire tint={undefined} position={[0, 0.2, 0]} />
      <Dust />
    </group>
  )
}

/* ------------------------------------------------------------------- bits */
export function BitsScene() {
  const ref = useRef<THREE.InstancedMesh>(null)
  const N = 32 * 18
  const data = useMemo(
    () => new Array(N).fill(0).map((_, i) => ({ x: (i % 32) - 15.5, y: Math.floor(i / 32) - 8.5, on: Math.random() < 0.08, ph: Math.random() * 6.28 })),
    [N],
  )
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const colA = useMemo(() => new THREE.Color(COBALT), [])
  const colB = useMemo(() => new THREE.Color('#C7D7F5'), [])
  useFrame(({ clock }) => {
    const m = ref.current
    if (!m) return
    const t = clock.elapsedTime
    data.forEach((d, i) => {
      const wave = Math.sin(t * 0.9 + d.x * 0.22 + d.y * 0.17 + d.ph)
      const lit = d.on ? 1 : wave > 0.93 ? 1 : 0
      dummy.position.set(d.x * 0.46, d.y * 0.46, lit ? 0.22 : 0)
      const s = lit ? 0.33 : 0.17
      dummy.scale.set(s, s, lit ? 0.33 : 0.08)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
      m.setColorAt(i, lit ? colA : colB)
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  })
  return (
    <group rotation={[0, -0.35, 0]} position={[0, 0, 0]} scale={0.58}>
      <instancedMesh ref={ref} args={[undefined, undefined, N]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.4} metalness={0.05} />
      </instancedMesh>
    </group>
  )
}

/* --------------------------------------------------------------- pipeline */
const STAGES = [
  { label: '1 · Standardise', color: COBALT, before: 'std_before', after: 'std_after' },
  { label: '2 · Deduplicate', color: MOSS, before: 'dedup_before', after: 'dedup_after' },
  { label: '3 · Protect', color: AMBER, before: 'protect_before', after: 'protect_after' },
]

/** Before / after conformers for the active preprocessing pass. */
export function PipelineScene({ state }: { state: SceneState }) {
  const mols = useMolecules()
  const stage = Math.max(0, Math.min(2, state.stage))
  const st = STAGES[stage]
  const g = useRef<THREE.Group>(null)
  const fade = useRef(0)
  useEffect(() => { fade.current = 0 }, [stage])
  useFrame((_, dt) => {
    fade.current = Math.min(1, fade.current + dt * 1.6)
    if (g.current) {
      g.current.scale.setScalar(0.92 + 0.08 * fade.current)
      g.current.position.y = (1 - fade.current) * -0.4
    }
  })
  if (!mols) return null
  const before = mols[st.before]
  const after = mols[st.after]
  return (
    <group ref={g}>
      <group key={`b${stage}`} position={[-2.6, 0.4, 0]}>
        <Molecule3D mol={before} scale={1.75} spin={0.2} />
        <Html center position={[0, -2.5, 0]} style={{ pointerEvents: 'none' }}>
          <div className="w-[230px] text-center">
            <div className="text-[13px] uppercase tracking-[0.18em] text-navy/45">before</div>
            <div className="text-[15px] leading-tight text-navy/80">{before.label}</div>
            <div className="mt-1 font-mono text-[14px]" style={{ color: st.color }}>{before.formula}</div>
          </div>
        </Html>
      </group>

      <Html center position={[0, 0.4, 0]} style={{ pointerEvents: 'none' }}>
        <div className="font-display text-[34px]" style={{ color: st.color }}>⟶</div>
      </Html>

      <group key={`a${stage}`} position={[2.6, 0.4, 0]}>
        <Molecule3D mol={after} scale={1.75} spin={0.2} />
        <Html center position={[0, -2.5, 0]} style={{ pointerEvents: 'none' }}>
          <div className="w-[230px] text-center">
            <div className="text-[13px] uppercase tracking-[0.18em]" style={{ color: st.color }}>after</div>
            <div className="text-[15px] leading-tight text-navy/80">{after.label}</div>
            <div className="mt-1 font-mono text-[14px]" style={{ color: st.color }}>{after.formula}</div>
          </div>
        </Html>
      </group>

      <Html center position={[0, 3.0, 0]} style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap font-display text-[20px]" style={{ color: st.color }}>{st.label}</div>
      </Html>
      <Dust count={180} color={st.color} radius={9} />
    </group>
  )
}

/* ------------------------------------------------------- point-cloud base */
function CloudPoints({
  morph, isolate, mode, onHover,
}: {
  morph: number
  isolate: number | null
  mode: 'cluster' | 'potency'
  onHover?: (i: number | null, e?: ThreeEvent<PointerEvent>) => void
}) {
  const space = useSpace()
  const ref = useRef<THREE.Points>(null)
  const cur = useRef(morph)

  const geo = useMemo(() => {
    if (!space) return null
    const n = space.t.length
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(n * 3)
    const col = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      pos[i * 3] = space.t[i][0] * 5
      pos[i * 3 + 1] = space.t[i][1] * 5
      pos[i * 3 + 2] = space.t[i][2] * 5
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    return g
  }, [space])

  useEffect(() => {
    if (!space || !geo) return
    const col = geo.getAttribute('color') as THREE.BufferAttribute
    const c = new THREE.Color()
    const yMin = Math.min(...space.y)
    const yMax = Math.max(...space.y)
    for (let i = 0; i < space.c.length; i++) {
      if (mode === 'potency') {
        const t = (space.y[i] - yMin) / (yMax - yMin || 1)
        c.set(new THREE.Color('#9CC2F0').lerp(new THREE.Color('#065F46'), Math.pow(t, 0.8)))
      } else if (isolate === null || isolate === space.c[i]) {
        c.set(CLUSTER_COLORS[space.c[i] % CLUSTER_COLORS.length])
      } else {
        c.set('#D8DEE9')
      }
      col.setXYZ(i, c.r, c.g, c.b)
    }
    col.needsUpdate = true
  }, [space, geo, isolate, mode])

  useFrame((_, dt) => {
    if (!space || !geo) return
    cur.current += (morph - cur.current) * Math.min(1, dt * 2.4)
    const m = cur.current
    const pos = geo.getAttribute('position') as THREE.BufferAttribute
    for (let i = 0; i < space.t.length; i++) {
      const t = space.t[i]
      const p = space.p[i]
      pos.setXYZ(i, (p[0] * m + t[0] * (1 - m)) * 5, (p[1] * m + t[1] * (1 - m)) * 5, (p[2] * m + t[2] * (1 - m)) * 5)
    }
    pos.needsUpdate = true
    if (ref.current) ref.current.rotation.y += dt * 0.045
  })

  if (!geo) return null
  return (
    <points
      ref={ref}
      geometry={geo}
      onPointerMove={onHover ? (e) => { e.stopPropagation(); onHover(e.index ?? null, e) } : undefined}
      onPointerOut={onHover ? () => onHover(null) : undefined}
    >
      <pointsMaterial map={roundSprite()} alphaTest={0.25} size={0.14} vertexColors sizeAttenuation transparent opacity={0.95} depthWrite={false} />
    </points>
  )
}

export function MorphScene({ state }: { state: SceneState }) {
  return (
    <group>
      <CloudPoints morph={state.morph} isolate={null} mode="cluster" />
    </group>
  )
}
export function CloudScene({ state }: { state: SceneState }) {
  return <CloudPoints morph={0} isolate={state.isolate} mode="cluster" />
}
export function HdbscanScene() {
  return <CloudPoints morph={0} isolate={null} mode="potency" />
}

/* ------------------------------------------------------------------- bars */
export function BarsScene({ slide }: { slide: string }) {
  const enrich = useEnrich()
  const bars = useMemo(() => {
    if (slide === 'purity') return PURITY.map((b) => ({ label: b.label, v: b.v, max: 100, suffix: '%' }))
    if (slide === 'side-check') return SIDECHECK.map((b) => ({ label: b.label, v: b.v, max: 0.9, suffix: '' }))
    if (slide === 'model1-v2') return V2METRICS.map((b) => ({ label: b.label, v: b.v, max: 0.75, suffix: '' }))
    return (enrich?.bars ?? []).map((b) => ({ label: b.label.replace('Family ', 'f'), v: b.fold, max: 60, suffix: '×' }))
  }, [slide, enrich])

  const g = useRef<THREE.Group>(null)
  const grow = useRef(0)
  useEffect(() => { grow.current = 0 }, [slide])
  useFrame(({ clock }, dt) => {
    grow.current = Math.min(1, grow.current + dt * 0.9)
    if (g.current) g.current.rotation.y = -0.28 + Math.sin(clock.elapsedTime * 0.16) * 0.13
  })

  const n = Math.max(1, bars.length)
  return (
    <group ref={g} position={[0, -1.6, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[n * 1.25 + 2, 6]} />
        <meshStandardMaterial color="#DCE5F7" roughness={0.9} transparent opacity={0.55} />
      </mesh>
      {bars.map((b, i) => {
        const h = (b.v / b.max) * 4.2
        const x = (i - (n - 1) / 2) * 1.15
        const tone = b.v / b.max > 0.75 ? MOSS : b.v / b.max > 0.4 ? COBALT : AMBER
        return (
          <group key={b.label} position={[x, 0, 0]}>
            <Bar h={h} color={tone} grow={grow} />
            <Html center position={[0, -0.55, 0.45]} style={{ pointerEvents: 'none' }}>
              <div className="w-[112px] text-center text-[12px] leading-tight text-navy/75">{b.label}</div>
            </Html>
            <Html center position={[0, h + 0.38, 0]} style={{ pointerEvents: 'none' }}>
              <div className="font-display text-[17px]" style={{ color: tone }}>
                {b.suffix === '' ? b.v.toFixed(3) : b.v + b.suffix}
              </div>
            </Html>
          </group>
        )
      })}
    </group>
  )
}

function Bar({ h, color, grow }: { h: number; color: string; grow: React.MutableRefObject<number> }) {
  const m = useRef<THREE.Mesh>(null)
  useFrame(() => {
    if (!m.current) return
    const s = Math.max(0.001, grow.current)
    m.current.scale.y = s
    m.current.position.y = (h * s) / 2
  })
  return (
    <mesh ref={m}>
      <boxGeometry args={[0.62, h, 0.62]} />
      <meshStandardMaterial color={color} roughness={0.3} metalness={0.12} />
    </mesh>
  )
}

/* ------------------------------------------------------------------ rules */
export function RulesScene({ state }: { state: SceneState }) {
  const rules = useRules()
  const g = useRef<THREE.Group>(null)
  const geo = useMemo(() => {
    if (!rules) return null
    const n = rules.pts.length
    const bg = new THREE.BufferGeometry()
    const pos = new Float32Array(n * 3)
    const col = new Float32Array(n * 3)
    const c = new THREE.Color()
    rules.pts.forEach((p, i) => {
      const x = (Math.log10(p[0]) - Math.log10(5)) / (Math.log10(30) - Math.log10(5)) // support 5–30%
      const y = (Math.log10(p[1]) - Math.log10(2)) / (Math.log10(16) - Math.log10(2)) // lift 2–16
      pos[i * 3] = (x - 0.5) * 11
      pos[i * 3 + 1] = (y - 0.5) * 6.2
      pos[i * 3 + 2] = (p[2] ? 0.9 : -0.9) + (Math.random() - 0.5) * 0.5
      c.set(p[2] ? MOSS : COBALT)
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b
    })
    bg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    bg.setAttribute('color', new THREE.BufferAttribute(col, 3))
    return bg
  }, [rules])

  useEffect(() => {
    if (!geo || !rules) return
    const col = geo.getAttribute('color') as THREE.BufferAttribute
    const c = new THREE.Color()
    rules.pts.forEach((p, i) => {
      c.set(state.kinaseOnly && !p[2] ? '#DBE2EE' : p[2] ? MOSS : COBALT)
      col.setXYZ(i, c.r, c.g, c.b)
    })
    col.needsUpdate = true
  }, [geo, rules, state.kinaseOnly])

  useFrame(({ clock }) => {
    if (g.current) g.current.rotation.y = -0.16 + Math.sin(clock.elapsedTime * 0.14) * 0.12
  })

  if (!geo || !rules) return null
  return (
    <group ref={g} position={[-0.6, 0.3, 0]} scale={0.8}>
      {/* lift = 3 threshold plane */}
      <mesh position={[0, ((Math.log10(3) - Math.log10(2)) / (Math.log10(16) - Math.log10(2)) - 0.5) * 6.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[11.4, 3.2]} />
        <meshBasicMaterial color={AMBER} transparent opacity={0.1} side={THREE.DoubleSide} />
      </mesh>
      <gridHelper args={[11.4, 10, '#C9D6EE', '#E3EAF7']} position={[0, -3.2, 0]} />
      <points
        geometry={geo}
        onPointerMove={(e) => {
          e.stopPropagation()
          const i = e.index
          if (i == null) return
          const p = rules.pts[i]
          state.setHover({ x: e.clientX, y: e.clientY, text: `support ${p[0].toFixed(1)}% · lift ${p[1].toFixed(1)} · ${p[2] ? 'kinase target' : 'other biology'}` })
        }}
        onPointerOut={() => state.setHover(null)}
      >
        <pointsMaterial map={roundSprite()} alphaTest={0.25} size={0.22} vertexColors sizeAttenuation transparent depthWrite={false} />
      </points>
      <Html center position={[0, -3.6, 0]} style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap text-[12px] text-navy/60">support inside the family →</div>
      </Html>
      <Html center position={[-6.1, 0, 0]} style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap text-[12px] text-navy/60">lift ↑</div>
      </Html>
    </group>
  )
}

/* ----------------------------------------------------------------- funnel */
export function FunnelScene() {
  const g = useRef<THREE.Group>(null)
  const t0 = useRef(0)
  useFrame(({ clock }, dt) => {
    t0.current += dt
    if (g.current) g.current.rotation.y = Math.sin(clock.elapsedTime * 0.2) * 0.3
  })
  return (
    <group ref={g} position={[-1.5, 1.9, 0]} scale={0.82}>
      {FUNNEL.map((f, i) => {
        const r = 0.6 + (f.v / 500) * 2.4
        const col = i === FUNNEL.length - 1 ? AMBER : i === FUNNEL.length - 2 ? MOSS : COBALT
        return (
          <group key={f.label} position={[0, -i * 1.0, 0]}>
            <mesh rotation={[0, 0, 0]}>
              <cylinderGeometry args={[r, r * 0.92, 0.3, 48]} />
              <meshPhysicalMaterial color={col} roughness={0.25} metalness={0.1} transparent opacity={0.85} />
            </mesh>
            <Html center position={[r + 0.95, 0.1, 0]} style={{ pointerEvents: 'none' }}>
              <div className="font-display text-[26px] leading-none" style={{ color: col }}>{f.v}</div>
            </Html>
          </group>
        )
      })}
    </group>
  )
}

/* ------------------------------------------------------------------- lead */
export function LeadScene({ state }: { state: SceneState }) {
  const mols = useMolecules()
  const g = useRef<THREE.Group>(null)
  const sep = useRef(1)
  useFrame((_, dt) => {
    const target = state.overlay ? 0 : 1
    sep.current += (target - sep.current) * Math.min(1, dt * 2.2)
    if (g.current) {
      g.current.children[0].position.x = -1.75 * sep.current
      g.current.children[1].position.x = 1.75 * sep.current
    }
  })
  if (!mols) return null
  return (
    <group ref={g} position={[-0.5, 0.2, 0]}>
      <group position={[-1.75, 0, 0]}>
        <Molecule3D mol={mols.candidate} scale={1.65} spin={0.22} tint={state.overlay ? AMBER : undefined} />
        <Html center position={[0, -2.5, 0]} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-full bg-amber2/10 px-3 py-1 text-[13px] font-semibold text-amber2">CHEMBL1969879 · untested on JAK3</div>
        </Html>
      </group>
      <group position={[1.75, 0, 0]}>
        <Molecule3D mol={mols.tofacitinib} scale={1.65} spin={0.22} tint={state.overlay ? MOSS : undefined} />
        <Html center position={[0, -2.5, 0]} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-full bg-moss/10 px-3 py-1 text-[13px] font-semibold text-moss">Tofacitinib · potent on JAK3</div>
        </Html>
      </group>
    </group>
  )
}

/* ----------------------------------------------------------------- matrix */
const MODELS = [
  { label: 'Ward', color: COBALT },
  { label: 'HDBSCAN + kNN', color: MOSS },
  { label: 'Global rules', color: '#2563EB' },
  { label: 'Family rules', color: AMBER },
]
const JOBS = [
  { label: 'Navigate chemistry', cells: [1, 0.35, 0, 0] },
  { label: 'Find the nearest drug', cells: [0.3, 1, 0, 0.2] },
  { label: 'Predict potency', cells: [0, 0, 1, 0.6] },
  { label: 'Explain and propose', cells: [0.25, 0, 0.45, 1] },
]

/** Which model answers which question — height and colour show fitness, not a measured quantity. */
export function MatrixScene() {
  const g = useRef<THREE.Group>(null)
  const grow = useRef(0)
  useFrame(({ clock }, dt) => {
    grow.current = Math.min(1, grow.current + dt * 0.8)
    if (g.current) g.current.rotation.y = Math.sin(clock.elapsedTime * 0.15) * 0.05
  })
  return (
    <group ref={g} position={[1.0, -0.6, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <planeGeometry args={[7.6, 7.6]} />
        <meshStandardMaterial color="#DCE5F7" roughness={0.9} transparent opacity={0.5} />
      </mesh>
      {JOBS.map((job, r) =>
        job.cells.map((v, c) => (
          <Cell key={`${r}-${c}`} x={(c - 1.5) * 1.7} z={(r - 1.5) * 1.7} v={v} color={MODELS[c].color} grow={grow} />
        )),
      )}
      {MODELS.map((m, c) => (
        <Html key={m.label} center position={[(c - 1.5) * 1.7, 0.1, 4.6]} style={{ pointerEvents: 'none' }}>
          <div className="w-[140px] text-center font-display text-[17px]" style={{ color: m.color }}>{m.label}</div>
        </Html>
      ))}
      {JOBS.map((job, r) => (
        <Html key={job.label} center position={[-4.6, 0.1, (r - 1.5) * 1.7]} style={{ pointerEvents: 'none' }}>
          <div className="w-[155px] text-right text-[16px] leading-tight text-navy/80">{job.label}</div>
        </Html>
      ))}
    </group>
  )
}

function Cell({ x, z, v, color, grow }: { x: number; z: number; v: number; color: string; grow: React.MutableRefObject<number> }) {
  const m = useRef<THREE.Mesh>(null)
  const h = 0.12 + v * 1.5
  useFrame(() => {
    if (!m.current) return
    const s = Math.max(0.001, grow.current)
    m.current.scale.y = s
    m.current.position.y = (h * s) / 2
  })
  return (
    <group position={[x, 0, z]}>
      <mesh ref={m}>
        <boxGeometry args={[1.25, h, 1.25]} />
        <meshPhysicalMaterial color={v > 0.6 ? color : '#C8D4EA'} roughness={0.25} metalness={0.1} transparent opacity={v > 0.6 ? 0.95 : 0.45} />
      </mesh>
      {v > 0.9 && (
        <Html center position={[0, h + 0.42, 0]} style={{ pointerEvents: 'none' }}>
          <div className="text-[22px] font-bold" style={{ color }}>✓</div>
        </Html>
      )}
    </group>
  )
}

/* ---------------------------------------------------------------- closing */
export function ClosingScene() {
  const mols = useMolecules()
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % 3), 5200)
    return () => clearInterval(t)
  }, [])
  if (!mols) return null
  const key = (['imatinib', 'tofacitinib', 'candidate'] as const)[i]
  return (
    <group>
      <Molecule3D key={key} mol={mols[key]} scale={2.6} spin={0.2} wire />
      <Dust count={520} />
    </group>
  )
}
