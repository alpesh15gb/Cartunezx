import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Clock3, Mail, MapPin, MessageCircle, Phone, Plus, X } from 'lucide-react'
import closingImage from '../assets/cartunez/closing.webp'
import { studio, whatsappHref } from '../data/studio'
import type { Vehicle } from '../types'

const visitRequest = '/enquire/?intent=visit'
const telephone = `tel:${studio.phone}`
const email = `mailto:${studio.email}`

const visitChecklist = [
  ['Bring your vehicle details', 'Have your make, model, year, variant and a few photos ready so we can assess fitment and existing equipment.'],
  ['Show us what you have in mind', 'Bring a reference image, a material you like, or a listening priority to give the team a starting point.'],
  ['Discuss the full scope', 'Ask about product availability, installation, pricing and applicable warranty terms before agreeing to work.'],
]

export function VisitPage() {
  return (
    <div className="section-shell">
      <section className="route-hero route-hero-split">
        <div>
          <span className="route-eyebrow">CARTUNEZ / SECUNDERABAD, HYDERABAD</span>
          <h1>Your next upgrade starts here.</h1>
          <p>Visit our car accessories and customisation workshop on S.P. Road. Bring your car, a reference or an idea, and we’ll help you work out the details.</p>
          <div className="route-actions">
            <a className="button button-primary" href={visitRequest}>Request a workshop visit <ArrowRight size={16} /></a>
            <a className="button button-outline" href={studio.mapUrl} target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={16} /></a>
          </div>
        </div>
        <img className="route-hero-image" src={closingImage} alt="Generated concept of a silver coupe outside a workshop" />
      </section>

      <section className="route-section studio-visit-grid" aria-label="Visiting the Cartunez workshop">
        <article className="route-panel">
          <span className="route-eyebrow">FIND THE WORKSHOP</span>
          <h2>Visit us on S.P. Road.</h2>
          <div className="studio-contact-list">
            <div>
              <MapPin size={19} aria-hidden="true" />
              <address>{studio.address.map((line) => <span key={line}>{line}</span>)}</address>
            </div>
            <div>
              <Clock3 size={19} aria-hidden="true" />
              <p>{studio.hours.map((line) => <span key={line}>{line}</span>)}</p>
            </div>
          </div>
          <a className="text-link" href={studio.mapUrl} target="_blank" rel="noreferrer">Find us on Google Maps <ArrowUpRight size={16} /></a>
        </article>
        <article className="route-panel">
          <span className="route-eyebrow">PLAN YOUR VISIT</span>
          <h2>Talk to the team.</h2>
          <p>Confirm opening hours, a suitable visit time and product availability before travelling.</p>
          <div className="studio-contact-list">
            <div><Phone size={19} aria-hidden="true" /><a href={telephone}>{studio.phoneDisplay}</a></div>
            <div><Mail size={19} aria-hidden="true" /><a href={email}>{studio.email}</a></div>
          </div>
          <a className="text-link" href={whatsappHref('Hi Cartunez, I’d like to arrange a visit to your S.P. Road workshop.')} target="_blank" rel="noreferrer">Ask on WhatsApp <ArrowUpRight size={16} /></a>
        </article>
      </section>

      <section className="route-section" aria-labelledby="visit-checklist-title">
        <h2 id="visit-checklist-title">Make the visit work for you.</h2>
        <ol className="studio-visit-checklist">
          {visitChecklist.map(([title, description]) => (
            <li key={title} className="route-panel">
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
        <div className="route-actions">
          <a className="button button-primary" href="/enquire/">Write a build brief <ArrowRight size={16} /></a>
          <a className="button button-outline" href="/services/">Explore studio services <ArrowUpRight size={16} /></a>
        </div>
      </section>
    </div>
  )
}

interface UpgradeOption {
  id: string
  name: string
  group?: 'rim' | 'ambient'
}

const directions: { title: string; options: UpgradeOption[] }[] = [
  {
    title: 'Exterior & style',
    options: [
      { id: 'exterior-styling', name: 'Body & styling consultation' },
      { id: 'wheel-consultation', name: 'Wheel & finish consultation' },
      { id: 'rim-silver', name: 'Brushed silver rim finish', group: 'rim' },
      { id: 'rim-graphite', name: 'Graphite rim finish', group: 'rim' },
      { id: 'rim-bronze', name: 'Satin bronze rim finish', group: 'rim' },
    ],
  },
  {
    title: 'Interior & comfort',
    options: [
      { id: 'matting-cocoa', name: 'Cocoa quilt matting' },
      { id: 'seat-consultation', name: 'Seat & upholstery consultation' },
    ],
  },
  {
    title: 'Lighting & electronics',
    options: [
      { id: 'light-blue', name: 'Ice blue ambient lighting', group: 'ambient' },
      { id: 'light-red', name: 'Electric red ambient lighting', group: 'ambient' },
      { id: 'light-amber', name: 'Warm amber ambient lighting', group: 'ambient' },
      { id: 'dashcam', name: 'Dashcam consultation' },
    ],
  },
  {
    title: 'Audio',
    options: [
      { id: 'pioneer-receiver', name: 'Pioneer receiver' },
      { id: 'speaker-system', name: 'Speakers & amplifier' },
      { id: 'dsp', name: 'DSP & sound tuning' },
    ],
  },
  {
    title: 'Performance & utility',
    options: [
      { id: 'ecu-consultation', name: 'ECU suitability consultation' },
      { id: 'exhaust-consultation', name: 'Exhaust consultation' },
      { id: 'utility-consultation', name: 'Utility & carrying accessories' },
    ],
  },
]

const upgrades = new Map(directions.flatMap(({ options }) => options.map((option) => [option.id, option])))
const buildKey = 'cartunez-build-v1'
const blankVehicle: Vehicle = { make: '', model: '', year: '' }
const budgetRanges = ['Under ₹10,000', '₹10,000–₹25,000', '₹25,000–₹50,000', '₹50,000+']
const stepLabels = ['Your vehicle', 'Your direction', 'Review build', 'Send enquiry']
const stepTitles = ['What do you drive?', 'Choose your upgrades.', 'Review your build.', 'Send your enquiry.']
const stepGuidance = [
  'Your make, model and year help us confirm which upgrades suit your car.',
  'Pick a starting point, describe your goal, or ask the studio to help you choose.',
  'Check the vehicle details and upgrades before preparing your message.',
  'Open the prepared message in WhatsApp. Review it there and press Send when you’re ready.',
]

function readStoredObject(key: string): Record<string, unknown> {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) || 'null')
    return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored as Record<string, unknown> : {}
  } catch {
    return {}
  }
}

