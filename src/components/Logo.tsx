import logo from '../assets/cartunez/cartunez-logo.webp'

interface LogoProps {
  compact?: boolean
}

export function Logo({ compact = false }: LogoProps) {
  return (
    <span className={`brand ${compact ? 'brand-compact' : ''}`} aria-label="Cartunez">
      <img className="brand-image" src={logo} alt="Cartunez — get your car screaming in style" />
    </span>
  )
}
