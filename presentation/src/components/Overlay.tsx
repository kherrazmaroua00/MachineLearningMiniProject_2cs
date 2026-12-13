import type { Block, Slide, Tone } from '../data/slides'

const TONE: Record<Tone, { text: string; bg: string; bar: string }> = {
  cobalt: { text: 'text-cobalt', bg: 'bg-cobalt/10', bar: 'bg-cobalt' },
  moss: { text: 'text-moss', bg: 'bg-moss/10', bar: 'bg-moss' },
  amber: { text: 'text-amber2', bg: 'bg-amber2/10', bar: 'bg-amber2' },
  navy: { text: 'text-navy', bg: 'bg-navy/10', bar: 'bg-navy' },
}

function BlockView({ b, dark, stage, onStage }: { b: Block; dark: boolean; stage: number; onStage: (n: number) => void }) {
  const muted = dark ? 'text-white/70' : 'text-navy/70'
  switch (b.t) {
    case 'lead':
      return <p className={`max-w-[44ch] text-[22px] leading-relaxed ${dark ? 'text-white/85' : 'text-navy/85'}`}>{b.text}</p>
    case 'stats':
      return (
        <div className="flex flex-wrap gap-7">
          {b.items.map((s) => {
            const t = TONE[s.tone ?? 'cobalt']
            return (
              <div key={s.l}>
                <div className={`font-display text-[48px] leading-none ${dark ? 'text-white' : t.text}`}>{s.v}</div>
                <div className={`mt-1 max-w-[21ch] text-[15px] leading-snug ${muted}`}>{s.l}</div>
              </div>
            )
          })}
        </div>
      )
    case 'bullets':
      return (
        <div className="flex flex-col gap-4">
          {b.items.map((it) => {
            const t = TONE[it.tone ?? 'cobalt']
            return (
              <div key={it.h} className="flex gap-3">
                <span className={`mt-[9px] h-[10px] w-[10px] shrink-0 rounded-full ${t.bar}`} />
                <div>
                  <div className={`font-display text-[22px] ${dark ? 'text-white' : 'text-navy'}`}>{it.h}</div>
                  <div className={`max-w-[42ch] text-[17px] leading-snug ${muted}`}>{it.d}</div>
                </div>
              </div>
            )
          })}
        </div>
      )
    case 'steps':
      return (
        <div className="pointer-events-auto flex flex-col gap-3">
          {b.items.map((it, i) => {
            const t = TONE[it.tone ?? 'cobalt']
            const on = stage === i
            return (
              <button
                key={it.h}
                onClick={() => onStage(i)}
                className={`flex max-w-[44ch] gap-3 rounded-2xl border-l-[4px] px-4 py-3 text-left transition ${
                  on ? `${t.bg} shadow-card` : 'bg-transparent hover:bg-navy/[0.04]'
                } ${on ? t.text.replace('text-', 'border-') : 'border-navy/15'}`}
              >
                <div>
                  <div className={`font-display text-[22px] ${on ? t.text : dark ? 'text-white' : 'text-navy'}`}>{it.h}</div>
                  <div className={`text-[17px] leading-snug ${muted}`}>{it.d}</div>
                </div>
              </button>
            )
          })}
        </div>
      )
    case 'rows':
      return (
        <div className="flex max-w-[44ch] flex-col gap-3">
          {b.items.map((r) => {
            const t = TONE[r.tone ?? 'cobalt']
            return (
              <div key={r.l}>
                <div className={`mb-1 flex justify-between text-[16px] ${muted}`}>
                  <span>{r.l}</span>
                  <span className={`font-display text-[20px] ${t.text}`}>{r.v}</span>
                </div>
                <div className={`h-[9px] w-full rounded-full ${dark ? 'bg-white/10' : 'bg-navy/10'}`}>
                  <div className={`h-full rounded-full ${t.bar} transition-all duration-1000`} style={{ width: `${Math.max(2, r.w)}%` }} />
                </div>
              </div>
            )
          })}
        </div>
      )
    case 'note':
      return (
        <p className={`max-w-[46ch] border-l-[3px] pl-3 text-[16px] leading-snug ${
          (b.tone ?? 'cobalt') === 'moss' ? 'border-moss' : (b.tone ?? 'cobalt') === 'amber' ? 'border-amber2' : 'border-cobalt'
        } ${muted}`}>{b.text}</p>
      )
    case 'image':
      return (
        <figure className="max-w-[560px]">
          <img src={b.src} alt="" className="w-full rounded-xl shadow-card ring-1 ring-navy/10" />
          {b.caption && <figcaption className={`mt-2 text-[15px] ${muted}`}>{b.caption}</figcaption>}
        </figure>
      )
  }
}

