import { ArrowUpRight } from 'lucide-react'
import { studio } from '../data/studio'

export function SiteFooter() {
  return (
    <footer className="studio-footer" id="visit">
      <div className="page-width studio-footer-grid">
        <div className="footer-identity">
          <a href="/" aria-label="Cartunez home">Cartunez<span>.</span></a>
          <p>Car accessories &amp; customisation<br />Secunderabad, Hyderabad</p>
        </div>
        <nav aria-label="Footer navigation">
          <h2>Explore</h2>
          <a href="/shop/">Shop accessories</a>
          <a href="/services/">Workshop services</a>
          <a href="/enquire/">Request a quote</a>
        </nav>
        <div>
          <h2>Visit the workshop</h2>
          <address>{studio.address.map(line => <span key={line}>{line}</span>)}</address>
          <a href="/visit/">Hours &amp; directions <ArrowUpRight size={15} /></a>
        </div>
        <div>
          <h2>Contact</h2>
          <a href={`tel:${studio.phone}`}>{studio.phoneDisplay}</a>
          <a href={`mailto:${studio.email}`}>{studio.email}</a>
        </div>
      </div>
    </footer>
  )
}
