import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { slides } from './slides'

// Presenter timer, toggled with T. Counts against the 5-minute limit.
function Timer({ on }) {
  const [start] = useState(() => Date.now())
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(id)
  }, [])
  if (!on) return null
  const s = Math.floor((now - start) / 1000)
  const over = s > 300
  return <span className={`timer ${over ? 'timer-over' : ''}`}>{Math.floor(s / 60)}:{String(s % 60).padStart(2, '0')} / 5:00</span>
}
import { World, CameraRig } from './World'

function useReducedMotion() {
  const q = '(prefers-reduced-motion: reduce)'
  const [r, setR] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const f = () => setR(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return r
}

function initialIndex() {
  const n = parseInt(window.location.hash.slice(1), 10)
  return Number.isFinite(n) && n >= 1 && n <= slides.length ? n - 1 : 0
}

// Staggered entrance: the first block starts as the camera is mid-flight,
// so the text settles at the same moment the scene lands.
let order = 0
const st = () => ({ animationDelay: `${380 + order++ * 60}ms` })

function Stat({ s }) {
  return (
    <div className={`stat in tone-${s.tone || 'white'} ${s.big ? 'stat-big' : ''}`} style={st()}>
      <div className="stat-value">{s.value}</div>
      {s.label && <div className="stat-label">{s.label}</div>}
    </div>
  )
}

function Overlay({ s, leaving }) {
  order = 0
  const cover = s.layout === 'cover'
  return (
    <div className={`overlay ${cover ? 'cover' : ''} ${s.layout === 'wide' ? 'wide' : ''} ${leaving ? 'leaving' : ''}`} aria-hidden={leaving || undefined}>
      <div className="panel">
        {s.kicker && <div className="kicker in" style={st()}>{s.kicker}</div>}
        {s.pre && <p className="pre in" style={st()}>{s.pre}</p>}
        <h1 className={`title in ${cover ? 'title-xl' : ''}`} style={st()}>{s.title}</h1>
        {s.lede && <p className="lede in" style={st()}>{s.lede}</p>}

        {s.split && (
          <div className="split">
            {s.split.map((col) => (
              <div key={col.heading} className="split-col in" style={st()}>
                <div className={`split-head tone-${col.tone}`}>{col.heading}</div>
                <ul>{col.items.map((it) => <li key={it}>{it}</li>)}</ul>
              </div>
            ))}
          </div>
        )}

        {s.legend && (
          <div className="legend in" style={st()}>
            {s.legend.map((l) => (
              <span key={l.label} className={`legend-item tone-${l.tone}`}><i />{l.label}</span>
            ))}
          </div>
        )}

        {s.timeline && (
          <ol className="timeline">
            {s.timeline.map((t) => (
              <li key={t.when + t.what} className={`in ${t.tone ? 'tone-' + t.tone : ''}`} style={st()}>
                <span className="tl-when">{t.when}</span>
                <span className="tl-what">{t.what}</span>
              </li>
            ))}
          </ol>
        )}

        {s.cardsLabel && <div className="features-label cards-label in" style={st()}>{s.cardsLabel}</div>}
        {s.cards && (
          <div className="cards">
            {s.cards.map((c) => (
              <div key={c.title} className="card in" style={st()}>
                <div className="card-title">{c.title}</div>
                <div className="card-body">{c.body}</div>
              </div>
            ))}
          </div>
        )}

        {s.flow && (
          <div className="flow">
            {s.flow.map((x, i) => (
              <div key={x.n} className="flow-item">
                {i > 0 && <span className="flow-arrow in" style={st()} aria-hidden>→</span>}
                <div className="flow-box in" style={st()}>
                  <div className="step-n">{x.n}</div>
                  <div className="step-title">{x.title}</div>
                  <div className="step-body">{x.body}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {s.aside && (
          <div className="aside in" style={st()}>
            <span className="features-label">{s.aside.label}</span>
            <p>{s.aside.text}</p>
          </div>
        )}

        {s.steps && (
          <div className="steps">
            {s.steps.map((x) => (
              <div key={x.n} className="step in" style={st()}>
                <div className="step-n">{x.n}</div>
                <div className="step-title">{x.title}</div>
                {x.body && <div className="step-body">{x.body}</div>}
              </div>
            ))}
          </div>
        )}

        {s.features && (
          <div className="features in" style={st()}>
            <span className="features-label">Also in every report</span>
            {s.features.map((f) => <span key={f} className="chip">{f}</span>)}
          </div>
        )}

        {s.tiers && (
          <div className="tiers">
            {s.tiers.map((t) => (
              <div key={t.name} className={`tier in ${t.highlight ? 'tier-hl' : ''}`} style={st()}>
                <div className="tier-name">{t.name}</div>
                <div className="tier-price">{t.price}</div>
                {t.body && <div className="tier-body">{t.body}</div>}
              </div>
            ))}
          </div>
        )}

        {s.pull && (
          <figure className="pull in" style={st()}>
            <blockquote>{s.pull.text}</blockquote>
            <figcaption>{s.pull.cite}</figcaption>
          </figure>
        )}

        {s.market && (
          <div className="market">
            {s.market.map((m) => (
              <div key={m.tag} className="market-row in" style={st()}>
                <div className="market-tag">{m.tag}</div>
                <div className="market-value">{m.value}</div>
                {m.body && <div className="market-body">{m.body}</div>}
              </div>
            ))}
          </div>
        )}

        {s.table && (
          <table className="table in" style={st()}>
            <thead>
              <tr>
                <th />
                {s.table.cols.map((c) => <th key={c}>{c}</th>)}
              </tr>
            </thead>
            <tbody>
              {s.table.rows.map((r) => (
                <tr key={r[0]} className={r[0] === 'ProxyLens' ? 'ours' : ''}>
                  {r.map((cell, i) => (
                    <td key={i} className={i === 0 ? 'row-name' : cell === '✓' ? 'yes' : cell === 'Partial' ? 'partial' : 'no'}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {s.team && (
          <div className="team-cards">
            {s.team.map((m) => (
              <div key={m.name} className="team-card in" style={st()}>
                <img className="team-photo" src={m.photo} alt={m.name} />
                <div className="team-name">{m.name}</div>
                <div className="team-lines">{m.lines.map((l) => <span key={l}>{l}</span>)}</div>
                <div className="team-logos">
                  {m.logos.map((l) => <img key={l.alt} src={l.src} alt={l.alt} title={l.alt} />)}
                </div>
              </div>
            ))}
          </div>
        )}

        {s.chips && (
          <div className="search in" style={st()}>
            <div className="search-box">
              <span className="search-icon" />
              <span className="search-ph">Ticker or company name, e.g. AAPL or Tesco</span>
              <span className="search-btn">Analyse</span>
            </div>
            <div className="try">
              <span>Try:</span>
              {s.chips.map((c) => <span key={c} className="chip">{c}</span>)}
            </div>
          </div>
        )}

        {s.quote && (
          <blockquote className="quote in" style={st()}>
            <p>{s.quote.text}</p>
            <cite>{s.quote.cite}</cite>
          </blockquote>
        )}

        {s.stats && <div className="stats">{s.stats.map((x) => <Stat key={x.value} s={x} />)}</div>}

        {s.gtm && (
          <div className="gtm in" style={st()}>
            <span className="features-label">Go-to-market</span>
            {s.gtm.map((g, i) => (
              <span key={g} className="gtm-step">
                {i > 0 && <span className="gtm-arrow">→</span>}
                <span className="chip">{g}</span>
              </span>
            ))}
          </div>
        )}

        {s.small && <p className="note note-small in" style={st()}>{s.small}</p>}
        {s.callout && <p className={`callout in ${s.calloutTone ? 'callout-' + s.calloutTone : ''}`} style={st()}>{s.callout}</p>}
        {s.note && <p className={`note in ${s.noteSmall ? 'note-small' : ''}`} style={st()}>{s.note}</p>}
      </div>
    </div>
  )
}

export default function App() {
  const [index, setIndex] = useState(initialIndex)
  const [timerOn, setTimerOn] = useState(false)
  const [timerKey, setTimerKey] = useState(0)
  const reduced = useReducedMotion()

  const go = useCallback((d) => setIndex((i) => Math.max(0, Math.min(slides.length - 1, i + d))), [])

  // The outgoing slide's text stays for a quick exit while the camera starts to move.
  const [leaving, setLeaving] = useState(null)
  const shown = useRef(index)
  useEffect(() => {
    window.history.replaceState(null, '', `#${index + 1}`)
    if (shown.current === index) return
    setLeaving(shown.current)
    shown.current = index
    const id = setTimeout(() => setLeaving(null), 260)
    return () => clearTimeout(id)
  }, [index])

  useEffect(() => {
    const onKey = (e) => {
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); go(1) }
      else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); go(-1) }
      else if (e.key === 'Home') setIndex(0)
      else if (e.key === 'End') setIndex(slides.length - 1)
      else if (e.key === 't' || e.key === 'T') {
        setTimerOn((v) => !v)
        setTimerKey((k) => k + 1)
      }
      else if (e.key === 'f' || e.key === 'F') {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen?.()
        else document.exitFullscreen?.()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go])

  return (
    <div className="app">
      <Canvas
        className="canvas"
        dpr={[1, 2]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        camera={{ fov: 45, near: 0.1, far: 400, position: [0, 0, 20] }}
      >
        <Suspense fallback={null}>
          <World slides={slides} index={index} reduced={reduced} />
          <CameraRig index={index} count={slides.length} reduced={reduced} />
          <EffectComposer disableNormalPass>
            <Bloom luminanceThreshold={0.55} luminanceSmoothing={0.2} intensity={0.9} mipmapBlur />
            <Vignette offset={0.25} darkness={0.75} />
          </EffectComposer>
        </Suspense>
      </Canvas>

      {leaving !== null && leaving !== index && <Overlay key={`out-${leaving}`} s={slides[leaving]} leaving />}
      <Overlay key={index} s={slides[index]} />

      <div className="chrome">
        <div className="brand"><span className="brand-mark" />ProxyLens</div>
        <div className="nav">
          <Timer key={timerKey} on={timerOn} />
          <button className="nav-btn" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous slide">←</button>
          <span className="counter">{index + 1} / {slides.length}</span>
          <button className="nav-btn" onClick={() => go(1)} disabled={index === slides.length - 1} aria-label="Next slide">→</button>
        </div>
      </div>
      <div className="progress"><div className="progress-bar" style={{ transform: `scaleX(${(index + 1) / slides.length})` }} /></div>
    </div>
  )
}
