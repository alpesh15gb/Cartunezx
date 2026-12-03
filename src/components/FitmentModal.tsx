import { useState } from 'react'
import { ArrowRight, ArrowUpRight, MessageCircle } from 'lucide-react'
import { whatsappHref } from '../data/studio'
import { productMatchesVehicle, vehicleCatalog } from '../lib/fitment'
import type { Product, Vehicle } from '../types'
import { Modal } from './Modal'

const currentYear = new Date().getFullYear()
const modelYears = Array.from({ length: currentYear - 1950 + 1 }, (_, index) => String(currentYear - index))

interface FitmentModalProps {
  vehicle: Vehicle | null
  products: Product[]
  onClose: () => void
  onApply: (vehicle: Vehicle, showMatches: boolean) => void
}

export function FitmentModal({ vehicle, products, onClose, onApply }: FitmentModalProps) {
  const [draft, setDraft] = useState<Vehicle>(vehicle ?? { make: '', model: '', year: '' })
  const ready = Boolean(draft.make && draft.model && draft.year)
  const years = vehicle && !modelYears.includes(vehicle.year) ? [vehicle.year, ...modelYears] : modelYears
  const count = ready ? products.filter((product) => productMatchesVehicle(product, draft)).length : 0
  const enquiry = ready
    ? `Hi CARTUNEZ! I drive a ${draft.year} ${draft.make} ${draft.model}. Please help me confirm compatible accessories.`
    : 'Hi CARTUNEZ! Please help me find accessories for my vehicle.'

  return (
    <Modal title="Choose your vehicle" onClose={onClose}>
      <div className="fitment-modal-body">
        <p>Find listings that mention your model. The workshop can confirm the fit for your year and variant.</p>
        <form onSubmit={(event) => { event.preventDefault(); if (ready) onApply(draft, count > 0) }}>
          <div className="fitment-form-grid">
            <label>Make<select required value={draft.make} onChange={(event) => setDraft({ ...draft, make: event.target.value, model: '' })}><option value="">Select make</option>{Object.keys(vehicleCatalog).map((make) => <option key={make}>{make}</option>)}</select></label>
            <label>Model<select required disabled={!draft.make} value={draft.model} onChange={(event) => setDraft({ ...draft, model: event.target.value })}><option value="">Select model</option>{(vehicleCatalog[draft.make] || []).map((model) => <option key={model}>{model}</option>)}</select></label>
            <label>Year<select required value={draft.year} onChange={(event) => setDraft({ ...draft, year: event.target.value })}><option value="">Select year</option>{years.map((year) => <option key={year}>{year}</option>)}</select></label>
          </div>
          <p aria-live="polite">{ready && (count ? `${count} ${count === 1 ? 'listing in the catalogue mentions' : 'listings in the catalogue mention'} this model.` : 'No listings mention this model yet. Ask the workshop for help.')}</p>
          <button type="submit" className="button button-primary button-full" disabled={!ready}>{ready && !count ? 'Save vehicle' : 'Show matching products'} <ArrowRight size={17} /></button>
        </form>
        <a className="fitment-whatsapp" href={whatsappHref(enquiry)} target="_blank" rel="noreferrer"><MessageCircle size={16} /> Ask the workshop on WhatsApp <ArrowUpRight size={15} /></a>
      </div>
    </Modal>
  )
}
