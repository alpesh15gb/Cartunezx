import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, ErrorInfo, ReactNode } from 'react'
import { ArrowRight, ArrowUpRight, LoaderCircle, Moon, RotateCcw, RotateCw, Sun } from 'lucide-react'
import bmwPoster from '../assets/cartunez/bmw-studio-poster.webp'
import type { CameraView, RimFinish, StudioMode } from './CarScene'

const CarScene = lazy(() => import('./CarScene').then((module) => ({ default: module.CarScene })))

const views: { id: CameraView; label: string }[] = [
  { id: 'front', label: 'Front' },
  { id: 'profile', label: 'Profile' },
  { id: 'rear', label: 'Rear' },
  { id: 'three-quarter', label: '3/4 view' },
]

const rims: { id: RimFinish; label: string; color: string }[] = [
  { id: 'original', label: 'Original', color: 'conic-gradient(#68748a, #202936, #9aa8ba, #68748a)' },
  { id: 'silver', label: 'Silver', color: '#b7bdc5' },
  { id: 'graphite', label: 'Graphite', color: '#30343a' },
  { id: 'bronze', label: 'Bronze', color: '#ae8154' },
]

interface CarShowcaseProps {
  productCount: number
  catalogLive: boolean
  onShop: () => void
  onExperience: () => void
}

class ShowroomBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    this.props.onError()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function CarShowcase({ productCount, catalogLive, onShop, onExperience }: CarShowcaseProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [view, setView] = useState<CameraView>('three-quarter')
  const [rimFinish, setRimFinish] = useState<RimFinish>('original')
  const [studio, setStudio] = useState<StudioMode>('midnight')
  const [autoRotate, setAutoRotate] = useState(false)
  const [resetSignal, setResetSignal] = useState(0)
  const handleReady = useCallback(() => setReady(true), [])
  const handleError = useCallback(() => {
    setFailed(true)
    setReady(false)
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    let timeout: number | undefined
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      observer.disconnect()
      timeout = window.setTimeout(() => setActive(true), 180)
    }, { rootMargin: '120px' })
    observer.observe(stage)
    return () => {
      observer.disconnect()
      if (timeout) window.clearTimeout(timeout)
    }
  }, [])

  function reset() {
    setView('three-quarter')
    setRimFinish('original')
    setStudio('midnight')
    setAutoRotate(false)
    setResetSignal((value) => value + 1)
  }

  return (
    <section className="portfolio-hero" id="workshop" aria-labelledby="hero-title">
      <div className="hero-grid page-width">
        <div className="hero-copy">
          <span className="hero-eyebrow"><i /> CARTUNEZ / THE MIDNIGHT WORKSHOP</span>
          <h1 id="hero-title">MAKE IT<br /><span>YOURS.</span></h1>
          <p>More than the car you drive. The way you choose to arrive. Explore a live 3D reference, shape your customisation direction, then shop the parts that belong on your car.</p>
          <div className="hero-actions">
            <button className="button button-primary" onClick={onShop}>Shop car accessories <ArrowRight size={18} /></button>
            <button className="button button-ghost" onClick={onExperience}>Explore customisation <ArrowUpRight size={17} /></button>
          </div>
          <div className="hero-location"><span>HYDERABAD & SECUNDERABAD</span><i /> <span>S.P. ROAD STUDIO</span></div>
          <div className="hero-stats">
            <div><strong>{productCount}</strong><span>{catalogLive ? 'LIVE PRODUCTS' : 'CATALOGUE PRODUCTS'}</span></div>
            <div><strong>07</strong><span>DEPARTMENTS</span></div>
            <div><strong>3D</strong><span>REFERENCE STUDIO</span></div>
          </div>
        </div>

        <div className={`hero-showroom ${ready ? 'showroom-ready' : ''} ${failed ? 'showroom-failed' : ''}`} data-3d-ready={ready} data-rim={rimFinish} data-studio={studio} data-view={view}>
          <div className="showroom-stage" ref={stageRef}>
            <img className="showroom-fallback" src={bmwPoster} alt="Cartunez BMW M6 GT3 reference car in a dark studio" />
            {active && !failed && (
              <ShowroomBoundary onError={handleError}>
                <Suspense fallback={null}>
                  <CarScene
                    view={view}
                    rimFinish={rimFinish}
                    studio={studio}
                    autoRotate={autoRotate}
                    resetSignal={resetSignal}
                    onReady={handleReady}
                  />
                </Suspense>
              </ShowroomBoundary>
            )}
            <div className="showroom-topline">
              <span><i /> {ready ? 'LIVE 3D' : failed ? 'IMAGE REFERENCE' : 'BMW M6 GT3'}</span>
              <span>01 / THE REVEAL</span>
            </div>
            <span className="showroom-side-label">FORM / FEEL / FREQUENCY</span>
            {!ready && !failed && (
              <div className="showroom-loading" role="status">
                <LoaderCircle size={16} />
                <span>{active ? 'Preparing the 3D workshop' : 'Interactive 3D reference'}</span>
              </div>
            )}
            {ready && <span className="showroom-hint">Drag to rotate · Explore every angle</span>}
            {failed && <div className="showroom-error"><strong>3D is unavailable on this device.</strong><button onClick={onShop}>Explore the shop <ArrowUpRight size={14} /></button></div>}
          </div>

          <div className="showroom-controls">
            <div className="view-controls" aria-label="Camera views">
              {views.map((option) => (
                <button key={option.id} className={view === option.id ? 'selected' : ''} onClick={() => { setView(option.id); setAutoRotate(false) }} aria-pressed={view === option.id} disabled={failed || !ready}>{option.label}</button>
              ))}
            </div>
            <div className="showroom-control-row">
              <div className="studio-switch" aria-label="Studio lighting">
                <button className={studio === 'midnight' ? 'selected' : ''} onClick={() => setStudio('midnight')} aria-pressed={studio === 'midnight'} disabled={failed || !ready}><Moon size={14} /> Midnight</button>
                <button className={studio === 'day' ? 'selected' : ''} onClick={() => setStudio('day')} aria-pressed={studio === 'day'} disabled={failed || !ready}><Sun size={14} /> Day studio</button>
              </div>
              <div className="rim-controls">
                <span>RIM FINISH</span>
                <div>
                  {rims.map((option) => (
                    <button key={option.id} className={rimFinish === option.id ? 'selected' : ''} style={{ '--swatch': option.color } as CSSProperties} onClick={() => setRimFinish(option.id)} aria-label={`Rim finish: ${option.label}`} aria-pressed={rimFinish === option.id} title={option.label} disabled={failed || !ready} />
                  ))}
                </div>
              </div>
              <div className="showroom-actions">
                <button className={autoRotate ? 'selected' : ''} onClick={() => setAutoRotate((value) => !value)} aria-label="Rotate car automatically" aria-pressed={autoRotate} title="Rotate car" disabled={failed || !ready}><RotateCw size={16} /></button>
                <button onClick={reset} aria-label="Reset 3D view" title="Reset view" disabled={failed || !ready}><RotateCcw size={16} /></button>
              </div>
            </div>
          </div>
          <p className="showroom-disclaimer">The supplied BMW is a reference study, not your selected vehicle. Rim materials and studio lighting change live in 3D; bodywork, livery and wheel design stay fixed. Fitment is confirmed by the studio.</p>
          <div className="showroom-credit">
            <a href="https://sketchfab.com/3d-models/bmw-m6-gt3-shiny-evil-27956e4ebaaa468980bc48e50106d5c6" target="_blank" rel="noreferrer">BMW M6 GT3 Shiny & Evil by Alex.Ka.</a>
            <span> · </span>
            <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/" target="_blank" rel="noreferrer">CC BY-NC-ND 4.0</a>
            <span> · Model supplied by CARTUNEZ</span>
          </div>
        </div>
      </div>
      <a className="hero-scroll" href="#craft"><span>SCROLL TO EXPLORE</span><i /></a>
    </section>
  )
}