function storedVehicle(value: unknown): Vehicle | undefined {
  if (!value || typeof value !== 'object') return
  const candidate = value as Partial<Vehicle>
  const { make, model, year } = candidate
  if (typeof make === 'string' && typeof model === 'string' && typeof year === 'string' && /^(19|20)\d{2}$/.test(year)) {
    return { make: make.slice(0, 50).trim(), model: model.slice(0, 70).trim(), year }
  }
}

function saveBuild(vehicle: Vehicle, selections: string[]) {
  try {
    const saved = readStoredObject(buildKey)
    const ambient = selections.find((id) => upgrades.get(id)?.group === 'ambient')
    const lighting = ambient?.slice('light-'.length) ?? saved.lighting ?? 'blue'
    localStorage.setItem(buildKey, JSON.stringify({ ...saved, version: 1, vehicle, selections, lighting, studio: saved.studio ?? 'midnight' }))
  } catch {
    // The enquiry still works with browser storage blocked.
  }
}

export function EnquiryPage() {
  const [ready, setReady] = useState(false)
  const [step, setStep] = useState(0)
  const [vehicle, setVehicle] = useState<Vehicle>(blankVehicle)
  const [selections, setSelections] = useState<string[]>([])
  const [name, setName] = useState('')
  const [goal, setGoal] = useState('')
  const [budget, setBudget] = useState('')
  const [visiting, setVisiting] = useState(false)
  const stepHeading = useRef<HTMLHeadingElement>(null)
  const previousStep = useRef(step)

  useEffect(() => {
    const saved = readStoredObject(buildKey)
    const previousVehicle = storedVehicle(saved.vehicle) ?? storedVehicle(readStoredObject('cartunez_vehicle'))
    if (previousVehicle) setVehicle(previousVehicle)
    if (Array.isArray(saved.selections)) {
      setSelections([...new Set(saved.selections.filter((id): id is string => typeof id === 'string' && upgrades.has(id)))])
    }
    if (new URLSearchParams(window.location.search).get('intent') === 'visit') setVisiting(true)
    setReady(true)
  }, [])

  useEffect(() => {
    if (previousStep.current !== step) {
      previousStep.current = step
      stepHeading.current?.focus()
    }
  }, [step])

  const vehicleSummary = [vehicle.make, vehicle.model, vehicle.year].join(' ')
  const selectedUpgrades = selections.flatMap((id) => upgrades.get(id) ?? [])
  const summary = [
    'Hi Cartunez!',
    name.trim() && `My name is ${name.trim()}.`,
    `My car: ${vehicleSummary}.`,
    'My upgrades:',
    ...selectedUpgrades.map(({ name }) => `• ${name}`),
    selectedUpgrades.length === 0 && '• Please help me choose suitable upgrades.',
    goal.trim() && `My goal: ${goal.trim()}`,
    budget && `Budget direction: ${budget}.`,
    visiting && 'I’d like to discuss a workshop visit.',
    'Please confirm fitment, availability and pricing for my car.',
  ].filter(Boolean).join('\n')

  function selectUpgrade(option: UpgradeOption) {
    const next = selections.includes(option.id)
      ? selections.filter((id) => id !== option.id)
      : [...selections.filter((id) => !option.group || upgrades.get(id)?.group !== option.group), option.id]
    setSelections(next)
    saveBuild(vehicle, next)
  }

  function saveVehicle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next = { make: vehicle.make.trim(), model: vehicle.model.trim(), year: vehicle.year.trim() }
    setVehicle(next)
    saveBuild(next, selections)
    setStep(1)
  }

  return (
    <div className="section-shell">
      <section className="route-hero route-hero-split">
        <div>
          <span className="route-eyebrow">YOUR NEXT CHAPTER / CARTUNEZ</span>
          <h1>Plan your car upgrades.</h1>
          <p>Tell us what you drive and what you’d like to change. We’ll help you choose suitable upgrades and put together a quote for your vehicle.</p>
          <div className="route-actions">
            <a className="button button-outline" href={telephone}><Phone size={16} /> {studio.phoneDisplay}</a>
            <a className="text-link" href="/visit/">Visit the studio <ArrowUpRight size={16} /></a>
          </div>
        </div>
        <img className="route-hero-image" src={closingImage} alt="Generated concept of a silver coupe outside a workshop" />
      </section>

      <section className="route-section route-panel enquiry-builder" aria-labelledby="enquiry-step-title">
        <p className="enquiry-notice">Your vehicle and upgrade choices save in this browser. Your name and notes stay in this form until you open the WhatsApp draft.</p>
        <ol className="enquiry-steps" aria-label="Enquiry progress">
          {stepLabels.map((label, index) => (
            <li key={label}>
              <button type="button" aria-current={index === step ? 'step' : undefined} disabled={index > step} onClick={() => setStep(index)}>
                <span aria-hidden="true">{index < step ? <Check size={15} /> : index + 1}</span>
                {label}
              </button>
            </li>
          ))}
        </ol>
        <h2 id="enquiry-step-title" ref={stepHeading} tabIndex={-1}>{stepTitles[step]}</h2>
        <p>{stepGuidance[step]}</p>

        {step === 0 && (
          <form onSubmit={saveVehicle}>
            <fieldset className="enquiry-vehicle-fields" disabled={!ready}>
              <div className="enquiry-fields">
                <label>Make<input name="make" value={vehicle.make} placeholder="e.g. Hyundai" pattern={String.raw`.*\S.*`} maxLength={50} required onChange={({ target }) => setVehicle({ ...vehicle, make: target.value })} /></label>
                <label>Model<input name="model" value={vehicle.model} placeholder="e.g. i20" pattern={String.raw`.*\S.*`} maxLength={70} required onChange={({ target }) => setVehicle({ ...vehicle, model: target.value })} /></label>
                <label>Year<input name="year" value={vehicle.year} placeholder="e.g. 2022" pattern="(19|20)[0-9]{2}" inputMode="numeric" maxLength={4} required onChange={({ target }) => setVehicle({ ...vehicle, year: target.value })} /></label>
                <label>Your name (optional)<input autoComplete="name" value={name} maxLength={80} onChange={({ target }) => setName(target.value)} /></label>
              </div>
              <div className="route-actions enquiry-navigation">
                <button className="button button-primary" type="submit">Choose your upgrades <ArrowRight size={16} /></button>
              </div>
            </fieldset>
          </form>
        )}

        {step === 1 && (
          <>
            <div className="enquiry-option-groups">
              {directions.map(({ title, options }) => (
                <fieldset key={title}>
                  <legend>{title}</legend>
                  <div className="enquiry-option-list">
                    {options.map((option) => {
                      const selected = selections.includes(option.id)
                      return (
                        <button key={option.id} type="button" aria-pressed={selected} onClick={() => selectUpgrade(option)}>
                          {option.name}{selected ? <Check size={15} aria-hidden="true" /> : <Plus size={15} aria-hidden="true" />}
                        </button>
                      )
                    })}
                  </div>
                </fieldset>
              ))}
            </div>
            <div className="enquiry-fields">
              <label>Your goal (optional)<textarea rows={4} value={goal} maxLength={1000} onChange={({ target }) => setGoal(target.value)} /></label>
              <label>Budget direction (optional)
                <select value={budget} onChange={({ target }) => setBudget(target.value)}>
                  <option value="">Help me explore the options</option>
                  {budgetRanges.map((range) => <option key={range} value={range}>{range}</option>)}
                </select>
              </label>
            </div>
            <label className="enquiry-visit-option"><input type="checkbox" checked={visiting} onChange={({ target }) => setVisiting(target.checked)} /> I’d like to discuss a workshop visit.</label>
            <div className="route-actions enquiry-navigation">
              <button type="button" className="button button-outline" onClick={() => setStep(0)}><ArrowLeft size={16} /> Back</button>
              <button type="button" className="button button-primary" onClick={() => setStep(2)}>Review your build <ArrowRight size={16} /></button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="enquiry-review">
              <div>
                <h3>Your vehicle</h3>
                <p>{vehicleSummary}</p>
                <button type="button" className="text-link" onClick={() => setStep(0)}>Edit vehicle</button>
              </div>
              <div>
                <h3>Your upgrades</h3>
                {selectedUpgrades.length ? (
                  <ul>
                    {selectedUpgrades.map((option) => (
                      <li key={option.id}>
                        {option.name}
                        <button type="button" className="icon-button" aria-label={`Remove ${option.name}`} onClick={() => selectUpgrade(option)}><X size={15} /></button>
                      </li>
                    ))}
                  </ul>
                ) : <p>Help choosing my upgrades.</p>}
                {goal.trim() && <p>{goal.trim()}</p>}
                <button type="button" className="text-link" onClick={() => setStep(1)}>Edit upgrades and goal</button>
              </div>
              <dl>
                <div><dt>Budget direction</dt><dd>{budget || 'Discuss with the team'}</dd></div>
                <div><dt>Fitment and pricing</dt><dd>Confirmed by the studio</dd></div>
                <div><dt>Workshop visit</dt><dd>{visiting ? 'Included in enquiry' : 'Quote only'}</dd></div>
              </dl>
            </div>
            <div className="route-actions enquiry-navigation">
              <button type="button" className="button button-outline" onClick={() => setStep(1)}><ArrowLeft size={16} /> Back</button>
              <button type="button" className="button button-primary" onClick={() => setStep(3)}>Prepare WhatsApp enquiry <ArrowRight size={16} /></button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <pre className="enquiry-preview" aria-label="Enquiry message preview">{summary}</pre>
            <div className="route-actions enquiry-navigation">
              <button type="button" className="button button-outline" onClick={() => setStep(2)}><ArrowLeft size={16} /> Back</button>
              <a className="button button-primary" href={whatsappHref(summary)} target="_blank" rel="noreferrer"><MessageCircle size={16} /> Open WhatsApp enquiry</a>
              <a className="text-link" href={telephone}>Call {studio.phoneDisplay}</a>
            </div>
          </>
        )}
      </section>
    </div>
  )
}
