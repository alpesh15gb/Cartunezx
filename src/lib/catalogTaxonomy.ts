import type { Category, Product } from '../types'

interface ProductType {
  id: string
  label: string
  category: Category
  pattern: RegExp
  otherDepartments: Category[]
}

function type(id: string, label: string, category: Category, pattern: RegExp, ...otherDepartments: Category[]): ProductType {
  return { id, label, category, pattern, otherDepartments }
}

// Magento supplies departments but no product-type attribute. Match the listing
// title only, with accessories and bundles handled before their component parts.
const productTypes = [
  type('audio-adapters', 'Stereo adapters & activators', 'audio', /\b(?:activators?|ai box|android box|multimedia adapter)\b/i),
  type('speaker-mounts', 'Speaker mounts & couplers', 'audio', /\bspeaker (?:accessories|rain guards?|couplers?|spacers?|rings?)\b/i),
  type('damping-sheets', 'Sound damping sheets', 'audio', /\bdamp(?:ing|ening) (?:sheets?|mats?)\b/i),
  type('subwoofers', 'Subwoofers & bass tubes', 'audio', /\b(?:sub[ -]?woofers?|bass\s*(?:box(?:es)?|tubes?))\b/i),
  type('amplifiers', 'Amplifiers & processors', 'audio', /\b(?:amplifiers?|dsp|audio processor)\b/i),
  type('stereo-frames', 'Stereo fitting frames', 'audio', /\b(?:(?:dashboard|android|din|fascia)\s+frames?|frame and coupler)\b/i),
  type('car-stereos', 'Car stereos & head units', 'audio', /\b(?:stereos?|infotainment|head[ -]?units?|multimedia (?:players?|receivers?)|android\b.*\bplayers?|display audio system)\b/i),
  type('speakers', 'Speakers & tweeters', 'audio', /\b(?:speakers?|tweeters?|coaxial)\b/i, 'accessories'),
  type('fog-light-hardware', 'Fog light fittings & wiring', 'styling', /\bfog\s*(?:light|lamp)s?\b.*\b(?:wiring|grill|brackets?)\b/i, 'lighting', 'audio'),
  type('fog-lights', 'Fog lights', 'lighting', /\bfog\s*(?:lights?|lamps?)\b/i),
  type('headlights', 'Headlights & bulbs', 'lighting', /\bhead\s*lights?\b/i),
  type('ambient-lights', 'Ambient & cabin lighting', 'lighting', /\b(?:ambient|roof light)\b/i),
  type('rear-lights', 'Tail & reflector lights', 'lighting', /\b(?:tail\s*lights?|reflectors?|pillar (?:cluster|lights?)|rear bumper led lights)\b/i, 'styling'),
  type('auxiliary-lights', 'Auxiliary & spot lights', 'lighting', /\b(?:auxiliary lights?|spot led|grille led projector)\b/i),
  type('dash-cameras', 'Dash cameras', 'dashcams', /\bdash\s*cam(?:era)?s?\b/i),
  type('parking-cameras', 'Parking & 360° cameras', 'dashcams', /\b(?:360|rear\s?view|reverse camera|ahd camera|fish eye)\b/i),
  type('steering-wheels', 'Steering wheels', 'styling', /\b(?:steering wheels?|top model steering|steering with hub)\b/i, 'audio', 'accessories'),
  type('armrests', 'Armrests', 'styling', /\barm\s?rests?\b/i),
  type('spoilers', 'Spoilers', 'styling', /\bspoilers?\b/i),
  type('grilles', 'Front grilles', 'styling', /\bgrill(?:e)?s?\b/i),
  type('mirror-kits', 'Folding mirror kits', 'styling', /\bfolding (?:mirrors?|orvm)\b/i),
  type('seat-adjusters', 'Seat height adjusters', 'styling', /\bheight adjust(?:able|ment) seat\b/i),
  type('conversion-kits', 'Trim conversion kits', 'styling', /\b(?:base model|top model|trim)\b.*\bconversion kits?\b/i),
  type('parcel-trays', 'Parcel trays', 'styling', /\bparcel trays?\b/i, 'interior', 'accessories'),
  type('ac-vents', 'Rear AC vents', 'styling', /\brear ac vents?\b/i, 'interior'),
  type('bumpers', 'Bumpers & guards', 'car-care', /\bbumpers?\b/i, 'styling'),
  type('cladding', 'Cladding & side mouldings', 'car-care', /\b(?:cladding|side beading|wheel arch kit)\b/i),
  type('sunshades', 'Window sunshades', 'accessories', /\bsun\s?shades?\b/i, 'car-care', 'interior'),
  type('tyre-inflators', 'Tyre inflators', 'car-care', /\b(?:tyre|tire) inflators?\b/i, 'accessories'),
  type('wireless-chargers', 'Wireless chargers', 'interior', /\bwireless charg(?:ers?|ing)\b/i, 'accessories'),
  type('car-perfumes', 'Car perfumes', 'interior', /\b(?:perfumes?|air fresheners?)\b/i, 'car-care', 'accessories'),
  type('usb-accessories', 'USB cables & ports', 'accessories', /\busb\b.*\b(?:ports?|cables?)\b/i, 'lighting'),
]

export function getProductType(id: string | null) {
  return productTypes.find((item) => item.id === id)
}

export function typeInDepartment(item: ProductType, category: Category | 'all') {
  return category === 'all' || item.category === category || item.otherDepartments.includes(category)
}

export function getProductTypeFor(product: Pick<Product, 'category' | 'name'>) {
  return productTypes.find((item) => typeInDepartment(item, product.category) && item.pattern.test(product.name))
}

export function matchesProductType(product: Product, id: string | null) {
  return id === null || getProductTypeFor(product)?.id === id
}

export function getProductTypes(products: Product[], category: Category | 'all') {
  const counts = new Map<string, number>()
  for (const product of products) {
    if (category !== 'all' && product.category !== category) continue
    const item = getProductTypeFor(product)
    if (item) counts.set(item.id, (counts.get(item.id) ?? 0) + 1)
  }
  return productTypes.filter((item) => counts.has(item.id))
    .map(({ id, label }) => ({ id, label, count: counts.get(id)! }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'en'))
}
