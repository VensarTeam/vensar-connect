import waterworks from '../assets/login-waterworks.webp'
import metroTunnel from '../assets/login-metro-tunnel.jpeg'
import railTunnel from '../assets/login-rail-tunnel.webp'
import foundationSite from '../assets/login-foundation-site.jpeg'
import mountainSite from '../assets/login-mountain-site.webp'
import miningFleet from '../assets/login-mining-fleet.webp'
import substationTransmission from '../assets/login-substation-transmission.jpeg'

export type BackdropSlide = { image: string; label: string }

const backdropSlides: BackdropSlide[] = [
  { image: waterworks, label: 'Water infrastructure' },
  { image: metroTunnel, label: 'Tunnels & Roads' },
  { image: railTunnel, label: 'Tunnels & Metro' },
  { image: foundationSite, label: 'Foundation construction site' },
  { image: mountainSite, label: 'Railways work' },
  { image: miningFleet, label: 'Mining operations' },
  { image: substationTransmission, label: 'Electricals' },
]

export function shuffleBackdropSlides(): BackdropSlide[] {
  const shuffled = [...backdropSlides]
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    const slide = shuffled[index]
    shuffled[index] = shuffled[swapIndex]
    shuffled[swapIndex] = slide
  }
  return shuffled
}
