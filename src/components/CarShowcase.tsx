import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { ArrowRight, Box, LoaderCircle, MapPin, Moon, RotateCcw, RotateCw, Sun, X } from 'lucide-react'
import bmwPoster from '../assets/cartunez/bmw-studio-poster.webp'
import heroDesktop from '../assets/cartunez/touring-desktop.webp'
import heroMobile from '../assets/cartunez/touring-mobile.webp'
import type { CameraView, RimFinish, StudioMode } from './CarScene'
import './CarShowcase.css'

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

class ShowroomBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onError()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

function Showroom({ canRender }: { canRender: boolean }) {
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(!canRender)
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

  function reset() {
    setView('three-quarter')
    setRimFinish('original')
    setStudio('midnight')
    setAutoRotate(false)
    setResetSignal((value) => value + 1)
  }

  return (
    <div className={`hero-showroom ${ready ? 'showroom-ready' : ''}`} data-3d-ready={ready} data-rim={rimFinish} data-studio={studio} data-view={view}>
      <div className="showroom-stage">
        <img className="showroom-fallback" src={bmwPoster} alt="BMW M6 GT3 reference car in a dark studio" />
        {!failed && <ShowroomBoundary onError={handleError}>
          <Suspense fallback={null}>
            <CarScene view={view} rimFinish={rimFinish} studio={studio} autoRotate={autoRotate} resetSignal={resetSignal} onReady={handleReady} />
          </Suspense>
        </ShowroomBoundary>}
        <div className="showroom-status" role="status">
          {failed ? '3D is unavailable on this device. Showing the studio image.' : ready ? 'Drag to rotate or choose a view below.' : <><LoaderCircle size={16} aria-hidden="true" /> Loading 3D model…</>}
        </div>
      </div>
      {ready && (
        <div className="showroom-controls">
          <div className="view-controls" role="group" aria-label="Camera views">
            {views.map((option) => (
              <button key={option.id} className={view === option.id ? 'selected' : ''} onClick={() => { setView(option.id); setAutoRotate(false) }} aria-pressed={view === option.id}>{option.label}</button>
            ))}
          </div>
          <div className="showroom-control-row">
            <div className="studio-switch" role="group" aria-label="Studio lighting">
              <button className={studio === 'midnight' ? 'selected' : ''} onClick={() => setStudio('midnight')} aria-pressed={studio === 'midnight'}><Moon size={15} /> Midnight</button>
              <button className={studio === 'day' ? 'selected' : ''} onClick={() => setStudio('day')} aria-pressed={studio === 'day'}><Sun size={15} /> Day studio</button>
            </div>
            <div className="rim-controls" role="group" aria-label="Rim finish">
              <span>Rim finish</span>
              <div>
                {rims.map((option) => (
                  <button key={option.id} className={rimFinish === option.id ? 'selected' : ''} style={{ '--swatch': option.color } as CSSProperties} onClick={() => setRimFinish(option.id)} aria-label={`Rim finish: ${option.label}`} aria-pressed={rimFinish === option.id} title={option.label} />
                ))}
              </div>
            </div>
            <div className="showroom-actions">
              <button className={autoRotate ? 'selected' : ''} onClick={() => setAutoRotate((value) => !value)} aria-label="Rotate car automatically" aria-pressed={autoRotate} title="Rotate car"><RotateCw size={16} /></button>
              <button onClick={reset} aria-label="Reset 3D view" title="Reset view"><RotateCcw size={16} /></button>
            </div>
          </div>
        </div>
      )}
      <p className="showroom-credit">
        <a href="https://sketchfab.com/3d-models/bmw-m6-gt3-shiny-evil-27956e4ebaaa468980bc48e50106d5c6" target="_blank" rel="noreferrer">BMW M6 GT3 Shiny &amp; Evil by Alex.Ka.</a>
        {' · '}<a href="https://creativecommons.org/licenses/by-nc-nd/4.0/" target="_blank" rel="noreferrer">CC BY-NC-ND 4.0</a>
        {' · Model supplied by Cartunez'}
      </p>
    </div>
  )
}

export function CarShowcase({ onShop }: { onShop: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [showroom, setShowroom] = useState<'closed' | 'model' | 'image'>('closed')

  useEffect(() => {
    if (showroom === 'closed') return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [showroom])

  function openShowroom() {
    dialogRef.current?.showModal()
    const context = document.createElement('canvas').getContext('webgl2')
    setShowroom(context ? 'model' : 'image')
    context?.getExtension('WEBGL_lose_context')?.loseContext()
  }

  return (
    <section className="storefront-cover" id="workshop" aria-labelledby="hero-title">
      <picture className="cover-art">
        <source media="(max-width: 760px)" srcSet={heroMobile} />
        <img className="cover-image" src={heroDesktop} width="1800" height="693" alt="" fetchPriority="high" />
      </picture>
      <div className="cover-inner page-width">
        <div className="cover-copy">
          <a className="cover-location" href="/visit/"><MapPin size={15} /> S.P. Road, Secunderabad</a>
          <h1 id="hero-title">Car accessories<br /><span>&amp;</span> customisation.</h1>
          <p>Shop audio, lighting and interiors for your car, or plan a custom installation with our workshop.</p>
          <div className="cover-actions">
            <a className="button button-primary" href="#shop" onClick={onShop}>Shop accessories <ArrowRight size={17} aria-hidden="true" /></a>
            <a className="cover-services" href="/services/">Explore services <ArrowRight size={15} aria-hidden="true" /></a>
          </div>
        </div>
        <button className="cover-showroom-button" aria-haspopup="dialog" onClick={openShowroom}><Box size={16} aria-hidden="true" /> 3D showroom</button>
      </div>
      <dialog ref={dialogRef} className="showroom-dialog" aria-labelledby="showroom-title" onClose={() => setShowroom('closed')} onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close()
      }}>
        <div className="showroom-dialog-content">
          <header className="showroom-dialog-heading">
            <h2 id="showroom-title">BMW M6 GT3 showroom</h2>
            <button className="icon-button" onClick={() => dialogRef.current?.close()} aria-label="Close 3D showroom"><X size={21} /></button>
          </header>
          {showroom !== 'closed' && <Showroom canRender={showroom === 'model'} />}
        </div>
      </dialog>
    </section>
  )
}
