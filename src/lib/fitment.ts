import type { Product, Vehicle } from '../types'

export const vehicleCatalog: Record<string, string[]> = {
  Tata: ['Tiago', 'Altroz', 'Nexon', 'Punch', 'Harrier', 'Safari', 'Tigor'],
  'Maruti Suzuki': ['Swift', 'Baleno', 'WagonR', 'Alto', 'Dzire', 'Brezza', 'Ertiga', 'Fronx', 'Jimny', 'Grand Vitara', 'Celerio', 'Ignis'],
  Mahindra: ['Thar', 'Thar Roxx', 'Scorpio', 'Scorpio N', 'XUV700', 'XUV 700', 'XUV300', 'Bolero'],
  Hyundai: ['Creta', 'i20', 'i10 Nios', 'Venue', 'Verna', 'Aura'],
  Honda: ['City', 'Amaze', 'WR-V', 'Elevate'],
  Toyota: ['Innova Crysta', 'Fortuner', 'Glanza', 'Hyryder', 'Rumion'],
  Kia: ['Seltos', 'Sonet', 'Carens'],
  Volkswagen: ['Virtus', 'Taigun'],
  MG: ['Hector', 'Astor', 'Windsor EV'],
  Skoda: ['Slavia', 'Kushaq', 'Octavia'],
  Renault: ['Kwid', 'Triber', 'Duster'],
}

const aliases: Record<string, string[]> = {
  'Maruti Suzuki': ['maruti suzuki', 'maruti'],
  Mahindra: ['mahindra'],
  Volkswagen: ['volkswagen', 'vw'],
  'MG': ['mg'],
}

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function includesPhrase(value: string, phrase: string) {
  return ` ${normalize(value)} `.includes(` ${normalize(phrase)} `)
}

export function detectFitment(value: string): string[] {
  const matches = new Set<string>()

  for (const [make, models] of Object.entries(vehicleCatalog)) {
    if (!(aliases[make] || [make.toLowerCase()]).some((alias) => includesPhrase(value, alias))) continue
    for (const model of models) {
      const modelAliases = model === 'XUV700' ? ['XUV700', 'XUV 700'] : [model]
      if (modelAliases.some((alias) => includesPhrase(value, alias))) {
        matches.add(`${make} ${model === 'XUV700' ? 'XUV 700' : model}`)
      }
    }
  }

  return [...matches]
}

export function productMatchesVehicle(product: Product, vehicle: Vehicle) {
  const canonicalModel = vehicle.model === 'XUV700' ? 'XUV 700' : vehicle.model
  return product.fitment.includes(`${vehicle.make} ${canonicalModel}`)
}
