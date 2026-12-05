import type { ArticleMeta } from './types'

export const meta: ArticleMeta = {
  id: 'prayer-times',
  slug: { en: 'prayer-times', id: 'jadwal-sholat' },
  title: {
    en: 'Prayer Times: How the Daily Schedule Is Computed from the Sun',
    id: 'Jadwal Sholat: Cara Menghitung Waktu Salat dari Matahari',
  },
  seoTitle: {
    en: 'Prayer Times: How to Calculate Fajr, Dhuhr, Asr and Isha',
    id: 'Jadwal Sholat: Cara Menghitung Waktu Subuh sampai Isya',
  },
  description: {
    en: 'How prayer times are calculated from the Sun: formulas for Fajr to Isha, the shadow of Asr, method angles, ihtiyat, high latitudes, a 2027 example and code.',
    id: 'Cara jadwal sholat dihitung dari Matahari: rumus Subuh sampai Isya, bayangan Asar, sudut tiap metode, ihtiyat, lintang tinggi, contoh 2027, dan kode.',
  },
  track: 'math',
  tags: ['geometry', 'computing', 'history'],
  level: { en: 'Beginner to intermediate', id: 'Pemula sampai menengah' },
  keywords: {
    en: 'prayer times, how are prayer times calculated, how to calculate prayer times, prayer times formula from the sun, fajr and isha angle, why prayer times change every day, asr time shadow rule, hanafi asr time difference, maghrib time at sunset, what is imsak time, duha prayer time, prayer time calculation methods, kemenag prayer time method, muhammadiyah fajr 18 degrees, muslim world league angles, umm al qura isha interval, prayer times at high latitudes, prayer times in jakarta 2027, ihtiyat in prayer times, calculate prayer times in python',
    id: 'jadwal sholat, jadwal salat dan imsakiyah, cara menghitung waktu salat, rumus waktu salat dari matahari, sudut subuh dan isya, waktu subuh 20 derajat, waktu subuh muhammadiyah 18 derajat, perbedaan jadwal kemenag dan muhammadiyah, cara menghitung waktu asar, bayangan awal waktu asar, waktu magrib saat matahari terbenam, waktu imsak sebelum subuh, waktu dhuha dimulai jam berapa, ihtiyat jadwal salat, jadwal sholat jakarta 2027, metode perhitungan waktu salat, waktu salat di lintang tinggi, mengapa jadwal salat berubah setiap hari, menghitung jadwal salat dengan python',
  },
  published: '2026-12-05',
  updated: '2026-12-05',
  readingMinutes: 19,
  about: [
    { name: { en: 'Salah times', id: 'Waktu salat' }, sameAs: { en: 'https://en.wikipedia.org/wiki/Salah_times', id: 'https://id.wikipedia.org/wiki/Waktu_salat' } },
    { name: { en: 'Twilight', id: 'Senja dan fajar' }, sameAs: { en: 'https://en.wikipedia.org/wiki/Twilight', id: 'https://en.wikipedia.org/wiki/Twilight' } },
    { name: { en: 'Hour angle', id: 'Sudut jam' }, sameAs: { en: 'https://en.wikipedia.org/wiki/Hour_angle', id: 'https://en.wikipedia.org/wiki/Hour_angle' } },
    { name: { en: 'Noon', id: 'Tengah hari' }, sameAs: { en: 'https://en.wikipedia.org/wiki/Noon', id: 'https://en.wikipedia.org/wiki/Noon' } },
  ],
}
