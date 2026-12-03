import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Clock3, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import craftImage from '../assets/cartunez/craft.webp'
import { services } from '../data/services'
import { studio, whatsappHref } from '../data/studio'
import type { Vehicle } from '../types'

const telephone = `tel:${studio.phone}`
const email = `mailto:${studio.email}`

export function VisitPage() {
  return (
    <div className="section-shell workshop-visit">
      <section className="route-hero route-hero-split">
        <div>
          <h1>Visit the workshop</h1>
          <p>Find Cartunez on S.P. Road in Secunderabad. Call ahead to discuss fitment or arrange a time to bring your car.</p>
          <div className="studio-contact-list">
            <div><MapPin size={20} aria-hidden="true" /><address>{studio.address.map((line) => <span key={line}>{line}</span>)}</address></div>
            <div><Clock3 size={20} aria-hidden="true" /><p>{studio.hours.map((line) => <span key={line}>{line}</span>)}</p></div>
          </div>
          <div className="route-actions">
            <a className="button button-primary" href={studio.mapUrl} target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={16} /></a>
            <a className="button button-outline" href={telephone}><Phone size={16} /> {studio.phoneDisplay}</a>
          </div>
        </div>
        <figure className="route-figure">
          <img src={craftImage} width="640" height="400" alt="Design study of automotive upholstery being stitched by hand" />
          <figcaption>Upholstery design study.</figcaption>
        </figure>
      </section>
      <section className="route-section visit-planning" aria-labelledby="visit-checklist-title">
        <div>
          <h2 id="visit-checklist-title">Before your visit</h2>
          <p>Share your make, model, year and trim. For custom work, a photo of your car and a reference for the finish help the team check available options.</p>
        </div>
        <div className="route-actions">
          <a className="button button-primary" href="/enquire/?intent=visit">Request a workshop visit <ArrowRight size={16} /></a>
          <a className="text-link" href={email}><Mail size={16} /> {studio.email}</a>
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

const serviceOptions = services.map(({ slug, name }) => ({ id: slug, name }))
const upgrades = new Map<string, UpgradeOption>([
  ...serviceOptions,
  ...directions.flatMap(({ options }) => options),
].map((option) => [option.id, option]))
const buildKey = 'cartunez-build-v1'
const blankVehicle: Vehicle = { make: '', model: '', year: '' }
const budgetRanges = ['Under ₹10,000', '₹10,000–₹25,000', '₹25,000–₹50,000', '₹50,000+']
const stepLabels = ['Vehicle', 'Upgrades', 'Review']
const stepTitles = ['What do you drive?', 'Which upgrades interest you?', 'Review your enquiry']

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
    if (make.trim() && model.trim()) return { make: make.slice(0, 50).trim(), model: model.slice(0, 70).trim(), year }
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

type EnquiryStep = 0 | 1 | 2
type EnquiryLocation = { step: EnquiryStep; editing: boolean }
const firstLocation: EnquiryLocation = { step: 0, editing: false }

export function EnquiryPage() {
  const [ready, setReady] = useState(false)
  const [{ step, editing }, setLocation] = useState(firstLocation)
  const [vehicle, setVehicle] = useState(blankVehicle)
  const [draftVehicle, setDraftVehicle] = useState(blankVehicle)
  const [selections, setSelections] = useState<string[]>([])
  const [name, setName] = useState('')
  const [goal, setGoal] = useState('')
  const [budget, setBudget] = useState('')
  const [visiting, setVisiting] = useState(false)
  const stepHeading = useRef<HTMLHeadingElement>(null)
  const previousStep = useRef(step)
  const journey = useRef('')

  useEffect(() => {
    const saved = readStoredObject(buildKey)
    const previousVehicle = storedVehicle(saved.vehicle) ?? storedVehicle(readStoredObject('cartunez_vehicle'))
    if (previousVehicle) { setVehicle(previousVehicle); setDraftVehicle(previousVehicle) }
    const choices = Array.isArray(saved.selections) ? saved.selections.filter((id): id is string => typeof id === 'string' && upgrades.has(id)) : []
    const params = new URLSearchParams(window.location.search)
    const service = services.find(({ slug }) => slug === params.get('service'))
    if (service) choices.push(service.slug)
    setSelections([...new Set(choices)])
    setVisiting(params.get('intent') === 'visit')
    setReady(true)

    journey.current = String(performance.now())
    history.replaceState({ ...history.state, enquiryJourney: journey.current, enquiryLocation: firstLocation }, '')
    function restoreStep(event: PopStateEvent) {
      const destination = event.state?.enquiryLocation
      if (event.state?.enquiryJourney === journey.current && destination && [0, 1, 2].includes(destination.step)) {
        setLocation(destination)
      } else {
        setLocation(firstLocation)
      }
    }
    window.addEventListener('popstate', restoreStep)
    return () => window.removeEventListener('popstate', restoreStep)
  }, [])

  useEffect(() => {
    if (previousStep.current !== step) {
      previousStep.current = step
      stepHeading.current?.focus()
    }
  }, [step])

  function goTo(next: EnquiryStep, editFromReview = false) {
    const destination = { step: next, editing: editFromReview }
    history.pushState({ ...history.state, enquiryJourney: journey.current, enquiryLocation: destination }, '')
    setLocation(destination)
  }

  const vehicleSummary = [vehicle.make, vehicle.model, vehicle.year].filter(Boolean).join(' ')
  const selectedUpgrades = selections.flatMap((id) => upgrades.get(id) ?? [])
  const chosenServices = services.filter(({ slug }) => selections.includes(slug))
  const specificsCount = selectedUpgrades.length - chosenServices.length
  const summary = [
    'Hi Cartunez!',
    name.trim() && `My name is ${name.trim()}.`,
    `My car: ${vehicleSummary}.`,
    'My upgrades:',
    ...selectedUpgrades.map(({ name }) => `• ${name}`),
    !selectedUpgrades.length && '• Please help me choose suitable upgrades.',
    goal.trim() && `My goal: ${goal.trim()}`,
    budget && `My budget: ${budget}.`,
    visiting && 'I’d like to discuss a workshop visit.',
    'Please confirm fitment, availability and pricing for my car.',
  ].filter(Boolean).join('\n')

  function clearIntentParam(key: string, value: string) {
    const url = new URL(window.location.href)
    if (url.searchParams.get(key) !== value) return
    url.searchParams.delete(key)
    history.replaceState(history.state, '', url)
  }

  function selectUpgrade(option: UpgradeOption) {
    const selected = selections.includes(option.id)
    const next = selected
      ? selections.filter((id) => id !== option.id)
      : [...selections.filter((id) => !option.group || upgrades.get(id)?.group !== option.group), option.id]
    setSelections(next)
    saveBuild(vehicle, next)
    if (selected) clearIntentParam('service', option.id)
  }

  function saveVehicle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next = { make: draftVehicle.make.trim(), model: draftVehicle.model.trim(), year: draftVehicle.year }
    setVehicle(next)
    setDraftVehicle(next)
    saveBuild(next, selections)
    const requestedService = new URL(window.location.href).searchParams.get('service')
    if (requestedService && selections.includes(requestedService)) clearIntentParam('service', requestedService)
    if (editing) history.back()
    else goTo(1)
  }

  function chooseOption(option: UpgradeOption) {
    return (
      <label className="enquiry-choice" key={option.id}>
        <input type="checkbox" checked={selections.includes(option.id)} onChange={() => selectUpgrade(option)} />
        {option.name}
      </label>
    )
  }

  function editVehicle() {
    setDraftVehicle(vehicle)
    goTo(0, true)
  }

  return (
    <div className="section-shell enquiry-layout">
      <header className="enquiry-intro">
        <h1>{visiting ? 'Request a workshop visit' : 'Request a workshop quote'}</h1>
        <p>Share your car and the work you have in mind. You’ll review the details before opening a WhatsApp message to our Secunderabad team.</p>
        <div className="enquiry-contact">
          <Phone size={17} aria-hidden="true" />
          <a href={telephone}>Call {studio.phoneDisplay}</a>
        </div>
        {!ready && <p className="enquiry-direct">You can also <a href={whatsappHref('Hi Cartunez! I would like a quote for my car.')}>message us on WhatsApp</a>.</p>}
      </header>

      <section className="enquiry-builder" aria-labelledby="enquiry-step-title">
        <ol className="enquiry-steps" aria-label="Enquiry progress">
          {stepLabels.map((label, index) => <li key={label} aria-current={index === step ? 'step' : undefined}>
            <span>{index < step ? <Check size={14} aria-label="Completed" /> : index + 1}</span>{label}
          </li>)}
        </ol>
        <h2 id="enquiry-step-title" ref={stepHeading} tabIndex={-1}>{stepTitles[step]}</h2>
        {step === 0 && (
          <form onSubmit={saveVehicle}>
            {chosenServices.length > 0 && <p className="enquiry-context">Your service request <strong>{chosenServices.map((service) => service.name).join(', ')}</strong></p>}
            <fieldset className="enquiry-vehicle-fields" disabled={!ready}>
              <div className="enquiry-fields">
                <label>Make<input name="make" value={draftVehicle.make} placeholder="e.g. Hyundai" pattern={String.raw`.*\S.*`} maxLength={50} required onChange={({ target }) => setDraftVehicle({ ...draftVehicle, make: target.value })} /></label>
                <label>Model<input name="model" value={draftVehicle.model} placeholder="e.g. i20" pattern={String.raw`.*\S.*`} maxLength={70} required onChange={({ target }) => setDraftVehicle({ ...draftVehicle, model: target.value })} /></label>
                <label>Model year<input name="year" value={draftVehicle.year} placeholder="e.g. 2022" pattern="(19|20)[0-9]{2}" title="Enter a four-digit model year, for example 2022" inputMode="numeric" maxLength={4} required onChange={({ target }) => setDraftVehicle({ ...draftVehicle, year: target.value })} /></label>
                <label>Your name <small>(optional)</small><input autoComplete="name" value={name} maxLength={80} onChange={({ target }) => setName(target.value)} /></label>
              </div>
              <p className="enquiry-save-note">Your vehicle and upgrade choices are saved on this device.</p>
              <div className="route-actions">
                <button className="button button-primary" type="submit">{editing ? 'Save changes' : 'Choose upgrades'} <ArrowRight size={16} /></button>
              </div>
            </fieldset>
          </form>
        )}

        {step === 1 && (
          <>
            <p className="step-guidance">Select the services you want, or leave this open for the team to advise.</p>
            <fieldset className="enquiry-services"><legend>Workshop services</legend><div className="enquiry-choices">{serviceOptions.map(chooseOption)}</div></fieldset>
            <details className="enquiry-specifics">
              <summary>Specific upgrade options{specificsCount > 0 && ` (${specificsCount} selected)`}</summary>
              {directions.map(({ title, options }) => <fieldset key={title}><legend>{title}</legend><div className="enquiry-choices">{options.map(chooseOption)}</div></fieldset>)}
            </details>
            <div className="enquiry-fields enquiry-preferences">
              <label>Your goal <small>(optional)</small><textarea rows={3} value={goal} maxLength={1000} onChange={({ target }) => setGoal(target.value)} /></label>
              <label>Budget <small>(optional)</small>
                <select value={budget} onChange={({ target }) => setBudget(target.value)}>
                  <option value="">Discuss with the workshop</option>
                  {budgetRanges.map((range) => <option key={range}>{range}</option>)}
                </select>
              </label>
            </div>
            <label className="enquiry-choice visit-choice"><input type="checkbox" checked={visiting} onChange={({ target }) => {
              setVisiting(target.checked)
              if (!target.checked) clearIntentParam('intent', 'visit')
            }} /> I’d like to discuss a workshop visit.</label>
            <div className="route-actions">
              <button type="button" className="button button-primary" onClick={() => editing ? history.back() : goTo(2)}>{editing ? 'Save changes' : 'Review enquiry'} <ArrowRight size={16} /></button>
              {!editing && <button type="button" className="text-link" onClick={() => history.back()}><ArrowLeft size={15} /> Back</button>}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <dl className="enquiry-review">
              <div><dt>Your vehicle</dt><dd>{vehicleSummary}{name.trim() && <small>{name.trim()}</small>}</dd><dd><button type="button" onClick={editVehicle} aria-label="Change vehicle details">Change</button></dd></div>
              <div><dt>Your upgrades</dt><dd>{selectedUpgrades.length ? <ul>{selectedUpgrades.map((option) => <li key={option.id}>{option.name}</li>)}</ul> : 'Advice from the workshop'}
                {goal.trim() && <small>{goal.trim()}</small>}{budget && <small>Budget · {budget}</small>}{visiting && <small>Workshop visit requested</small>}
              </dd><dd><button type="button" onClick={() => goTo(1, true)} aria-label="Change upgrades and preferences">Change</button></dd></div>
            </dl>
            <details className="message-preview"><summary>Preview message</summary><pre>{summary}</pre></details>
            <p className="step-guidance">WhatsApp opens with your message ready to send. The studio will confirm availability and pricing with you.</p>
            <div className="route-actions">
              <a className="button button-primary" href={whatsappHref(summary)} target="_blank" rel="noreferrer"><MessageCircle size={17} /> Open WhatsApp draft</a>
            </div>
          </>
        )}
      </section>
    </div>
  )
}
