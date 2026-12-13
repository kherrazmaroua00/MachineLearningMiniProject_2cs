import * as THREE from 'three'
import { useEffect, useState } from 'react'

export type MolData = {
  label: string
  smiles: string
  pos: [number, number, number][]
  el: string[]
  bonds: [number, number, number][]
  formula: string
}
export type Space = {
  n: number
  k: number
  rho: { pca100: number; kernel: number; kernel3d: number }
  sizes: number[]
  t: [number, number, number][]
  p: [number, number, number][]
  c: number[]
  y: number[]
}
export type Rules = { n: number; pts: [number, number, number][] }
export type Enrich = { bars: { label: string; fold: number }[] }

export const CPK: Record<string, string> = {
  C: '#64748B', N: '#1E40AF', O: '#B91C1C', S: '#D97706', F: '#059669', Cl: '#059669', Br: '#9A3412',
}
export const CLUSTER_COLORS = [
  '#1E40AF', '#059669', '#D97706', '#0891B2', '#7C3AED', '#BE123C',
  '#15803D', '#2563EB', '#A16207', '#0F766E', '#9333EA', '#B45309',
]

let dotTex: unknown = null
/** A soft round sprite so point clouds do not render as squares. */
export function roundSprite(): THREE.Texture {
  if (dotTex) return dotTex as THREE.Texture
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grd.addColorStop(0, 'rgba(255,255,255,1)')
  grd.addColorStop(0.55, 'rgba(255,255,255,1)')
  grd.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grd
  g.beginPath()
  g.arc(32, 32, 32, 0, Math.PI * 2)
  g.fill()
  const t = new THREE.CanvasTexture(c)
  t.needsUpdate = true
  dotTex = t
  return t
}

const cache: Record<string, unknown> = {}

export function useJSON<T>(url: string): T | null {
  const [data, setData] = useState<T | null>((cache[url] as T) ?? null)
  useEffect(() => {
    if (cache[url]) return
    let alive = true
    fetch(url)
      .then((r) => r.json())
      .then((j) => {
        cache[url] = j
        if (alive) setData(j as T)
      })
      .catch(() => undefined)
    return () => {
      alive = false
    }
  }, [url])
  return data
}

export const useSpace = () => useJSON<Space>('data/space.json')
export const useMolecules = () => useJSON<Record<string, MolData>>('data/molecules.json')
export const useRules = () => useJSON<Rules>('data/rules.json')
export const useEnrich = () => useJSON<Enrich>('data/enrich.json')

/** Real figures lifted from the report and the v6 deck. */
export const PURITY = [
  { label: 'LRRK2', v: 100 }, { label: 'S6K1 · f28', v: 99 }, { label: 'MELK', v: 98 },
  { label: 'PIM3', v: 96 }, { label: 'NIK', v: 95 }, { label: 'S6K1 · f25', v: 89 },
  { label: 'TYK2', v: 75 }, { label: 'HER2', v: 42 },
]
export const SIDECHECK = [
  { label: 'Rule score, per-family', v: 0.617 },
  { label: 'Rule score, global', v: 0.706 },
  { label: 'RF on family rules', v: 0.752 },
  { label: 'RF on global rules', v: 0.791 },
  { label: 'RF on raw chemistry', v: 0.861 },
]
/** v2 enhanced global model, unseen-scaffold evaluation (result.md). */
export const V2METRICS = [
  { label: 'Potent base rate', v: 0.230 },
  { label: 'Balanced accuracy', v: 0.631 },
  { label: 'Recall', v: 0.660 },
  { label: 'ROC-AUC', v: 0.683 },
  { label: 'PR-AUC', v: 0.419 },
  { label: 'Top-10% precision', v: 0.512 },
]

export const FUNNEL = [
  { label: 'kNN similarity hypotheses', v: 500 },
  { label: 'Candidate in a coherent family', v: 331 },
  { label: 'Shared rule with the drug', v: 224 },
  { label: 'Leads after merging', v: 59 },
  { label: 'Tier B — never measured', v: 22 },
]
