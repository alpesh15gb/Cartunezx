import { useState } from 'react'
import type { CSSProperties } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import cabinFactory from '../assets/cartunez/cabin-factory.webp'
import cabinCocoa from '../assets/cartunez/cabin-cocoa.webp'

interface CabinStudioProps {
  onShop: () => void
}

export function CabinStudio({ onShop }: CabinStudioProps) {
  const [position, setPosition] = useState(52)

  return (
    <section className="cabin-section section-shell" id="cabin-studio" aria-labelledby="cabin-title">
      <div className="cabin-copy" id="interiors">
        <span className="eyebrow">THE CABIN STUDIO / 02</span>
        <h2 id="cabin-title">See the difference.<br /><span>Feel the possibility.</span></h2>
        <p>From the floor beneath your feet to the light around you. Compare a familiar cabin with a cocoa diamond-quilt direction, then discuss the fit and finish for your vehicle.</p>
        <div className="cabin-points"><span>01 / Custom matting</span><span>02 / Ambient lighting</span></div>
        <div className="cabin-actions">
          <button className="button button-primary" onClick={onShop}>Shop interior <ArrowRight size={17} /></button>
          <a className="text-link" href="https://wa.me/919949695030?text=Hi%20CARTUNEZ!%0AI%E2%80%99d%20like%20to%20discuss%20custom%20matting%20and%20ambient%20lighting%20for%20my%20car." target="_blank" rel="noreferrer">Discuss this direction <ArrowUpRight size={16} /></a>
        </div>
      </div>
      <div className="cabin-compare" style={{ '--split': `${position}%` } as CSSProperties}>
        <img className="cabin-image cabin-base" src={cabinFactory} alt="Factory floor mats in a generated cabin concept" loading="lazy" />
        <div className="cabin-overlay"><img className="cabin-image" src={cabinCocoa} alt="Cocoa diamond-quilt floor mats in the same generated cabin concept" loading="lazy" /></div>
        <span className="cabin-label cabin-label-after">COCOA QUILT</span>
        <span className="cabin-label cabin-label-before">FACTORY MATS</span>
        <div className="cabin-divider" aria-hidden="true"><span>‹ ›</span></div>
        <input type="range" min="5" max="95" value={position} onChange={(event) => setPosition(Number(event.target.value))} aria-label="Compare factory mats with cocoa quilt matting" />
        <div className="cabin-caption"><span>DRAG TO COMPARE</span><span>GENERATED DESIGN CONCEPT</span></div>
      </div>
      <p className="cabin-disclaimer">Concept visualisation, not an installation photograph. Material finish, lighting and fit depend on your vehicle and selected products.</p>
    </section>
  )
}
