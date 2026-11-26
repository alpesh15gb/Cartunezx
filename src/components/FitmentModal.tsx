import { useState } from 'react'
import { ArrowRight, ArrowUpRight, CheckCircle2, MessageCircle, Wrench } from 'lucide-react'
import { whatsappHref } from '../data/studio'
import { productMatchesVehicle, vehicleCatalog } from '../lib/fitment'
import type { Product, Vehicle } from '../types'
import { Modal } from './Modal'

const currentYear = new Date().getFullYear()
const recentYears = Array.from({ length: 12 }, (_, index) => String(currentYear - index))

interface FitmentModalProps {
  vehicle: Vehicle
  products: Product[]
  onClose: () => void
  onApply: (vehicle: Vehicle) => void
}

export function FitmentModal({ vehicle, products, onClose, onApply }: FitmentModalProps) {
  const [draft, setDraft] = useState(vehicle)
  const [matched, setMatched] = useState(false)
  const years = recentYears.includes(vehicle.year) ? recentYears : [vehicle.year, ...recentYears]
  const compatibleCount = products.filter((product) => productMatchesVehicle(product, draft)).length
  const enquiry = `Hi CARTUNEZ! I drive a ${draft.year} ${draft.make} ${draft.model}. Please help me confirm compatible accessories and fitment.`

  function updateVehicle(next: Vehicle) {
    setDraft(next)
    setMatched(false)
  }

  return (
    <Modal title="Find your perfect fit." eyebrow="Garage selector" onClose={onClose}>
      <div className="fitment-modal-body">
        <p>Tell us what you drive. We’ll surface listings that mention your vehicle, then our studio can confirm the exact variant and installation scope.</p>
        <div className="vehicle-illustration"><Wrench size={32} strokeWidth={1.2} /><span>{draft.year} {draft.make} {draft.model}</span></div>
        <div className="fitment-form-grid">
          <label>Make<select value={draft.make} onChange={(event) => updateVehicle({ ...draft, make: event.target.value, model: vehicleCatalog[event.target.value][0] })}>{Object.keys(vehicleCatalog).map((make) => <option key={make}>{make}</option>)}</select></label>
          <label>Model<select value={draft.model} onChange={(event) => updateVehicle({ ...draft, model: event.target.value })}>{vehicleCatalog[draft.make].map((model) => <option key={model}>{model}</option>)}</select></label>
          <label>Year<select value={draft.year} onChange={(event) => updateVehicle({ ...draft, year: event.target.value })}>{years.map((year) => <option key={year}>{year}</option>)}</select></label>
        </div>
        {matched && (
          <div className="fitment-match"><CheckCircle2 size={19} /><div><strong>{compatibleCount ? `${compatibleCount} possible ${compatibleCount === 1 ? 'match' : 'matches'} found` : 'No direct matches in the current listings'}</strong><span>{compatibleCount ? 'These products mention your vehicle. Our team confirms year, variant and fitment before purchase.' : 'Save your vehicle and ask the studio for a tailored recommendation.'}</span></div></div>
        )}
        <button className="button button-primary button-full" onClick={matched ? () => onApply(draft) : () => setMatched(true)}>{matched ? 'Save & view possible matches' : 'Find possible matches'} <ArrowRight size={17} /></button>
        <a className="fitment-whatsapp" href={whatsappHref(enquiry)} target="_blank" rel="noreferrer"><MessageCircle size={15} /> Ask the fitment team on WhatsApp <ArrowUpRight size={14} /></a>
        <span className="form-disclaimer">Always confirm fitment with a Cartunez specialist before purchase.</span>
      </div>
    </Modal>
  )
}
