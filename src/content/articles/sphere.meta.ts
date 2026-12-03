import type { ArticleMeta } from './types'

export const meta: ArticleMeta = {
  id: 'sphere',
  slug: { en: 'sphere', id: 'bola' },
  title: {
    en: 'Sphere: Volume, Surface Area, Caps, Distances on Earth, Packing',
    id: 'Bola: Volume, Luas Permukaan, Tudung, Jarak di Bumi, Susunan',
  },
  seoTitle: {
    en: 'Sphere Volume and Surface Area: Formulas, Caps, Earth',
    id: 'Volume dan Luas Permukaan Bola: Rumus, Tudung, Bumi',
  },
  description: {
    en: 'The sphere in geometry: volume ⁴⁄₃πr³ and why, surface area 4πr², hemispheres, hollow balls, caps and spherical tanks, distances on Earth, packing, and code.',
    id: 'Bola dalam geometri: volume ⁴⁄₃πr³ dan alasannya, luas 4πr², setengah bola, bola berongga, tudung dan tangki bola, jarak di Bumi, susunan bola, dan kode.',
  },
  track: 'math',
  tags: ['geometry', 'computing', 'history'],
  level: { en: 'Beginner to intermediate', id: 'Pemula sampai menengah' },
  keywords: {
    en: 'sphere, sphere in geometry, volume of a sphere formula, why the volume of a sphere is four thirds pi r cubed, surface area of a sphere, volume of a hemisphere, surface area of a hemisphere, find the radius of a sphere from its volume, volume of a hollow sphere, volume of a spherical cap, spherical tank volume at a depth, great circle distance between two cities, haversine formula, area between two latitudes, densest packing of oranges, kepler conjecture sphere packing, cavalieri principle sphere, sphere volume in python',
    id: 'bola, bola dalam geometri, rumus volume bola, mengapa volume bola empat pertiga pi r pangkat tiga, luas permukaan bola, volume setengah bola, luas permukaan setengah bola, mencari jari-jari bola dari volumenya, volume bola berongga, volume tudung bola, volume tangki bola pada kedalaman tertentu, jarak lingkaran besar antara dua kota, rumus haversine, luas antara dua garis lintang, susunan jeruk paling rapat, konjektur kepler susunan bola, prinsip cavalieri bola, volume bola di python',
  },
  published: '2026-12-03',
  updated: '2026-12-03',
  readingMinutes: 14,
  about: [
    { name: { en: 'Sphere', id: 'Bola' }, sameAs: { en: 'https://en.wikipedia.org/wiki/Sphere', id: 'https://id.wikipedia.org/wiki/Bola_(geometri)' } },
    { name: { en: 'Spherical cap', id: 'Tudung bola' }, sameAs: { en: 'https://en.wikipedia.org/wiki/Spherical_cap', id: 'https://en.wikipedia.org/wiki/Spherical_cap' } },
    { name: { en: 'Great-circle distance', id: 'Jarak lingkaran besar' }, sameAs: { en: 'https://en.wikipedia.org/wiki/Great-circle_distance', id: 'https://id.wikipedia.org/wiki/Jarak_lingkaran_besar' } },
    { name: { en: 'Kepler conjecture', id: 'Konjektur Kepler' }, sameAs: { en: 'https://en.wikipedia.org/wiki/Kepler_conjecture', id: 'https://en.wikipedia.org/wiki/Kepler_conjecture' } },
  ],
}
