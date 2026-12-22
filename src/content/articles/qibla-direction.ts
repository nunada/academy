import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './qibla-direction.meta'

export { meta }

const L = (en: string, id: string): Loc => ({ en, id })

/** Prose is written between backticks with its TeX unescaped; the code marker
 *  inside it is ´ rather than a backtick, and `*word*` emphasis is dropped.
 *  `[words](article:id#section)` is a link to another article. */
const T = (s: TemplateStringsArray): string =>
  s.raw[0]
    .replace(/´([^´\n]+)´/g, '`$1`')
    .replace(/(`[^`\n]+`)|(?<!\*)\*([^*\n]+)\*(?!\*)/g, (_, code: string | undefined, word: string) => code ?? word) // no italics, but code keeps its stars
    .replace(/^\s+|\s+$/g, '')

export const body: ArticleBody = {
  answer: L(
    T`**The qibla direction is the direction in which the shortest path over the Earth, a great circle, leaves your place for the Kaaba in Mecca ($21.4225^\circ$ N, $39.8262^\circ$ E), given as an azimuth clockwise from true north.** A spherical triangle with the North Pole gives it: $\tan Q=\frac{\sin\Delta\lambda}{\cos\varphi\tan\varphi_K-\sin\varphi\cos\Delta\lambda}$. From Jakarta the qibla is $295.15^\circ$, about $25^\circ$ north of west.`,
    T`**Arah kiblat adalah arah keberangkatan jalan terpendek di permukaan Bumi, yaitu lingkaran besar, dari tempatmu menuju Ka’bah di Mekah ($21{,}4225^\circ$ LU, $39{,}8262^\circ$ BT), dinyatakan sebagai azimut searah jarum jam dari utara sejati.** Segitiga bola dengan Kutub Utara memberikannya: $\tan Q=\frac{\sin\Delta\lambda}{\cos\varphi\tan\varphi_K-\sin\varphi\cos\Delta\lambda}$. Dari Jakarta, kiblat berada pada $295{,}15^\circ$, sekitar $25^\circ$ dari barat ke arah utara.`,
  ),

  keyPoints: [
    L(
      T`The qibla is an azimuth: an angle measured clockwise from true north, along the great circle to the Kaaba.`,
      T`Kiblat adalah azimut: sudut yang diukur searah jarum jam dari utara sejati, sepanjang lingkaran besar menuju Ka’bah.`,
    ),
    L(
      T`The North Pole, your place and the Kaaba form a spherical triangle; the qibla is its angle at your place.`,
      T`Kutub Utara, tempatmu, dan Ka’bah membentuk segitiga bola; kiblat adalah sudutnya di tempatmu.`,
    ),
    L(
      T`From Indonesia the qibla lies between west and northwest, about $290^\circ$ to $295^\circ$, not due west.`,
      T`Dari Indonesia kiblat terletak antara barat dan barat laut, sekitar $290^\circ$ sampai $295^\circ$, bukan tepat ke barat.`,
    ),
    L(
      T`A straight line on a Mercator map is not the qibla: from New York it points east-southeast, the qibla northeast.`,
      T`Garis lurus di peta Mercator bukanlah kiblat: dari New York garis itu menunjuk timur-tenggara, sedangkan kiblatnya timur laut.`,
    ),
    L(
      T`Around May 27–28 and July 15–16 the sun stands over the Kaaba, and wherever it is up, it shows the qibla.`,
      T`Sekitar 27–28 Mei dan 15–16 Juli matahari berada di atas Ka’bah, dan di mana pun matahari terbit, ia menunjukkan kiblat.`,
    ),
    L(
      T`A compass needs the magnetic declination subtracted; a $1^\circ$ error from Jakarta misses the Kaaba by about $105$ km.`,
      T`Kompas perlu dikurangi deklinasi magnetiknya; kesalahan $1^\circ$ dari Jakarta meleset sekitar $105$ km dari Ka’bah.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- what */
    {
      id: 'what-is-the-qibla-direction',
      heading: L('What is the qibla direction in mathematics?', 'Apa itu arah kiblat dalam matematika?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**In mathematics the qibla direction is an azimuth: the angle, measured clockwise from true north, at which the great circle from your place to the Kaaba sets off. Mecca is far away and the Earth is round, so the direction is worked out on a sphere, not on a flat map.**

The qibla, Arabic for "the direction that is faced", is the direction Muslims face in prayer, toward the Kaaba in Mecca. Beside the Kaaba it is simply the direction of the building; far away, where it cannot be seen, it has to be found. Many scholars hold that someone far from Mecca faces the direction of the Kaaba by their best effort, and the mathematics below gives that direction as exactly as the coordinates allow. The moment to pray is found from the Sun too, as explained in [how prayer times are computed](article:prayer-times).

Three things are needed:
- **Coordinates.** The latitude $\varphi$ (north positive) and longitude $\lambda$ (east positive) of your place and of the Kaaba, $\varphi_K=21.4225^\circ$ and $\lambda_K=39.8262^\circ$.
- **A model of the Earth.** A sphere of radius $6371$ km is enough for a direction; the slightly flattened Earth changes it by about a tenth of a degree.
- **A reference direction.** True north, along the meridian toward the North Pole, not the north of a compass needle.

An azimuth is a [compass bearing](article:angles#directions): $0^\circ$ is north, $90^\circ$ east, $180^\circ$ south and $270^\circ$ west. Choose a city below, or type your own coordinates, and see the qibla on a compass card with every step of the calculation.`,
            T`**Dalam matematika arah kiblat adalah azimut: sudut yang diukur searah jarum jam dari utara sejati, tempat lingkaran besar dari tempatmu menuju Ka’bah berangkat. Mekah jauh dan Bumi bulat, sehingga arahnya dihitung pada bola, bukan pada peta datar.**

Kiblat, dari bahasa Arab yang berarti "arah yang dihadapi", adalah arah yang dihadapi umat Islam ketika salat, yaitu ke Ka’bah di Mekah. Di dekat Ka’bah, kiblat cukup arah bangunannya; dari jauh, ketika Ka’bah tidak terlihat, arahnya harus dicari. Banyak ulama berpendapat bahwa orang yang jauh dari Mekah menghadap arah Ka’bah dengan usaha terbaiknya, dan matematika di bawah memberi arah itu setepat yang dimungkinkan oleh koordinatnya. Saat salatnya pun ditentukan dari Matahari, seperti dijelaskan dalam [cara menghitung jadwal sholat](article:prayer-times).

Tiga hal diperlukan:
- **Koordinat.** Lintang $\varphi$ (utara positif) dan bujur $\lambda$ (timur positif) tempatmu dan Ka’bah, $\varphi_K=21{,}4225^\circ$ dan $\lambda_K=39{,}8262^\circ$.
- **Model Bumi.** Bola berjari-jari $6371$ km sudah cukup untuk arah; Bumi yang sedikit pepat mengubahnya sekitar sepersepuluh derajat.
- **Arah acuan.** Utara sejati, sepanjang meridian menuju Kutub Utara, bukan utara jarum kompas.

Azimut adalah [arah kompas atau bearing](article:angles#directions): $0^\circ$ utara, $90^\circ$ timur, $180^\circ$ selatan, dan $270^\circ$ barat. Pilih sebuah kota di bawah, atau ketik koordinatmu sendiri, dan lihat kiblat pada kartu kompas beserta setiap langkah perhitungannya.`,
          ),
        },
        { kind: 'widget', name: 'qbfind' },
      ],
    },

    /* ----------------------------------------------------------------------------- spherical triangle */
    {
      id: 'spherical-triangle',
      heading: L('How do you calculate the qibla direction with spherical trigonometry?', 'Bagaimana menghitung arah kiblat dengan trigonometri bola?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Join three points on the globe by arcs of great circles: the North Pole $U$, your place $A$ and the Kaaba $K$. In this spherical triangle two sides and the angle between them are known, and the qibla is the angle at $A$. The four-part formula of spherical trigonometry gives it:**
$$\tan Q=\frac{\sin\Delta\lambda}{\cos\varphi\tan\varphi_K-\sin\varphi\cos\Delta\lambda},$$
**with $\Delta\lambda=\lambda_K-\lambda$.**

The sides of a spherical triangle are measured as angles at the Earth's center:
- side $UA=90^\circ-\varphi$, the colatitude of your place;
- side $UK=90^\circ-\varphi_K=68.5775^\circ$;
- the angle at $U$ is $\Delta\lambda$, the difference in longitude.

Turn the globe below to see the triangle from any side.`,
            T`**Hubungkan tiga titik di bola Bumi dengan busur lingkaran besar: Kutub Utara $U$, tempatmu $A$, dan Ka’bah $K$. Pada segitiga bola ini dua sisi dan sudut di antaranya diketahui, dan kiblat adalah sudut di $A$. Rumus empat bagian (four-part formula) trigonometri bola memberikannya:**
$$\tan Q=\frac{\sin\Delta\lambda}{\cos\varphi\tan\varphi_K-\sin\varphi\cos\Delta\lambda},$$
**dengan $\Delta\lambda=\lambda_K-\lambda$.**

Sisi-sisi segitiga bola diukur sebagai sudut di pusat Bumi:
- sisi $UA=90^\circ-\varphi$, kolintang tempatmu;
- sisi $UK=90^\circ-\varphi_K=68{,}5775^\circ$;
- sudut di $U$ adalah $\Delta\lambda$, selisih bujur.

Putar globe di bawah ini untuk melihat segitiganya dari sisi mana pun.`,
          ),
        },
        { kind: 'widget', name: 'qbglobe' },
        {
          kind: 'text',
          text: L(
            T`Two sides and the angle between them is the case of the [law of cosines](article:law-of-cosines#sas-and-sss) in the plane. On a sphere the cosine rule becomes $\cos c=\sin\varphi\sin\varphi_K+\cos\varphi\cos\varphi_K\cos\Delta\lambda$, which gives the third side $c$, the distance; the four-part formula gives the angle at $A$ directly.

**The quarter of the compass.** A tangent repeats every $180^\circ$, so the fraction alone cannot tell west-northwest from east-southeast. Read the signs. The numerator $\sin\Delta\lambda$ is positive when the Kaaba is east of your meridian and negative when it is west; the denominator is positive when the direction leans north. With $q$ the acute angle whose tangent is the size of the fraction:

| Numerator | Denominator | Qibla $Q$ |
|---|---|---|
| positive (east) | positive (north) | $q$ |
| positive (east) | negative (south) | $180^\circ-q$ |
| negative (west) | negative (south) | $180^\circ+q$ |
| negative (west) | positive (north) | $360^\circ-q$ |

In code the function ´atan2(numerator, denominator)´ does this in one step.

**Worked example: Jakarta**, $\varphi=-6.2088^\circ$ and $\lambda=106.8456^\circ$.
1. $\Delta\lambda=39.8262^\circ-106.8456^\circ=-67.0194^\circ$, so the Kaaba is to the west.
2. The numerator is $\sin(-67.0194^\circ)=-0.9206$.
3. In the denominator, $\cos\varphi\tan\varphi_K=0.39005$ and $\sin\varphi\cos\Delta\lambda=-0.04222$, so it is $0.39005+0.04222\approx0.4323$.
4. $\tan Q=\frac{-0.9206}{0.4323}\approx-2.130$, and $q=\arctan2.130\approx64.85^\circ$.
5. Negative over positive: west, leaning north. So $Q=360^\circ-64.85^\circ=295.15^\circ$.

The cosine rule gives $c=71.23^\circ$, and $c$ in radians times $6371$ km is $7920$ km, the [great-circle distance](article:sphere#distances-on-earth) from Jakarta to the Kaaba.`,
            T`Dua sisi dan sudut apitnya adalah kasus [aturan kosinus](article:law-of-cosines#sas-and-sss) pada bidang datar. Pada bola, aturan kosinus menjadi $\cos c=\sin\varphi\sin\varphi_K+\cos\varphi\cos\varphi_K\cos\Delta\lambda$, yang memberi sisi ketiga $c$, yaitu jaraknya; rumus empat bagian langsung memberi sudut di $A$.

**Kuadran kompas.** Tangen berulang setiap $180^\circ$, sehingga pecahannya saja tidak dapat membedakan barat-barat laut dari timur-tenggara. Bacalah tandanya. Pembilang $\sin\Delta\lambda$ positif bila Ka’bah di timur meridianmu dan negatif bila di barat; penyebutnya positif bila arahnya condong ke utara. Dengan $q$ sudut lancip yang tangennya sebesar nilai mutlak pecahan itu:

| Pembilang | Penyebut | Kiblat $Q$ |
|---|---|---|
| positif (timur) | positif (utara) | $q$ |
| positif (timur) | negatif (selatan) | $180^\circ-q$ |
| negatif (barat) | negatif (selatan) | $180^\circ+q$ |
| negatif (barat) | positif (utara) | $360^\circ-q$ |

Dalam kode, fungsi ´atan2(pembilang, penyebut)´ melakukannya dalam satu langkah.

**Contoh: Jakarta**, $\varphi=-6{,}2088^\circ$ dan $\lambda=106{,}8456^\circ$.
1. $\Delta\lambda=39{,}8262^\circ-106{,}8456^\circ=-67{,}0194^\circ$, jadi Ka’bah berada di barat.
2. Pembilangnya $\sin(-67{,}0194^\circ)=-0{,}9206$.
3. Pada penyebut, $\cos\varphi\tan\varphi_K=0{,}39005$ dan $\sin\varphi\cos\Delta\lambda=-0{,}04222$, sehingga penyebutnya $0{,}39005+0{,}04222\approx0{,}4323$.
4. $\tan Q=\frac{-0{,}9206}{0{,}4323}\approx-2{,}130$, dan $q=\arctan2{,}130\approx64{,}85^\circ$.
5. Negatif per positif: barat, condong ke utara. Jadi $Q=360^\circ-64{,}85^\circ=295{,}15^\circ$.

Aturan kosinus memberi $c=71{,}23^\circ$, dan $c$ dalam radian dikali $6371$ km adalah $7920$ km, yaitu [jarak lingkaran besar](article:sphere#distances-on-earth) dari Jakarta ke Ka’bah.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- Indonesia */
    {
      id: 'qibla-from-indonesia',
      heading: L('Why is the qibla from Indonesia northwest and not due west?', 'Mengapa kiblat dari Indonesia ke barat laut dan bukan tepat ke barat?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Mecca lies at $21.4^\circ$ north, while most of Indonesia lies a little south or a little north of the equator, so the Kaaba is northwest of every Indonesian city. The qibla from Indonesia is about $290^\circ$ to $295^\circ$: $20^\circ$ to $25^\circ$ north of west.**

| City | Qibla azimuth | From west toward north | Distance |
|---|---|---|---|
| Banda Aceh | $292.17^\circ$ | $22.17^\circ$ | $6220$ km |
| Medan | $292.77^\circ$ | $22.77^\circ$ | $6646$ km |
| Jakarta | $295.15^\circ$ | $25.15^\circ$ | $7920$ km |
| Surabaya | $294.03^\circ$ | $24.03^\circ$ | $8562$ km |
| Pontianak | $292.73^\circ$ | $22.73^\circ$ | $7895$ km |
| Makassar | $292.48^\circ$ | $22.48^\circ$ | $9148$ km |
| Ambon | $291.48^\circ$ | $21.48^\circ$ | $9988$ km |
| Jayapura | $291.34^\circ$ | $21.34^\circ$ | $11238$ km |
| Merauke | $290.16^\circ$ | $20.16^\circ$ | $11440$ km |

The direction hardly changes across the country, from $290^\circ$ to $295^\circ$, even though Indonesia spans more than $45^\circ$ of longitude: moving east makes the Kaaba farther away, but not much more to the north.

**Facing due west is $25^\circ$ off from Jakarta.** Followed all the way, a line due west from Jakarta passes about $2640$ km from the Kaaba. Many older mosques in Indonesia were built facing due west, and their prayer rows were later turned to the calculated direction with lines on the floor. In 2010 the Indonesian Ulema Council (MUI) first issued a fatwa saying that the qibla of Indonesia is west, and a few months later revised it: northwest, with the exact azimuth depending on the place.`,
            T`**Mekah terletak di $21{,}4^\circ$ lintang utara, sedangkan sebagian besar Indonesia terletak sedikit di selatan atau sedikit di utara khatulistiwa, sehingga Ka’bah berada di barat laut setiap kota di Indonesia. Kiblat dari Indonesia sekitar $290^\circ$ sampai $295^\circ$: $20^\circ$ sampai $25^\circ$ dari barat ke arah utara.**

| Kota | Azimut kiblat | Dari barat ke utara | Jarak |
|---|---|---|---|
| Banda Aceh | $292{,}17^\circ$ | $22{,}17^\circ$ | $6220$ km |
| Medan | $292{,}77^\circ$ | $22{,}77^\circ$ | $6646$ km |
| Jakarta | $295{,}15^\circ$ | $25{,}15^\circ$ | $7920$ km |
| Surabaya | $294{,}03^\circ$ | $24{,}03^\circ$ | $8562$ km |
| Pontianak | $292{,}73^\circ$ | $22{,}73^\circ$ | $7895$ km |
| Makassar | $292{,}48^\circ$ | $22{,}48^\circ$ | $9148$ km |
| Ambon | $291{,}48^\circ$ | $21{,}48^\circ$ | $9988$ km |
| Jayapura | $291{,}34^\circ$ | $21{,}34^\circ$ | $11238$ km |
| Merauke | $290{,}16^\circ$ | $20{,}16^\circ$ | $11440$ km |

Arahnya hampir tidak berubah di seluruh negeri, dari $290^\circ$ sampai $295^\circ$, padahal Indonesia membentang lebih dari $45^\circ$ bujur: makin ke timur Ka’bah makin jauh, tetapi tidak banyak makin ke utara.

**Menghadap tepat ke barat meleset $25^\circ$ dari Jakarta.** Bila diikuti terus, garis tepat ke barat dari Jakarta lewat sekitar $2640$ km dari Ka’bah. Banyak masjid lama di Indonesia dibangun menghadap tepat ke barat, dan saf salatnya kemudian diputar ke arah hasil hitungan dengan garis di lantai. Pada 2010 Majelis Ulama Indonesia (MUI) mula-mula mengeluarkan fatwa bahwa kiblat Indonesia adalah barat, lalu beberapa bulan kemudian merevisinya: barat laut, dengan azimut tepatnya bergantung pada tempat.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- maps */
    {
      id: 'maps-and-great-circles',
      heading: L('Why does a straight line on a world map give the wrong qibla?', 'Mengapa garis lurus di peta dunia memberi kiblat yang salah?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**No flat map shows both directions and shortest paths correctly. On the usual Mercator map a straight line keeps one compass bearing all the way, a rhumb line, but it is not the shortest path. The qibla follows the great circle, which on that map bends toward the pole.**

A rhumb line crosses every meridian at the same angle $\beta$, with
$$\tan\beta=\frac{\Delta\lambda}{\Delta\psi},\quad \psi=\ln\tan\left(45^\circ+\frac{\varphi}{2}\right),$$
where $\Delta\lambda$ is in radians and $\psi$ is Mercator's stretched latitude. The great circle starts at the azimuth of the spherical triangle instead, and the two differ more the farther and the higher in latitude you are:

| From | Qibla (great circle) | Straight line on the map |
|---|---|---|
| Jakarta | $295.15^\circ$, northwest | $292.79^\circ$ |
| Tokyo | $293.00^\circ$, northwest | $260.73^\circ$, west |
| New York | $58.48^\circ$, northeast | $101.28^\circ$, east-southeast |
| Los Angeles | $23.86^\circ$, north-northeast | $95.17^\circ$, east |
| Anchorage | $350.88^\circ$, almost north | $251.80^\circ$, west-southwest |

Near the equator and not too far away the difference is small, $2.4^\circ$ from Jakarta. From North America it is huge: the map suggests east-southeast, but the shortest way from New York to Mecca leaves northeast, over the Atlantic toward Europe. Some communities in North America long faced southeast, following the map, and others northeast; the great circle, and so the qibla in the sense of this article, is northeast. From Anchorage the shortest way crosses the Arctic, so the qibla there is almost due north.`,
            T`**Tidak ada peta datar yang menampilkan arah dan jalan terpendek sekaligus dengan benar. Pada peta Mercator yang biasa, garis lurus mempertahankan satu arah kompas sepanjang jalan, yaitu loksodrom, tetapi bukan jalan terpendek. Kiblat mengikuti lingkaran besar, yang pada peta itu melengkung ke arah kutub.**

Loksodrom memotong setiap meridian dengan sudut yang sama $\beta$, dengan
$$\tan\beta=\frac{\Delta\lambda}{\Delta\psi},\quad \psi=\ln\tan\left(45^\circ+\frac{\varphi}{2}\right),$$
dengan $\Delta\lambda$ dalam radian dan $\psi$ lintang yang direntangkan oleh Mercator. Lingkaran besar justru berangkat pada azimut dari segitiga bola, dan keduanya makin berbeda bila makin jauh dan makin tinggi lintangnya:

| Dari | Kiblat (lingkaran besar) | Garis lurus di peta |
|---|---|---|
| Jakarta | $295{,}15^\circ$, barat laut | $292{,}79^\circ$ |
| Tokyo | $293{,}00^\circ$, barat laut | $260{,}73^\circ$, barat |
| New York | $58{,}48^\circ$, timur laut | $101{,}28^\circ$, timur-tenggara |
| Los Angeles | $23{,}86^\circ$, utara-timur laut | $95{,}17^\circ$, timur |
| Anchorage | $350{,}88^\circ$, hampir utara | $251{,}80^\circ$, barat-barat daya |

Di dekat khatulistiwa dan pada jarak yang tidak terlalu jauh, selisihnya kecil, $2{,}4^\circ$ dari Jakarta. Dari Amerika Utara selisihnya sangat besar: peta mengisyaratkan timur-tenggara, tetapi jalan terpendek dari New York ke Mekah berangkat ke timur laut, melintasi Atlantik menuju Eropa. Sebagian komunitas di Amerika Utara lama menghadap tenggara, mengikuti peta, dan sebagian lagi timur laut; lingkaran besar, dan dengan demikian kiblat dalam pengertian artikel ini, adalah timur laut. Dari Anchorage jalan terpendeknya melintasi Arktik, sehingga kiblat di sana hampir tepat ke utara.`,
          ),
        },
        { kind: 'widget', name: 'qbmap' },
      ],
    },

    /* ----------------------------------------------------------------------------- sun over the Kaaba */
    {
      id: 'sun-over-the-kaaba',
      heading: L('How does the sun show the qibla twice a year?', 'Bagaimana matahari menunjukkan kiblat dua kali setahun?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Twice a year the sun passes straight over the Kaaba: around May 27–28 at 12:18 and around July 15–16 at 12:27 Mecca time (09:18 and 09:27 UTC). At that moment, wherever the sun is up, it stands exactly in the qibla direction, so the shadow of an upright stick points straight away from the qibla.** In Indonesia this moment is called rashdul qiblat, from the Arabic for observing the qibla.

**Why it works.** The direction of the sun from any place is the direction of the great circle toward the point on the Earth with the sun straight overhead, the subsolar point. When that point is the Kaaba, the sun's azimuth is the qibla, everywhere at once. The sun is over the Kaaba when its declination, its latitude on the sky, equals $21.4225^\circ$ and it crosses Mecca's meridian, which is noon in Mecca. The declination climbs past $21.4^\circ$ in late May on its way to $23.44^\circ$ at the June solstice and comes back down past it in mid July: two dates.

**In 2027** the moments are:
- May 28 at 09:18 UTC: 12:18 in Mecca, 16:18 WIB, 17:18 WITA;
- July 16 at 09:27 UTC: 12:27 in Mecca, 16:27 WIB, 17:27 WITA.

The sun then passes within $0.03^\circ$ and $0.06^\circ$ of the point above the Kaaba. In Jakarta it is $18.8^\circ$ high, at azimuth $295.18^\circ$ in May and $295.09^\circ$ in July, against the qibla $295.15^\circ$. The clock times differ by nine minutes because of [the equation of time](article:earth-rotation-and-revolution#equation-of-time), the drift of the real sun against clock time between May and July; the dates move by a day with leap years.

**Where it does not work.** At 18:18 WIT the sun has already set in Papua: in Jayapura it is $11^\circ$ below the horizon, and in Ambon only $0.2^\circ$ above it. There, and on any other day, the daily method of the next section is used. Choose your city and year below.`,
            T`**Dua kali setahun matahari melintas tepat di atas Ka’bah: sekitar 27–28 Mei pukul 12:18 dan sekitar 15–16 Juli pukul 12:27 waktu Mekah (09:18 dan 09:27 UTC). Pada saat itu, di mana pun matahari terlihat, matahari tepat berada di arah kiblat, sehingga bayangan tongkat tegak menunjuk tepat membelakangi kiblat.** Di Indonesia saat ini disebut rashdul qiblat, dari bahasa Arab yang berarti pengamatan kiblat.

**Mengapa berhasil.** Arah matahari dari suatu tempat adalah arah lingkaran besar menuju titik di Bumi yang tepat berada di bawah matahari, yaitu titik subsolar. Bila titik itu Ka’bah, azimut matahari adalah kiblat, di semua tempat sekaligus. Matahari berada di atas Ka’bah bila deklinasinya, yaitu lintangnya di langit, sama dengan $21{,}4225^\circ$ dan ia melintasi meridian Mekah, yaitu tengah hari di Mekah. Deklinasi naik melewati $21{,}4^\circ$ pada akhir Mei menuju $23{,}44^\circ$ pada titik balik Juni dan turun lagi melewatinya pada pertengahan Juli: dua tanggal.

**Pada 2027** saat-saatnya adalah:
- 28 Mei pukul 09:18 UTC: 12:18 di Mekah, 16:18 WIB, 17:18 WITA;
- 16 Juli pukul 09:27 UTC: 12:27 di Mekah, 16:27 WIB, 17:27 WITA.

Matahari saat itu lewat dalam jarak $0{,}03^\circ$ dan $0{,}06^\circ$ dari titik di atas Ka’bah. Di Jakarta matahari setinggi $18{,}8^\circ$, pada azimut $295{,}18^\circ$ di bulan Mei dan $295{,}09^\circ$ di bulan Juli, dibandingkan kiblat $295{,}15^\circ$. Jam keduanya berbeda sembilan menit karena [perata waktu (equation of time)](article:earth-rotation-and-revolution#equation-of-time), yaitu pergeseran matahari sebenarnya terhadap jam antara Mei dan Juli; tanggalnya bergeser sehari karena tahun kabisat.

**Di mana tidak berlaku.** Pada pukul 18:18 WIT matahari sudah terbenam di Papua: di Jayapura matahari $11^\circ$ di bawah ufuk, dan di Ambon hanya $0{,}2^\circ$ di atasnya. Di sana, dan pada hari lain, dipakai cara harian pada bagian berikutnya. Pilih kota dan tahunmu di bawah.`,
          ),
        },
        { kind: 'widget', name: 'qbsun' },
      ],
    },

    /* ----------------------------------------------------------------------------- any day */
    {
      id: 'shadow-any-day',
      heading: L('How do you find the qibla with a shadow on any day?', 'Bagaimana menentukan kiblat dengan bayangan pada hari apa saja?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**On many days the sun's azimuth passes through the qibla direction, or through the opposite direction, at some moment. Then the shadow of an upright stick lies exactly on the qibla line. The moment follows from the sun's position, which astronomy gives for every day of the year.**

The sun's azimuth $A$ comes from the same kind of spherical triangle, with the subsolar point in place of the Kaaba. With the sun's declination $\delta$ and its hour angle $H$, the angle the Earth has turned since local noon,
$$\tan A'=\frac{\sin H}{\cos H\sin\varphi-\tan\delta\cos\varphi},$$
and $A=A'+180^\circ$ counted from north, with the quarter read from the signs as before. The widget above, in the Any day mode, searches the day minute by minute for the moments when $A=Q$ or $A=Q\pm180^\circ$ and refines them.

**Jakarta in 2027:**
- January 15 at 09:21 WIB the sun is at azimuth $115.15^\circ$, exactly opposite the qibla, $48.4^\circ$ high. The shadow runs from the foot of the stick toward the qibla.
- August 15 at 14:54 WIB the sun is at $295.15^\circ$, in the qibla direction, $41.7^\circ$ high. Facing the sun is facing the qibla, and the shadow points the other way.

**Good practice.** Use a stick made vertical with a plumb line, on level ground. A sun lower than about $10^\circ$ gives a long, faint shadow, and a sun higher than about $80^\circ$ gives a shadow too short to read, so choose a day when the sun is in between. Mark two points along the shadow and join them with a string.`,
            T`**Pada banyak hari, azimut matahari melewati arah kiblat, atau arah sebaliknya, pada suatu saat. Ketika itu bayangan tongkat tegak tepat berada pada garis kiblat. Saatnya diperoleh dari posisi matahari, yang diberikan oleh astronomi untuk setiap hari dalam setahun.**

Azimut matahari $A$ berasal dari segitiga bola sejenis, dengan titik subsolar menggantikan Ka’bah. Dengan deklinasi matahari $\delta$ dan sudut jamnya $H$, yaitu sudut putaran Bumi sejak tengah hari setempat,
$$\tan A'=\frac{\sin H}{\cos H\sin\varphi-\tan\delta\cos\varphi},$$
dan $A=A'+180^\circ$ dihitung dari utara, dengan kuadran dibaca dari tandanya seperti tadi. Widget di atas, pada mode Hari apa saja, menelusuri hari itu menit demi menit untuk mencari saat $A=Q$ atau $A=Q\pm180^\circ$ lalu menghaluskannya.

**Jakarta pada 2027:**
- 15 Januari pukul 09:21 WIB matahari berada pada azimut $115{,}15^\circ$, tepat berlawanan dengan kiblat, setinggi $48{,}4^\circ$. Bayangannya membentang dari pangkal tongkat ke arah kiblat.
- 15 Agustus pukul 14:54 WIB matahari berada pada $295{,}15^\circ$, di arah kiblat, setinggi $41{,}7^\circ$. Menghadap matahari berarti menghadap kiblat, dan bayangannya menunjuk ke arah sebaliknya.

**Cara yang baik.** Pakai tongkat yang ditegakkan dengan bandul (unting-unting), di tanah yang datar. Matahari yang lebih rendah dari sekitar $10^\circ$ memberi bayangan panjang dan samar, dan matahari yang lebih tinggi dari sekitar $80^\circ$ memberi bayangan terlalu pendek untuk dibaca, jadi pilih hari ketika matahari berada di antaranya. Tandai dua titik di sepanjang bayangan dan hubungkan dengan benang.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- compass */
    {
      id: 'compass-and-true-north',
      heading: L('How do you use a compass to find the qibla?', 'Bagaimana memakai kompas untuk menentukan kiblat?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A compass needle points to magnetic north, not to true north. Subtract the magnetic declination: compass reading $=Q-D$, with the declination $D$ positive when magnetic north lies east of true north. Keep the compass away from iron and steel, which pull the needle.**

The declination depends on the place and drifts slowly from year to year; in Indonesia it is within a few degrees, and the World Magnetic Model gives it for any place and date, for example in NOAA's online calculator. With a declination of $1^\circ$ east, the qibla of Jakarta, $295.15^\circ$, is set on the compass as $294.15^\circ$.

**Local errors are often larger than the declination.** Reinforced concrete, steel beams, cars, loudspeakers and phones beside the compass can turn the needle by several degrees. Take readings in a few spots, away from the building, and compare. The compass in a phone uses a magnetic sensor too: calibrate it, and check whether the app shows true north (it then uses your location to correct the declination) or magnetic north.

**True north without a compass.** Stand a vertical stick on level ground and draw a circle around its foot. In the morning mark where the tip of the shadow touches the circle, and in the afternoon mark where it touches it again. The line through the two marks runs east–west, and the line at right angles to it runs north–south. This uses the symmetry of the sun's path about local noon.`,
            T`**Jarum kompas menunjuk utara magnetik, bukan utara sejati. Kurangkan deklinasi magnetiknya: bacaan kompas $=Q-D$, dengan deklinasi $D$ positif bila utara magnetik berada di timur utara sejati. Jauhkan kompas dari besi dan baja, yang menarik jarumnya.**

Deklinasi bergantung pada tempat dan bergeser perlahan dari tahun ke tahun; di Indonesia besarnya dalam beberapa derajat, dan World Magnetic Model memberikannya untuk setiap tempat dan tanggal, misalnya di kalkulator online NOAA. Dengan deklinasi $1^\circ$ timur, kiblat Jakarta $295{,}15^\circ$ diatur pada kompas sebagai $294{,}15^\circ$.

**Kesalahan setempat sering lebih besar daripada deklinasi.** Beton bertulang, balok baja, mobil, pengeras suara, dan ponsel di dekat kompas dapat memutar jarum beberapa derajat. Ambil bacaan di beberapa titik, jauh dari bangunan, lalu bandingkan. Kompas di ponsel juga memakai sensor magnetik: kalibrasikan, dan periksa apakah aplikasinya menunjukkan utara sejati (aplikasi lalu memakai lokasimu untuk mengoreksi deklinasi) atau utara magnetik.

**Utara sejati tanpa kompas.** Tegakkan tongkat vertikal di tanah datar dan gambar lingkaran di sekeliling pangkalnya. Pada pagi hari tandai titik ujung bayangan menyentuh lingkaran, dan pada sore hari tandai titik ujung bayangan menyentuhnya lagi. Garis melalui kedua tanda itu adalah garis timur–barat, dan garis yang tegak lurus padanya adalah garis utara–selatan. Cara ini memakai simetri lintasan matahari terhadap tengah hari setempat.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- on the ground */
    {
      id: 'on-the-ground',
      heading: L('How do you mark the qibla line on the ground, and how accurate must it be?', 'Bagaimana menandai garis kiblat di tanah, dan seberapa teliti harus?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Mark a true line toward the cardinal direction nearest to the qibla, walk a baseline along it, then step sideways by the baseline times the tangent of the turn; the line from the start to that point is the qibla. From Jakarta: $10$ m due west, then $4.70$ m due north.**

The qibla of Jakarta is $295.15^\circ$, which is west ($270^\circ$) turned $25.15^\circ$ toward north. In the [right triangle](article:basic-trigonometry#right-triangles) with the baseline as the adjacent side, the opposite side is $10\tan25.15^\circ=4.70$ m. A longer baseline makes the line more accurate, because the same measuring error of a centimeter is a smaller angle.

**How much an error matters.** Travel the whole distance $d$ to the Kaaba in a direction that is $\varepsilon$ off, and you pass at a distance $m$ from it with
$$\sin\frac{m}{2R}=\sin\frac{d}{R}\sin\frac{\varepsilon}{2},$$
from the isosceles spherical triangle with two sides $\frac dR$. From Jakarta:
- an error of $1^\circ$ misses the Kaaba by $105$ km, and $0.1^\circ$ by $10.5$ km;
- on a $10$ m line in a room, $1^\circ$ moves the end by $17.5$ cm.

**Small things that change the number.** Moving your place by $1$ km changes the qibla of Jakarta by about $0.003^\circ$, so city coordinates are good enough for a house. The flattened Earth (the WGS 84 ellipsoid) gives $295.02^\circ$ from Jakarta, $0.13^\circ$ less than the sphere, which is about $2$ cm over $10$ m.`,
            T`**Tandai garis yang benar menuju arah mata angin utama yang terdekat dengan kiblat, tarik garis dasar sepanjangnya, lalu melangkah ke samping sejauh garis dasar dikali tangen sudut belokannya; garis dari titik awal ke titik itu adalah kiblat. Dari Jakarta: $10$ m tepat ke barat, lalu $4{,}70$ m tepat ke utara.**

Kiblat Jakarta $295{,}15^\circ$, yaitu barat ($270^\circ$) diputar $25{,}15^\circ$ ke arah utara. Pada [segitiga siku-siku](article:basic-trigonometry#right-triangles) dengan garis dasar sebagai sisi samping, sisi depannya $10\tan25{,}15^\circ=4{,}70$ m. Garis dasar yang lebih panjang membuat garisnya lebih teliti, karena kesalahan ukur satu sentimeter yang sama menjadi sudut yang lebih kecil.

**Seberapa besar pengaruh kesalahan.** Tempuh seluruh jarak $d$ ke Ka’bah dengan arah yang meleset $\varepsilon$, maka kamu lewat pada jarak $m$ dari Ka’bah dengan
$$\sin\frac{m}{2R}=\sin\frac{d}{R}\sin\frac{\varepsilon}{2},$$
dari segitiga bola sama kaki dengan dua sisi $\frac dR$. Dari Jakarta:
- kesalahan $1^\circ$ meleset $105$ km dari Ka’bah, dan $0{,}1^\circ$ meleset $10{,}5$ km;
- pada garis $10$ m di dalam ruangan, $1^\circ$ menggeser ujungnya $17{,}5$ cm.

**Hal kecil yang mengubah angkanya.** Menggeser tempatmu $1$ km mengubah kiblat Jakarta sekitar $0{,}003^\circ$, jadi koordinat kota sudah cukup untuk sebuah rumah. Bumi yang pepat (elipsoid WGS 84) memberi $295{,}02^\circ$ dari Jakarta, $0{,}13^\circ$ lebih kecil daripada bola, yaitu sekitar $2$ cm pada $10$ m.`,
          ),
        },
        { kind: 'widget', name: 'qbground' },
      ],
    },

    /* ----------------------------------------------------------------------------- special places */
    {
      id: 'special-places',
      heading: L('Where on Earth is every direction the qibla?', 'Di mana di Bumi semua arah adalah kiblat?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**At the antipode of the Kaaba, the point exactly on the other side of the Earth at $21.4225^\circ$ S and $140.1738^\circ$ W, every great circle leads to the Kaaba, so every direction is the qibla. It lies in the Pacific Ocean among the islands of French Polynesia.**

Near the antipode the qibla turns fast: it points straight away from the antipode. About $2.5$ km north of it the qibla is due north, $2.5$ km east of it due east, and $2.5$ km south of it due south. The formula shows why: the denominator and the numerator both shrink toward $0$ there, and their ratio depends on the direction you came from.

Other special places:
- **At the Kaaba** there is no direction to compute; one faces the building.
- **At the North Pole** every direction is south, and the qibla is along the meridian of $39.83^\circ$ E.
- **Medina**, $339$ km away, has the qibla $176.24^\circ$, almost due south.
- **Anchorage**, in Alaska, has $350.88^\circ$, almost due north, over the Arctic.`,
            T`**Di titik antipoda Ka’bah, titik tepat di sisi lain Bumi pada $21{,}4225^\circ$ LS dan $140{,}1738^\circ$ BB, setiap lingkaran besar menuju Ka’bah, sehingga semua arah adalah kiblat. Titik itu terletak di Samudra Pasifik, di antara pulau-pulau Polinesia Prancis.**

Di dekat antipoda kiblat berputar cepat: kiblat menunjuk tepat menjauhi antipoda. Sekitar $2{,}5$ km di utaranya kiblat tepat ke utara, $2{,}5$ km di timurnya tepat ke timur, dan $2{,}5$ km di selatannya tepat ke selatan. Rumusnya menunjukkan alasannya: penyebut dan pembilang sama-sama mengecil menuju $0$ di sana, dan perbandingannya bergantung pada arah kedatanganmu.

Tempat istimewa lainnya:
- **Di Ka’bah** tidak ada arah yang perlu dihitung; orang menghadap bangunannya.
- **Di Kutub Utara** semua arah adalah selatan, dan kiblat menyusuri meridian $39{,}83^\circ$ BT.
- **Madinah**, berjarak $339$ km, kiblatnya $176{,}24^\circ$, hampir tepat ke selatan.
- **Anchorage**, di Alaska, kiblatnya $350{,}88^\circ$, hampir tepat ke utara, melintasi Arktik.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- code */
    {
      id: 'qibla-in-code',
      heading: L('How do you calculate the qibla direction in code?', 'Bagaimana menghitung arah kiblat dalam kode?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Convert the degrees to radians, compute the numerator and the denominator of the four-part formula, and let ´atan2´ choose the quarter; the cosine rule gives the distance. Where ´atan2´ is not available, apply the sign table by hand, as the C++ program below does.**

The JavaScript program compares the start of the great circle with the bearing of the rhumb line, the straight line of a Mercator map.`,
            T`**Ubah derajat ke radian, hitung pembilang dan penyebut rumus empat bagian, lalu biarkan ´atan2´ memilih kuadrannya; aturan kosinus memberi jaraknya. Bila ´atan2´ tidak tersedia, terapkan tabel tanda secara manual, seperti program C++ di bawah.**

Program JavaScript membandingkan arah awal lingkaran besar dengan arah loksodrom, garis lurus pada peta Mercator.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('Python: the qibla and the distance of five cities', 'Python: kiblat dan jarak lima kota'),
          code: `import math

KAABA = (21.4225, 39.8262)  # latitude, longitude in degrees


def qibla(lat, lon):
    """Azimuth of the qibla (degrees clockwise from true north) and the distance in km."""
    f1, f2 = math.radians(lat), math.radians(KAABA[0])
    dl = math.radians(KAABA[1] - lon)
    y = math.sin(dl)
    x = math.cos(f1) * math.tan(f2) - math.sin(f1) * math.cos(dl)
    q = math.degrees(math.atan2(y, x)) % 360
    c = math.acos(math.sin(f1) * math.sin(f2) + math.cos(f1) * math.cos(f2) * math.cos(dl))
    return round(q, 2), round(6371 * c)


for name, lat, lon in [("Jakarta", -6.2088, 106.8456), ("Surabaya", -7.2575, 112.7521),
                       ("Jayapura", -2.5337, 140.7181), ("London", 51.5074, -0.1278),
                       ("New York", 40.7128, -74.006)]:
    print(name, qibla(lat, lon))

# Jakarta (295.15, 7920)
# Surabaya (294.03, 8562)
# Jayapura (291.34, 11238)
# London (118.99, 4794)
# New York (58.48, 10306)`,
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('JavaScript: the great circle against the straight line of a Mercator map', 'JavaScript: lingkaran besar melawan garis lurus peta Mercator'),
          code: `// the shortest way (great circle) against the straight line of a Mercator map (rhumb line)
const rad = (d) => (d * Math.PI) / 180
const deg = (r) => (r * 180) / Math.PI
const kaaba = { lat: 21.4225, lon: 39.8262 }

function greatCircleStart(lat, lon) {
  const [f1, f2, dl] = [rad(lat), rad(kaaba.lat), rad(kaaba.lon - lon)]
  const y = Math.sin(dl) * Math.cos(f2)
  const x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl)
  return (deg(Math.atan2(y, x)) + 360) % 360
}

function rhumbBearing(lat, lon) {
  const psi = (f) => Math.log(Math.tan(Math.PI / 4 + rad(f) / 2))
  const dl = rad(kaaba.lon - lon)
  return (deg(Math.atan2(dl, psi(kaaba.lat) - psi(lat))) + 360) % 360
}

for (const [name, lat, lon] of [['New York', 40.7128, -74.006], ['Jakarta', -6.2088, 106.8456]]) {
  console.log(name, greatCircleStart(lat, lon).toFixed(2), rhumbBearing(lat, lon).toFixed(2))
}

// New York 58.48 101.28
// Jakarta 295.15 292.79`,
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('C++', 'C++'),
          code: `#include <cmath>
#include <cstdio>
using namespace std;

const double PI = 3.14159265358979;
double rad(double d) { return d * PI / 180; }
double deg(double r) { return r * 180 / PI; }

// the sign table: the numerator says east or west, the denominator north or south
double azimuth(double y, double x) {
  if (x == 0) {
    if (y > 0) return 90;
    return 270;
  }
  double q = deg(atan(fabs(y / x)));
  if (y >= 0 && x > 0) return q;
  if (y >= 0) return 180 - q;
  if (x < 0) return 180 + q;
  return 360 - q;
}

int main() {
  double lat = -6.2088, lon = 106.8456;   // Jakarta
  double latK = 21.4225, lonK = 39.8262;  // the Kaaba
  double dl = rad(lonK - lon);
  double y = sin(dl);
  double x = cos(rad(lat)) * tan(rad(latK)) - sin(rad(lat)) * cos(dl);
  double q = azimuth(y, x);
  printf("tan Q = %.4f / %.4f\\n", y, x);
  printf("qibla %.2f degrees\\n", q);
  // the distance, and how far a 1 degree error passes from the Kaaba
  double c = acos(sin(rad(lat)) * sin(rad(latK)) + cos(rad(lat)) * cos(rad(latK)) * cos(dl));
  double miss = 2 * 6371 * asin(sin(c) * sin(rad(0.5)));
  printf("distance %.0f km and a 1 degree error misses by %.1f km\\n", 6371 * c, miss);
  // on the ground: 10 m due west, then this far due north
  printf("10 m west then %.2f m north\\n", 10 * tan(rad(q - 270)));
  return 0;
}

/* output:
tan Q = -0.9206 / 0.4323
qibla 295.15 degrees
distance 7920 km and a 1 degree error misses by 105.3 km
10 m west then 4.70 m north
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('How was the qibla direction determined in history?', 'Bagaimana arah kiblat ditentukan dalam sejarah?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The first mosques far from Mecca were oriented by traditional methods, such as the rising and setting points of the sun and stars, and their directions varied. From the ninth century Muslim astronomers solved the problem exactly with spherical trigonometry, and their methods are the ones used today.**
- **Baghdad, ninth century.** Astronomers such as Habash al-Hasib gave exact constructions for the qibla, drawn on a flat diagram (an analemma) that folds the sphere onto the plane.
- **Al-Biruni, about 1025.** His book on determining the coordinates of places measured longitudes and latitudes, computed the distances between cities, and worked out the qibla of Ghazni step by step.
- **Damascus, fourteenth century.** Al-Khalili computed a table that gives the qibla for every whole degree of latitude and longitude across the Muslim world, thousands of entries.
- **Indonesia, late nineteenth century.** Ahmad Dahlan, who later founded Muhammadiyah, is remembered for correcting the qibla of the Great Mosque of Yogyakarta toward the calculated direction.
- **Twentieth century.** Muslims in North America debated whether the qibla is northeast, along the great circle, or southeast, along the map; the great circle prevailed in most mosques.
- **Today.** The Ministry of Religious Affairs of Indonesia announces the rashdul qiblat days each year, and calculation, satellite positions and the sun are used together to check mosque directions.`,
            T`**Masjid-masjid pertama yang jauh dari Mekah diarahkan dengan cara tradisional, seperti titik terbit dan terbenam matahari dan bintang, dan arahnya beragam. Sejak abad kesembilan para astronom Muslim menyelesaikan masalahnya secara tepat dengan trigonometri bola, dan cara merekalah yang dipakai sampai sekarang.**
- **Baghdad, abad kesembilan.** Astronom seperti Habash al-Hasib memberi lukisan tepat untuk kiblat, digambar pada diagram datar (analema) yang melipat bola ke bidang.
- **Al-Biruni, sekitar 1025.** Bukunya tentang penentuan koordinat tempat mengukur bujur dan lintang, menghitung jarak antarkota, dan mengerjakan kiblat kota Ghazni langkah demi langkah.
- **Damaskus, abad keempat belas.** Al-Khalili menyusun tabel yang memberi kiblat untuk setiap derajat bulat lintang dan bujur di seluruh dunia Islam, ribuan isian.
- **Indonesia, akhir abad kesembilan belas.** Ahmad Dahlan, yang kemudian mendirikan Muhammadiyah, dikenang karena meluruskan kiblat Masjid Gedhe Kauman Yogyakarta ke arah hasil hitungan.
- **Abad kedua puluh.** Umat Islam di Amerika Utara memperdebatkan apakah kiblat ke timur laut, mengikuti lingkaran besar, atau ke tenggara, mengikuti peta; lingkaran besar dipakai di sebagian besar masjid.
- **Sekarang.** Kementerian Agama mengumumkan hari rashdul qiblat setiap tahun, dan perhitungan, posisi satelit, serta matahari dipakai bersama untuk memeriksa arah masjid.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What are the common mistakes in finding the qibla direction?', 'Apa kesalahan umum dalam menentukan arah kiblat?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The most common mistakes in finding the qibla are the seven below, each with the correct way.**

| Mistake | Correct |
|---|---|
| ❌ The qibla from Indonesia is due west | It is $20^\circ$ to $25^\circ$ north of west, about $290^\circ$ to $295^\circ$. |
| ❌ Draw a straight line to Mecca on a world map | That is a rhumb line; the qibla follows the great circle. |
| ❌ Take $\arctan$ of the fraction as the answer | Read the signs of the numerator and denominator, or use atan2. |
| ❌ $\Delta\lambda=\lambda-\lambda_K$ | It is $\lambda_K-\lambda$; the wrong sign mirrors the answer east to west. |
| ❌ Set the compass to the azimuth as it is | Subtract the magnetic declination, away from steel. |
| ❌ At rashdul qiblat, follow the shadow from the stick to its tip | The shadow points away from the sun: the qibla runs from the tip to the stick. |
| ❌ Put degrees straight into sin and cos in code | Convert to radians first. |`,
            T`**Kesalahan paling umum dalam menentukan kiblat adalah tujuh hal berikut, masing-masing dengan cara yang benar.**

| Kesalahan | Yang benar |
|---|---|
| ❌ Kiblat dari Indonesia tepat ke barat | Kiblatnya $20^\circ$ sampai $25^\circ$ dari barat ke utara, sekitar $290^\circ$ sampai $295^\circ$. |
| ❌ Menarik garis lurus ke Mekah di peta dunia | Itu loksodrom; kiblat mengikuti lingkaran besar. |
| ❌ Memakai $\arctan$ pecahannya sebagai jawaban | Baca tanda pembilang dan penyebutnya, atau pakai atan2. |
| ❌ $\Delta\lambda=\lambda-\lambda_K$ | Yang benar $\lambda_K-\lambda$; tanda yang salah mencerminkan jawabannya dari timur ke barat. |
| ❌ Mengatur kompas pada azimut apa adanya | Kurangkan deklinasi magnetik, jauh dari baja. |
| ❌ Saat rashdul qiblat, mengikuti bayangan dari tongkat ke ujungnya | Bayangan menjauhi matahari: kiblat berjalan dari ujung bayangan ke tongkat. |
| ❌ Memasukkan derajat langsung ke sin dan cos dalam kode | Ubah ke radian lebih dulu. |`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- practice */
    {
      id: 'practice',
      heading: L('Practice: test your understanding', 'Latihan: uji pemahamanmu'),
      blocks: [
        {
          kind: 'text',
          text: L(
            'These questions mix everything above. A wrong answer costs nothing here: read the hint and try again.',
            'Soal-soal ini mencampur semua yang dibahas di atas. Jika jawabanmu belum tepat, perhatikan petunjuk yang tersedia, lalu coba kembali.',
          ),
        },
        {
          kind: 'activity',
          title: L('True or false?', 'Benar atau salah?'),
          step: {
            kind: 'judge',
            id: 'p1',
            prompt: L('Decide whether each statement is True or False.', 'Tentukan tiap pernyataan Benar atau Salah.'),
            statements: [
              L(T`The qibla is measured clockwise from true north.`, T`Kiblat diukur searah jarum jam dari utara sejati.`),
              L(T`From Indonesia the qibla is due west.`, T`Dari Indonesia kiblat tepat ke barat.`),
              L(T`From New York the qibla is northeast.`, T`Dari New York kiblat ke timur laut.`),
              L(T`A straight line on a Mercator map is the shortest path.`, T`Garis lurus di peta Mercator adalah jalan terpendek.`),
              L(T`When the sun is over the Kaaba, it shows the qibla wherever it is up.`, T`Saat matahari di atas Ka’bah, ia menunjukkan kiblat di mana pun ia terlihat.`),
              L(T`A compass needle points to true north.`, T`Jarum kompas menunjuk utara sejati.`),
            ],
            answer: [true, false, true, false, true, false],
            explain: L(
              T`The qibla from Indonesia is about $20^\circ$ to $25^\circ$ north of west; a Mercator straight line is a rhumb line, longer than the great circle; a compass points to magnetic north. The rest is true.`,
              T`Kiblat dari Indonesia sekitar $20^\circ$ sampai $25^\circ$ dari barat ke utara; garis lurus Mercator adalah loksodrom, lebih panjang daripada lingkaran besar; kompas menunjuk utara magnetik. Sisanya benar.`,
            ),
            hint: L(T`Think of where Mecca lies against the equator, and what a compass needle follows.`, T`Pikirkan letak Mekah terhadap khatulistiwa, dan apa yang diikuti jarum kompas.`),
          },
        },
        {
          kind: 'activity',
          title: L('The difference in longitude', 'Selisih bujur'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`$\Delta\lambda=\lambda_K-\lambda$ with $\lambda_K=39.8262^\circ$.`, T`$\Delta\lambda=\lambda_K-\lambda$ dengan $\lambda_K=39{,}8262^\circ$.`), L(T`$39.8262-112.7521$.`, T`$39{,}8262-112{,}7521$.`)],
            explain: L(T`$\Delta\lambda=39.8262^\circ-112.7521^\circ=-72.9259^\circ$: the Kaaba is west of Surabaya.`, T`$\Delta\lambda=39{,}8262^\circ-112{,}7521^\circ=-72{,}9259^\circ$: Ka’bah di barat Surabaya.`),
            prompt: L(T`Surabaya is at longitude $112.7521^\circ$ E. Find $\Delta\lambda$ in degrees.`, T`Surabaya berada pada bujur $112{,}7521^\circ$ BT. Tentukan $\Delta\lambda$ dalam derajat.`),
            given: String.raw`\Delta\lambda=\lambda_K-\lambda`,
            blanks: [{ label: String.raw`\Delta\lambda =`, answer: -72.9259, tol: 0.001 }],
          },
        },
        {
          kind: 'activity',
          title: L('The quarter of the compass', 'Kuadran kompas'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`Negative numerator: west. Positive denominator: north.`, T`Pembilang negatif: barat. Penyebut positif: utara.`), L(T`$q=\arctan\frac{0.9}{0.4}=66.04^\circ$, and $Q=360^\circ-q$.`, T`$q=\arctan\frac{0{,}9}{0{,}4}=66{,}04^\circ$, dan $Q=360^\circ-q$.`)],
            explain: L(T`West leaning north: $Q=360^\circ-66.04^\circ=293.96^\circ$.`, T`Barat condong ke utara: $Q=360^\circ-66{,}04^\circ=293{,}96^\circ$.`),
            prompt: L(T`For some place the numerator is $-0.9$ and the denominator is $0.4$. What is the qibla azimuth $Q$ in degrees?`, T`Untuk suatu tempat pembilangnya $-0{,}9$ dan penyebutnya $0{,}4$. Berapa azimut kiblat $Q$ dalam derajat?`),
            given: String.raw`\tan Q=\frac{-0.9}{0.4}`,
            blanks: [{ label: 'Q =', answer: 293.9625, tol: 0.05 }],
          },
        },
        {
          kind: 'activity',
          title: L('Across the Atlantic', 'Melintasi Atlantik'),
          step: {
            kind: 'quiz',
            id: 'p4',
            prompt: L(T`Which way is the qibla from New York?`, T`Ke mana arah kiblat dari New York?`),
            options: [L('Northeast, about 58°', 'Timur laut, sekitar 58°'), L('East-southeast, about 101°', 'Timur-tenggara, sekitar 101°'), L('Southeast, about 135°', 'Tenggara, sekitar 135°'), L('Due east, 90°', 'Tepat ke timur, 90°')],
            answer: 0,
            explain: L(T`The great circle from New York leaves at $58.48^\circ$, northeast; $101.28^\circ$ is the straight line of a Mercator map.`, T`Lingkaran besar dari New York berangkat pada $58{,}48^\circ$, timur laut; $101{,}28^\circ$ adalah garis lurus peta Mercator.`),
            hint: L(T`The qibla follows the great circle, which bends toward the pole on a Mercator map.`, T`Kiblat mengikuti lingkaran besar, yang melengkung ke arah kutub pada peta Mercator.`),
          },
        },
        {
          kind: 'activity',
          title: L('On the ground', 'Di tanah'),
          step: {
            kind: 'math',
            id: 'p5',
            hints: [L(T`The sideways step is the baseline times $\tan$ of the turn.`, T`Langkah ke samping adalah garis dasar dikali $\tan$ sudut belokan.`), L(T`$8\tan24^\circ$.`, T`$8\tan24^\circ$.`)],
            explain: L(T`$8\tan24^\circ\approx3.56$ m.`, T`$8\tan24^\circ\approx3{,}56$ m.`),
            prompt: L(T`The qibla is west turned $24^\circ$ toward north. You walk $8$ m due west. How many meters due north must you step?`, T`Kiblat adalah barat diputar $24^\circ$ ke utara. Kamu berjalan $8$ m tepat ke barat. Berapa meter kamu harus melangkah tepat ke utara?`),
            given: String.raw`8\tan24^\circ`,
            blanks: [{ label: 'm =', answer: 3.5618, tol: 0.02 }],
          },
        },
        {
          kind: 'activity',
          title: L('The compass reading', 'Bacaan kompas'),
          step: {
            kind: 'math',
            id: 'p6',
            hints: [L(T`Compass reading $=Q-D$.`, T`Bacaan kompas $=Q-D$.`), L(T`$294-1.5$.`, T`$294-1{,}5$.`)],
            explain: L(T`$294^\circ-1.5^\circ=292.5^\circ$.`, T`$294^\circ-1{,}5^\circ=292{,}5^\circ$.`),
            prompt: L(T`The qibla is $294^\circ$ and the magnetic declination is $1.5^\circ$ east. What should the compass read?`, T`Kiblatnya $294^\circ$ dan deklinasi magnetiknya $1{,}5^\circ$ timur. Berapa bacaan kompasnya?`),
            given: String.raw`Q-D`,
            blanks: [{ label: { en: '\\text{deg} =', id: '\\text{derajat} =' }, answer: 292.5, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('The shadow at rashdul qiblat', 'Bayangan saat rashdul qiblat'),
          step: {
            kind: 'quiz',
            id: 'p7',
            prompt: L(T`At the moment the sun is over the Kaaba, which way along the shadow of an upright stick is the qibla?`, T`Saat matahari di atas Ka’bah, ke arah mana di sepanjang bayangan tongkat tegak kiblatnya?`),
            options: [L('From the tip of the shadow toward the stick', 'Dari ujung bayangan menuju tongkat'), L('From the stick toward the tip of the shadow', 'Dari tongkat menuju ujung bayangan'), L('At right angles to the shadow', 'Tegak lurus pada bayangan'), L('The shadow says nothing about the qibla', 'Bayangan tidak menunjukkan apa pun tentang kiblat')],
            answer: 0,
            explain: L(T`The sun stands in the qibla direction, and the shadow points away from the sun; so the qibla runs from the tip back to the stick, toward the sun.`, T`Matahari berada di arah kiblat, dan bayangan menjauhi matahari; jadi kiblat berjalan dari ujung bayangan kembali ke tongkat, menuju matahari.`),
            hint: L(T`Where is the sun, and which way does a shadow point?`, T`Di mana matahari, dan ke mana bayangan menunjuk?`),
          },
        },
        {
          kind: 'activity',
          title: L('A two-degree error', 'Kesalahan dua derajat'),
          step: {
            kind: 'math',
            id: 'p8',
            hints: [L(T`$\sin\frac{m}{2R}=\sin\frac dR\sin\frac\varepsilon2$ with $R=6371$, $d=8000$, $\varepsilon=2^\circ$.`, T`$\sin\frac{m}{2R}=\sin\frac dR\sin\frac\varepsilon2$ dengan $R=6371$, $d=8000$, $\varepsilon=2^\circ$.`), L(T`$\frac dR=1.2557$ radians, and $\sin1.2557=0.9508$.`, T`$\frac dR=1{,}2557$ radian, dan $\sin1{,}2557=0{,}9508$.`)],
            explain: L(T`$\sin\frac{m}{2R}=0.9508\sin1^\circ=0.01659$, so $m=2\cdot6371\cdot0.01659\approx211$ km.`, T`$\sin\frac{m}{2R}=0{,}9508\sin1^\circ=0{,}01659$, sehingga $m=2\cdot6371\cdot0{,}01659\approx211$ km.`),
            prompt: L(T`A place is $8000$ km from the Kaaba, and its qibla line is $2^\circ$ off. About how many km from the Kaaba does the line pass?`, T`Sebuah tempat berjarak $8000$ km dari Ka’bah, dan garis kiblatnya meleset $2^\circ$. Kira-kira berapa km dari Ka’bah garis itu lewat?`),
            given: String.raw`\sin\frac{m}{2R}=\sin\frac{d}{R}\sin\frac{\varepsilon}{2}`,
            blanks: [{ label: 'm =', answer: 211.44, tol: 1.5 }],
          },
        },
      ],
    },

    /* ----------------------------------------------------------------------------- summary */
    {
      id: 'summary',
      heading: L('Summary: the qibla direction at a glance', 'Ringkasan: arah kiblat sekilas'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`- **Definition:** the azimuth, clockwise from true north, at which the great circle to the Kaaba ($21.4225^\circ$ N, $39.8262^\circ$ E) sets off.
- **Formula:** $\tan Q=\frac{\sin\Delta\lambda}{\cos\varphi\tan\varphi_K-\sin\varphi\cos\Delta\lambda}$ with $\Delta\lambda=\lambda_K-\lambda$; the signs choose the quarter.
- **Indonesia:** about $290^\circ$ to $295^\circ$, $20^\circ$ to $25^\circ$ north of west; Jakarta $295.15^\circ$.
- **Maps:** a straight line on a Mercator map is a rhumb line; from New York it gives $101^\circ$ against the qibla $58^\circ$.
- **The sun:** over the Kaaba around May 27–28 at 09:18 UTC and July 15–16 at 09:27 UTC; on other days the shadow lines up at times that can be computed.
- **Compass:** reading $=Q-D$, away from steel; true north also comes from equal shadows.
- **On the ground:** a baseline and a sideways step of baseline times $\tan$ of the turn; $1^\circ$ off from Jakarta misses by $105$ km.`,
            T`- **Definisi:** azimut, searah jarum jam dari utara sejati, tempat lingkaran besar menuju Ka’bah ($21{,}4225^\circ$ LU, $39{,}8262^\circ$ BT) berangkat.
- **Rumus:** $\tan Q=\frac{\sin\Delta\lambda}{\cos\varphi\tan\varphi_K-\sin\varphi\cos\Delta\lambda}$ dengan $\Delta\lambda=\lambda_K-\lambda$; tandanya memilih kuadran.
- **Indonesia:** sekitar $290^\circ$ sampai $295^\circ$, $20^\circ$ sampai $25^\circ$ dari barat ke utara; Jakarta $295{,}15^\circ$.
- **Peta:** garis lurus di peta Mercator adalah loksodrom; dari New York garis itu memberi $101^\circ$, sedangkan kiblatnya $58^\circ$.
- **Matahari:** di atas Ka’bah sekitar 27–28 Mei pukul 09:18 UTC dan 15–16 Juli pukul 09:27 UTC; pada hari lain bayangan searah kiblat pada jam yang dapat dihitung.
- **Kompas:** bacaan $=Q-D$, jauh dari baja; utara sejati juga diperoleh dari bayangan yang sama panjang.
- **Di tanah:** garis dasar dan langkah ke samping sejauh garis dasar dikali $\tan$ sudut belokan; meleset $1^\circ$ dari Jakarta berarti meleset $105$ km.`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Qibla', 'Kiblat'), definition: L('The direction Muslims face in prayer, toward the Kaaba in Mecca; far away it is the start of the great circle to the Kaaba.', 'Arah yang dihadapi umat Islam ketika salat, menuju Ka’bah di Mekah; dari jauh, arah itu adalah awal lingkaran besar menuju Ka’bah.') },
    { term: L('Azimuth', 'Azimut'), definition: L('An angle measured clockwise from true north along the horizon, from 0 to 360 degrees.', 'Sudut yang diukur searah jarum jam dari utara sejati sepanjang ufuk, dari 0 sampai 360 derajat.') },
    { term: L('Great circle', 'Lingkaran besar'), definition: L('A circle on a sphere whose center is the center of the sphere; its arcs are the shortest paths on the surface.', 'Lingkaran pada bola yang pusatnya pusat bola itu; busurnya adalah jalan terpendek di permukaan.') },
    { term: L('Spherical triangle', 'Segitiga bola'), definition: L('A triangle on a sphere whose sides are arcs of great circles, measured as angles at the center.', 'Segitiga pada bola yang sisi-sisinya busur lingkaran besar, diukur sebagai sudut di pusat.') },
    { term: L('Rhumb line', 'Loksodrom'), definition: L('A path that crosses every meridian at the same angle; it is a straight line on a Mercator map but not the shortest path.', 'Lintasan yang memotong setiap meridian dengan sudut sama; garis lurus pada peta Mercator tetapi bukan jalan terpendek.') },
    { term: L('Subsolar point', 'Titik subsolar'), definition: L('The point on the Earth where the sun is straight overhead at a given moment.', 'Titik di Bumi tempat matahari tepat berada di atas kepala pada saat tertentu.') },
    { term: L('Magnetic declination', 'Deklinasi magnetik'), definition: L('The angle between magnetic north and true north at a place, counted positive when magnetic north lies to the east.', 'Sudut antara utara magnetik dan utara sejati di suatu tempat, dihitung positif bila utara magnetik berada di timur.') },
    { term: L('Rashdul qiblat', 'Rashdul qiblat'), definition: L('The moment when the sun stands over the Kaaba, around May 27 to 28 and July 15 to 16, when shadows show the qibla.', 'Saat matahari berada di atas Ka’bah, sekitar 27 sampai 28 Mei dan 15 sampai 16 Juli, ketika bayangan menunjukkan kiblat.') },
    { term: L('Antipode', 'Antipoda'), definition: L('The point exactly opposite a given point through the center of the Earth.', 'Titik yang tepat berseberangan dengan suatu titik melalui pusat Bumi.') },
  ],

  howTo: [
    {
      name: L('How to calculate the qibla direction of a place', 'Cara menghitung arah kiblat suatu tempat'),
      description: L('Use the coordinates of the place and of the Kaaba, the four-part formula and the signs of its parts, then mark the line on the ground.', 'Pakai koordinat tempat dan Ka’bah, rumus empat bagian dan tanda bagian-bagiannya, lalu tandai garisnya di tanah.'),
      steps: [
        { name: L('Find the coordinates', 'Cari koordinatnya'), text: L('Note the latitude and longitude of the place in degrees, north and east positive, and those of the Kaaba, 21.4225 and 39.8262.', 'Catat lintang dan bujur tempat dalam derajat, utara dan timur positif, serta milik Ka’bah, 21,4225 dan 39,8262.') },
        { name: L('Subtract the longitudes', 'Kurangkan bujurnya'), text: L('Compute the longitude of the Kaaba minus that of the place, and bring it between minus 180 and 180 degrees.', 'Hitung bujur Ka’bah dikurangi bujur tempat, lalu bawa ke antara minus 180 dan 180 derajat.') },
        { name: L('Compute the two parts', 'Hitung kedua bagiannya'), text: L('The numerator is the sine of the difference; the denominator is cos of the latitude times tan of the Kaaba latitude, minus sin of the latitude times cos of the difference.', 'Pembilangnya sinus selisih bujur; penyebutnya cos lintang dikali tan lintang Ka’bah, dikurangi sin lintang dikali cos selisih bujur.') },
        { name: L('Choose the quarter', 'Pilih kuadrannya'), text: L('Take the acute angle whose tangent is the size of the fraction and place it by the signs, or use atan2, to get the azimuth from true north.', 'Ambil sudut lancip yang tangennya sebesar pecahan itu dan tempatkan menurut tandanya, atau pakai atan2, untuk mendapatkan azimut dari utara sejati.') },
        { name: L('Mark it on the ground', 'Tandai di tanah'), text: L('Lay a true line toward the nearest cardinal direction, walk a baseline, step sideways by the baseline times the tangent of the turn, and join the start to that point.', 'Buat garis yang benar menuju arah mata angin utama terdekat, tarik garis dasar, melangkah ke samping sejauh garis dasar dikali tangen belokannya, lalu hubungkan titik awal dengan titik itu.') },
      ],
    },
  ],

  faq: [
    {
      q: L('What is the qibla direction from Jakarta?', 'Berapa arah kiblat dari Jakarta?'),
      a: L(
        'From Jakarta the qibla is at an azimuth of about 295.15 degrees from true north, which is west turned about 25 degrees toward north. The Kaaba is about 7920 km away along the great circle.',
        'Dari Jakarta kiblat berada pada azimut sekitar 295,15 derajat dari utara sejati, yaitu barat diputar sekitar 25 derajat ke arah utara. Ka’bah berjarak sekitar 7920 km sepanjang lingkaran besar.',
      ),
    },
    {
      q: L('Why is the qibla in North America northeast and not southeast?', 'Mengapa kiblat di Amerika Utara ke timur laut dan bukan ke tenggara?'),
      a: L(
        'The shortest path over the Earth from North America to Mecca is a great circle that runs northeast across the Atlantic. A straight line on a Mercator map points east or southeast, but that line is longer and is not the qibla.',
        'Jalan terpendek di permukaan Bumi dari Amerika Utara ke Mekah adalah lingkaran besar yang berjalan ke timur laut melintasi Atlantik. Garis lurus di peta Mercator menunjuk timur atau tenggara, tetapi garis itu lebih panjang dan bukan kiblat.',
      ),
    },
    {
      q: L('When is the sun directly over the Kaaba?', 'Kapan matahari tepat berada di atas Ka’bah?'),
      a: L(
        'Twice a year, around May 27 or 28 at 12:18 and around July 15 or 16 at 12:27 Mecca time, which is 16:18 and 16:27 WIB. At that moment the sun shows the qibla wherever it can be seen.',
        'Dua kali setahun, sekitar 27 atau 28 Mei pukul 12:18 dan sekitar 15 atau 16 Juli pukul 12:27 waktu Mekah, yaitu 16:18 dan 16:27 WIB. Pada saat itu matahari menunjukkan kiblat di mana pun ia terlihat.',
      ),
    },
    {
      q: L('Can I find the qibla with the compass of my phone?', 'Bisakah menentukan kiblat dengan kompas ponsel?'),
      a: L(
        'Yes, roughly. Calibrate the compass, hold the phone flat and away from steel and other devices, and check whether the app uses true north. Compare with the sun or with a line marked on the ground when you need more accuracy.',
        'Bisa, secara kasar. Kalibrasikan kompasnya, pegang ponsel mendatar dan jauh dari baja serta perangkat lain, lalu periksa apakah aplikasinya memakai utara sejati. Bandingkan dengan matahari atau garis di tanah bila perlu lebih teliti.',
      ),
    },
    {
      q: L('How accurate does the qibla direction need to be?', 'Seberapa teliti arah kiblat perlu ditentukan?'),
      a: L(
        'An error of one degree from Indonesia passes about 100 km from the Kaaba, while across a room it shifts the end of a 10 m line by under 20 cm. Many scholars accept facing the general direction after a sincere effort.',
        'Kesalahan satu derajat dari Indonesia lewat sekitar 100 km dari Ka’bah, sedangkan di dalam ruangan hanya menggeser ujung garis 10 m kurang dari 20 cm. Banyak ulama menerima menghadap arah umumnya setelah berusaha sungguh-sungguh.',
      ),
    },
    {
      q: L('What is the formula for the qibla direction?', 'Apa rumus arah kiblat?'),
      a: L(
        'The tangent of the qibla Q equals sin of the longitude difference divided by cos of the latitude times tan of the Kaaba latitude minus sin of the latitude times cos of the longitude difference. The signs of the two parts decide the quarter.',
        'Tangen kiblat Q sama dengan sin selisih bujur dibagi cos lintang dikali tan lintang Ka’bah dikurangi sin lintang dikali cos selisih bujur. Tanda kedua bagian itu menentukan kuadrannya.',
      ),
    },
  ],

  references: [
    { title: 'World-Maps for Finding the Direction and Distance to Mecca', author: 'David A. King', year: 1999, source: 'Brill and Al-Furqan Islamic Heritage Foundation' },
    { title: 'Astronomical Algorithms, 2nd edition', author: 'Jean Meeus', year: 1998, source: 'Willmann-Bell, chapters 13 and 25' },
    { title: 'The Determination of the Coordinates of Positions for the Correction of Distances between Cities', author: 'Abu al-Rayhan al-Biruni', year: 1025, source: 'translated by Jamil Ali, American University of Beirut, 1967' },
  ],

  related: ['sphere', 'prayer-times', 'law-of-cosines', 'basic-trigonometry'],
}
