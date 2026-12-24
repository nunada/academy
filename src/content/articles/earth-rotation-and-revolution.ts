import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './earth-rotation-and-revolution.meta'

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
    T`**Rotation is the Earth turning on its own axis, once every $23$ h $56$ min against the stars; revolution is the Earth going around the Sun, once every $365.256$ days.** Rotation gives day and night and the daily motion of the sky. Revolution, together with the $23.44^\circ$ tilt of the axis, gives the seasons, the changing length of the day and, with its leftover quarter day, leap years.`,
    T`**Rotasi adalah gerak Bumi berputar pada porosnya sendiri, sekali setiap $23$ jam $56$ menit terhadap bintang; revolusi adalah gerak Bumi mengelilingi Matahari, sekali setiap $365{,}256$ hari.** Rotasi menimbulkan siang dan malam serta gerak harian langit. Revolusi, bersama kemiringan poros $23{,}44^\circ$, menimbulkan pergantian musim, perubahan panjang siang, dan, karena sisa seperempat harinya, tahun kabisat.`,
  ),

  keyPoints: [
    L(
      T`One rotation against the stars takes $23$ h $56$ min $4.09$ s, the sidereal day; from noon to noon takes $24$ hours on average, the solar day.`,
      T`Satu rotasi terhadap bintang memerlukan $23$ jam $56$ menit $4{,}09$ detik, yaitu hari sideris; dari tengah hari ke tengah hari rata-rata $24$ jam, yaitu hari matahari.`,
    ),
    L(
      T`A point on the equator turns at about $1\,674$ km/h, and the whole Earth moves along its orbit at about $29.78$ km/s.`,
      T`Titik di khatulistiwa berputar sekitar $1\,674$ km/jam, dan seluruh Bumi bergerak di orbitnya sekitar $29{,}78$ km/detik.`,
    ),
    L(
      T`The seasons come from the $23.44^\circ$ tilt of the axis, not from the distance: Earth is closest to the Sun in early January.`,
      T`Pergantian musim berasal dari kemiringan sumbu $23{,}44^\circ$, bukan dari jarak: Bumi paling dekat dengan Matahari pada awal Januari.`,
    ),
    L(
      T`The noon altitude of the Sun is $90^\circ-|\varphi-\delta|$ at latitude $\varphi$ when its declination is $\delta$.`,
      T`Tinggi Matahari saat tengah hari adalah $90^\circ-|\varphi-\delta|$ di lintang $\varphi$ ketika deklinasinya $\delta$.`,
    ),
    L(
      T`A sundial runs up to about $16$ minutes ahead of a clock and $14$ minutes behind it; this difference is the equation of time.`,
      T`Jam matahari bisa sampai sekitar $16$ menit lebih cepat atau $14$ menit lebih lambat daripada jam biasa; selisih ini disebut perata waktu.`,
    ),
    L(
      T`Foucault's pendulum, the aberration of starlight and stellar parallax show directly that the Earth both rotates and revolves.`,
      T`Bandul Foucault, aberasi cahaya bintang, dan paralaks bintang menunjukkan secara langsung bahwa Bumi berotasi sekaligus berevolusi.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- difference */
    {
      id: 'rotation-vs-revolution',
      heading: L('What is the difference between the rotation and the revolution of the Earth?', 'Apa perbedaan rotasi dan revolusi Bumi?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Rotation is turning on an axis that passes through the body; revolution is going around another body. The Earth does both at once: it spins on the line through the poles while it circles the Sun.**

| | Rotation | Revolution |
|---|---|---|
| Moves around | its own axis | the Sun |
| One round takes | $23$ h $56$ min $4$ s | $365.256$ days |
| Direction | west to east | counterclockwise seen from above the North Pole |
| Typical speed | $1\,674$ km/h at the equator | $29.78$ km/s |
| Main effects | day and night, time zones | seasons, changing day length, the calendar |

Both motions go the same way. Seen from high above the North Pole, the Earth spins counterclockwise and also travels counterclockwise round the Sun. Its axis is not upright: it leans $23.44^\circ$ from the line perpendicular to the orbit, and during a year it keeps pointing the same way in space, toward a spot near the star Polaris. That one fact, a tilted axis that holds its direction while the Earth goes around, is behind most of what follows.

The words are used the same way for other bodies. The Moon, for example, [rotates and revolves in the same time](article:moon-rotation-and-revolution#does-the-moon-rotate), which is why we always see the same side of it.`,
            T`**Rotasi adalah berputar pada poros yang melalui benda itu sendiri; revolusi adalah beredar mengelilingi benda lain. Bumi melakukan keduanya sekaligus: berputar pada garis yang menembus kutub-kutubnya sambil mengelilingi Matahari.**

| | Rotasi | Revolusi |
|---|---|---|
| Berputar mengelilingi | porosnya sendiri | Matahari |
| Satu putaran memerlukan | $23$ jam $56$ menit $4$ detik | $365{,}256$ hari |
| Arah | dari barat ke timur | berlawanan arah jarum jam dilihat dari atas Kutub Utara |
| Kecepatan khas | $1\,674$ km/jam di khatulistiwa | $29{,}78$ km/detik |
| Akibat utama | siang dan malam, pembagian waktu | pergantian musim, panjang siang, kalender |

Kedua gerak itu searah. Dilihat dari jauh di atas Kutub Utara, Bumi berputar berlawanan arah jarum jam dan juga beredar mengelilingi Matahari berlawanan arah jarum jam. Porosnya tidak tegak: ia miring $23{,}44^\circ$ dari garis yang tegak lurus bidang orbit, dan sepanjang setahun tetap menunjuk arah yang sama di angkasa, ke titik di dekat bintang Polaris. Satu fakta itu, poros miring yang mempertahankan arahnya selagi Bumi beredar, menjadi sebab sebagian besar hal berikut.

Istilah yang sama dipakai untuk benda lain. Bulan, misalnya, [berotasi dan berevolusi dalam waktu yang sama](article:moon-rotation-and-revolution#does-the-moon-rotate), sehingga kita selalu melihat sisi yang sama.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- day and night */
    {
      id: 'day-and-night',
      heading: L('Why does the rotation of the Earth give day and night?', 'Mengapa rotasi Bumi menimbulkan siang dan malam?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The Sun lights only half of the globe at a time; as the Earth turns from west to east, each place is carried into the lit half at sunrise and out of it at sunset.** That is also why the Sun, the Moon and the stars rise in the east and set in the west: it is we who turn eastward.

**Effects of the rotation of the Earth:**
- day and night, and the daily rise and set of the Sun and stars;
- different clock times at different longitudes;
- a speed that depends on latitude: about $1\,674$ km/h on the equator, $1\,665$ km/h at Jakarta ($6.2^\circ$ S), $1\,186$ km/h at $45^\circ$ and $839$ km/h at $60^\circ$, and zero at the poles;
- the Coriolis effect, which turns large moving air masses;
- a slightly flattened shape: the equatorial radius, $6\,378.1$ km, is $21.4$ km longer than the polar radius.

We do not feel the speed because it is steady: everything around us, air included, turns with the ground. The line between day and night, the terminator, is not a sharp edge either. Sunlight still scatters in the upper air after the Sun has set, so there is twilight until the Sun is about $18^\circ$ below the horizon. In the globe below, the yellow dot marks the one place where the Sun is straight overhead.`,
            T`**Matahari hanya menyinari separuh Bumi pada satu saat; ketika Bumi berputar dari barat ke timur, setiap tempat terbawa masuk ke separuh yang terang saat Matahari terbit dan keluar darinya saat terbenam.** Itu juga sebabnya Matahari, Bulan, dan bintang terbit di timur dan terbenam di barat: kitalah yang berputar ke timur.

**Akibat rotasi Bumi:**
- siang dan malam, serta terbit dan terbenamnya Matahari dan bintang setiap hari;
- perbedaan waktu antarbujur;
- kecepatan yang bergantung pada lintang: sekitar $1\,674$ km/jam di khatulistiwa, $1\,665$ km/jam di Jakarta ($6{,}2^\circ$ LS), $1\,186$ km/jam di lintang $45^\circ$, $839$ km/jam di lintang $60^\circ$, dan nol di kutub;
- efek Coriolis, yang membelokkan massa udara besar yang bergerak;
- bentuk Bumi yang sedikit pepat: jari-jari khatulistiwa, $6\,378{,}1$ km, lebih panjang $21{,}4$ km daripada jari-jari kutub.

Kita tidak merasakan kecepatan itu karena geraknya tetap: semua di sekitar kita, termasuk udara, ikut berputar bersama tanah. Garis batas siang dan malam, yaitu terminator, juga bukan tepi yang tajam. Cahaya Matahari masih dihamburkan udara atas sesudah Matahari terbenam, sehingga ada senja sampai Matahari berada sekitar $18^\circ$ di bawah ufuk. Pada globe di bawah ini, titik kuning menandai satu-satunya tempat Matahari tepat di atas kepala.`,
          ),
        },
        { kind: 'widget', name: 'eaglobe' },
      ],
    },

    /* ----------------------------------------------------------------------------- sidereal and solar */
    {
      id: 'sidereal-and-solar-day',
      heading: L('Why is a solar day longer than a sidereal day?', 'Mengapa hari matahari lebih panjang daripada hari sideris?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The Earth needs $23$ h $56$ min $4.09$ s to turn once against the stars, but during that time it has moved along its orbit, so it must turn about $1^\circ$ more before the Sun is back at noon: the solar day is $24$ hours on average.**

In one year the Earth turns about $366.24$ times against the stars but has only $365.24$ days from noon to noon; the trip around the Sun takes away exactly one turn. Written with the length of one turn $R$ and the length of the year $Y$:
$$\frac{1}{S}=\frac{1}{R}-\frac{1}{Y}$$
Here $S$ is the solar day. With $R=23.9345$ hours and $Y=365.256$ days it gives $S=24.000$ hours. The same idea gives [the synodic month of the Moon](article:moon-rotation-and-revolution#sidereal-and-synodic-month) from its sidereal month.

The difference, $3$ min $56$ s, is why a star that is due south at $22{:}00$ tonight is there $3$ min $56$ s earlier tomorrow, and why the constellations of the evening sky change with the seasons.

Other planets show the formula at its extremes. A day on Mars lasts $24$ h $40$ min. Mercury turns once in $58.6$ days but its solar day is $176$ days, two of its years. Venus turns backward and slowly, so its Sun rises in the west and its solar day is about $117$ days.`,
            T`**Bumi memerlukan $23$ jam $56$ menit $4{,}09$ detik untuk berputar sekali terhadap bintang, tetapi selama itu Bumi sudah bergerak di orbitnya, sehingga harus berputar sekitar $1^\circ$ lagi sebelum Matahari kembali ke tengah hari: hari matahari rata-rata $24$ jam.**

Dalam setahun Bumi berputar sekitar $366{,}24$ kali terhadap bintang, tetapi hanya mengalami $365{,}24$ hari dari tengah hari ke tengah hari; perjalanan mengelilingi Matahari mengurangi tepat satu putaran. Dengan lama satu putaran $R$ dan lama satu tahun $Y$:
$$\frac{1}{S}=\frac{1}{R}-\frac{1}{Y}$$
Di sini $S$ adalah hari matahari. Dengan $R=23{,}9345$ jam dan $Y=365{,}256$ hari diperoleh $S=24{,}000$ jam. Gagasan yang sama menghasilkan [bulan sinodis Bulan](article:moon-rotation-and-revolution#sidereal-and-synodic-month) dari bulan siderisnya.

Selisih $3$ menit $56$ detik itulah sebabnya bintang yang tepat di selatan pukul $22{:}00$ malam ini akan berada di sana $3$ menit $56$ detik lebih awal besok, dan mengapa rasi bintang di langit malam berganti mengikuti musim.

Planet lain memperlihatkan rumus ini pada kasus ekstrem. Satu hari di Mars lamanya $24$ jam $40$ menit. Merkurius berputar sekali dalam $58{,}6$ hari, tetapi hari mataharinya $176$ hari, dua kali tahunnya. Venus berputar lambat ke arah sebaliknya, sehingga Matahari terbit di barat dan hari mataharinya sekitar $117$ hari.`,
          ),
        },
        { kind: 'widget', name: 'eaday' },
      ],
    },

    /* ----------------------------------------------------------------------------- time zones */
    {
      id: 'time-zones',
      heading: L('How does the turning of the Earth create time zones?', 'Bagaimana rotasi Bumi membuat pembagian waktu?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A full turn is $360^\circ$ in $24$ hours, so the Sun moves $15^\circ$ of longitude each hour, one degree every $4$ minutes; time zones are slices of about that width that share one clock time.**

Indonesia uses three zones, set on meridians $15^\circ$ apart:

| Zone | Ahead of UTC | Central meridian | Examples |
|---|---|---|---|
| WIB, western | $+7$ | $105^\circ$ E | Sumatra, Java, West and Central Kalimantan |
| WITA, central | $+8$ | $120^\circ$ E | Bali, Nusa Tenggara, Sulawesi, East, South and North Kalimantan |
| WIT, eastern | $+9$ | $135^\circ$ E | Maluku, Papua |

Within one zone the Sun still rises later in the west. Banda Aceh, at $95.3^\circ$ E, is $17.4^\circ$ west of Surabaya, so the Sun crosses its meridian about $70$ minutes later although both use WIB. Time zone borders follow countries and provinces more than meridians; China, which spans about $60^\circ$ of longitude, uses a single time. Opposite Greenwich lies the International Date Line, near $180^\circ$: crossing it westward skips a day forward, and crossing eastward repeats one.`,
            T`**Satu putaran penuh adalah $360^\circ$ dalam $24$ jam, sehingga Matahari bergeser $15^\circ$ bujur setiap jam, satu derajat setiap $4$ menit; zona waktu adalah irisan kira-kira selebar itu yang memakai satu jam bersama.**

Indonesia memakai tiga zona, ditetapkan pada meridian yang berjarak $15^\circ$:

| Zona | Selisih dari UTC | Meridian pusat | Contoh |
|---|---|---|---|
| WIB, barat | $+7$ | $105^\circ$ BT | Sumatra, Jawa, Kalimantan Barat dan Tengah |
| WITA, tengah | $+8$ | $120^\circ$ BT | Bali, Nusa Tenggara, Sulawesi, Kalimantan Timur, Selatan, dan Utara |
| WIT, timur | $+9$ | $135^\circ$ BT | Maluku, Papua |

Dalam satu zona pun Matahari terbit lebih lambat di barat. Banda Aceh, pada $95{,}3^\circ$ BT, berada $17{,}4^\circ$ di barat Surabaya, sehingga Matahari melintasi meridiannya sekitar $70$ menit lebih lambat walaupun keduanya memakai WIB. Batas zona waktu lebih mengikuti negara dan provinsi daripada meridian; Tiongkok, yang membentang sekitar $60^\circ$ bujur, memakai satu waktu saja. Di sisi berlawanan Greenwich terdapat Garis Tanggal Internasional, di dekat $180^\circ$: melintasinya ke barat memajukan tanggal satu hari, dan melintasinya ke timur mengulang satu hari.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- seasons */
    {
      id: 'seasons',
      heading: L('Why does the revolution of the Earth give seasons?', 'Mengapa revolusi Bumi menimbulkan pergantian musim?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Seasons come from the tilt of the axis: for half of the orbit the Northern Hemisphere leans toward the Sun and gets higher, longer sunshine, and for the other half the Southern Hemisphere does.**

In short, that is why we have seasons: the axial tilt of the Earth, held in a fixed direction while the planet goes round. The declination $\delta$ of the Sun is the latitude where it is straight overhead. It swings between $+23.44^\circ$ and $-23.44^\circ$, the Tropic of Cancer and the Tropic of Capricorn. The four turning points of 2027, from the US Naval Observatory, are:

| Moment | 2027, UTC | 2027, WIB | Sun is overhead at |
|---|---|---|---|
| March equinox | 20 Mar 20:25 | 21 Mar 03:25 | equator |
| June solstice | 21 Jun 14:11 | 21 Jun 21:11 | $23.44^\circ$ N |
| September equinox | 23 Sep 06:02 | 23 Sep 13:02 | equator |
| December solstice | 22 Dec 02:42 | 22 Dec 09:42 | $23.44^\circ$ S |

WIB, western Indonesian time, is seven hours ahead of UTC, so in Jakarta the March equinox of 2027 falls on 21 March. In 2028, a leap year, the extra day pulls the four moments earlier: 20 March, 20 June, 22 September and 21 December in UTC.

**It is not the distance.** The Earth is closest to the Sun, $147.1$ million km, on 3 January 2027, and farthest, $152.1$ million km, on 5 July. The sunlight is about $7\%$ stronger in January, yet it is winter in the north. The tilt matters far more: at $40^\circ$ N the noon Sun stands $73.4^\circ$ high in June and $26.6^\circ$ in December, and each square meter of ground receives about $\frac{\sin 73.4^\circ}{\sin 26.6^\circ}\approx2.1$ times as much light at noon in June. Why orbits are ellipses, and how the speed changes along them, is part of [the story of planetary orbits](article:ellipse#planet-orbits).

Because the Earth moves slowest near its farthest point, the northern spring and summer are the long seasons: about $92.7$ and $93.7$ days, against $89.9$ for autumn and $89.0$ for winter.

**Near the equator** there is no cold season and hot season of the temperate kind; Indonesia's rainy and dry seasons follow the winds, which in turn follow the Sun. Twice a year the Sun passes straight overhead, a day without a shadow at noon: in Pontianak near the March and September equinoxes, and in Jakarta, in 2027, around 5 March and 9 October.`,
            T`**Musim berasal dari kemiringan sumbu: selama separuh orbit Belahan Bumi Utara condong ke arah Matahari sehingga disinari lebih tinggi dan lebih lama, dan selama separuh lainnya giliran Belahan Bumi Selatan.**

Singkatnya, itulah sebab adanya musim: kemiringan sumbu Bumi yang arahnya tetap selagi planet ini beredar. Deklinasi $\delta$ Matahari adalah lintang tempat Matahari tepat di atas kepala. Nilainya berayun antara $+23{,}44^\circ$ dan $-23{,}44^\circ$, yaitu garis balik utara dan garis balik selatan. Empat titik baliknya pada 2027, dari US Naval Observatory:

| Saat | 2027, UTC | 2027, WIB | Matahari tepat di atas |
|---|---|---|---|
| Ekuinoks Maret | 20 Mar 20:25 | 21 Mar 03:25 | khatulistiwa |
| Solstis Juni | 21 Jun 14:11 | 21 Jun 21:11 | $23{,}44^\circ$ LU |
| Ekuinoks September | 23 Sep 06:02 | 23 Sep 13:02 | khatulistiwa |
| Solstis Desember | 22 Des 02:42 | 22 Des 09:42 | $23{,}44^\circ$ LS |

WIB, waktu Indonesia bagian barat, tujuh jam di depan UTC, sehingga di Jakarta ekuinoks Maret 2027 jatuh pada 21 Maret. Pada 2028, tahun kabisat, tambahan satu hari menarik keempat saat itu lebih awal: 20 Maret, 20 Juni, 22 September, dan 21 Desember dalam UTC.

**Bukan karena jarak.** Bumi paling dekat dengan Matahari, $147{,}1$ juta km, pada 3 Januari 2027, dan paling jauh, $152{,}1$ juta km, pada 5 Juli. Cahaya Matahari sekitar $7\%$ lebih kuat pada Januari, padahal di utara sedang musim dingin. Kemiringan jauh lebih menentukan: pada $40^\circ$ LU Matahari tengah hari setinggi $73{,}4^\circ$ pada Juni dan $26{,}6^\circ$ pada Desember, dan setiap meter persegi tanah menerima sekitar $\frac{\sin 73{,}4^\circ}{\sin 26{,}6^\circ}\approx2{,}1$ kali lebih banyak cahaya saat tengah hari pada Juni. Mengapa orbit berbentuk elips, dan bagaimana kecepatannya berubah sepanjang orbit, dibahas dalam [cerita orbit planet](article:ellipse#planet-orbits).

Karena Bumi bergerak paling lambat di dekat titik terjauhnya, musim semi dan musim panas di utara adalah musim yang panjang: sekitar $92{,}7$ dan $93{,}7$ hari, sedangkan musim gugur $89{,}9$ dan musim dingin $89{,}0$ hari.

**Di dekat khatulistiwa** tidak ada musim dingin dan musim panas seperti di daerah sedang; musim hujan dan musim kemarau di Indonesia mengikuti angin, yang pada gilirannya mengikuti Matahari. Dua kali setahun Matahari lewat tepat di atas kepala, yaitu hari tanpa bayangan saat tengah hari: di Pontianak dekat ekuinoks Maret dan September, dan di Jakarta, pada 2027, sekitar 5 Maret dan 9 Oktober.`,
          ),
        },
        { kind: 'widget', name: 'easeason' },
      ],
    },

    /* ----------------------------------------------------------------------------- day length */
    {
      id: 'day-length',
      heading: L('How long is the day at a given latitude?', 'Berapa panjang siang pada suatu lintang?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**At latitude $\varphi$ with the Sun's declination $\delta$, sunrise and sunset come at an hour angle $H$ with $\cos H=\frac{\sin h_0-\sin\varphi\sin\delta}{\cos\varphi\cos\delta}$, and the day lasts $\frac{2H}{15}$ hours.** Here $h_0=-0.833^\circ$ is the altitude of the Sun's center when its upper edge touches the horizon, allowing for refraction.

The noon altitude is simpler: $90^\circ-|\varphi-\delta|$. On 21 June 2027 in Jakarta, $\varphi=-6.2^\circ$ and $\delta=23.44^\circ$ give $60.4^\circ$, seen in the north; on 22 December the Sun is $72.8^\circ$ high in the south.

| Latitude | Daylight on 21 June 2027 | Daylight on 22 December 2027 |
|---|---|---|
| Equator | $12.1$ h | $12.1$ h |
| Jakarta, $6.2^\circ$ S | $11.8$ h | $12.5$ h |
| Tokyo, $35.7^\circ$ N | $14.6$ h | $9.7$ h |
| London, $51.5^\circ$ N | $16.6$ h | $7.8$ h |
| Tromsø, $69.7^\circ$ N | $24$ h | $0$ h |

Three things show in the table. On the equator the day hardly changes all year. The farther from the equator, the bigger the swing. And inside the polar circles, above $66.56^\circ$, there are days when the Sun never sets and days when it never rises. Even on an equinox the day is a little longer than $12$ hours, because refraction and the size of the Sun's disk count sunrise early and sunset late. The sine and cosine in these formulas are the same ones that shape [the graphs of trigonometric functions](article:trigonometric-graphs#from-the-circle).`,
            T`**Pada lintang $\varphi$ ketika deklinasi Matahari $\delta$, Matahari terbit dan terbenam pada sudut jam $H$ dengan $\cos H=\frac{\sin h_0-\sin\varphi\sin\delta}{\cos\varphi\cos\delta}$, dan siang berlangsung $\frac{2H}{15}$ jam.** Di sini $h_0=-0{,}833^\circ$ adalah tinggi pusat Matahari ketika tepi atasnya menyentuh ufuk, dengan memperhitungkan refraksi.

Tinggi saat tengah hari lebih sederhana: $90^\circ-|\varphi-\delta|$. Pada 21 Juni 2027 di Jakarta, $\varphi=-6{,}2^\circ$ dan $\delta=23{,}44^\circ$ memberi $60{,}4^\circ$, tampak di utara; pada 22 Desember Matahari setinggi $72{,}8^\circ$ di selatan.

| Lintang | Panjang siang 21 Juni 2027 | Panjang siang 22 Desember 2027 |
|---|---|---|
| Khatulistiwa | $12{,}1$ jam | $12{,}1$ jam |
| Jakarta, $6{,}2^\circ$ LS | $11{,}8$ jam | $12{,}5$ jam |
| Tokyo, $35{,}7^\circ$ LU | $14{,}6$ jam | $9{,}7$ jam |
| London, $51{,}5^\circ$ LU | $16{,}6$ jam | $7{,}8$ jam |
| Tromsø, $69{,}7^\circ$ LU | $24$ jam | $0$ jam |

Tiga hal terlihat pada tabel itu. Di khatulistiwa panjang siang hampir tidak berubah sepanjang tahun. Makin jauh dari khatulistiwa, makin besar perubahannya. Dan di dalam lingkaran kutub, di atas $66{,}56^\circ$, ada hari ketika Matahari tidak pernah terbenam dan hari ketika Matahari tidak pernah terbit. Bahkan pada ekuinoks siang sedikit lebih panjang dari $12$ jam, karena refraksi dan ukuran piringan Matahari membuat terbit terhitung lebih awal dan terbenam lebih lambat. Sinus dan kosinus dalam rumus-rumus ini sama dengan yang membentuk [grafik fungsi trigonometri](article:trigonometric-graphs#from-the-circle).`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- equation of time */
    {
      id: 'equation-of-time',
      heading: L('Why is the Sun not highest at 12:00 on the clock?', 'Mengapa Matahari tidak tepat paling tinggi pukul 12:00?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Clocks keep a mean Sun that moves evenly, but the real Sun runs fast and slow, because the orbit is an ellipse and the axis is tilted; the difference, the equation of time, reaches $+16.4$ minutes in early November and $-14.2$ minutes in mid-February.**

- **The ellipse.** The Earth moves faster near perihelion in January, so in those weeks the Sun seems to drift eastward faster against the stars, and solar days are longer.
- **The tilt.** The Sun moves along the ecliptic, which is tilted to the equator. Near the equinoxes part of its motion goes north or south and less of it counts as eastward; near the solstices more of it does.

In 2027 the two added together give a curve that is zero about 16 April, 13 June, 2 September and 25 December. Plot the Sun's declination against the equation of time through a year and you get the analemma, the figure eight you would see by photographing the sky at the same clock time every week.

For Jakarta ($106.83^\circ$ E, WIB) in 2027, solar noon moves from about $12{:}07$ on 11 February to $11{:}36$ on 3 November, a swing of $31$ minutes. In Surabaya the Sun is already highest at $11{:}13$ on 3 November, and in Banda Aceh not until $12{:}53$ on 11 February. The same correction is built into [the timing of a qibla shadow](article:qibla-direction#shadow-any-day): that moment is fixed by the Sun's hour angle, counted from solar noon, not from $12{:}00$. It also sets the Dhuhr line of every table of [prayer times](article:prayer-times#dhuhr).`,
            T`**Jam mengikuti Matahari rata-rata yang bergerak teratur, tetapi Matahari sebenarnya kadang cepat, kadang lambat, karena orbit berbentuk elips dan sumbu Bumi miring; selisihnya, yaitu perata waktu, mencapai $+16{,}4$ menit pada awal November dan $-14{,}2$ menit pada pertengahan Februari.**

- **Elipsnya.** Bumi bergerak lebih cepat di dekat perihelion pada Januari, sehingga pada pekan-pekan itu Matahari tampak bergeser lebih cepat ke timur di antara bintang, dan hari mataharinya lebih panjang.
- **Kemiringannya.** Matahari bergerak sepanjang ekliptika, yang miring terhadap khatulistiwa. Di dekat ekuinoks sebagian geraknya mengarah ke utara atau selatan sehingga lebih sedikit yang terhitung ke timur; di dekat solstis lebih banyak.

Pada 2027 jumlah keduanya memberi kurva yang bernilai nol sekitar 16 April, 13 Juni, 2 September, dan 25 Desember. Gambarlah deklinasi Matahari terhadap perata waktu sepanjang setahun, dan hasilnya analemma, angka delapan yang akan terlihat jika langit dipotret pada jam yang sama setiap pekan.

Untuk Jakarta ($106{,}83^\circ$ BT, WIB) pada 2027, tengah hari matahari bergeser dari sekitar pukul $12{:}07$ pada 11 Februari ke pukul $11{:}36$ pada 3 November, ayunan $31$ menit. Di Surabaya Matahari sudah paling tinggi pukul $11{:}13$ pada 3 November, dan di Banda Aceh baru pukul $12{:}53$ pada 11 Februari. Koreksi yang sama tersimpan dalam [waktu bayangan kiblat](article:qibla-direction#shadow-any-day): saatnya ditentukan oleh sudut jam Matahari, yang dihitung dari tengah hari matahari, bukan dari pukul $12{:}00$. Hal yang sama menentukan baris Zuhur pada setiap [jadwal sholat](article:prayer-times#dhuhr).`,
          ),
        },
        { kind: 'widget', name: 'eaanalemma' },
      ],
    },

    /* ----------------------------------------------------------------------------- proof of rotation */
    {
      id: 'proof-of-rotation',
      heading: L('How do we know the Earth rotates?', 'Bagaimana kita tahu bahwa Bumi berotasi?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A long pendulum keeps swinging in the same direction in space while the floor turns under it; at latitude $\varphi$ its swing plane turns $15.041^\circ\sin\varphi$ each hour, as Léon Foucault showed in Paris in 1851.**

Foucault hung a $28$ kg bob on a $67$ m wire under the dome of the Panthéon. In Paris, at $48.85^\circ$ N, the plane goes once round in about $31.8$ hours. The turn is fastest at the poles, one round in a sidereal day; it is zero on the equator, and it runs counterclockwise instead of clockwise in the Southern Hemisphere. In Jakarta one turn takes about $222$ hours, more than nine days.

**Other evidence:**
- **The Coriolis effect.** Large storms spin counterclockwise north of the equator and clockwise south of it, and almost never form within about $5^\circ$ of the equator. A washbasin is far too small and short-lived for this effect; its swirl depends on how the water was poured.
- **The flattening.** A spinning planet bulges at its equator, as the measured $21.4$ km difference between the radii shows.
- **Falling bodies.** A heavy object dropped down a very deep shaft lands slightly east of the plumb point.
- **Space.** Satellites and astronauts see the globe turn directly, and the ground track of a low satellite slides westward from one orbit to the next as the Earth turns beneath it.`,
            T`**Bandul panjang terus berayun ke arah yang sama di angkasa sementara lantai berputar di bawahnya; pada lintang $\varphi$ bidang ayunnya berputar $15{,}041^\circ\sin\varphi$ setiap jam, seperti ditunjukkan Léon Foucault di Paris pada 1851.**

Foucault menggantung bandul seberat $28$ kg pada kawat sepanjang $67$ m di bawah kubah Panthéon. Di Paris, pada $48{,}85^\circ$ LU, bidangnya berputar sekali dalam sekitar $31{,}8$ jam. Putarannya paling cepat di kutub, satu putaran dalam satu hari sideris; nol di khatulistiwa, dan di Belahan Bumi Selatan arahnya berlawanan arah jarum jam, bukan searah. Di Jakarta satu putaran memerlukan sekitar $222$ jam, lebih dari sembilan hari.

**Bukti lain:**
- **Efek Coriolis.** Badai besar berputar berlawanan arah jarum jam di utara khatulistiwa dan searah jarum jam di selatannya, dan hampir tidak pernah terbentuk dalam jarak sekitar $5^\circ$ dari khatulistiwa. Wastafel terlalu kecil dan terlalu singkat untuk efek ini; pusarannya bergantung pada cara air dituang.
- **Kepepatan.** Planet yang berputar menggembung di khatulistiwanya, seperti terlihat dari selisih $21{,}4$ km antara kedua jari-jarinya.
- **Benda jatuh.** Benda berat yang dijatuhkan ke dalam sumur yang sangat dalam mendarat sedikit di timur titik tegak lurus.
- **Dari antariksa.** Satelit dan astronaut melihat Bumi berputar secara langsung, dan lintasan satelit rendah di atas tanah bergeser ke barat dari satu orbit ke orbit berikutnya karena Bumi berputar di bawahnya.`,
          ),
        },
        { kind: 'widget', name: 'eafoucault' },
      ],
    },

    /* ----------------------------------------------------------------------------- proof of revolution */
    {
      id: 'proof-of-revolution',
      heading: L('How do we know the Earth goes around the Sun?', 'Bagaimana kita tahu bahwa Bumi mengelilingi Matahari?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Starlight keeps a yearly rhythm in two ways: every star swings back and forth by up to $20.5''$, the aberration of light, and nearby stars also shift against distant ones, their parallax.** Neither would happen if the Earth stood still.

- **Aberration.** James Bradley explained it in 1729. Just as rain seems to come from ahead when you run, starlight seems to come from a point displaced toward the direction we move, by $\frac{v}{c}$ radians. With $v=29.78$ km/s and $c=299\,792$ km/s that is $20.49''$, reached in full by a star at right angles to our motion, and it reverses every six months.
- **Parallax.** A nearby star seen from two sides of the orbit shifts against the far ones. Friedrich Bessel first measured it in 1838 for the star 61 Cygni. The nearest star, Proxima Centauri, has a parallax of about $0.77''$, and the distance in parsecs is $\frac{1}{p}$ with $p$ in arc seconds.
- **Doppler shift.** The lines in a star's spectrum shift toward blue while the Earth moves toward it and toward red half a year later, by up to the orbital speed.
- **The night sky.** Different constellations are seen in the evening in different months, because we look away from the Sun in a different direction.

The orbit's speed follows from its size: a circle of radius $149.598$ million km, traveled in $365.256$ days, gives $\frac{2\pi\cdot149.598\times10^6}{365.256\cdot86400}\approx29.78$ km/s, about $107\,200$ km/h.`,
            T`**Cahaya bintang mengikuti irama tahunan dengan dua cara: setiap bintang berayun bolak-balik sampai $20{,}5''$, yaitu aberasi cahaya, dan bintang dekat juga bergeser terhadap bintang jauh, yaitu paralaksnya.** Keduanya tidak akan terjadi jika Bumi diam.

- **Aberasi.** James Bradley menjelaskannya pada 1729. Seperti hujan yang tampak datang dari depan ketika kamu berlari, cahaya bintang tampak datang dari titik yang bergeser ke arah gerak kita, sebesar $\frac{v}{c}$ radian. Dengan $v=29{,}78$ km/detik dan $c=299\,792$ km/detik hasilnya $20{,}49''$, dicapai penuh oleh bintang yang tegak lurus arah gerak kita, dan berbalik setiap enam bulan.
- **Paralaks.** Bintang dekat yang dilihat dari dua sisi orbit bergeser terhadap bintang jauh. Friedrich Bessel pertama kali mengukurnya pada 1838 untuk bintang 61 Cygni. Bintang terdekat, Proxima Centauri, berparalaks sekitar $0{,}77''$, dan jaraknya dalam parsec adalah $\frac{1}{p}$ dengan $p$ dalam detik busur.
- **Pergeseran Doppler.** Garis pada spektrum bintang bergeser ke arah biru ketika Bumi bergerak mendekatinya dan ke arah merah setengah tahun kemudian, sebesar kecepatan orbit.
- **Langit malam.** Rasi bintang yang terlihat pada senja berganti dari bulan ke bulan, karena kita memandang menjauhi Matahari ke arah yang berbeda.

Kecepatan orbit diperoleh dari ukurannya: lingkaran berjari-jari $149{,}598$ juta km yang ditempuh dalam $365{,}256$ hari memberi $\frac{2\pi\cdot149{,}598\times10^6}{365{,}256\cdot86400}\approx29{,}78$ km/detik, sekitar $107\,200$ km/jam.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- calendar */
    {
      id: 'leap-years',
      heading: L('Why does the calendar need leap years?', 'Mengapa kalender memerlukan tahun kabisat?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The year of the seasons, the tropical year, lasts $365.2422$ days, not $365$; adding a day in some years keeps the calendar in step with the equinoxes.**

The Julian calendar added a leap day every fourth year, a mean year of $365.25$ days, which is $0.0078$ days too long: one day every $128$ years. By 1582 the March equinox had drifted to about 11 March. Pope Gregory XIII dropped ten days, so that Thursday 4 October 1582 was followed by Friday 15 October, and changed the rule:

1. a year divisible by $4$ is a leap year;
2. except a year divisible by $100$, which is not;
3. unless it is also divisible by $400$.

So 2000 was a leap year, 1900 was not and 2100 will not be. The year 2027 has $365$ days; the next leap year is 2028. There are $97$ leap days in every $400$ years, a mean year of $365.2425$ days, off by one day only after about $3\,200$ years.

A lunar calendar solves a different problem. Twelve months of the Moon make about $354$ days, so [the Hijri year](article:moon-rotation-and-revolution#hijri-calendar) moves through all the seasons, and its months are set each month by the new crescent, as in [the start of Ramadan](article:start-of-ramadan#how-is-ramadan-decided).`,
            T`**Tahun musim, yaitu tahun tropis, lamanya $365{,}2422$ hari, bukan $365$; menambahkan satu hari pada tahun tertentu menjaga kalender tetap selaras dengan ekuinoks.**

Kalender Julian menambahkan hari kabisat setiap empat tahun, tahun rata-rata $365{,}25$ hari, yang terlalu panjang $0{,}0078$ hari: satu hari setiap $128$ tahun. Pada 1582 ekuinoks Maret sudah bergeser ke sekitar 11 Maret. Paus Gregorius XIII menghapus sepuluh hari, sehingga Kamis, 4 Oktober 1582 diikuti Jumat, 15 Oktober, dan mengubah aturannya:

1. tahun yang habis dibagi $4$ adalah tahun kabisat;
2. kecuali tahun yang habis dibagi $100$, bukan kabisat;
3. kecuali jika juga habis dibagi $400$.

Jadi 2000 adalah tahun kabisat, 1900 bukan, dan 2100 juga bukan. Tahun 2027 berisi $365$ hari; tahun kabisat berikutnya adalah 2028. Ada $97$ hari kabisat dalam setiap $400$ tahun, tahun rata-rata $365{,}2425$ hari, yang baru meleset satu hari setelah sekitar $3\,200$ tahun.

Kalender Bulan memecahkan persoalan lain. Dua belas bulan Bulan berjumlah sekitar $354$ hari, sehingga [tahun Hijriah](article:moon-rotation-and-revolution#hijri-calendar) melewati semua musim, dan bulannya ditetapkan setiap bulan dari hilal baru, seperti pada [awal Ramadan](article:start-of-ramadan#how-is-ramadan-decided).`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- precession */
    {
      id: 'precession',
      heading: L('Does the axis of the Earth always point at Polaris?', 'Apakah sumbu Bumi selalu menunjuk Polaris?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**No. The axis slowly sweeps out a cone, like a wobbling top, once in about $25\,770$ years, the precession of the equinoxes.** The Sun and the Moon pull on the equatorial bulge and keep trying to straighten the axis, and the spin turns that pull into a slow circling.

Around 2800 BCE the star closest to the north pole of the sky was Thuban, in Draco; Polaris will come closest around the year 2100; in about $12\,000$ years the bright star Vega will be near the pole. Precession is also why there are two years. On average, the Earth returns to the same equinox after $365.24219$ days, while a full turn against the stars takes $365.256363$ days, about $20$ minutes $24$ seconds longer. The difference per year, divided into the year, gives the period: $\frac{365.24219}{365.256363-365.24219}\approx25\,770$ years.

Two other changes are much smaller or slower. The tides raised by the Moon slowly slow the rotation, lengthening the day by about two thousandths of a second a century. The same kind of tidal braking, by the Earth's pull on the Moon, is why [the same side of the Moon always faces us](article:moon-rotation-and-revolution#same-side). And the tilt itself swings between about $22.1^\circ$ and $24.5^\circ$ over some $41\,000$ years.`,
            T`**Tidak. Sumbu Bumi pelan-pelan menyapu sebuah kerucut, seperti gasing yang oleng, sekali dalam sekitar $25\,770$ tahun, yaitu presesi ekuinoks.** Matahari dan Bulan menarik gembungan khatulistiwa dan terus berusaha menegakkan sumbu, dan putaran Bumi mengubah tarikan itu menjadi gerak melingkar yang lambat.

Sekitar 2800 SM bintang terdekat dengan kutub utara langit adalah Thuban, di rasi Draco; Polaris akan paling dekat sekitar tahun 2100; sekitar $12\,000$ tahun lagi bintang terang Vega akan berada di dekat kutub. Presesi juga menjadi sebab adanya dua macam tahun. Rata-rata Bumi kembali ke ekuinoks yang sama setelah $365{,}24219$ hari, sedangkan satu putaran penuh terhadap bintang memerlukan $365{,}256363$ hari, lebih lama sekitar $20$ menit $24$ detik. Selisih per tahun itu, dibagikan ke dalam setahun, memberi periodenya: $\frac{365{,}24219}{365{,}256363-365{,}24219}\approx25\,770$ tahun.

Dua perubahan lain jauh lebih kecil atau lebih lambat. Pasang surut akibat Bulan perlahan memperlambat rotasi, sehingga hari bertambah panjang sekitar dua perseribu detik per abad. Pengereman pasang surut semacam itu, oleh tarikan Bumi pada Bulan, adalah sebab [sisi Bulan yang sama selalu menghadap kita](article:moon-rotation-and-revolution#same-side). Kemiringan sumbu sendiri juga berayun antara sekitar $22{,}1^\circ$ dan $24{,}5^\circ$ dalam kira-kira $41\,000$ tahun.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- code */
    {
      id: 'earth-in-code',
      heading: L('How do you calculate day length and rotation speed with code?', 'Bagaimana menghitung panjang siang dan kecepatan rotasi dengan kode?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Put the latitude and the Sun's declination into the formula for the hour angle to get the length of the day, and multiply the angular speed of the Earth by the radius of a circle of latitude to get the speed of a point on it.**

The Python sample prints the length of the day on both solstices for four cities and counts the leap years in a 400-year cycle. The JavaScript sample finds the speed of the ground at several latitudes, the length of one turn against the stars and the mean orbital speed. The C++ sample computes how long Foucault's pendulum takes to turn once, the aberration of starlight and the period of precession.`,
            T`**Masukkan lintang dan deklinasi Matahari ke rumus sudut jam untuk memperoleh panjang siang, dan kalikan kecepatan sudut Bumi dengan jari-jari lingkaran lintang untuk memperoleh kecepatan suatu titik di sana.**

Contoh Python mencetak panjang siang pada kedua solstis untuk empat kota dan menghitung tahun kabisat dalam satu siklus 400 tahun. Contoh JavaScript mencari kecepatan permukaan di beberapa lintang, lama satu putaran terhadap bintang, dan kecepatan rata-rata orbit. Contoh C++ menghitung berapa lama bandul Foucault berputar sekali, aberasi cahaya bintang, dan periode presesi.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('Python', 'Python'),
          code: `import math

TILT = 23.44          # degrees
H0 = -0.833           # altitude of the Sun's center at sunrise and sunset

def day_length(lat, dec):
    f, d, h = map(math.radians, (lat, dec, H0))
    c = (math.sin(h) - math.sin(f) * math.sin(d)) / (math.cos(f) * math.cos(d))
    if c >= 1:
        return 0.0
    if c <= -1:
        return 24.0
    return 2 * math.degrees(math.acos(c)) / 15

for name, lat in [("Jakarta", -6.2), ("Tokyo", 35.7), ("London", 51.5), ("Tromso", 69.7)]:
    june, december = day_length(lat, TILT), day_length(lat, -TILT)
    print(f"{name:<8} June {june:5.2f} h, December {december:5.2f} h")

leaps = [y for y in range(2001, 2401) if y % 4 == 0 and (y % 100 != 0 or y % 400 == 0)]
mean = 365 + len(leaps) / 400
print(f"{len(leaps)} leap years in 400, mean year {mean} days")
print(f"one day off after {1 / (mean - 365.24219):.0f} years")

# Jakarta  June 11.76 h, December 12.48 h
# Tokyo    June 14.58 h, December  9.74 h
# London   June 16.64 h, December  7.83 h
# Tromso   June 24.00 h, December  0.00 h
# 97 leap years in 400, mean year 365.2425 days
# one day off after 3226 years`,
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('JavaScript', 'JavaScript'),
          code: `// the turning Earth: how fast a point moves and how long one turn takes
const OMEGA = 7.292115e-5 // radians per second, against the stars
const A = 6378.137 // equatorial radius, km (WGS 84)
const E2 = 0.00669438 // eccentricity squared

function speed(lat) {
  const f = (lat * Math.PI) / 180
  const r = (A * Math.cos(f)) / Math.sqrt(1 - E2 * Math.sin(f) ** 2)
  return OMEGA * r * 3600 // km/h
}
for (const lat of [0, -6.2, 45, 60]) console.log('latitude ' + lat + ': ' + speed(lat).toFixed(0) + ' km/h')

// one turn against the stars: a year holds one more turn than it has days
const days = 365.2422
const turn = 86400 / (1 + 1 / days)
const h = Math.floor(turn / 3600)
const m = Math.floor((turn % 3600) / 60)
console.log('one turn: ' + h + ' h ' + m + ' min ' + (turn % 60).toFixed(2) + ' s')

// the speed along the orbit
const AU = 149597870.7
console.log('orbit: ' + ((2 * Math.PI * AU) / (365.256363 * 86400)).toFixed(2) + ' km/s')

// latitude 0: 1674 km/h
// latitude -6.2: 1665 km/h
// latitude 45: 1186 km/h
// latitude 60: 839 km/h
// one turn: 23 h 56 min 4.09 s
// orbit: 29.78 km/s`,
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('C++', 'C++'),
          code: `#include <cmath>
#include <cstdio>
using namespace std;

const double PI = 3.14159265358979323846;

// hours for the swing plane of a Foucault pendulum to turn once
double foucault(double lat) {
  double rate = 15.041 * sin(lat * PI / 180); // degrees per hour
  return 360 / fabs(rate);
}

int main() {
  double lats[4] = {90, 48.85, 30, 6.2};
  for (int i = 0; i < 4; i++) {
    printf("latitude %.2f: one turn in %.1f h\\n",lats[i],foucault(lats[i]));
  }
  double v = 29.78; // km/s, along the orbit
  double c = 299792.458; // km/s
  printf("aberration: %.2f arc seconds\\n",v / c * 180 / PI * 3600);
  double tropical = 365.24219;
  double sidereal = 365.256363;
  printf("precession: %.0f years\\n",tropical / (sidereal - tropical));
  return 0;
}

/* output:
latitude 90.00: one turn in 23.9 h
latitude 48.85: one turn in 31.8 h
latitude 30.00: one turn in 47.9 h
latitude 6.20: one turn in 221.6 h
aberration: 20.49 arc seconds
precession: 25770 years
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('Who discovered that the Earth moves?', 'Siapa yang menemukan bahwa Bumi bergerak?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**People suspected it more than two thousand years ago, but it took telescopes, careful measurements and Foucault's pendulum to prove it.**
- **Aristarchus, 3rd century BCE.** Aristarchus of Samos proposed that the Earth turns and goes around the Sun.
- **Aryabhata, 499.** The Indian astronomer Aryabhata described the apparent motion of the stars as the effect of a rotating Earth.
- **al-Biruni, 11th century.** Al-Biruni discussed whether the Earth rotates, and noted that both views could account for the observations of his time.
- **Copernicus, 1543.** Nicolaus Copernicus published a Sun-centered system in which the Earth rotates daily and revolves yearly.
- **Gregorian reform, 1582.** The new calendar tied the date to the equinox again.
- **Kepler, 1609.** Johannes Kepler showed that the planets, the Earth among them, move on ellipses.
- **Bradley, 1729.** James Bradley explained the aberration of starlight by the Earth's motion.
- **Bessel, 1838.** Friedrich Bessel measured the first stellar parallax.
- **Foucault, 1851.** Léon Foucault's pendulum showed the rotation in a hall full of people.`,
            T`**Orang sudah menduganya lebih dari dua ribu tahun lalu, tetapi diperlukan teleskop, pengukuran cermat, dan bandul Foucault untuk membuktikannya.**
- **Aristarchus, abad ke-3 SM.** Aristarchus dari Samos mengusulkan bahwa Bumi berputar dan mengelilingi Matahari.
- **Aryabhata, 499.** Astronom India Aryabhata menggambarkan gerak semu bintang sebagai akibat Bumi yang berotasi.
- **al-Biruni, abad ke-11.** Al-Biruni membahas apakah Bumi berotasi, dan mencatat bahwa kedua pandangan dapat menjelaskan pengamatan pada zamannya.
- **Kopernikus, 1543.** Nicolaus Copernicus menerbitkan sistem berpusat Matahari: Bumi berotasi setiap hari dan berevolusi setiap tahun.
- **Reformasi Gregorian, 1582.** Kalender baru mengikat tanggal kembali pada ekuinoks.
- **Kepler, 1609.** Johannes Kepler menunjukkan bahwa planet, termasuk Bumi, bergerak pada elips.
- **Bradley, 1729.** James Bradley menjelaskan aberasi cahaya bintang dengan gerak Bumi.
- **Bessel, 1838.** Friedrich Bessel mengukur paralaks bintang yang pertama.
- **Foucault, 1851.** Bandul Léon Foucault memperlihatkan rotasi di sebuah aula yang penuh orang.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What are the common mistakes about the Earth’s motions?', 'Apa kesalahan umum tentang gerak Bumi?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The most common mistakes about the motions of the Earth are the seven below, each with what is actually true.**

| Mistake | Correct |
|---|---|
| ❌ Summer happens because the Earth is closer to the Sun | The tilt of the axis causes seasons; the Earth is closest in early January. |
| ❌ The Earth turns once in exactly $24$ hours | One turn against the stars takes $23$ h $56$ min $4$ s; $24$ hours is from noon to noon. |
| ❌ The Sun is always highest at 12:00 | It is highest at solar noon, which moves with longitude and the equation of time. |
| ❌ The Sun rises exactly in the east every day | Only around the equinoxes; it rises north or south of east the rest of the year. |
| ❌ Every fourth year is a leap year | Not the century years unless divisible by $400$. |
| ❌ The equator is where the day is longest | There it stays close to $12$ hours; the extremes are near the poles. |
| ❌ A washbasin drains one way because of the rotation | The Coriolis effect is far too weak at that size. |`,
            T`**Kesalahan paling umum tentang gerak Bumi adalah tujuh hal berikut, masing-masing dengan yang sebenarnya.**

| Kesalahan | Yang benar |
|---|---|
| ❌ Musim panas terjadi karena Bumi lebih dekat dengan Matahari | Kemiringan sumbu penyebab musim; Bumi paling dekat pada awal Januari. |
| ❌ Bumi berputar sekali tepat dalam $24$ jam | Satu putaran terhadap bintang memerlukan $23$ jam $56$ menit $4$ detik; $24$ jam adalah dari tengah hari ke tengah hari. |
| ❌ Matahari selalu paling tinggi pukul 12:00 | Matahari paling tinggi saat tengah hari matahari, yang bergeser menurut bujur dan perata waktu. |
| ❌ Matahari terbit tepat di timur setiap hari | Hanya sekitar ekuinoks; selebihnya terbit agak ke utara atau ke selatan dari timur. |
| ❌ Setiap tahun keempat adalah tahun kabisat | Tidak untuk tahun abad, kecuali habis dibagi $400$. |
| ❌ Di khatulistiwa siang paling panjang | Di sana siang tetap sekitar $12$ jam; yang ekstrem ada di dekat kutub. |
| ❌ Wastafel berputar searah karena rotasi Bumi | Efek Coriolis jauh terlalu lemah pada ukuran sekecil itu. |`,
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
              L(T`Day and night come from the rotation of the Earth.`, T`Siang dan malam terjadi karena rotasi Bumi.`),
              L(T`Northern summer happens when the Earth is nearest to the Sun.`, T`Musim panas di utara terjadi saat Bumi paling dekat dengan Matahari.`),
              L(T`A sidereal day is shorter than a solar day.`, T`Hari sideris lebih pendek daripada hari matahari.`),
              L(T`A Foucault pendulum on the equator turns fastest.`, T`Bandul Foucault di khatulistiwa berputar paling cepat.`),
              L(T`The year 2100 will not be a leap year.`, T`Tahun 2100 bukan tahun kabisat.`),
              L(T`The Earth moves about $30$ km each second along its orbit.`, T`Bumi bergerak sekitar $30$ km setiap detik di orbitnya.`),
            ],
            answer: [true, false, true, false, true, true],
            explain: L(
              T`Rotation gives day and night. The Earth is nearest in January, in northern winter, because the tilt sets the seasons. A sidereal day is $3$ min $56$ s shorter. The pendulum's plane turns as $\sin\varphi$, so not at all on the equator. 2100 is divisible by $100$ but not by $400$, and the orbital speed is about $29.78$ km/s.`,
              T`Rotasi memberi siang dan malam. Bumi paling dekat pada Januari, saat musim dingin di utara, karena kemiringan sumbulah yang mengatur musim. Hari sideris lebih pendek $3$ menit $56$ detik. Bidang bandul berputar sebanding $\sin\varphi$, jadi tidak sama sekali di khatulistiwa. 2100 habis dibagi $100$ tetapi tidak habis dibagi $400$, dan kecepatan orbit sekitar $29{,}78$ km/detik.`,
            ),
            hint: L(T`What would the seasons look like if only the distance mattered? And what does $\sin 0^\circ$ equal?`, T`Bagaimana musim jika hanya jarak yang berpengaruh? Dan berapa nilai $\sin 0^\circ$?`),
          },
        },
        {
          kind: 'activity',
          title: L('Noon in Jakarta', 'Tengah hari di Jakarta'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`Use $90^\circ-|\varphi-\delta|$ with $\varphi=-6.2^\circ$ and $\delta=23.44^\circ$.`, T`Gunakan $90^\circ-|\varphi-\delta|$ dengan $\varphi=-6{,}2^\circ$ dan $\delta=23{,}44^\circ$.`), L(T`$|\varphi-\delta|=29.64^\circ$.`, T`$|\varphi-\delta|=29{,}64^\circ$.`)],
            explain: L(T`$90^\circ-29.64^\circ=60.36^\circ$, in the northern sky because $\delta>\varphi$.`, T`$90^\circ-29{,}64^\circ=60{,}36^\circ$, di langit utara karena $\delta>\varphi$.`),
            prompt: L(T`How high is the noon Sun in Jakarta ($\varphi=-6.2^\circ$) on 21 June 2027 ($\delta=23.44^\circ$), in degrees to two decimal places?`, T`Berapa tinggi Matahari tengah hari di Jakarta ($\varphi=-6{,}2^\circ$) pada 21 Juni 2027 ($\delta=23{,}44^\circ$), dalam derajat sampai dua angka di belakang koma?`),
            given: String.raw`\varphi=-6.2^\circ,\ \delta=23.44^\circ`,
            blanks: [{ label: '° ≈', answer: 90 - (23.44 + 6.2), tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('Speed on the equator', 'Kecepatan di khatulistiwa'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`Distance over time: the equator is $40\,075$ km around.`, T`Jarak dibagi waktu: keliling khatulistiwa $40\,075$ km.`), L(T`One turn against the stars takes $23.934$ hours.`, T`Satu putaran terhadap bintang memerlukan $23{,}934$ jam.`)],
            explain: L(T`$\frac{40\,075}{23.934}\approx1\,674$ km/h.`, T`$\frac{40\,075}{23{,}934}\approx1\,674$ km/jam.`),
            prompt: L(T`The equator is $40\,075$ km long and the Earth turns once in $23.934$ hours. How fast does a point on it move, in km/h to the nearest whole number?`, T`Panjang khatulistiwa $40\,075$ km dan Bumi berputar sekali dalam $23{,}934$ jam. Berapa kecepatan titik di khatulistiwa, dalam km/jam dibulatkan ke bilangan bulat terdekat?`),
            given: String.raw`40\,075\ \text{km},\ 23.934\ \text{h}`,
            blanks: [{ label: 'km/h ≈', answer: 40075 / 23.934, tol: 1 }],
          },
        },
        {
          kind: 'activity',
          title: L('Sunrise from west to east', 'Terbit dari barat ke timur'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`The Sun moves $1^\circ$ of longitude every $4$ minutes.`, T`Matahari bergeser $1^\circ$ bujur setiap $4$ menit.`)],
            explain: L(T`$(112.75-95.32)\cdot4=17.43\cdot4\approx69.7$ minutes.`, T`$(112{,}75-95{,}32)\cdot4=17{,}43\cdot4\approx69{,}7$ menit.`),
            prompt: L(T`Banda Aceh is at $95.32^\circ$ E and Surabaya at $112.75^\circ$ E. By how many minutes does the Sun cross the meridian later in Banda Aceh, to one decimal place?`, T`Banda Aceh berada pada $95{,}32^\circ$ BT dan Surabaya pada $112{,}75^\circ$ BT. Berapa menit Matahari lebih lambat melintasi meridian di Banda Aceh, sampai satu angka di belakang koma?`),
            given: String.raw`95.32^\circ,\ 112.75^\circ`,
            blanks: [{ label: { en: '\\text{min} \\approx', id: '\\text{menit} \\approx' }, answer: (112.75 - 95.32) * 4, tol: 0.1 }],
          },
        },
        {
          kind: 'activity',
          title: L('Which cause?', 'Apa penyebabnya?'),
          step: {
            kind: 'quiz',
            id: 'p5',
            prompt: L(T`The Earth is farthest from the Sun in early July, yet July is summer in the Northern Hemisphere. Why?`, T`Bumi paling jauh dari Matahari pada awal Juli, tetapi Juli adalah musim panas di Belahan Bumi Utara. Mengapa?`),
            options: [
              L('The Sun is hotter in July', 'Matahari lebih panas pada Juli'),
              L('The Northern Hemisphere is tilted toward the Sun', 'Belahan Bumi Utara condong ke arah Matahari'),
              L('The Earth moves faster in July', 'Bumi bergerak lebih cepat pada Juli'),
              L('The Moon blocks less sunlight in July', 'Bulan menghalangi lebih sedikit sinar Matahari pada Juli'),
            ],
            answer: 1,
            explain: L(
              T`The tilt raises the Sun higher and keeps it up longer in the north in July; this outweighs the $7\%$ weaker sunlight from the greater distance. The Earth is actually slower then.`,
              T`Kemiringan membuat Matahari lebih tinggi dan lebih lama di atas ufuk di utara pada Juli; ini mengalahkan sinar yang $7\%$ lebih lemah akibat jarak yang lebih jauh. Bumi justru bergerak lebih lambat saat itu.`,
            ),
            hint: L(T`What happens in the Southern Hemisphere in July?`, T`Apa yang terjadi di Belahan Bumi Selatan pada Juli?`),
          },
        },
        {
          kind: 'activity',
          title: L('Foucault at 30°', 'Foucault di 30°'),
          step: {
            kind: 'math',
            id: 'p6',
            hints: [L(T`The plane turns once in $\frac{23.934}{\sin\varphi}$ hours.`, T`Bidang berputar sekali dalam $\frac{23{,}934}{\sin\varphi}$ jam.`), L(T`$\sin 30^\circ=0.5$.`, T`$\sin 30^\circ=0{,}5$.`)],
            explain: L(T`$\frac{23.934}{0.5}\approx47.9$ hours, about two days.`, T`$\frac{23{,}934}{0{,}5}\approx47{,}9$ jam, sekitar dua hari.`),
            prompt: L(T`How many hours does the swing plane of a Foucault pendulum need to turn once at latitude $30^\circ$, to one decimal place?`, T`Berapa jam yang diperlukan bidang ayun bandul Foucault untuk berputar sekali pada lintang $30^\circ$, sampai satu angka di belakang koma?`),
            given: String.raw`\varphi=30^\circ`,
            blanks: [{ label: 'h ≈', answer: 23.934 / 0.5, tol: 0.1 }],
          },
        },
        {
          kind: 'activity',
          title: L('Which is not a leap year?', 'Mana yang bukan tahun kabisat?'),
          step: {
            kind: 'quiz',
            id: 'p7',
            prompt: L(T`Which of these years is not a leap year in the Gregorian calendar?`, T`Manakah tahun berikut yang bukan tahun kabisat dalam kalender Gregorian?`),
            options: [L('2000', '2000'), L('2028', '2028'), L('2096', '2096'), L('2100', '2100')],
            answer: 3,
            explain: L(
              T`2100 is divisible by $100$ but not by $400$. 2000 is divisible by $400$, and 2028 and 2096 by $4$.`,
              T`2100 habis dibagi $100$ tetapi tidak habis dibagi $400$. 2000 habis dibagi $400$, sedangkan 2028 dan 2096 habis dibagi $4$.`,
            ),
            hint: L(T`Check the century rule.`, T`Periksa aturan tahun abad.`),
          },
        },
        {
          kind: 'activity',
          title: L('A day on Mars', 'Satu hari di Mars'),
          step: {
            kind: 'math',
            id: 'p8',
            hints: [L(T`$\frac1S=\frac1R-\frac1Y$ with both $R$ and $Y$ in hours.`, T`$\frac1S=\frac1R-\frac1Y$ dengan $R$ dan $Y$ sama-sama dalam jam.`), L(T`$Y=686.98\cdot24$ hours.`, T`$Y=686{,}98\cdot24$ jam.`)],
            explain: L(T`$\frac1S=\frac{1}{24.6229}-\frac{1}{16\,487.5}$, so $S\approx24.66$ hours.`, T`$\frac1S=\frac{1}{24{,}6229}-\frac{1}{16\,487{,}5}$, sehingga $S\approx24{,}66$ jam.`),
            prompt: L(T`Mars turns once against the stars in $24.6229$ hours and takes $686.98$ Earth days to go round the Sun. How long is its solar day, in hours to two decimal places?`, T`Mars berputar sekali terhadap bintang dalam $24{,}6229$ jam dan memerlukan $686{,}98$ hari Bumi untuk mengelilingi Matahari. Berapa lama hari mataharinya, dalam jam sampai dua angka di belakang koma?`),
            given: String.raw`R=24.6229,\ Y=686.98\cdot24`,
            blanks: [{ label: 'S ≈', answer: 1 / (1 / 24.6229 - 1 / (686.98 * 24)), tol: 0.01 }],
          },
        },
      ],
    },

    /* ----------------------------------------------------------------------------- summary */
    {
      id: 'summary',
      heading: L('Summary: rotation and revolution at a glance', 'Ringkasan: rotasi dan revolusi sekilas'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`- **Rotation:** once in $23$ h $56$ min against the stars, $24$ h from noon to noon; gives day and night and time zones.
- **Revolution:** once in $365.256$ days at about $29.78$ km/s; with the $23.44^\circ$ tilt it gives the seasons.
- **Day length:** $\cos H=\frac{\sin h_0-\sin\varphi\sin\delta}{\cos\varphi\cos\delta}$; noon altitude $90^\circ-|\varphi-\delta|$.
- **Equation of time:** the real Sun runs up to $16$ minutes ahead of a clock and $14$ behind it.
- **Proof of rotation:** Foucault's pendulum, Coriolis, the equatorial bulge.
- **Proof of revolution:** aberration of $20.5''$, stellar parallax, Doppler shifts.
- **Calendar:** $365.2422$ days; leap years by the rule of $4$, $100$ and $400$.
- **Long term:** the axis precesses once in about $25\,770$ years.`,
            T`- **Rotasi:** sekali dalam $23$ jam $56$ menit terhadap bintang, $24$ jam dari tengah hari ke tengah hari; menimbulkan siang, malam, dan zona waktu.
- **Revolusi:** sekali dalam $365{,}256$ hari dengan kecepatan sekitar $29{,}78$ km/detik; bersama kemiringan $23{,}44^\circ$ menimbulkan musim.
- **Panjang siang:** $\cos H=\frac{\sin h_0-\sin\varphi\sin\delta}{\cos\varphi\cos\delta}$; tinggi tengah hari $90^\circ-|\varphi-\delta|$.
- **Perata waktu:** Matahari sebenarnya bisa $16$ menit lebih cepat atau $14$ menit lebih lambat daripada jam.
- **Bukti rotasi:** bandul Foucault, efek Coriolis, gembungan khatulistiwa.
- **Bukti revolusi:** aberasi $20{,}5''$, paralaks bintang, pergeseran Doppler.
- **Kalender:** $365{,}2422$ hari; tahun kabisat menurut aturan $4$, $100$, dan $400$.
- **Jangka panjang:** sumbu berpresesi sekali dalam sekitar $25\,770$ tahun.`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Rotation of the Earth', 'Rotasi Bumi'), definition: L('The turning of the Earth about the line through its poles, once in about 23 hours 56 minutes.', 'Berputarnya Bumi pada garis yang melalui kutub-kutubnya, sekali dalam sekitar 23 jam 56 menit.') },
    { term: L('Revolution of the Earth', 'Revolusi Bumi'), definition: L('The motion of the Earth along its orbit around the Sun, once in about 365 and a quarter days.', 'Gerak Bumi sepanjang orbitnya mengelilingi Matahari, sekali dalam sekitar 365 seperempat hari.') },
    { term: L('Sidereal day', 'Hari sideris'), definition: L('The time of one turn of the Earth measured against the stars, 23 hours 56 minutes and 4 seconds.', 'Waktu satu putaran Bumi diukur terhadap bintang, yaitu 23 jam 56 menit 4 detik.') },
    { term: L('Solar day', 'Hari matahari'), definition: L('The time from one solar noon to the next, 24 hours on average, which our clocks follow.', 'Waktu dari satu tengah hari matahari ke berikutnya, rata-rata 24 jam, yang diikuti jam kita.') },
    { term: L('Declination of the Sun', 'Deklinasi Matahari'), definition: L('The latitude at which the Sun is straight overhead, between 23.44 degrees north and south.', 'Lintang tempat Matahari tepat di atas kepala, antara 23,44 derajat utara dan selatan.') },
    { term: L('Equinox', 'Ekuinoks'), definition: L('Either of the two moments in a year when the Sun is straight over the equator.', 'Salah satu dari dua saat dalam setahun ketika Matahari tepat di atas khatulistiwa.') },
    { term: L('Solstice', 'Solstis'), definition: L('Either of the two moments when the Sun reaches its farthest point north or south of the equator.', 'Salah satu dari dua saat ketika Matahari mencapai titik terjauh di utara atau selatan khatulistiwa.') },
    { term: L('Equation of time', 'Perata waktu'), definition: L('The difference between the time shown by a sundial and mean solar time, up to about 16 minutes.', 'Selisih antara waktu pada jam matahari dan waktu matahari rata-rata, sampai sekitar 16 menit.') },
    { term: L('Precession', 'Presesi'), definition: L('The slow circling of the direction of the Earth’s axis, once in about 25,770 years.', 'Gerak melingkar yang lambat pada arah sumbu Bumi, sekali dalam sekitar 25.770 tahun.') },
    { term: L('Parallax', 'Paralaks'), definition: L('The apparent shift of a nearby star against distant ones as the Earth moves around the Sun.', 'Pergeseran semu bintang dekat terhadap bintang jauh ketika Bumi mengelilingi Matahari.') },
  ],

  howTo: [
    {
      name: L('How to find the noon altitude of the Sun at your place', 'Cara menghitung tinggi Matahari saat tengah hari di tempatmu'),
      description: L('Take your latitude and the Sun’s declination for the date and apply one short formula.', 'Ambil lintang tempatmu dan deklinasi Matahari pada tanggal itu, lalu terapkan satu rumus pendek.'),
      steps: [
        { name: L('Find your latitude', 'Cari lintangmu'), text: L('Read the latitude of your place from a map or a phone, writing south latitudes as negative numbers.', 'Baca lintang tempatmu dari peta atau ponsel, dengan lintang selatan ditulis sebagai bilangan negatif.') },
        { name: L('Find the declination', 'Cari deklinasinya'), text: L('Look up the declination of the Sun for your date: 0 near the equinoxes and 23.44 degrees north or south near the solstices.', 'Cari deklinasi Matahari pada tanggalmu: 0 di dekat ekuinoks dan 23,44 derajat utara atau selatan di dekat solstis.') },
        { name: L('Subtract', 'Kurangkan'), text: L('Take the difference between declination and latitude, drop its sign, and subtract it from 90 degrees.', 'Ambil selisih deklinasi dan lintang, abaikan tandanya, lalu kurangkan dari 90 derajat.') },
        { name: L('Tell north from south', 'Tentukan utara atau selatan'), text: L('If the declination is greater than your latitude the noon Sun is in the north, otherwise it is in the south.', 'Jika deklinasi lebih besar daripada lintangmu, Matahari tengah hari ada di utara, jika tidak di selatan.') },
      ],
    },
    {
      name: L('How to build a simple Foucault pendulum', 'Cara membuat bandul Foucault sederhana'),
      description: L('A long thin wire, a heavy bob and a quiet room are enough to see the floor turn.', 'Kawat tipis panjang, bandul berat, dan ruangan tenang sudah cukup untuk melihat lantai berputar.'),
      steps: [
        { name: L('Hang it high', 'Gantung tinggi-tinggi'), text: L('Fix a long thin wire to a point that can turn freely, as high as possible, and hang a heavy round bob on it.', 'Ikat kawat tipis panjang pada titik gantung yang bebas berputar, setinggi mungkin, lalu gantungkan bandul bulat yang berat.') },
        { name: L('Release gently', 'Lepaskan dengan hati-hati'), text: L('Pull the bob aside with a thread, wait until it is still, then burn the thread so it starts without a push.', 'Tarik bandul ke samping dengan benang, tunggu sampai diam, lalu bakar benangnya agar bandul mulai berayun tanpa dorongan.') },
        { name: L('Mark the line', 'Tandai garisnya'), text: L('Mark the direction of the swing on the floor at the start and again every hour.', 'Tandai arah ayunan di lantai pada awal percobaan dan ulangi setiap jam.') },
        { name: L('Compare', 'Bandingkan'), text: L('Compare the angle turned with 15 degrees times the sine of your latitude for each hour.', 'Bandingkan sudut yang terputar dengan 15 derajat kali sinus lintangmu untuk setiap jam.') },
      ],
    },
  ],

  faq: [
    {
      q: L('What is the difference between rotation and revolution?', 'Apa beda rotasi dengan revolusi?'),
      a: L(
        'Rotation is the Earth turning on its own axis, once in about 23 hours 56 minutes, which gives day and night. Revolution is the Earth moving around the Sun, once in about 365.26 days, which together with the tilted axis gives the seasons.',
        'Rotasi adalah Bumi berputar pada porosnya sendiri, sekali dalam sekitar 23 jam 56 menit, yang menimbulkan siang dan malam. Revolusi adalah Bumi bergerak mengelilingi Matahari, sekali dalam sekitar 365,26 hari, yang bersama sumbu miring menimbulkan musim.',
      ),
    },
    {
      q: L('How fast is the Earth rotating?', 'Berapa kecepatan Bumi berputar?'),
      a: L(
        'A point on the equator moves about 1,674 kilometers per hour. The speed shrinks toward the poles with the cosine of the latitude: about 1,665 at Jakarta, 1,186 at 45 degrees and 839 at 60 degrees. At the poles themselves it is zero.',
        'Titik di khatulistiwa bergerak sekitar 1.674 kilometer per jam. Kecepatannya berkurang ke arah kutub sebanding dengan kosinus lintang: sekitar 1.665 di Jakarta, 1.186 di lintang 45 derajat, dan 839 di lintang 60 derajat. Di kutub kecepatannya nol.',
      ),
    },
    {
      q: L('Why is a day 24 hours if one turn takes 23 hours 56 minutes?', 'Mengapa sehari 24 jam padahal satu putaran 23 jam 56 menit?'),
      a: L(
        'While the Earth makes one turn it also moves about one degree along its orbit, so the Sun seems to shift a little. The Earth must turn about 4 more minutes before the Sun is back at the same place in the sky, giving the 24 hour solar day.',
        'Selagi berputar sekali, Bumi juga bergerak sekitar satu derajat di orbitnya sehingga Matahari tampak bergeser sedikit. Bumi harus berputar sekitar 4 menit lagi sebelum Matahari kembali ke posisi yang sama di langit, sehingga diperoleh hari matahari 24 jam.',
      ),
    },
    {
      q: L('Is the Earth closer to the Sun in summer?', 'Apakah Bumi lebih dekat ke Matahari saat musim panas?'),
      a: L(
        'Not in the Northern Hemisphere. The Earth is closest to the Sun in early January and farthest in early July. The seasons come from the tilt of the axis, which changes how high the Sun climbs and how long it stays up.',
        'Tidak untuk Belahan Bumi Utara. Bumi paling dekat dengan Matahari pada awal Januari dan paling jauh pada awal Juli. Musim berasal dari kemiringan sumbu, yang mengubah seberapa tinggi Matahari naik dan berapa lama ia berada di atas ufuk.',
      ),
    },
    {
      q: L('What happens on the equinox?', 'Apa yang terjadi saat ekuinoks?'),
      a: L(
        'At an equinox the Sun is straight over the equator, rises close to due east and sets close to due west, and day and night are each close to 12 hours everywhere. In 2027 the equinoxes fall on 20 March and 23 September in universal time, which is 21 March and 23 September in western Indonesia.',
        'Saat ekuinoks Matahari tepat di atas khatulistiwa, terbit dekat timur sejati dan terbenam dekat barat sejati, dan siang serta malam masing-masing mendekati 12 jam di mana pun. Pada 2027 ekuinoks jatuh pada 20 Maret dan 23 September waktu universal, yaitu 21 Maret dan 23 September menurut waktu Indonesia barat.',
      ),
    },
    {
      q: L('Why do we not feel the Earth moving?', 'Mengapa kita tidak merasakan Bumi bergerak?'),
      a: L(
        'The motion is smooth and steady, and we, the air and everything nearby move together with the ground. The turning is also gentle: it lowers our weight by only about a third of a percent, even on the equator.',
        'Geraknya halus dan tetap, dan kita, udara, serta semua di sekitar bergerak bersama tanah. Putarannya juga lembut: berat kita hanya berkurang sekitar sepertiga persen, bahkan di khatulistiwa.',
      ),
    },
    {
      q: L('When is the next leap year?', 'Kapan tahun kabisat berikutnya?'),
      a: L(
        'The year 2027 is an ordinary year of 365 days; the next leap year is 2028, with 29 February. Leap years are those divisible by 4, except century years not divisible by 400, so 2100 will not be one while 2000 and 2400 are.',
        'Tahun 2027 adalah tahun biasa berisi 365 hari; tahun kabisat berikutnya adalah 2028, dengan 29 Februari. Tahun kabisat adalah tahun yang habis dibagi 4, kecuali tahun abad yang tidak habis dibagi 400, sehingga 2100 bukan kabisat sedangkan 2000 dan 2400 kabisat.',
      ),
    },
  ],

  references: [
    { title: 'Earth Seasons and Apsides, data service for 2027 and 2028', author: 'US Naval Observatory', year: 2026, source: 'aa.usno.navy.mil' },
    { title: 'Astronomical Algorithms, 2nd edition', author: 'Jean Meeus', year: 1998, source: 'Willmann-Bell, chapters 25, 27 and 28' },
    { title: 'Planetary Fact Sheet', author: 'NASA Goddard Space Flight Center', year: 2024, source: 'nssdc.gsfc.nasa.gov' },
    { title: 'IERS Conventions (2010), Technical Note 36', author: 'G. Petit, B. Luzum (editors)', year: 2010, source: 'International Earth Rotation and Reference Systems Service' },
    { title: 'Démonstration physique du mouvement de rotation de la Terre au moyen du pendule', author: 'Léon Foucault', year: 1851, source: 'Comptes rendus de l’Académie des Sciences 32, 135–138' },
  ],

  related: ['moon-rotation-and-revolution', 'ellipse', 'qibla-direction', 'trigonometric-graphs'],
}
