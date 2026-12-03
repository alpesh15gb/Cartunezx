import { useState } from 'react'
import type { CSSProperties } from 'react'
import { ArrowRight, ArrowUpRight, ChevronsLeftRight } from 'lucide-react'
import cabinFactory from '../assets/cartunez/cabin-factory.webp'
import cabinCocoa from '../assets/cartunez/cabin-cocoa.webp'

const finishes = [
  { label: 'Factory mats', position: 0 },
  { label: 'Compare', position: 50 },
  { label: 'Cocoa quilt', position: 100 },
]

export function CabinStudio({ onShop }: { onShop: () => void }) {
  const [position, setPosition] = useState(50)
  const split = position > 0 && position < 100
  return (
    <section className="cabin-section section-shell" id="cabin-studio" aria-labelledby="cabin-title">
      <div className="cabin-copy" id="interiors">
        <h2 id="cabin-title">Compare floor mat finishes</h2>
        <p>See how factory mats and cocoa diamond quilting look in the same cabin.</p>
        <div className="cabin-actions">
          <button className="button button-primary" onClick={onShop}>Shop interior accessories <ArrowRight size={17} /></button>
          <a className="text-link" href="/enquire/?service=car-floor-mats">Ask about fitting <ArrowUpRight size={16} /></a>
        </div>
      </div>
      <figure className="cabin-study">
        <div className="cabin-compare" style={{ '--split': `${position}%` } as CSSProperties}>
          <img className="cabin-image cabin-base" src={cabinFactory} alt="Factory floor mats in the cabin design study" loading="lazy" />
          <div className="cabin-overlay"><img className="cabin-image" src={cabinCocoa} alt="Cocoa diamond-quilt floor mats in the same cabin" loading="lazy" /></div>
          {position >= 25 && <span className="cabin-label cabin-label-after">Cocoa quilt</span>}
          {position <= 75 && <span className="cabin-label cabin-label-before">Factory mats</span>}
          {split && <div className="cabin-divider" aria-hidden="true"><span><ChevronsLeftRight size={20} /></span></div>}
          <input type="range" min="0" max="100" value={position} onChange={(event) => setPosition(Number(event.target.value))}
            aria-label="Compare factory mats with cocoa quilt matting" aria-valuetext={`${position}% cocoa quilt`} />
        </div>
        <div className="cabin-options" role="group" aria-label="Choose a floor mat view">
          {finishes.map(finish => <button key={finish.label} type="button" aria-pressed={finish.position === 50 ? split : position === finish.position} onClick={() => setPosition(finish.position)}>{finish.label}</button>)}
        </div>
        <figcaption>Design concept. Materials and fit vary by vehicle.</figcaption>
      </figure>
    </section>
  )
}
