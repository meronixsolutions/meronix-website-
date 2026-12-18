import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Meronix Solutions',
    short_name: 'Meronix',
    description: 'Growth marketing and business strategy consultancy, Pune, India.',
    start_url: '/',
    display: 'standalone',
    background_color: '#07060b',
    theme_color: '#0e0c14',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  }
}
