import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { services, servicesMetadata, type Service } from '../data/services'
import { servicePath, type SitePage } from '../data/sitePages'
import { studio } from '../data/studio'
import { Logo } from './Logo'
import { EnquiryPage, VisitPage } from './StudioPages'

function ServicesPage() {
  return (
    <>
      <section className="route-hero section-shell">
        <span className="eyebrow">CARTUNEZ · SECUNDERABAD</span>
        <h1>{servicesMetadata.heading}</h1>
        <p>{servicesMetadata.intro}</p>
        <div className="route-actions">
          <a className="button button-primary" href="/enquire/">Request a quote <ArrowRight size={17} /></a>
          <a className="button button-outline" href="/#shop">Shop accessories <ArrowUpRight size={17} /></a>
        </div>
      </section>
      <section className="route-section section-shell" aria-label="Customisation services">
        <div className="service-listing">
          {services.map((service) => (
            <a key={service.slug} className="service-listing-card" href={servicePath(service.slug)}>
              <img src={service.image} alt={service.imageAlt} loading="lazy" />
              <div><h2>{service.name}</h2><ArrowUpRight size={20} /></div>
            </a>
          ))}
        </div>
      </section>
      <section className="route-section section-shell">
        <h2>How we work with you</h2>
        <div className="route-columns">
          {servicesMetadata.steps.map((step) => (
            <article key={step.heading} className="route-panel"><h3>{step.heading}</h3><p>{step.body}</p></article>
          ))}
        </div>
      </section>
    </>
  )
}

function ServicePage({ service }: { service: Service }) {
  return (
    <>
      <section className="route-hero route-split section-shell">
        <div>
          <a className="route-back" href="/services/"><ArrowLeft size={16} /> All services</a>
          <span className="eyebrow">{service.eyebrow}</span>
          <h1>{service.heading}</h1>
          <p>{service.intro}</p>
          <div className="route-actions">
            <a className="button button-primary" href="/enquire/">Request a quote <ArrowRight size={17} /></a>
            <a className="button button-outline" href={`/${service.homeAnchor}`}>Explore the workshop <ArrowUpRight size={17} /></a>
          </div>
        </div>
        <figure className="route-figure">
          <img src={service.image} alt={service.imageAlt} />
          <figcaption>Design concept. Confirm products and fitment with the studio.</figcaption>
        </figure>
      </section>
      <section className="route-section section-shell route-split">
        <div className="service-copy">
          {service.sections.map((section) => (
            <article key={section.heading}><h2>{section.heading}</h2><p>{section.body}</p></article>
          ))}
        </div>
        <aside className="route-panel service-checklist">
          <span className="eyebrow">YOUR ENQUIRY CHECKLIST</span>
          <h2>{service.checklistHeading}</h2>
          <ul>{service.checklist.map((item) => <li key={item}>{item}</li>)}</ul>
          <a className="text-link" href="/visit/">Visit the workshop <ArrowUpRight size={16} /></a>
        </aside>
      </section>
      <section className="route-section section-shell">
        <h2>Frequently asked questions</h2>
        <div className="service-faqs">
          {service.faqs.map(({ question, answer }) => (
            <details key={question}><summary>{question}</summary><p>{answer}</p></details>
          ))}
        </div>
      </section>
    </>
  )
}

export function SitePageView({ page }: { page: SitePage }) {
  const serviceCurrent = page.kind === 'service' || page.kind === 'services'
  return (
    <div className="app studio-layout">
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header studio-header">
        <a className="logo-link" href="/" aria-label="Cartunez home"><Logo /></a>
        <nav className="studio-nav" aria-label="Main navigation">
          <a href="/#shop">Shop</a>
          <a href="/services/" aria-current={serviceCurrent ? 'page' : undefined}>Services</a>
          <a href="/visit/" aria-current={page.kind === 'visit' ? 'page' : undefined}>Visit</a>
          <a href="/enquire/" aria-current={page.kind === 'enquire' ? 'page' : undefined}>Enquire</a>
        </nav>
      </header>
      <main className="studio-route" id="main">
        {page.kind === 'services' && <ServicesPage />}
        {page.kind === 'service' && <ServicePage service={page.service} />}
        {page.kind === 'visit' && <VisitPage />}
        {page.kind === 'enquire' && <EnquiryPage />}
      </main>
      <footer className="site-footer">
        <div className="footer-main section-shell">
          <div className="footer-brand"><a href="/" aria-label="Cartunez home"><Logo /></a><p>Car accessories and customisation in Hyderabad and Secunderabad.</p></div>
          <div className="footer-links">
            <div><h2>Services</h2><a href="/services/">All services</a>{services.map((service) => <a key={service.slug} href={servicePath(service.slug)}>{service.name}</a>)}</div>
            <div><h2>Cartunez</h2><a href="/#shop">Shop accessories</a><a href="/visit/">Visit the workshop</a><a href="/enquire/">Request a quote</a></div>
            <div><h2>Contact</h2><a href={`tel:${studio.phone}`}>{studio.phoneDisplay}</a><a href={`mailto:${studio.email}`}>{studio.email}</a><a href={studio.mapUrl} target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={14} /></a></div>
          </div>
        </div>
      </footer>
    </div>
  )
}
