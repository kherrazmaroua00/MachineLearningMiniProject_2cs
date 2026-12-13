import { ACTS, SLIDES, type Slide } from '../data/slides'

export function Dock({
  index, dark, onGo, onPrev, onNext, onOverview, onReset, hint,
}: {
  index: number
  dark: boolean
  onGo: (i: number) => void
  onPrev: () => void
  onNext: () => void
  onOverview: () => void
  onReset: () => void
  hint?: string
}) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 pb-5">
      {hint && (
        <div className={`fade-in text-[13px] uppercase tracking-[0.2em] ${dark ? 'text-white/45' : 'text-navy/40'}`}>{hint}</div>
      )}
      <div className={`pointer-events-auto flex h-[50px] items-center gap-3 rounded-full px-4 shadow-card ring-1 ${
        dark ? 'glass-dark ring-white/15' : 'glass ring-navy/10'
      }`}>
        <button onClick={onPrev} className={`px-2 text-[18px] ${dark ? 'text-white/70' : 'text-navy/60'} hover:opacity-70`} aria-label="previous">←</button>
        <div className="flex items-center gap-[5px]">
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              onClick={() => onGo(i)}
              title={s.title}
              className={`h-[7px] rounded-full transition-all ${
                i === index ? 'w-[26px] bg-cobalt' : dark ? 'w-[7px] bg-white/30 hover:bg-white/60' : 'w-[7px] bg-navy/20 hover:bg-navy/45'
              }`}
            />
          ))}
        </div>
        <button onClick={onNext} className={`px-2 text-[18px] ${dark ? 'text-white/70' : 'text-navy/60'} hover:opacity-70`} aria-label="next">→</button>
        <span className={`mx-1 h-5 w-px ${dark ? 'bg-white/20' : 'bg-navy/15'}`} />
        <button onClick={onOverview} className={`text-[13px] uppercase tracking-wider ${dark ? 'text-white/65' : 'text-navy/60'} hover:opacity-70`}>Overview</button>
        <button onClick={onReset} className={`text-[13px] uppercase tracking-wider ${dark ? 'text-white/65' : 'text-navy/60'} hover:opacity-70`}>Reset</button>
        <button
          onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())}
          className={`text-[13px] uppercase tracking-wider ${dark ? 'text-white/65' : 'text-navy/60'} hover:opacity-70`}
        >Full</button>
      </div>
    </div>
  )
}

export function ActRail({ slide, dark }: { slide: Slide; dark: boolean }) {
  return (
    <div className="pointer-events-none absolute left-0 right-0 top-0 z-20 flex items-center justify-between px-[clamp(20px,4vw,52px)] pt-5">
      <div className={`text-[13px] uppercase tracking-[0.28em] ${dark ? 'text-white/45' : 'text-navy/45'}`}>{ACTS[slide.act]}</div>
      <div className={`text-[13px] uppercase tracking-[0.28em] ${dark ? 'text-white/35' : 'text-navy/35'}`}>DrugScope AI · ESI-SBA</div>
    </div>
  )
}

export function Overview({ index, onGo, onClose }: { index: number; onGo: (i: number) => void; onClose: () => void }) {
  return (
    <div className="fade-in absolute inset-0 z-40 flex items-center justify-center bg-navy/85 p-10 backdrop-blur-md" onClick={onClose}>
      <div className="grid max-h-full w-full max-w-[1150px] grid-cols-2 gap-x-10 gap-y-2 overflow-auto md:grid-cols-3 lg:grid-cols-4" onClick={(e) => e.stopPropagation()}>
        {SLIDES.map((s, i) => (
          <button
            key={s.id}
            onClick={() => { onGo(i); onClose() }}
            className={`rounded-xl p-3 text-left ring-1 transition ${
              i === index ? 'bg-white/15 ring-sky2' : 'ring-white/10 hover:bg-white/10'
            }`}
          >
            <div className="text-[10px] uppercase tracking-[0.2em] text-sky2/80">{String(i + 1).padStart(2, '0')} · {s.kicker.slice(0, 26)}</div>
            <div className="mt-1 font-display text-[17px] leading-tight text-white">{s.title}</div>
          </button>
        ))}
      </div>
    </div>
  )
}
