import { useCallback, useEffect, useMemo, useState } from 'react'
import { SLIDES } from './data/slides'
import Overlay from './components/Overlay'
import { ActRail, Dock, Overview } from './components/HUD'
import Stage3D from './three/Stage3D'
import { CLUSTER_COLORS, useSpace } from './three/data'

export default function App() {
  const [index, setIndex] = useState(0)
  const [overview, setOverview] = useState(false)
  const [resetKey, setResetKey] = useState(0)
  const [morph, setMorph] = useState(1)
  const [stage, setStage] = useState(0)
  const [isolate, setIsolate] = useState<number | null>(null)
  const [overlayMol, setOverlayMol] = useState(false)
  const [kinaseOnly, setKinaseOnly] = useState(false)
  const [hover, setHover] = useState<{ x: number; y: number; text: string } | null>(null)
  const space = useSpace()

  const slide = SLIDES[index]
  const dark = !!slide.dark
  const side = slide.side ?? 'left'

  const go = useCallback((i: number) => {
    setIndex(Math.max(0, Math.min(SLIDES.length - 1, i)))
    setHover(null)
  }, [])
  const step = useCallback((d: number) => {
    setIndex((v) => Math.max(0, Math.min(SLIDES.length - 1, v + d)))
    setHover(null)
  }, [])

  // slide-local interaction defaults
  useEffect(() => {
    setIsolate(null)
    setOverlayMol(false)
    setKinaseOnly(false)
    setStage(0)
    if (slide.scene === 'morph') {
      setMorph(1)
      const t = setTimeout(() => setMorph(0), 1500)
      return () => clearTimeout(t)
    }
    setMorph(0)
    return undefined
  }, [index, slide.scene])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key
      if (k === 'ArrowRight' || k === ' ' || k === 'PageDown') { e.preventDefault(); step(1) }
      else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); step(-1) }
      else if (k === 'g' || k === 'G') setOverview((v) => !v)
      else if (k === 'r' || k === 'R') setResetKey((v) => v + 1)
      else if (k === 'f' || k === 'F') {
        if (slide.scene === 'rules') setKinaseOnly((v) => !v)
        else document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
      } else if (k === 'o' || k === 'O') setOverlayMol((v) => !v)
      else if (k === 'm' || k === 'M') setMorph((v) => (v > 0.5 ? 0 : 1))
      else if (k === '1' || k === '2' || k === '3') setStage(parseInt(k, 10) - 1)
      else if (k === 'Escape') setOverview(false)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [step, slide.scene])

  const state = useMemo(
    () => ({ stage, morph, isolate, overlay: overlayMol, kinaseOnly, setHover }),
    [stage, morph, isolate, overlayMol, kinaseOnly],
  )

  const orbit = ['morph', 'cloud', 'hdbscan', 'lead', 'bars', 'hero', 'closing'].includes(slide.scene)

  return (
    <div className={`stage ${dark ? 'bg-navy' : 'bg-paper'}`}>
      <Stage3D
        scene={slide.scene}
        slide={slide.id}
        side={side}
        dark={dark}
        state={state}
        resetKey={resetKey}
        orbit={orbit}
      />

      <Overlay slide={slide} index={index} total={SLIDES.length} stage={stage} onStage={setStage} />
      <ActRail slide={slide} dark={dark} />

      {/* --- per-slide interactive controls ------------------------------- */}
      {slide.scene === 'morph' && (
        <div className="absolute bottom-[96px] left-1/2 z-30 w-[min(520px,70vw)] -translate-x-1/2 rounded-2xl glass px-5 py-4 shadow-card ring-1 ring-navy/10">
          <div className="mb-2 flex items-baseline justify-between text-[13px]">
            <span className="font-semibold text-moss">Tanimoto kernel space</span>
            <span className="font-display text-[22px] text-navy">
              ρ ≈ {(0.84 * (1 - morph) + 0.27 * morph).toFixed(2)}
            </span>
            <span className="font-semibold text-amber2">PCA space</span>
          </div>
          <input
            type="range" min={0} max={1} step={0.01} value={morph}
            onChange={(e) => setMorph(parseFloat(e.target.value))}
            className="w-full accent-cobalt"
          />
          <div className="mt-1 text-[11px] uppercase tracking-[0.18em] text-navy/45">
            live demo: {space ? `${space.n.toLocaleString()} ChEMBL kinase-assay compounds · ρ ${space.rho.pca100} → ${space.rho.kernel}` : 'loading…'}
          </div>
        </div>
      )}

      {slide.scene === 'cloud' && space && (
        <div className="absolute bottom-[96px] left-1/2 z-30 flex w-[min(760px,86vw)] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-2xl glass px-4 py-3 shadow-card ring-1 ring-navy/10">
          {space.sizes.map((n, i) => (
            <button
              key={i}
              onClick={() => setIsolate(isolate === i ? null : i)}
              className={`flex items-center gap-[6px] rounded-full px-3 py-1 text-[12px] transition ${
                isolate === i ? 'bg-navy text-white' : 'bg-navy/5 text-navy/75 hover:bg-navy/10'
              }`}
            >
              <span className="h-[9px] w-[9px] rounded-full" style={{ background: CLUSTER_COLORS[i % 12] }} />
              f{i} · {n}
            </button>
          ))}
          <span className="ml-1 text-[11px] uppercase tracking-[0.16em] text-navy/40">live Ward run, k = 12</span>
        </div>
      )}

      {slide.scene === 'rules' && (
        <div className="absolute bottom-[96px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-2xl glass px-4 py-3 text-[12px] shadow-card ring-1 ring-navy/10">
          <span className="flex items-center gap-2"><span className="h-[9px] w-[9px] rounded-full bg-moss" />kinase target</span>
          <span className="flex items-center gap-2"><span className="h-[9px] w-[9px] rounded-full bg-cobalt" />other biology</span>
          <button
            onClick={() => setKinaseOnly((v) => !v)}
            className={`rounded-full px-3 py-1 transition ${kinaseOnly ? 'bg-navy text-white' : 'bg-navy/5 text-navy/75 hover:bg-navy/10'}`}
          >
            {kinaseOnly ? 'showing kinase rules' : 'filter kinase rules (F)'}
          </button>
        </div>
      )}

      {slide.scene === 'lead' && (
        <div className="absolute bottom-[96px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-2xl glass px-4 py-3 text-[12px] shadow-card ring-1 ring-navy/10">
          <button
            onClick={() => setOverlayMol((v) => !v)}
            className={`rounded-full px-3 py-1 transition ${overlayMol ? 'bg-navy text-white' : 'bg-navy/5 text-navy/75 hover:bg-navy/10'}`}
          >
            {overlayMol ? 'separate the two molecules' : 'superimpose them (O)'}
          </button>
          <span className="text-navy/55">RDKit MMFF94 conformers · Tanimoto 0.80</span>
        </div>
      )}

      {hover && (
        <div
          className="pointer-events-none absolute z-40 rounded-lg bg-navy px-3 py-2 text-[12px] text-white shadow-card"
          style={{ left: hover.x + 14, top: hover.y + 14 }}
        >
          {hover.text}
        </div>
      )}

      <Dock
        index={index}
        dark={dark}
        onGo={go}
        onPrev={() => step(-1)}
        onNext={() => step(1)}
        onOverview={() => setOverview(true)}
        onReset={() => setResetKey((v) => v + 1)}
        hint={slide.hint}
      />

      {overview && <Overview index={index} onGo={go} onClose={() => setOverview(false)} />}
    </div>
  )
}
