import { services, servicesMetadata, type Service } from './services'

type PageMetadata = { path: string; title: string; description: string }

export type StudioPage = PageMetadata & (
  { kind: 'services' | 'visit' | 'enquire' } | { kind: 'service'; service: Service }
)
export type SitePage = StudioPage | (PageMetadata & { kind: 'shop' })

export function servicePath(slug: string) {
  return `/services/${slug}/`
}

export const sitePages: SitePage[] = [
  {
    kind: 'shop', path: '/shop/',
    title: 'Shop Car Accessories Online in India | Cartunez',
    description: 'Shop car audio, lighting, interiors, dashcams and accessories from Cartunez. Browse by vehicle, compare INR prices and order online.',
  },
  { kind: 'services', path: '/services/', title: servicesMetadata.title, description: servicesMetadata.description },
  ...services.map((service): SitePage => ({
    kind: 'service', path: servicePath(service.slug), title: service.title, description: service.description, service,
  })),
  {
    kind: 'visit', path: '/visit/',
    title: 'Visit CARTUNEZ in Secunderabad, Hyderabad | CARTUNEZ',
    description: 'Find the Cartunez car accessories and customisation workshop on S.P. Road in Secunderabad. Get directions, check opening hours and plan a visit.',
  },
  {
    kind: 'enquire', path: '/enquire/',
    title: 'Request a Car Customisation Quote in Hyderabad | CARTUNEZ',
    description: 'Tell the Cartunez studio in Secunderabad about your vehicle and the upgrades you’re planning. Prepare a build brief or request a workshop visit.',
  },
]

export function getSitePage(pathname: string) {
  const canonicalPath = pathname.endsWith('/') ? pathname : `${pathname}/`
  return sitePages.find((page) => page.path === canonicalPath)
}
