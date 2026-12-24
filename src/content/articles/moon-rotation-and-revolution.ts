import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './moon-rotation-and-revolution.meta'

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
    T`**The Moon rotates once on its axis in $27.32$ days, the same time it takes to revolve once around Earth, so it always shows us the same side.** Earth's tides locked it that way long ago. Because Earth moves around the Sun meanwhile, new moon to new moon takes $29.53$ days, which sets the phases and the Hijri month, and a slow rocking called libration lets us see about $59\%$ of the surface.`,
    T`**Bulan berotasi sekali pada porosnya dalam $27{,}32$ hari, sama dengan waktu yang diperlukannya untuk berevolusi sekali mengelilingi Bumi, sehingga Bulan selalu menampakkan sisi yang sama kepada kita.** Pasang surut Bumi menguncinya seperti itu sejak lama. Karena Bumi sementara itu bergerak mengelilingi Matahari, dari bulan baru ke bulan baru berikutnya diperlukan $29{,}53$ hari, yang menentukan fase dan bulan Hijriah, dan goyangan pelan yang disebut librasi membuat kita dapat melihat sekitar $59\%$ permukaannya.`,
  ),

  keyPoints: [
    L(
      T`Rotation is turning on an axis; revolution is going around another body. For the Moon both take $27.32$ days against the stars.`,
      T`Rotasi adalah berputar pada poros; revolusi adalah beredar mengelilingi benda lain. Bagi Bulan keduanya memerlukan $27{,}32$ hari terhadap bintang.`,
    ),
    L(
      T`Tidal locking made the two periods equal; the same tides slow Earth's day and push the Moon away by about $3.8$ cm a year.`,
      T`Penguncian pasang surut membuat kedua periode itu sama; pasang surut yang sama memperlambat hari di Bumi dan mendorong Bulan menjauh sekitar $3{,}8$ cm per tahun.`,
    ),
    L(
      T`The phases repeat every $29.53$ days, the synodic month, from $\frac1S=\frac1P-\frac1Y$; the Moon rises about $50$ minutes later each day.`,
      T`Fase berulang setiap $29{,}53$ hari, yaitu bulan sinodis, dari $\frac1S=\frac1P-\frac1Y$; Bulan terbit sekitar $50$ menit lebih lambat setiap hari.`,
    ),
    L(
      T`The lit part of the disk is $\frac{1-\cos\psi}{2}$, where $\psi$ is the angle between the Moon and the Sun seen from Earth.`,
      T`Bagian piringan yang terang adalah $\frac{1-\cos\psi}{2}$, dengan $\psi$ sudut antara Bulan dan Matahari dilihat dari Bumi.`,
    ),
    L(
      T`Libration rocks the Moon by up to about $8^\circ$ each way, so over time we see about $59\%$ of it, not $50\%$.`,
      T`Librasi menggoyang Bulan sampai sekitar $8^\circ$ ke setiap arah, sehingga lama-kelamaan kita melihat sekitar $59\%$ permukaannya, bukan $50\%$.`,
    ),
    L(
      T`Twelve synodic months make $354.37$ days, so the Hijri year starts about $11$ days earlier each solar year.`,
      T`Dua belas bulan sinodis berjumlah $354{,}37$ hari, sehingga tahun Hijriah dimulai sekitar $11$ hari lebih awal setiap tahun Matahari.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- does it rotate */
    {
      id: 'does-the-moon-rotate',
      heading: L('Does the Moon rotate?', 'Apakah Bulan berotasi?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Yes. The Moon rotates once on its axis in $27.32$ days, exactly the time it takes to revolve once around Earth, and that is why it always keeps the same face toward us.**

**Two motions, two words.** Rotation is a body turning about its own axis; revolution is a body going around another one. Earth does both, at very different rates; the Moon does both at the same rate.

| Body | Rotation, against the stars | Revolution |
|---|---|---|
| Earth | $23$ h $56$ min | $365.26$ days around the Sun |
| Moon | $27.32$ days | $27.32$ days around Earth |

**Why it must rotate to keep one face to us.** Walk around a chair in the middle of a room while looking at it all the time. When you are back where you started, you have faced each of the four walls in turn: you turned round once, although you only meant to walk round the chair. The Moon does the same. A Moon that did not rotate at all would keep pointing at the same star, and from Earth we would see every side of it in turn, the far side after half an orbit.

Its speed along the orbit is about $1.02$ km/s, a circle of radius $384\,400$ km in $27.32$ days. Compare the two Moons below: the mark on the real one always points at Earth, and against the arrow to a far star it turns once per orbit.`,
            T`**Ya. Bulan berotasi sekali pada porosnya dalam $27{,}32$ hari, tepat sama dengan waktu yang diperlukannya untuk berevolusi sekali mengelilingi Bumi, dan karena itulah wajah yang sama selalu menghadap kita.**

**Dua gerak, dua kata.** Rotasi adalah berputarnya suatu benda pada porosnya sendiri; revolusi adalah beredarnya suatu benda mengelilingi benda lain. Bumi melakukan keduanya dengan laju yang sangat berbeda; Bulan melakukan keduanya dengan laju yang sama.

| Benda | Rotasi, terhadap bintang | Revolusi |
|---|---|---|
| Bumi | $23$ jam $56$ menit | $365{,}26$ hari mengelilingi Matahari |
| Bulan | $27{,}32$ hari | $27{,}32$ hari mengelilingi Bumi |

**Mengapa Bulan harus berotasi agar satu wajahnya tetap menghadap kita.** Berjalanlah mengelilingi sebuah kursi di tengah ruangan sambil terus menatapnya. Ketika kembali ke tempat semula, kamu sudah menghadap keempat dinding secara bergantian: kamu berputar satu kali, walaupun niatmu hanya berjalan mengitari kursi. Bulan melakukan hal yang sama. Bulan yang sama sekali tidak berotasi akan terus menunjuk ke bintang yang sama, dan dari Bumi kita akan melihat setiap sisinya bergantian, sisi jauhnya setelah setengah orbit.

Kelajuannya di sepanjang orbit sekitar $1{,}02$ km/s, yaitu lingkaran berjari-jari $384\,400$ km dalam $27{,}32$ hari. Bandingkan kedua Bulan di bawah: tanda pada Bulan sebenarnya selalu menunjuk ke Bumi, dan terhadap panah ke bintang jauh tanda itu berputar sekali tiap orbit.`,
          ),
        },
        { kind: 'widget', name: 'mnsync' },
      ],
    },

    /* ----------------------------------------------------------------------------- tidal locking */
    {
      id: 'same-side',
      heading: L('Why do we always see the same side of the Moon?', 'Mengapa sisi Bulan yang terlihat selalu sama?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Because of tidal locking: Earth's gravity stretched the young Moon slightly along the line to Earth, and the pull on that bulge slowed the Moon's spin until one rotation took exactly one orbit.** In that state the bulge points at Earth and there is nothing left to slow down, so the lock lasts.

**The same tides act on Earth.** The Moon raises tides in Earth's oceans, and Earth's rotation drags them a little ahead of the Moon. Their pull back on Earth slows its rotation, and their pull forward on the Moon pushes it into a wider orbit.
- **Longer days.** Tidal friction makes the day longer by about $2$ milliseconds per century. Layers of tidal sediment show that $620$ million years ago a day lasted about $22$ hours and a year had about $400$ days.
- **A Moon moving away.** Laser beams bounced off the mirrors left by Apollo astronauts show that the Moon moves away by about $3.8$ cm a year, $38$ km in a million years.

**Locking is common.** Most large moons in the Solar System, such as Jupiter's four big moons, keep one face to their planet, and Pluto and its moon Charon are locked to each other: each always shows the other the same face.

**The far side is not the dark side.** It gets as much sunlight as the near side; at new moon, when we see no lit part at all, the far side is lit all over. It is only hidden from Earth, and nobody saw it until the Soviet probe Luna 3 photographed it in 1959.`,
            T`**Karena penguncian pasang surut: gravitasi Bumi sedikit meregangkan Bulan muda sepanjang garis ke Bumi, dan tarikan pada tonjolan itu memperlambat putaran Bulan sampai satu rotasi memerlukan tepat satu orbit.** Dalam keadaan itu tonjolannya menunjuk ke Bumi dan tidak ada lagi yang perlu diperlambat, sehingga kunciannya bertahan.

**Pasang surut yang sama bekerja pada Bumi.** Bulan menimbulkan pasang di lautan Bumi, dan rotasi Bumi menyeret pasang itu sedikit mendahului Bulan. Tarikannya ke belakang pada Bumi memperlambat rotasi Bumi, dan tarikannya ke depan pada Bulan mendorong Bulan ke orbit yang lebih lebar.
- **Hari yang makin panjang.** Gesekan pasang surut membuat hari lebih panjang sekitar $2$ milidetik per abad. Lapisan endapan pasang surut menunjukkan bahwa $620$ juta tahun lalu satu hari lamanya sekitar $22$ jam dan satu tahun berisi sekitar $400$ hari.
- **Bulan yang menjauh.** Sinar laser yang dipantulkan dari cermin peninggalan astronaut Apollo menunjukkan bahwa Bulan menjauh sekitar $3{,}8$ cm per tahun, $38$ km dalam sejuta tahun.

**Penguncian itu umum.** Kebanyakan satelit besar di Tata Surya, seperti empat satelit besar Jupiter, menghadapkan satu wajah ke planetnya, dan Pluto serta satelitnya, Charon, saling terkunci: masing-masing selalu menampakkan wajah yang sama kepada yang lain.

**Sisi jauh bukan sisi gelap.** Sisi itu menerima cahaya Matahari sebanyak sisi dekat; saat bulan baru, ketika kita sama sekali tidak melihat bagian yang terang, sisi jauh justru terang seluruhnya. Sisi itu hanya tersembunyi dari Bumi, dan tidak seorang pun melihatnya sampai wahana Uni Soviet Luna 3 memotretnya pada 1959.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- months */
    {
      id: 'sidereal-and-synodic-month',
      heading: L('Why is a lunar month longer than one orbit?', 'Mengapa satu bulan kamariah lebih panjang dari satu orbit?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Because Earth moves around the Sun meanwhile. After $27.32$ days, a sidereal month, the Moon is back in line with the same star, but the Sun has moved on, and the Moon needs about $2.2$ more days to catch up with it: from new moon to new moon, a synodic month, takes $29.53$ days.**

**The catch-up formula.** Against the stars the Moon moves $\frac{360^\circ}{27.32}\approx13.18^\circ$ a day eastward, and the Sun seems to move $\frac{360^\circ}{365.26}\approx0.99^\circ$ a day the same way, because Earth goes around it. The Moon gains on the Sun $12.19^\circ$ a day and needs $\frac{360^\circ}{12.19^\circ}\approx29.53$ days to gain a whole turn. Dividing by $360^\circ$,
$$\frac1S=\frac1P-\frac1Y,\qquad \frac1S=\frac{1}{27.32}-\frac{1}{365.26}\ \Rightarrow\ S\approx29.53\ \text{days},$$
with $P$ the sidereal month, $Y$ the year against the stars and $S$ the synodic month. It is the same reasoning that tells when the [hands of a clock](article:angles#clock-angles) meet again, and why [a solar day on Earth is longer than a sidereal day](article:earth-rotation-and-revolution#sidereal-and-solar-day).

**Four months for four questions.** Astronomers count a month from different starting lines, and each one matters for something.

| Month | Days | From … back to … | What it sets |
|---|---|---|---|
| Sidereal | $27.32166$ | the same star | the rotation of the Moon |
| Synodic | $29.53059$ | new moon | the phases and the Hijri month |
| Draconic | $27.21222$ | a node of the orbit | eclipses |
| Anomalistic | $27.55455$ | perigee, the nearest point | libration in longitude |

The synodic month is an average: the real one varies by several hours, because the Moon's ellipse and the Sun's pull make it run fast and slow.`,
            T`**Karena Bumi sementara itu bergerak mengelilingi Matahari. Setelah $27{,}32$ hari, yaitu satu bulan sideris, Bulan kembali segaris dengan bintang yang sama, tetapi Matahari sudah bergeser, dan Bulan memerlukan sekitar $2{,}2$ hari lagi untuk menyusulnya: dari bulan baru ke bulan baru, yaitu satu bulan sinodis, diperlukan $29{,}53$ hari.**

**Rumus menyusul.** Terhadap bintang Bulan bergerak $\frac{360^\circ}{27{,}32}\approx13{,}18^\circ$ sehari ke timur, dan Matahari tampak bergerak $\frac{360^\circ}{365{,}26}\approx0{,}99^\circ$ sehari ke arah yang sama, karena Bumi mengelilinginya. Bulan unggul atas Matahari $12{,}19^\circ$ sehari dan memerlukan $\frac{360^\circ}{12{,}19^\circ}\approx29{,}53$ hari untuk unggul satu putaran penuh. Setelah dibagi $360^\circ$,
$$\frac1S=\frac1P-\frac1Y,\qquad \frac1S=\frac{1}{27{,}32}-\frac{1}{365{,}26}\ \Rightarrow\ S\approx29{,}53\ \text{hari},$$
dengan $P$ bulan sideris, $Y$ tahun terhadap bintang, dan $S$ bulan sinodis. Penalarannya sama dengan menentukan kapan [jarum-jarum jam](article:angles#clock-angles) bertemu lagi, dan mengapa [hari matahari di Bumi lebih panjang daripada hari sideris](article:earth-rotation-and-revolution#sidereal-and-solar-day).

**Empat bulan untuk empat pertanyaan.** Para astronom menghitung satu bulan dari garis awal yang berbeda-beda, dan masing-masing penting untuk sesuatu.

| Bulan | Hari | Dari … kembali ke … | Yang ditentukannya |
|---|---|---|---|
| Sideris | $27{,}32166$ | bintang yang sama | rotasi Bulan |
| Sinodis | $29{,}53059$ | bulan baru | fase dan bulan Hijriah |
| Drakonik | $27{,}21222$ | simpul orbit | gerhana |
| Anomalistik | $27{,}55455$ | perigee, titik terdekat | librasi dalam bujur |

Bulan sinodis adalah nilai rata-rata: bulan yang sebenarnya berselisih beberapa jam, karena elips orbit Bulan dan tarikan Matahari membuatnya kadang cepat, kadang lambat.`,
          ),
        },
        { kind: 'widget', name: 'mnmonth' },
      ],
    },

    /* ----------------------------------------------------------------------------- phases */
    {
      id: 'phases',
      heading: L('Why does the Moon have phases?', 'Mengapa Bulan mengalami fase?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The Sun always lights half of the Moon. As the Moon goes around Earth we see that lit half from a changing angle: none of it at new moon, half of the disk at the quarters, and all of it at full moon.**

**How much is lit.** Let $\psi$ be the elongation, the angle between the Moon and the Sun as seen from Earth. Since the Sun is about $390$ times farther away than the Moon, the lit part of the disk is very nearly
$$k=\frac{1-\cos\psi}{2},$$
a [cosine wave](article:trigonometric-graphs#from-the-circle) that goes from $0$ to $1$ and back once per synodic month. The edge between light and dark, the terminator, is half an ellipse on the disk.

**When the Moon rises.** The Moon is $\psi$ east of the Sun, so it rises, crosses the sky and sets about $\frac{\psi}{360^\circ}\cdot24$ hours after the Sun. Near the equator, as in Indonesia, the Sun rises about 06:00 and the Moon is up for about twelve hours:

| Phase | Age (days) | Lit | Rises near the equator |
|---|---|---|---|
| New moon | $0$ | $0\%$ | 06:00, with the Sun |
| Waxing crescent | $3.7$ | $15\%$ | 09:00 |
| First quarter | $7.4$ | $50\%$ | 12:00 |
| Waxing gibbous | $11.1$ | $85\%$ | 15:00 |
| Full moon | $14.8$ | $100\%$ | 18:00, at sunset |
| Waning gibbous | $18.5$ | $85\%$ | 21:00 |
| Last quarter | $22.1$ | $50\%$ | 00:00 |
| Waning crescent | $25.8$ | $15\%$ | 03:00 |

**Fifty minutes later every day.** The Moon gains $12.19^\circ$ a day on the Sun, so it comes back to the same place in the sky every $24\cdot\frac{S}{S-1}$ hours, $24$ hours $50$ minutes on average. That is also why the tides come about $50$ minutes later each day.

**Phases are not Earth's shadow.** Earth's shadow falls on the Moon only at a lunar eclipse, which needs a full moon. The curved edge of a crescent is the terminator, not a shadow. Seen from south of the equator the Moon is upside down compared with the view from the north, and near the equator an evening crescent lies on its back like a boat.`,
            T`**Matahari selalu menyinari separuh Bulan. Ketika Bulan mengelilingi Bumi, kita melihat separuh yang terang itu dari sudut yang berubah-ubah: tidak terlihat sama sekali saat bulan baru, separuh piringan pada kuartal, dan seluruhnya saat purnama.**

**Seberapa banyak yang terang.** Misalkan $\psi$ elongasi, yaitu sudut antara Bulan dan Matahari dilihat dari Bumi. Karena Matahari sekitar $390$ kali lebih jauh daripada Bulan, bagian piringan yang terang sangat dekat dengan
$$k=\frac{1-\cos\psi}{2},$$
yaitu [gelombang kosinus](article:trigonometric-graphs#from-the-circle) yang bergerak dari $0$ ke $1$ lalu kembali sekali tiap bulan sinodis. Batas antara terang dan gelap, yaitu terminator, berupa setengah elips pada piringan.

**Kapan Bulan terbit.** Bulan berada $\psi$ di timur Matahari, sehingga Bulan terbit, melintasi langit, dan terbenam sekitar $\frac{\psi}{360^\circ}\cdot24$ jam setelah Matahari. Di dekat khatulistiwa, seperti di Indonesia, Matahari terbit sekitar pukul 06:00 dan Bulan berada di atas cakrawala sekitar dua belas jam:

| Fase | Umur (hari) | Terang | Terbit di dekat khatulistiwa |
|---|---|---|---|
| Bulan baru | $0$ | $0\%$ | 06:00, bersama Matahari |
| Sabit awal | $3{,}7$ | $15\%$ | 09:00 |
| Kuartal pertama | $7{,}4$ | $50\%$ | 12:00 |
| Cembung awal | $11{,}1$ | $85\%$ | 15:00 |
| Purnama | $14{,}8$ | $100\%$ | 18:00, saat Matahari terbenam |
| Cembung akhir | $18{,}5$ | $85\%$ | 21:00 |
| Kuartal akhir | $22{,}1$ | $50\%$ | 00:00 |
| Sabit akhir | $25{,}8$ | $15\%$ | 03:00 |

**Lima puluh menit lebih lambat setiap hari.** Setiap hari Bulan unggul $12{,}19^\circ$ atas Matahari, sehingga Bulan kembali ke tempat yang sama di langit setiap $24\cdot\frac{S}{S-1}$ jam, rata-rata $24$ jam $50$ menit. Itu juga sebabnya pasang laut datang sekitar $50$ menit lebih lambat setiap hari.

**Fase bukan bayangan Bumi.** Bayangan Bumi jatuh pada Bulan hanya saat gerhana Bulan, yang memerlukan purnama. Tepi lengkung bulan sabit adalah terminator, bukan bayangan. Dilihat dari selatan khatulistiwa Bulan tampak terbalik dibandingkan dari utara, dan di dekat khatulistiwa sabit sore hari tampak telentang seperti perahu.`,
          ),
        },
        { kind: 'widget', name: 'mnphase' },
      ],
    },

    /* ----------------------------------------------------------------------------- libration */
    {
      id: 'libration',
      heading: L('Can we see more than half of the Moon?', 'Bisakah kita melihat lebih dari separuh Bulan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Yes: over time we see about $59\%$ of the Moon's surface, because the Moon seems to rock slowly from side to side and nod up and down. This is called libration, and it uncovers thin strips of the far side along the edges.**

**Libration in longitude.** The Moon's orbit is an [ellipse](article:ellipse#planet-orbits) with eccentricity $0.0549$, between $363\,300$ km at perigee and $405\,500$ km at apogee. Its rotation goes at a steady rate, but by Kepler's second law it moves faster along the orbit near perigee and slower near apogee. So for part of each anomalistic month its motion runs ahead of its turning, and for the other part behind, and we see a little past one edge and then past the other. The difference is the true anomaly minus the mean anomaly, which Kepler's equation gives; for $e=0.0549$ it reaches $6.29^\circ$, and the Sun's pull on the orbit stretches the real swing to about $7.9^\circ$.

**Libration in latitude.** The Moon's equator is tilted $6.68^\circ$ to its orbit, so for half of each draconic month we look a little over its north pole, and for the other half under its south pole.

**Seen from different places.** Earth is $6\,371$ km in radius, so observers far apart, or one observer at moonrise and at moonset, look at the Moon from directions up to about $2^\circ$ apart.

The two librations in the widget alone uncover about $57\%$ of the surface; with the larger real swing and the view from different places it is about $59\%$. The strips are thin and squeezed at the edge, so drawing the angles four times larger makes them easier to see.`,
            T`**Ya: lama-kelamaan kita melihat sekitar $59\%$ permukaan Bulan, karena Bulan seolah bergoyang pelan ke kiri dan ke kanan serta mengangguk ke atas dan ke bawah. Gejala ini disebut librasi, dan librasi menyingkap jalur-jalur tipis sisi jauh di sepanjang tepinya.**

**Librasi dalam bujur.** Orbit Bulan berupa [elips](article:ellipse#planet-orbits) dengan eksentrisitas $0{,}0549$, antara $363\,300$ km di perigee dan $405\,500$ km di apogee. Rotasinya berlangsung dengan laju tetap, tetapi menurut hukum kedua Kepler Bulan bergerak lebih cepat di sepanjang orbit di dekat perigee dan lebih lambat di dekat apogee. Jadi selama sebagian bulan anomalistik geraknya mendahului putarannya, dan selama sebagian lainnya tertinggal, sehingga kita melihat sedikit melewati satu tepi lalu melewati tepi yang lain. Selisihnya adalah anomali sejati dikurangi anomali rata-rata, yang diberikan oleh persamaan Kepler; untuk $e=0{,}0549$ selisih itu mencapai $6{,}29^\circ$, dan tarikan Matahari pada orbit memperbesar goyangan sebenarnya sampai sekitar $7{,}9^\circ$.

**Librasi dalam lintang.** Khatulistiwa Bulan miring $6{,}68^\circ$ terhadap orbitnya, sehingga selama setengah bulan drakonik kita melihat sedikit melewati kutub utaranya, dan selama setengah lainnya melewati kutub selatannya.

**Dilihat dari tempat yang berbeda.** Jari-jari Bumi $6\,371$ km, sehingga pengamat yang berjauhan, atau satu pengamat saat Bulan terbit dan saat Bulan terbenam, memandang Bulan dari arah yang berselisih sampai sekitar $2^\circ$.

Dua librasi dalam widget saja sudah menyingkap sekitar $57\%$ permukaan; dengan goyangan sebenarnya yang lebih besar dan pandangan dari tempat yang berbeda, hasilnya sekitar $59\%$. Jalur-jalur itu tipis dan terhimpit di tepi, sehingga menggambar sudutnya empat kali lebih besar membuatnya lebih mudah dilihat.`,
          ),
        },
        { kind: 'widget', name: 'mnlibration' },
      ],
    },

    /* ----------------------------------------------------------------------------- path around the Sun */
    {
      id: 'path-around-the-sun',
      heading: L('What path does the Moon trace around the Sun?', 'Seperti apa lintasan Bulan mengelilingi Matahari?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**An almost circular path that always bends toward the Sun. The Moon weaves $384\,400$ km inside and outside Earth's orbit about $12.4$ times a year, but it never loops and never bends away, because the Sun pulls on it about $2.2$ times as hard as Earth does.**

**Two speeds, two pulls.** Earth carries the Moon around the Sun at $29.8$ km/s, while the Moon goes around Earth at only $1.02$ km/s, so the Moon never moves backward. The pull toward the Sun gives an acceleration of $5.93$ mm/s², the pull toward Earth only $2.72$ mm/s², so the total always points toward the Sun's side and the path always curves that way.

**Exactly where the shape would change.** With the Earth–Moon distance $d$ multiplied by $k$, the bend of the path at its weakest point, at new moon, is proportional to
$$(R\Omega-k\,d\,\omega)\,(R\Omega^2-k\,d\,\omega^2),$$
where $R$ and $\Omega$ are the radius and angular speed of Earth's orbit, and $d$ and $\omega$ those of the Moon's. The second bracket turns negative past $k=\frac{R\Omega^2}{d\,\omega^2}\approx2.18$, the ratio of the two accelerations: the path would get wiggles that bend away. The first turns negative past $k=\frac{R\Omega}{d\,\omega}\approx29.1$, the ratio of the two speeds: the Moon would move backward and loop. The real Moon, at $k=1$, is far from both.`,
            T`**Lintasan yang hampir bulat dan selalu melengkung ke arah Matahari. Bulan meliuk $384\,400$ km di dalam dan di luar orbit Bumi sekitar $12{,}4$ kali setahun, tetapi tidak pernah membentuk simpul dan tidak pernah melengkung menjauh, karena Matahari menarik Bulan sekitar $2{,}2$ kali lebih kuat daripada Bumi.**

**Dua kelajuan, dua tarikan.** Bumi membawa Bulan mengelilingi Matahari dengan kelajuan $29{,}8$ km/s, sedangkan Bulan mengelilingi Bumi hanya $1{,}02$ km/s, sehingga Bulan tidak pernah bergerak mundur. Tarikan ke arah Matahari memberi percepatan $5{,}93$ mm/s², tarikan ke arah Bumi hanya $2{,}72$ mm/s², sehingga jumlahnya selalu mengarah ke sisi Matahari dan lintasannya selalu melengkung ke arah itu.

**Tepat di mana bentuknya akan berubah.** Bila jarak Bumi–Bulan $d$ dikali $k$, lengkungan lintasan di titik terlemahnya, saat bulan baru, sebanding dengan
$$(R\Omega-k\,d\,\omega)\,(R\Omega^2-k\,d\,\omega^2),$$
dengan $R$ dan $\Omega$ jari-jari dan kecepatan sudut orbit Bumi, serta $d$ dan $\omega$ milik orbit Bulan. Kurung kedua menjadi negatif setelah $k=\frac{R\Omega^2}{d\,\omega^2}\approx2{,}18$, yaitu perbandingan kedua percepatan: lintasannya akan mendapat liukan yang melengkung menjauh. Kurung pertama menjadi negatif setelah $k=\frac{R\Omega}{d\,\omega}\approx29{,}1$, yaitu perbandingan kedua kelajuan: Bulan akan bergerak mundur dan membentuk simpul. Bulan sebenarnya, pada $k=1$, jauh dari keduanya.`,
          ),
        },
        { kind: 'widget', name: 'mnpath' },
      ],
    },

    /* ----------------------------------------------------------------------------- eclipses */
    {
      id: 'eclipses',
      heading: L('Why is there not an eclipse every month?', 'Mengapa gerhana tidak terjadi setiap bulan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Because the Moon's orbit is tilted about $5.1^\circ$ to Earth's orbit. At most new and full moons the Moon passes above or below the Sun or Earth's shadow; an eclipse happens only when a new or full moon falls near a node, one of the two points where the orbits cross.**

**Eclipse seasons.** The Sun passes a node every $173.3$ days, half of the eclipse year of $346.62$ days, which is the time from a node back to the same node as seen from Earth. Around each passage there is a window of about a month in which at least one solar eclipse, and usually a lunar one, takes place.

**Total or annular.** The Sun is about $400$ times wider than the Moon and about $390$ times farther away, so the two look almost the same size, about half a degree. Near perigee the Moon looks $0.55^\circ$ wide and covers the Sun's $0.53^\circ$: the eclipse can be total. Near apogee it looks only $0.49^\circ$ wide and leaves a ring of Sun: the eclipse is annular.

**The Saros.** After $223$ synodic months, $6\,585.32$ days, the Moon is again at the same phase, and almost exactly $242$ draconic months ($6\,585.36$ days) and $239$ anomalistic months ($6\,585.54$ days) have passed too. So the Sun, the Moon and the nodes line up again with the Moon at the same distance, and a very similar eclipse follows $18$ years and about $11$ days later. The extra third of a day turns Earth about $120^\circ$, so it is seen about a third of the way round the world to the west.`,
            T`**Karena orbit Bulan miring sekitar $5{,}1^\circ$ terhadap orbit Bumi. Pada kebanyakan bulan baru dan purnama, Bulan lewat di atas atau di bawah Matahari atau bayangan Bumi; gerhana hanya terjadi bila bulan baru atau purnama jatuh di dekat simpul, yaitu salah satu dari dua titik tempat kedua orbit berpotongan.**

**Musim gerhana.** Matahari melewati simpul setiap $173{,}3$ hari, setengah dari tahun gerhana yang lamanya $346{,}62$ hari, yaitu waktu dari satu simpul kembali ke simpul yang sama dilihat dari Bumi. Di sekitar setiap lintasan itu ada jendela sekitar sebulan yang di dalamnya terjadi paling sedikit satu gerhana Matahari, dan biasanya satu gerhana Bulan.

**Total atau cincin.** Matahari sekitar $400$ kali lebih lebar daripada Bulan dan sekitar $390$ kali lebih jauh, sehingga keduanya tampak hampir sama besar, sekitar setengah derajat. Di dekat perigee Bulan tampak selebar $0{,}55^\circ$ dan menutupi Matahari yang $0{,}53^\circ$: gerhananya dapat total. Di dekat apogee Bulan tampak hanya selebar $0{,}49^\circ$ dan menyisakan cincin Matahari: gerhananya gerhana cincin.

**Saros.** Setelah $223$ bulan sinodis, yaitu $6\,585{,}32$ hari, Bulan kembali pada fase yang sama, dan hampir tepat $242$ bulan drakonik ($6\,585{,}36$ hari) dan $239$ bulan anomalistik ($6\,585{,}54$ hari) juga telah berlalu. Jadi Matahari, Bulan, dan simpul kembali segaris dengan Bulan pada jarak yang sama, dan gerhana yang sangat mirip terjadi $18$ tahun dan sekitar $11$ hari kemudian. Sepertiga hari tambahannya memutar Bumi sekitar $120^\circ$, sehingga gerhana itu terlihat kira-kira sepertiga keliling dunia ke arah barat.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- Hijri calendar */
    {
      id: 'hijri-calendar',
      heading: L('How does the Moon set the Hijri calendar?', 'Bagaimana Bulan menentukan kalender Hijriah?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A Hijri month runs from one young crescent, the hilal, to the next, so it lasts $29$ or $30$ days, and twelve of them make a year of about $354.37$ days. That is about $11$ days shorter than the year of the seasons, so Ramadan and the other months come about eleven days earlier each year.**

**The drift.** Twelve synodic months are $12\times29.530589=354.367$ days, and the year of the seasons is $365.242$ days. The difference is $10.875$ days a year, so a Hijri month goes through every season and comes back after $\frac{365.242}{10.875}\approx33.6$ years. Someone who fasts for $34$ years has fasted in every season.

**A calendar that can be computed.** The tabular Hijri calendar puts $11$ leap years of $355$ days among $30$ years, $10\,631$ days for $360$ months. Its average month is $29.530556$ days, about $2.9$ seconds shorter than the synodic month, so it slips by one day only in about $2\,500$ years.

**Seeing the crescent.** The young crescent is hard to see: just after new moon it is thin, low and close to the bright evening sky. In Indonesia the start of Ramadan and Syawal is set either by sighting the hilal (rukyat) or by calculation (hisab). Since 2022 the Ministry of Religious Affairs has used the MABIMS criterion: the crescent must be at least $3^\circ$ above the horizon with an elongation of at least $6.4^\circ$ from the Sun. At the mean rate of $12.19^\circ$ a day, the Moon reaches that elongation about $12.6$ hours after new moon. How MABIMS, Muhammadiyah's KHGT and other countries turn this into a date is explained in [the article on the start of Ramadan](article:start-of-ramadan#mabims).`,
            T`**Bulan Hijriah berlangsung dari satu sabit muda, yaitu hilal, ke hilal berikutnya, sehingga lamanya $29$ atau $30$ hari, dan dua belas bulan seperti itu menjadi satu tahun sekitar $354{,}37$ hari. Itu sekitar $11$ hari lebih pendek daripada tahun musim, sehingga Ramadan dan bulan-bulan lainnya maju sekitar sebelas hari setiap tahun.**

**Pergeserannya.** Dua belas bulan sinodis sama dengan $12\times29{,}530589=354{,}367$ hari, dan tahun musim lamanya $365{,}242$ hari. Selisihnya $10{,}875$ hari per tahun, sehingga satu bulan Hijriah melewati semua musim dan kembali setelah $\frac{365{,}242}{10{,}875}\approx33{,}6$ tahun. Orang yang berpuasa selama $34$ tahun sudah berpuasa di semua musim.

**Kalender yang dapat dihitung.** Kalender Hijriah tabular menempatkan $11$ tahun kabisat yang lamanya $355$ hari di antara $30$ tahun, $10\,631$ hari untuk $360$ bulan. Rata-rata bulannya $29{,}530556$ hari, sekitar $2{,}9$ detik lebih pendek daripada bulan sinodis, sehingga kalender itu baru bergeser satu hari dalam sekitar $2\,500$ tahun.

**Melihat sabit muda.** Sabit muda sulit dilihat: sesaat setelah bulan baru sabitnya tipis, rendah, dan dekat dengan langit senja yang terang. Di Indonesia awal Ramadan dan Syawal ditetapkan dengan melihat hilal (rukyat) atau dengan perhitungan (hisab). Sejak 2022 Kementerian Agama memakai kriteria MABIMS: hilal harus berada paling sedikit $3^\circ$ di atas cakrawala dengan elongasi paling sedikit $6{,}4^\circ$ dari Matahari. Dengan laju rata-rata $12{,}19^\circ$ sehari, Bulan mencapai elongasi itu sekitar $12{,}6$ jam setelah bulan baru. Bagaimana MABIMS, KHGT Muhammadiyah, dan negara-negara lain mengubahnya menjadi tanggal dijelaskan di [artikel tentang awal Ramadan](article:start-of-ramadan#mabims).`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- code */
    {
      id: 'moon-in-code',
      heading: L('How do you work out the phase of the Moon with code?', 'Bagaimana menghitung fase Bulan dengan kode?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Count the days since a known new moon, take the remainder after dividing by $29.530589$, and that is the age of the Moon; the lit part is $\frac{1-\cos\psi}{2}$ with $\psi=360^\circ\cdot\frac{\text{age}}{29.530589}$.** The new moon of 6 January 2000 at 18:14 UTC is a convenient starting point.

This uses the mean motion, so it can be off by up to about half a day: the real Moon runs fast and slow around its ellipse. It is good enough to tell the phase and to plan an evening of watching, not to set the start of a Hijri month. The Python sample checks two eclipses, which happen only at new and full moon: the total solar eclipse of 8 April 2024 and the total lunar eclipse of 7 September 2025. The JavaScript sample finds the daily delay, the rising times and the drift of the Hijri year, and the C++ sample finds the largest libration in longitude with Kepler's equation, the eclipse year and the Saros.`,
            T`**Hitung banyak hari sejak suatu bulan baru yang diketahui, ambil sisa pembagiannya dengan $29{,}530589$, dan itulah umur Bulan; bagian yang terang adalah $\frac{1-\cos\psi}{2}$ dengan $\psi=360^\circ\cdot\frac{\text{umur}}{29{,}530589}$.** Bulan baru 6 Januari 2000 pukul 18:14 UTC adalah titik awal yang praktis.

Cara ini memakai gerak rata-rata, sehingga dapat meleset sampai sekitar setengah hari: Bulan sebenarnya kadang cepat, kadang lambat di sepanjang elipsnya. Hasilnya cukup untuk mengetahui fase dan merencanakan malam pengamatan, tetapi tidak untuk menetapkan awal bulan Hijriah. Contoh Python memeriksa dua gerhana, yang hanya terjadi saat bulan baru dan purnama: gerhana Matahari total 8 April 2024 dan gerhana Bulan total 7 September 2025. Contoh JavaScript mencari keterlambatan harian, waktu terbit, dan pergeseran tahun Hijriah, dan contoh C++ mencari librasi bujur terbesar dengan persamaan Kepler, tahun gerhana, dan Saros.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('Python', 'Python'),
          code: `import math
from datetime import datetime, timezone

SIDEREAL = 27.321662   # days: one orbit against the stars, and one rotation
YEAR = 365.256363      # days: Earth's orbit against the stars
SYNODIC = 1 / (1 / SIDEREAL - 1 / YEAR)
NEW_MOON = datetime(2000, 1, 6, 18, 14, tzinfo=timezone.utc)
NAMES = ["new moon", "waxing crescent", "first quarter", "waxing gibbous",
         "full moon", "waning gibbous", "last quarter", "waning crescent"]

def moon(t):
    age = ((t - NEW_MOON).total_seconds() / 86400) % SYNODIC
    lit = (1 - math.cos(2 * math.pi * age / SYNODIC)) / 2
    return age, lit, NAMES[round(8 * age / SYNODIC) % 8]

print(f"synodic month: {SYNODIC:.4f} days")
for t in [datetime(2024, 4, 8, 18, 17, tzinfo=timezone.utc),
          datetime(2025, 9, 7, 18, 11, tzinfo=timezone.utc)]:
    age, lit, name = moon(t)
    print(f"{t:%Y-%m-%d}: age {age:.1f} days, {lit:.0%} lit, {name}")

# synodic month: 29.5306 days
# 2024-04-08: age 29.4 days, 0% lit, new moon
# 2025-09-07: age 14.8 days, 100% lit, full moon`,
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('JavaScript', 'JavaScript'),
          code: `const SYNODIC = 29.530589
const TROPICAL_YEAR = 365.24219

// the Moon comes back to the same place in the sky later every day
const delay = 1440 / (SYNODIC - 1)
console.log('later each day: ' + delay.toFixed(1) + ' minutes')

// rising time near the equator for a Moon of a given age
function rises(age) {
  const minutes = Math.round((6 + (24 * age) / SYNODIC) * 60) % 1440
  const h = Math.floor(minutes / 60)
  return String(h).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0')
}
console.log([0, 7.38, 14.77, 22.15].map(rises).join(' '))

// twelve months against the year of the seasons
const hijri = 12 * SYNODIC
console.log(hijri.toFixed(2) + ' days, ' + (TROPICAL_YEAR - hijri).toFixed(2) + ' days shorter')
console.log('round the seasons in ' + (TROPICAL_YEAR / (TROPICAL_YEAR - hijri)).toFixed(1) + ' years')

// later each day: 50.5 minutes
// 06:00 12:00 18:00 00:00
// 354.37 days, 10.88 days shorter
// round the seasons in 33.6 years`,
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('C++', 'C++'),
          code: `#include <cmath>
#include <cstdio>
using namespace std;

const double PI = 3.14159265358979323846;

// libration in longitude: true anomaly minus mean anomaly, by Kepler's equation
double libration(double M, double e) {
  double E = M;
  for (int i = 0; i < 30; i++) E -= (E - e * sin(E) - M) / (1 - e * cos(E));
  double nu = 2 * atan(sqrt((1 + e) / (1 - e)) * tan(E / 2));
  return (nu - M) * 180 / PI;
}

int main() {
  double best = 0;
  for (int i = 1; i < 180; i++) {
    double L = libration(i * PI / 180, 0.0549);
    if (L > best) best = L;
  }
  printf("largest libration in longitude: %.2f degrees\\n", best);
  double S = 29.530589;
  double D = 27.212221;
  double A = 27.55455;
  printf("eclipse year: %.2f days\\n", 1 / (1 / D - 1 / S));
  printf("Saros: %.2f %.2f %.2f days\\n", 223 * S, 242 * D, 239 * A);
  return 0;
}

/* output:
largest libration in longitude: 6.29 degrees
eclipse year: 346.62 days
Saros: 6585.32 6585.36 6585.54 days
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('Who worked out how the Moon moves?', 'Siapa yang mengungkap gerak Bulan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Babylonian astronomers measured the synodic month to within half a second more than two thousand years ago; the reasons for the Moon's motions came with Newton, and its slow retreat was measured only after the Apollo landings.**
- **Babylon, last centuries BCE.** Babylonian tables used a month of $29;31,50,8,20$ days in base sixty, $29.530594$ days, less than half a second from today's mean value; Hipparchus took it over in the 2nd century BCE.
- **Galileo, 1610 and the 1630s.** With a telescope Galileo Galilei saw mountains and craters on the Moon, and later noticed that its face seems to rock a little: libration.
- **Newton, 1687.** Isaac Newton's Principia explained the tides by the pull of the Moon and the Sun, and the Moon's orbit by the same gravity that makes an apple fall.
- **Cassini, 1693.** Giovanni Domenico Cassini stated the laws of the Moon's rotation: one turn per orbit, an equator tilted to the orbit, and the two turning together.
- **George Darwin, 1879.** Charles Darwin's son worked out how tidal friction slows Earth and drives the Moon away.
- **Luna 3, 1959.** A Soviet probe sent back the first photographs of the far side.
- **Apollo 11, 1969.** Astronauts left mirrors on the Moon; laser pulses timed to the millimeter show it moves away about $3.8$ cm a year.
- **Chang'e 4, 2019.** A Chinese lander made the first soft landing on the far side.`,
            T`**Para astronom Babilonia mengukur bulan sinodis dengan ketelitian setengah detik lebih dari dua ribu tahun lalu; penjelasan gerak Bulan datang bersama Newton, dan gerak menjauhnya yang pelan baru terukur setelah pendaratan Apollo.**
- **Babilonia, abad-abad terakhir SM.** Tabel Babilonia memakai bulan sepanjang $29;31,50,8,20$ hari dalam basis enam puluh, yaitu $29{,}530594$ hari, kurang dari setengah detik dari nilai rata-rata masa kini; Hipparkhos mengambil alih nilai itu pada abad ke-2 SM.
- **Galileo, 1610 dan 1630-an.** Dengan teleskop Galileo Galilei melihat gunung dan kawah di Bulan, dan kemudian memperhatikan bahwa wajahnya tampak sedikit bergoyang: librasi.
- **Newton, 1687.** Principia karya Isaac Newton menjelaskan pasang surut dengan tarikan Bulan dan Matahari, dan orbit Bulan dengan gravitasi yang sama yang membuat apel jatuh.
- **Cassini, 1693.** Giovanni Domenico Cassini merumuskan hukum-hukum rotasi Bulan: satu putaran tiap orbit, khatulistiwa yang miring terhadap orbit, dan keduanya berputar bersama.
- **George Darwin, 1879.** Putra Charles Darwin ini menjelaskan bagaimana gesekan pasang surut memperlambat Bumi dan mendorong Bulan menjauh.
- **Luna 3, 1959.** Wahana Uni Soviet mengirim foto-foto pertama sisi jauh.
- **Apollo 11, 1969.** Para astronaut meninggalkan cermin di Bulan; pulsa laser yang diukur waktunya sampai ketelitian milimeter menunjukkan Bulan menjauh sekitar $3{,}8$ cm per tahun.
- **Chang'e 4, 2019.** Wahana pendarat Tiongkok melakukan pendaratan lunak pertama di sisi jauh.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What are the common mistakes about the Moon’s motion?', 'Apa kesalahan umum tentang gerak Bulan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The most common mistakes about the Moon's motion are the seven below, each with what is actually true.**

| Mistake | Correct |
|---|---|
| ❌ The Moon does not rotate | It rotates once in $27.32$ days, once per orbit. |
| ❌ The far side is the dark side | It gets as much sunlight; at new moon it is lit all over. |
| ❌ The phases are Earth's shadow | The shadow falls only at a lunar eclipse; a phase is the lit half seen at an angle. |
| ❌ One orbit takes $29.5$ days | The phases repeat every $29.53$ days; one orbit against the stars takes $27.32$. |
| ❌ Every new moon brings a solar eclipse | Only one near a node, because the orbit is tilted $5.1^\circ$. |
| ❌ The Moon's path around the Sun has loops | It always bends toward the Sun. |
| ❌ A Hijri year is as long as a solar year | It is about $11$ days shorter. |`,
            T`**Kesalahan paling umum tentang gerak Bulan adalah tujuh hal berikut, masing-masing dengan yang sebenarnya.**

| Kesalahan | Yang benar |
|---|---|
| ❌ Bulan tidak berotasi | Bulan berotasi sekali dalam $27{,}32$ hari, sekali tiap orbit. |
| ❌ Sisi jauh adalah sisi gelap | Sisi itu menerima cahaya Matahari sama banyaknya; saat bulan baru sisi itu terang seluruhnya. |
| ❌ Fase adalah bayangan Bumi | Bayangan Bumi jatuh hanya saat gerhana Bulan; fase adalah separuh yang terang dilihat dari suatu sudut. |
| ❌ Satu orbit lamanya $29{,}5$ hari | Fase berulang setiap $29{,}53$ hari; satu orbit terhadap bintang memerlukan $27{,}32$ hari. |
| ❌ Setiap bulan baru membawa gerhana Matahari | Hanya bulan baru di dekat simpul, karena orbitnya miring $5{,}1^\circ$. |
| ❌ Lintasan Bulan mengelilingi Matahari bersimpul | Lintasan itu selalu melengkung ke arah Matahari. |
| ❌ Tahun Hijriah sama panjang dengan tahun Matahari | Tahun Hijriah sekitar $11$ hari lebih pendek. |`,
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
              L(T`The Moon does not rotate.`, T`Bulan tidak berotasi.`),
              L(T`The Moon's rotation period equals its orbital period against the stars.`, T`Periode rotasi Bulan sama dengan periode orbitnya terhadap bintang.`),
              L(T`The phases are caused by Earth's shadow on the Moon.`, T`Fase disebabkan oleh bayangan Bumi pada Bulan.`),
              L(T`The far side of the Moon is always dark.`, T`Sisi jauh Bulan selalu gelap.`),
              L(T`A full moon rises around sunset.`, T`Purnama terbit sekitar saat Matahari terbenam.`),
              L(T`The Moon is slowly moving away from Earth.`, T`Bulan perlahan-lahan menjauhi Bumi.`),
            ],
            answer: [false, true, false, false, true, true],
            explain: L(
              T`The Moon rotates once per orbit, which is why one side faces us. The phases are the lit half seen at an angle, and the far side is lit at new moon. A full moon is opposite the Sun, so it rises as the Sun sets, and tides push the Moon away by about $3.8$ cm a year.`,
              T`Bulan berotasi sekali tiap orbit, sehingga satu sisinya selalu menghadap kita. Fase adalah separuh yang terang dilihat dari suatu sudut, dan sisi jauh terang saat bulan baru. Purnama berseberangan dengan Matahari, sehingga terbit ketika Matahari terbenam, dan pasang surut mendorong Bulan menjauh sekitar $3{,}8$ cm per tahun.`,
            ),
            hint: L(T`Walk around a chair while facing it: do you turn? And where is the Sun at full moon?`, T`Berjalanlah mengelilingi kursi sambil menghadapnya: apakah kamu berputar? Dan di mana Matahari saat purnama?`),
          },
        },
        {
          kind: 'activity',
          title: L('Another moon', 'Satelit lain'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`$\frac1S=\frac1P-\frac1Y$ with $P=10$ and $Y=100$.`, T`$\frac1S=\frac1P-\frac1Y$ dengan $P=10$ dan $Y=100$.`), L(T`$\frac1S=0.1-0.01=0.09$.`, T`$\frac1S=0{,}1-0{,}01=0{,}09$.`)],
            explain: L(T`$\frac1S=\frac{1}{10}-\frac{1}{100}=\frac{9}{100}$, so $S=\frac{100}{9}\approx11.11$ days.`, T`$\frac1S=\frac{1}{10}-\frac{1}{100}=\frac{9}{100}$, sehingga $S=\frac{100}{9}\approx11{,}11$ hari.`),
            prompt: L(T`A moon goes around its planet in $10$ days against the stars, and the planet goes around its star in $100$ days. How many days are there from one new moon to the next there, to two decimal places?`, T`Sebuah satelit mengelilingi planetnya dalam $10$ hari terhadap bintang, dan planet itu mengelilingi bintangnya dalam $100$ hari. Berapa hari dari satu bulan baru ke bulan baru berikutnya di sana, sampai dua angka di belakang koma?`),
            given: String.raw`P=10,\ Y=100`,
            blanks: [{ label: 'S ≈', answer: 100 / 9, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('Degrees per day', 'Derajat per hari'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`A whole turn is $360^\circ$, and it takes $27.32$ days against the stars.`, T`Satu putaran penuh adalah $360^\circ$, dan memerlukan $27{,}32$ hari terhadap bintang.`)],
            explain: L(T`$\frac{360^\circ}{27.32}\approx13.18^\circ$ a day, about $25$ times its own width.`, T`$\frac{360^\circ}{27{,}32}\approx13{,}18^\circ$ sehari, sekitar $25$ kali lebarnya sendiri.`),
            prompt: L(T`How many degrees does the Moon move against the stars in one day, to two decimal places?`, T`Berapa derajat Bulan bergerak terhadap bintang dalam satu hari, sampai dua angka di belakang koma?`),
            given: String.raw`P=27.32`,
            blanks: [{ label: '°/d ≈', answer: 360 / 27.32, tol: 0.02 }],
          },
        },
        {
          kind: 'activity',
          title: L('When does it rise?', 'Kapan terbitnya?'),
          step: {
            kind: 'quiz',
            id: 'p4',
            prompt: L(T`The Moon is at first quarter. Near the equator, about when does it rise?`, T`Bulan berada pada kuartal pertama. Di dekat khatulistiwa, kira-kira kapan Bulan terbit?`),
            options: [L('06:00', '06:00'), L('12:00', '12:00'), L('18:00', '18:00'), L('00:00', '00:00')],
            answer: 1,
            explain: L(
              T`At first quarter the Moon is $90^\circ$ east of the Sun, a quarter of a day behind it, so it rises about six hours after sunrise, around noon, and is highest at sunset.`,
              T`Pada kuartal pertama Bulan berada $90^\circ$ di timur Matahari, seperempat hari di belakangnya, sehingga Bulan terbit sekitar enam jam setelah Matahari terbit, sekitar tengah hari, dan paling tinggi saat Matahari terbenam.`,
            ),
            hint: L(T`How many degrees east of the Sun is it, and how many hours does Earth take to turn that far?`, T`Berapa derajat di timur Matahari letaknya, dan berapa jam Bumi berputar sejauh itu?`),
          },
        },
        {
          kind: 'activity',
          title: L('How much is lit?', 'Berapa bagian yang terang?'),
          step: {
            kind: 'math',
            id: 'p5',
            hints: [L(T`$\psi=360^\circ\cdot\frac{10}{29.53}\approx121.9^\circ$.`, T`$\psi=360^\circ\cdot\frac{10}{29{,}53}\approx121{,}9^\circ$.`), L(T`$k=\frac{1-\cos\psi}{2}$, and $\cos121.9^\circ\approx-0.53$.`, T`$k=\frac{1-\cos\psi}{2}$, dan $\cos121{,}9^\circ\approx-0{,}53$.`)],
            explain: L(T`$k=\frac{1+0.53}{2}\approx0.76$: about $76\%$ of the disk is lit, a waxing gibbous Moon.`, T`$k=\frac{1+0{,}53}{2}\approx0{,}76$: sekitar $76\%$ piringan terang, Bulan cembung awal.`),
            prompt: L(T`What percentage of the Moon's disk is lit $10$ days after new moon, to the nearest whole percent?`, T`Berapa persen piringan Bulan yang terang $10$ hari setelah bulan baru, dibulatkan ke persen terdekat?`),
            given: String.raw`k=\frac{1-\cos\psi}{2}`,
            blanks: [{ label: 'k \\approx (\\%)', answer: 76, tol: 1 }],
          },
        },
        {
          kind: 'activity',
          title: L('Ramadan moves', 'Ramadan bergeser'),
          step: {
            kind: 'math',
            id: 'p6',
            hints: [L(T`Twelve months: $12\times29.53=354.36$ days.`, T`Dua belas bulan: $12\times29{,}53=354{,}36$ hari.`), L(T`Subtract that from $365.24$.`, T`Kurangkan hasilnya dari $365{,}24$.`)],
            explain: L(T`$365.24-354.36=10.88$ days: Ramadan starts about eleven days earlier each year.`, T`$365{,}24-354{,}36=10{,}88$ hari: Ramadan dimulai sekitar sebelas hari lebih awal setiap tahun.`),
            prompt: L(T`With a month of $29.53$ days and a year of $365.24$ days, by how many days does a Hijri year of twelve months fall short of the solar year, to two decimal places?`, T`Dengan bulan $29{,}53$ hari dan tahun $365{,}24$ hari, berapa hari tahun Hijriah yang terdiri atas dua belas bulan lebih pendek daripada tahun Matahari, sampai dua angka di belakang koma?`),
            given: String.raw`12\times29.53`,
            blanks: [{ label: { en: '\\text{days} \\approx', id: '\\text{hari} \\approx' }, answer: 10.88, tol: 0.02 }],
          },
        },
        {
          kind: 'activity',
          title: L('Moving away', 'Menjauh'),
          step: {
            kind: 'math',
            id: 'p7',
            hints: [L(T`$3.8$ cm a year for $1\,000\,000$ years is $3\,800\,000$ cm.`, T`$3{,}8$ cm per tahun selama $1\,000\,000$ tahun adalah $3\,800\,000$ cm.`), L(T`One kilometer is $100\,000$ cm.`, T`Satu kilometer sama dengan $100\,000$ cm.`)],
            explain: L(T`$3\,800\,000$ cm $=38$ km, a hundredth of a percent of the distance to the Moon.`, T`$3\,800\,000$ cm $=38$ km, seperseratus persen dari jarak ke Bulan.`),
            prompt: L(T`The Moon moves away by $3.8$ cm a year. How many kilometers is that in a million years?`, T`Bulan menjauh $3{,}8$ cm per tahun. Berapa kilometer jaraknya dalam sejuta tahun?`),
            given: String.raw`3.8\ \mathrm{cm/year}`,
            blanks: [{ label: 'km', answer: 38, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('One face', 'Satu wajah'),
          step: {
            kind: 'quiz',
            id: 'p8',
            prompt: L(T`Why do we always see the same side of the Moon?`, T`Mengapa kita selalu melihat sisi Bulan yang sama?`),
            options: [L('The Moon does not rotate', 'Bulan tidak berotasi'), L('It rotates once in each orbit', 'Bulan berotasi sekali dalam setiap orbit'), L('Earth’s shadow hides the other side', 'Bayangan Bumi menyembunyikan sisi yang lain'), L('The far side always faces the Sun', 'Sisi jauh selalu menghadap Matahari')],
            answer: 1,
            explain: L(
              T`Tidal locking made one rotation take exactly one orbit, $27.32$ days. A Moon that did not rotate would show us all its sides in turn.`,
              T`Penguncian pasang surut membuat satu rotasi memerlukan tepat satu orbit, $27{,}32$ hari. Bulan yang tidak berotasi akan menampakkan semua sisinya kepada kita secara bergantian.`,
            ),
            hint: L(T`Try the widget at the top with a Moon that does not rotate: what does Earth see after half an orbit?`, T`Coba widget di bagian atas dengan Bulan yang tidak berotasi: apa yang dilihat Bumi setelah setengah orbit?`),
          },
        },
        {
          kind: 'activity',
          title: L('The Saros', 'Saros'),
          step: {
            kind: 'math',
            id: 'p9',
            hints: [L(T`$223\times29.530589$ days.`, T`$223\times29{,}530589$ hari.`), L(T`Divide by $365.25$ days a year.`, T`Bagi dengan $365{,}25$ hari per tahun.`)],
            explain: L(T`$223\times29.530589\approx6\,585.32$ days, and $\frac{6\,585.32}{365.25}\approx18.03$ years: $18$ years and about $11$ days.`, T`$223\times29{,}530589\approx6\,585{,}32$ hari, dan $\frac{6\,585{,}32}{365{,}25}\approx18{,}03$ tahun: $18$ tahun dan sekitar $11$ hari.`),
            prompt: L(T`The Saros is $223$ synodic months of $29.530589$ days. How many years of $365.25$ days is that, to two decimal places?`, T`Saros terdiri atas $223$ bulan sinodis yang masing-masing $29{,}530589$ hari. Berapa tahun, dengan satu tahun $365{,}25$ hari, sampai dua angka di belakang koma?`),
            given: String.raw`223\times29.530589`,
            blanks: [{ label: { en: '\\text{years} \\approx', id: '\\text{tahun} \\approx' }, answer: (223 * 29.530589) / 365.25, tol: 0.01 }],
          },
        },
      ],
    },

    /* ----------------------------------------------------------------------------- summary */
    {
      id: 'summary',
      heading: L('Summary: the Moon’s motions at a glance', 'Ringkasan: gerak Bulan sekilas'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`- **Rotation and revolution:** both take $27.32$ days against the stars, so one face always points at Earth.
- **Tidal locking:** Earth's tides made the periods equal; the same tides lengthen Earth's day and push the Moon away $3.8$ cm a year.
- **Months:** $\frac1S=\frac1P-\frac1Y$ gives the synodic month of $29.53$ days from the sidereal month of $27.32$.
- **Phases:** the lit part is $\frac{1-\cos\psi}{2}$; the Moon rises about $50$ minutes later each day, and a full moon rises at sunset.
- **Libration:** an ellipse and a tilted equator let us see about $59\%$ of the surface.
- **Path around the Sun:** always bending toward the Sun, because the Sun pulls $2.2$ times as hard as Earth.
- **Eclipses:** only near the nodes of an orbit tilted $5.1^\circ$; they repeat after a Saros of $6\,585.32$ days.
- **Hijri calendar:** twelve months make $354.37$ days, about $11$ days short of the solar year.`,
            T`- **Rotasi dan revolusi:** keduanya memerlukan $27{,}32$ hari terhadap bintang, sehingga satu wajah selalu menghadap Bumi.
- **Penguncian pasang surut:** pasang surut Bumi menyamakan kedua periode; pasang surut yang sama memperpanjang hari di Bumi dan mendorong Bulan menjauh $3{,}8$ cm per tahun.
- **Bulan:** $\frac1S=\frac1P-\frac1Y$ memberi bulan sinodis $29{,}53$ hari dari bulan sideris $27{,}32$ hari.
- **Fase:** bagian yang terang adalah $\frac{1-\cos\psi}{2}$; Bulan terbit sekitar $50$ menit lebih lambat setiap hari, dan purnama terbit saat Matahari terbenam.
- **Librasi:** elips orbit dan khatulistiwa yang miring membuat kita dapat melihat sekitar $59\%$ permukaan.
- **Lintasan mengelilingi Matahari:** selalu melengkung ke arah Matahari, karena Matahari menarik $2{,}2$ kali lebih kuat daripada Bumi.
- **Gerhana:** hanya di dekat simpul orbit yang miring $5{,}1^\circ$; gerhana berulang setelah satu Saros, $6\,585{,}32$ hari.
- **Kalender Hijriah:** dua belas bulan berjumlah $354{,}37$ hari, sekitar $11$ hari lebih pendek daripada tahun Matahari.`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Rotation', 'Rotasi'), definition: L('The turning of a body about its own axis; the Moon rotates once in 27.32 days.', 'Berputarnya suatu benda pada porosnya sendiri; Bulan berotasi sekali dalam 27,32 hari.') },
    { term: L('Revolution', 'Revolusi'), definition: L('The motion of a body around another one, such as the Moon around Earth or Earth around the Sun.', 'Gerak suatu benda mengelilingi benda lain, seperti Bulan mengelilingi Bumi atau Bumi mengelilingi Matahari.') },
    { term: L('Sidereal month', 'Bulan sideris'), definition: L('The time the Moon takes to go once around Earth measured against the stars, 27.32 days.', 'Waktu yang diperlukan Bulan untuk sekali mengelilingi Bumi diukur terhadap bintang, yaitu 27,32 hari.') },
    { term: L('Synodic month', 'Bulan sinodis'), definition: L('The time from one new moon to the next, 29.53 days on average, which sets the phases and the Hijri month.', 'Waktu dari satu bulan baru ke bulan baru berikutnya, rata-rata 29,53 hari, yang menentukan fase dan bulan Hijriah.') },
    { term: L('Tidal locking', 'Penguncian pasang surut'), definition: L('The state in which tides have made a body rotate once per orbit, so it always shows the same face to its partner.', 'Keadaan ketika pasang surut membuat suatu benda berotasi sekali tiap orbit, sehingga selalu menampakkan wajah yang sama kepada pasangannya.') },
    { term: L('Libration', 'Librasi'), definition: L('The slow apparent rocking of the Moon that lets us see about 59 percent of its surface over time.', 'Goyangan semu Bulan yang pelan, yang membuat kita lama-kelamaan dapat melihat sekitar 59 persen permukaannya.') },
    { term: L('Elongation', 'Elongasi'), definition: L('The angle between the Moon and the Sun as seen from Earth, 0 degrees at new moon and 180 at full moon.', 'Sudut antara Bulan dan Matahari dilihat dari Bumi, 0 derajat saat bulan baru dan 180 derajat saat purnama.') },
    { term: L('Node of the Moon’s orbit', 'Simpul orbit Bulan'), definition: L('Either of the two points where the tilted orbit of the Moon crosses the plane of Earth’s orbit; eclipses happen near them.', 'Salah satu dari dua titik tempat orbit Bulan yang miring memotong bidang orbit Bumi; gerhana terjadi di dekatnya.') },
    { term: L('Hilal', 'Hilal'), definition: L('The thin young crescent seen in the evening sky soon after new moon, which begins a Hijri month.', 'Sabit muda yang tipis, terlihat di langit senja tak lama setelah bulan baru, yang menandai awal bulan Hijriah.') },
  ],

  howTo: [
    {
      name: L('How to see for yourself that the Moon rotates', 'Cara membuktikan sendiri bahwa Bulan berotasi'),
      description: L('Walk around a chair while always facing it, and notice that you turned round once.', 'Berjalanlah mengelilingi kursi sambil selalu menghadapnya, lalu perhatikan bahwa kamu berputar satu kali.'),
      steps: [
        { name: L('Place the chair', 'Letakkan kursinya'), text: L('Put a chair in the middle of a room; it plays Earth, and you play the Moon.', 'Letakkan sebuah kursi di tengah ruangan; kursi itu Bumi, dan kamu Bulan.') },
        { name: L('Walk around it', 'Kelilingi kursinya'), text: L('Walk once around the chair while keeping your face toward it all the time.', 'Berjalanlah sekali mengelilingi kursi sambil terus menghadapkan wajahmu kepadanya.') },
        { name: L('Count the walls', 'Hitung dindingnya'), text: L('Notice that you faced each of the four walls in turn: your body turned once around.', 'Perhatikan bahwa kamu menghadap keempat dinding secara bergantian: tubuhmu berputar satu kali.') },
        { name: L('Try it without turning', 'Coba tanpa berputar'), text: L('Walk around again always facing the same wall: now the chair sees your back and your sides.', 'Kelilingi lagi sambil selalu menghadap dinding yang sama: kini kursi melihat punggung dan sisi tubuhmu.') },
      ],
    },
    {
      name: L('How to find the phase of the Moon for a date', 'Cara menentukan fase Bulan pada suatu tanggal'),
      description: L('Count the days since a known new moon, keep the remainder of a synodic month, and read the phase from the age.', 'Hitung banyak hari sejak bulan baru yang diketahui, ambil sisanya dalam satu bulan sinodis, lalu baca fasenya dari umur itu.'),
      steps: [
        { name: L('Count the days', 'Hitung harinya'), text: L('Count the days from the new moon of 6 January 2000 at 18:14 UTC to your date and time.', 'Hitung banyak hari dari bulan baru 6 Januari 2000 pukul 18:14 UTC sampai tanggal dan waktu yang kamu inginkan.') },
        { name: L('Find the age', 'Cari umurnya'), text: L('Divide by 29.530589 and keep the remainder in days: that is the age of the Moon.', 'Bagi dengan 29,530589 dan ambil sisanya dalam hari: itulah umur Bulan.') },
        { name: L('Read the phase', 'Baca fasenya'), text: L('An age near 0 is a new moon, near 7.4 first quarter, near 14.8 full moon and near 22.1 last quarter.', 'Umur di dekat 0 adalah bulan baru, di dekat 7,4 kuartal pertama, di dekat 14,8 purnama, dan di dekat 22,1 kuartal akhir.') },
        { name: L('Find the lit part', 'Cari bagian yang terang'), text: L('Turn the age into an angle, 360 degrees times the age over 29.53, and take one minus its cosine, halved.', 'Ubah umur menjadi sudut, 360 derajat kali umur per 29,53, lalu ambil satu dikurangi kosinusnya, dibagi dua.') },
      ],
    },
  ],

  faq: [
    {
      q: L('Does the Moon rotate on its axis?', 'Apakah Bulan berputar pada porosnya?'),
      a: L(
        'Yes. The Moon turns once on its axis in 27.32 days, the same time it takes to go once around Earth. Because the two periods are equal, the same side always faces us, which makes it look as if the Moon does not turn at all.',
        'Ya. Bulan berputar sekali pada porosnya dalam 27,32 hari, sama dengan waktu yang diperlukannya untuk sekali mengelilingi Bumi. Karena kedua periode itu sama, sisi yang sama selalu menghadap kita, sehingga Bulan tampak seolah tidak berputar sama sekali.',
      ),
    },
    {
      q: L('How long does the Moon take to go around Earth?', 'Berapa lama Bulan mengelilingi Bumi?'),
      a: L(
        'One orbit against the stars takes 27.32 days, the sidereal month. From one new moon to the next takes 29.53 days, the synodic month, because Earth has moved along its own orbit around the Sun in the meantime.',
        'Satu orbit terhadap bintang memerlukan 27,32 hari, yaitu bulan sideris. Dari satu bulan baru ke bulan baru berikutnya diperlukan 29,53 hari, yaitu bulan sinodis, karena sementara itu Bumi sudah bergerak di sepanjang orbitnya mengelilingi Matahari.',
      ),
    },
    {
      q: L('Is there a dark side of the Moon?', 'Apakah ada sisi gelap Bulan?'),
      a: L(
        'No. The far side, which we never see from Earth, gets as much sunlight as the near side and is fully lit at new moon. It is only hidden, not dark, and it was first photographed by Luna 3 in 1959.',
        'Tidak. Sisi jauh, yang tidak pernah kita lihat dari Bumi, menerima cahaya Matahari sebanyak sisi dekat dan terang seluruhnya saat bulan baru. Sisi itu hanya tersembunyi, bukan gelap, dan pertama kali dipotret oleh Luna 3 pada 1959.',
      ),
    },
    {
      q: L('Why does the Moon rise about 50 minutes later every day?', 'Mengapa Bulan terbit sekitar 50 menit lebih lambat setiap hari?'),
      a: L(
        'Each day the Moon moves about 12 degrees east of the Sun along its orbit. Earth needs about 50 more minutes of turning to bring the Moon back to the same place in the sky, so moonrise comes about 50 minutes later each day on average.',
        'Setiap hari Bulan bergeser sekitar 12 derajat ke timur dari Matahari di sepanjang orbitnya. Bumi perlu berputar sekitar 50 menit lebih lama untuk membawa Bulan kembali ke tempat yang sama di langit, sehingga Bulan terbit rata-rata sekitar 50 menit lebih lambat setiap hari.',
      ),
    },
    {
      q: L('Is the Moon moving away from Earth?', 'Apakah Bulan menjauhi Bumi?'),
      a: L(
        'Yes, by about 3.8 centimeters a year, measured with lasers bounced off mirrors left by the Apollo missions. The tides it raises on Earth slow Earth’s rotation and pass that spin to the Moon’s orbit, which grows slowly wider.',
        'Ya, sekitar 3,8 sentimeter per tahun, diukur dengan laser yang dipantulkan dari cermin peninggalan misi Apollo. Pasang surut yang ditimbulkannya di Bumi memperlambat rotasi Bumi dan memindahkan putaran itu ke orbit Bulan, yang perlahan-lahan makin lebar.',
      ),
    },
    {
      q: L('Why does the Hijri calendar move against the Gregorian calendar?', 'Mengapa kalender Hijriah bergeser terhadap kalender Masehi?'),
      a: L(
        'A Hijri year has twelve lunar months of about 29.53 days, 354 or 355 days in all, about 11 days fewer than the solar year. So each Hijri month starts about 11 days earlier every year and goes through all the seasons in about 33 years.',
        'Tahun Hijriah terdiri atas dua belas bulan kamariah yang masing-masing sekitar 29,53 hari, seluruhnya 354 atau 355 hari, sekitar 11 hari lebih sedikit daripada tahun Matahari. Jadi setiap bulan Hijriah dimulai sekitar 11 hari lebih awal setiap tahun dan melewati semua musim dalam sekitar 33 tahun.',
      ),
    },
    {
      q: L('How much of the Moon can we see from Earth?', 'Berapa bagian Bulan yang dapat kita lihat dari Bumi?'),
      a: L(
        'At any moment we see half of it, but over time about 59 percent. The Moon seems to rock and nod slightly because its orbit is an ellipse and its equator is tilted, which uncovers thin strips of the far side along the edges.',
        'Pada satu saat kita melihat separuhnya, tetapi lama-kelamaan sekitar 59 persen. Bulan tampak sedikit bergoyang dan mengangguk karena orbitnya berupa elips dan khatulistiwanya miring, sehingga jalur-jalur tipis sisi jauh di sepanjang tepinya tersingkap.',
      ),
    },
  ],

  references: [
    { title: 'Moon Fact Sheet', author: 'NASA Goddard Space Flight Center', year: 2024, source: 'nssdc.gsfc.nasa.gov' },
    { title: 'Astronomical Algorithms, 2nd edition', author: 'Jean Meeus', year: 1998, source: 'Willmann-Bell' },
    { title: 'Geological constraints on the Precambrian history of Earth’s rotation and the Moon’s orbit', author: 'George E. Williams', year: 2000, source: 'Reviews of Geophysics 38(1), 37–59' },
    { title: 'Lunar Laser Ranging: A Continuing Legacy of the Apollo Program', author: 'J. O. Dickey et al.', year: 1994, source: 'Science 265(5171), 482–490' },
    { title: 'Five Millennium Canon of Solar Eclipses: −1999 to +3000', author: 'Fred Espenak, Jean Meeus', year: 2006, source: 'NASA Technical Publication TP-2006-214141' },
  ],

  related: ['ellipse', 'trigonometric-graphs', 'angles', 'qibla-direction'],
}
