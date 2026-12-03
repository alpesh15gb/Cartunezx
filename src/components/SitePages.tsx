import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { services, servicesMetadata, type Service } from '../data/services'
import { servicePath, type StudioPage } from '../data/sitePages'
import { Header } from './Header'
import { SiteFooter } from './SiteFooter'
import { EnquiryPage, VisitPage } from './StudioPages'

function ServicesPage() {
  return (
    <>
      <section className="route-hero section-shell services-intro">
        <h1>Workshop services</h1>
        <p>Explore installation and customisation at our S.P. Road workshop in Secunderabad. Choose a service to check the options for your car.</p>
      </section>
      <section className="section-shell" aria-label="Customisation services">
        <div className="service-listing">
          {services.map((service) => (
            <a key={service.slug} className="service-listing-card" href={servicePath(service.slug)}>
              <img src={service.image} alt="" width="640" height="360" loading="lazy" />
              <div><h2>{service.name}</h2><ArrowUpRight size={20} /></div>
            </a>
          ))}
        </div>
      </section>
      <section className="route-section section-shell">
        <h2>Planning your installation</h2>
        <div className="route-columns">
          {servicesMetadata.steps.map((step) => (
            <article key={step.heading} className="route-panel"><h3>{step.heading}</h3><p>{step.body}</p></article>
          ))}
        </div>
        <a className="button button-primary" href="/enquire/">Request a workshop quote <ArrowRight size={17} /></a>
      </section>
    </>
  )
}

function ServicePage({ service }: { service: Service }) {
  const showFinishes = service.homeAnchor === '#interiors' || service.homeAnchor === '#cabin-studio'
  return (
    <>
      <section className="route-hero route-split section-shell">
        <div>
          <a className="route-back" href="/services/"><ArrowLeft size={16} /> All services</a>
          <h1>{service.name}</h1>
          <p>{service.intro}</p>
          <div className="route-actions">
            <a className="button button-primary" href={`/enquire/?service=${service.slug}`}>Request a quote <ArrowRight size={17} /></a>
            <a className="button button-outline" href={showFinishes ? '/#cabin-studio' : '/visit/'}>
              {showFinishes ? 'Compare cabin finishes' : 'Visit the workshop'} <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
        <figure className="route-figure">
          <img src={service.image} alt={service.imageAlt} width="640" height="400" />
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
          <h2>{service.checklistHeading}</h2>
          <ul>{service.checklist.map((item) => <li key={item}>{item}</li>)}</ul>
          <a className="text-link" href={`/enquire/?service=${service.slug}`}>Ask about this service <ArrowRight size={16} /></a>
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

export function SitePageView({ page }: { page: StudioPage }) {
  return (
    <div className="app studio-layout">
      <a className="skip-link" href="#main">Skip to content</a>
      <Header page={page.kind} />
      <main className="studio-route" id="main">
        {page.kind === 'services' && <ServicesPage />}
        {page.kind === 'service' && <ServicePage service={page.service} />}
        {page.kind === 'visit' && <VisitPage />}
        {page.kind === 'enquire' && <EnquiryPage />}
      </main>
      <SiteFooter />
    </div>
  )
}