export default function Overlay({ slide, index, total, stage, onStage }: {
  slide: Slide; index: number; total: number; stage: number; onStage: (n: number) => void
}) {
  const dark = !!slide.dark
  const side = slide.side ?? 'left'
  const scrim =
    side === 'full'
      ? dark
        ? 'bg-[radial-gradient(ellipse_at_center,rgba(11,31,58,.92)_0%,rgba(11,31,58,.75)_42%,rgba(11,31,58,0)_72%)]'
        : 'bg-[radial-gradient(ellipse_at_center,rgba(246,248,253,.95)_0%,rgba(246,248,253,.7)_45%,rgba(246,248,253,0)_75%)]'
      : side === 'left'
        ? dark
          ? 'bg-[linear-gradient(to_right,rgba(11,31,58,.95)_0%,rgba(11,31,58,.86)_38%,rgba(11,31,58,0)_62%)]'
          : 'bg-[linear-gradient(to_right,rgba(246,248,253,.97)_0%,rgba(246,248,253,.88)_38%,rgba(246,248,253,0)_62%)]'
        : dark
          ? 'bg-[linear-gradient(to_left,rgba(11,31,58,.95)_0%,rgba(11,31,58,.86)_38%,rgba(11,31,58,0)_62%)]'
          : 'bg-[linear-gradient(to_left,rgba(246,248,253,.97)_0%,rgba(246,248,253,.88)_38%,rgba(246,248,253,0)_62%)]'
  const pos =
    side === 'full'
      ? 'left-1/2 w-[min(880px,80vw)] -translate-x-1/2 text-center items-center'
      : side === 'left'
        ? 'left-[clamp(32px,6vw,110px)] w-[min(560px,44vw)]'
        : 'right-[clamp(32px,6vw,110px)] w-[min(560px,44vw)]'

  if (slide.id === 'title') {
    return (
      <div className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center ${scrim}`}>
        <div className="slide-enter flex flex-col items-center">
          <img src="img/logo.jpg" alt="" className="mb-5 h-[86px] w-[86px] rounded-full bg-white object-contain p-1" />
          <div className="text-[15px] uppercase tracking-[0.32em] text-sky2">{slide.kicker}</div>
          <h1 className="mt-4 font-display text-[clamp(56px,9vw,116px)] font-bold leading-none text-white">DrugScope AI</h1>
          <p className="mt-5 max-w-[30ch] text-[23px] leading-snug text-white/80">
            An unsupervised solution for kinase-inhibitor association rules and drug repurposing
          </p>
          <p className="mt-7 text-[16px] leading-relaxed text-white/60">
            Kherarba Badis · Daho Bachir Ghada · Ould Mohammed Ibrahim · Kherraz Maroua
            <br />supervised by Dr. Dif Nassima
          </p>
        </div>
      </div>
    )
  }

  return (
    <>
    <div className={`pointer-events-none absolute inset-0 ${scrim}`} />
    <div className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${pos}`}>
      <div className={`slide-enter flex flex-col gap-5 ${side === 'full' ? 'items-center' : ''}`} key={slide.id}>
        <div className="flex items-center gap-3">
          <span className={`h-[2px] w-9 ${dark ? 'bg-sky2' : 'bg-cobalt'}`} />
          <span className={`text-[13px] uppercase tracking-[0.24em] ${dark ? 'text-sky2' : 'text-cobalt'}`}>{slide.kicker}</span>
        </div>
        <h2 className={`font-display text-[clamp(36px,4.1vw,58px)] font-bold leading-[1.03] ${dark ? 'text-white' : 'text-navy'}`}>
          {slide.title}
        </h2>
        <div className={`stagger flex flex-col gap-5 ${side === 'full' ? 'items-center' : ''}`}>
          {(slide.blocks ?? []).map((b, i) => (
            <BlockView key={i} b={b} dark={dark} stage={stage} onStage={onStage} />
          ))}
        </div>
      </div>
      <div className={`mt-7 text-[13px] uppercase tracking-[0.22em] ${dark ? 'text-white/35' : 'text-navy/35'}`}>
        {String(index + 1).padStart(2, '0')} / {total}
      </div>
    </div>
    </>
  )
}
