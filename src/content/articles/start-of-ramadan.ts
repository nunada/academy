import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './start-of-ramadan.meta'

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
    T`**A Hijri month, Ramadan included, begins at sunset on the evening the young crescent, the hilal, is seen or is calculated to meet a criterion; otherwise the month in progress is completed to 30 days.** Indonesia's government uses the MABIMS criterion, a hilal at least $3^\circ$ high and $6.4^\circ$ from the Sun; Muhammadiyah uses the global KHGT calendar from 1447 H; Saudi Arabia uses sightings and the Umm al-Qura rule. So the first day can differ by one day.`,
    T`**Bulan Hijriah, termasuk Ramadan, dimulai saat Matahari terbenam pada sore ketika bulan sabit muda, yaitu hilal, terlihat atau dihitung memenuhi suatu kriteria; jika tidak, bulan yang sedang berjalan digenapkan menjadi 30 hari.** Pemerintah Indonesia memakai kriteria MABIMS, yaitu hilal setinggi minimal $3^\circ$ dan berjarak minimal $6{,}4^\circ$ dari Matahari; Muhammadiyah memakai kalender global KHGT sejak 1447 H; Arab Saudi memakai rukyat dan aturan Umm al-Qura. Karena itu hari pertamanya bisa berbeda satu hari.`,
  ),

  keyPoints: [
    L(
      T`A Hijri month lasts $29$ or $30$ days. On the evening of the 29th the hilal decides: if it counts, the new month begins; if not, the month is completed to $30$ days (istikmal).`,
      T`Satu bulan Hijriah lamanya $29$ atau $30$ hari. Pada sore tanggal 29, hilal menentukan: jika memenuhi, bulan baru dimulai; jika tidak, bulan digenapkan menjadi $30$ hari (istikmal).`,
    ),
    L(
      T`Calculation (hisab) and sighting (rukyat) agree on where the Moon is; groups differ in the rule that turns the numbers into a yes or a no.`,
      T`Perhitungan (hisab) dan pengamatan (rukyat) sepakat tentang posisi Bulan; yang berbeda adalah kriteria yang mengubah angka-angka itu menjadi ya atau tidak.`,
    ),
    L(
      T`MABIMS, used by Indonesia's government since 2022, asks for an observed altitude of at least $3^\circ$ and an elongation of at least $6.4^\circ$ somewhere in Indonesia.`,
      T`MABIMS, yang dipakai pemerintah Indonesia sejak 2022, mensyaratkan tinggi teramati minimal $3^\circ$ dan elongasi minimal $6{,}4^\circ$ di suatu tempat di Indonesia.`,
    ),
    L(
      T`KHGT, used by Muhammadiyah from 1447 H, gives the whole world one date: $5^\circ$ and $8^\circ$ anywhere on land before 24:00 UTC, with an extra rule for the Americas.`,
      T`KHGT, yang dipakai Muhammadiyah sejak 1447 H, memberi satu tanggal untuk seluruh dunia: $5^\circ$ dan $8^\circ$ di daratan mana pun sebelum pukul 24:00 UTC, dengan ketentuan tambahan untuk benua Amerika.`,
    ),
    L(
      T`Ramadan 1447 began on Wednesday 18 February 2026 for Muhammadiyah and Saudi Arabia and on Thursday 19 February for the government; by calculation Ramadan 1448 begins on Monday 8 February 2027 under every rule.`,
      T`Ramadan 1447 dimulai Rabu, 18 Februari 2026 bagi Muhammadiyah dan Arab Saudi, dan Kamis, 19 Februari bagi pemerintah; menurut hisab, Ramadan 1448 dimulai Senin, 8 Februari 2027 menurut semua kriteria.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- how is it decided */
    {
      id: 'how-is-ramadan-decided',
      heading: L('How is the start of Ramadan decided?', 'Bagaimana awal Ramadan ditentukan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Ramadan begins on the day after the evening of the 29th of Sha'ban on which the hilal is seen, or meets a calculated criterion; if it does not, Sha'ban is completed to $30$ days and Ramadan begins the day after.** The rule comes from the hadith that tells Muslims to fast when they see the crescent, to stop fasting when they see it again, and to complete thirty days when it is hidden from them.

Three words come up again and again:
- **Rukyat, or rukyatul hilal**: looking for the crescent in the western sky just after sunset, with the eye, binoculars or a telescope.
- **Hisab**: calculating the positions of the Sun and the Moon in advance, as astronomers do for eclipses.
- **Istikmal**: completing the month to $30$ days when the hilal is not seen or does not meet the criterion.

A Hijri day begins at sunset, at Maghrib, a moment [computed like every prayer time](article:prayer-times#sunrise-and-maghrib). So the hilal is looked for on the evening of the 29th, and if it counts, that same night is already the first night of the new month: the first tarawih prayer is that night and the first fast is the next morning. A month never has fewer than $29$ days or more than $30$.

Groups that start Ramadan on different days do not disagree about the sky. Modern calculations give the Moon's place to a small fraction of a degree, and every calendar body uses them. They disagree about the rule: how high the hilal must be, how far from the Sun, measured from where, and whether a hilal in one place counts for a whole country or for the whole world. Why a month is about $29.5$ days long is explained in [the section on the Hijri calendar](article:moon-rotation-and-revolution#hijri-calendar) of the article on the Moon.`,
            T`**Ramadan dimulai sehari setelah sore tanggal 29 Syakban ketika hilal terlihat atau memenuhi kriteria hisab; jika tidak, Syakban digenapkan menjadi $30$ hari dan Ramadan dimulai sehari sesudahnya.** Aturan ini berasal dari hadis yang memerintahkan umat Islam berpuasa ketika melihat hilal, berhenti berpuasa ketika melihatnya lagi, dan menggenapkan tiga puluh hari jika hilal tertutup dari pandangan.

Tiga istilah akan sering muncul:
- **Rukyat, atau rukyatul hilal**: mengamati hilal di langit barat sesaat setelah Matahari terbenam, dengan mata, binokular, atau teleskop.
- **Hisab**: menghitung posisi Matahari dan Bulan jauh sebelumnya, seperti para astronom menghitung gerhana.
- **Istikmal**: menggenapkan bulan menjadi $30$ hari ketika hilal tidak terlihat atau tidak memenuhi kriteria.

Hari Hijriah dimulai saat Matahari terbenam, yaitu waktu Magrib, saat yang [dihitung seperti waktu salat lainnya](article:prayer-times#sunrise-and-maghrib). Karena itu hilal dicari pada sore tanggal 29, dan jika memenuhi, malam itu juga sudah menjadi malam pertama bulan baru: salat tarawih pertama dilakukan malam itu dan puasa pertama keesokan paginya. Satu bulan tidak pernah kurang dari $29$ hari atau lebih dari $30$ hari.

Kelompok yang memulai Ramadan pada hari berbeda tidak berselisih tentang langit. Perhitungan modern memberi posisi Bulan sampai sebagian kecil derajat, dan semua lembaga kalender memakainya. Yang berbeda adalah kriterianya: seberapa tinggi hilal harus berada, seberapa jauh dari Matahari, diukur dari mana, dan apakah hilal di satu tempat berlaku untuk satu negara atau untuk seluruh dunia. Mengapa satu bulan panjangnya sekitar $29{,}5$ hari dijelaskan di [bagian kalender Hijriah](article:moon-rotation-and-revolution#hijri-calendar) pada artikel tentang Bulan.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- what is measured */
    {
      id: 'hilal-at-sunset',
      heading: L('What is measured when the hilal is checked at sunset?', 'Apa yang diukur saat hilal diperiksa ketika Matahari terbenam?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**At sunset on the 29th, astronomers give the time of the conjunction, the age of the Moon, its altitude above the horizon, its elongation from the Sun and the lag between sunset and moonset; every criterion is built from these few numbers.**
- **Conjunction (ijtimak)**: the moment the Moon and the Sun have the same ecliptic longitude, the astronomical new moon. Before it there is no new crescent at all.
- **Age**: the hours from the conjunction to sunset.
- **Altitude**: how high the center of the Moon stands above the horizon at sunset.
- **Elongation**: the angle between the centers of the Moon and the Sun. The thin crescent is the edge of the lit half, and the larger the elongation, the wider it is.
- **Lag**: the minutes from sunset to moonset, the time there is to look.
- **Illumination**: the lit part of the disk, under $1\%$ on a typical first evening.

Sunset is the moment the upper edge of the Sun touches the horizon. The phases themselves are explained in [the section on the phases of the Moon](article:moon-rotation-and-revolution#phases).

**Three altitudes, one Moon.** The Moon is close, about $60$ Earth radii away, so where you look from matters. Seen from Earth's center it stands higher than seen from the surface: the difference, the parallax, is close to $1^\circ$ near the horizon. Air bends light near the horizon and lifts everything by about half a degree, the refraction. So there are three altitudes: the geocentric one, from Earth's center; the topocentric one, from the observer without air; and the observed one, topocentric plus refraction. BMKG and the Ministry of Religious Affairs report the observed altitude; KHGT uses the geocentric one. The elongation also has a geocentric and a topocentric version, which differ by a few tenths of a degree.

**An example.** On the evening of 19 March 2026, the 29th of Ramadan 1447 by the government's count, the conjunction was at 01:23 UTC, 08:23 WIB. At sunset in Sabang, BMKG gave the hilal an altitude of $3.13^\circ$, an elongation of $6.10^\circ$, an age of $10.4$ hours and a lag of $15.7$ minutes; in Merauke only $0.91^\circ$ and $4.56^\circ$. In the sky below, the Sun and Moon are drawn four times larger than they look so that the crescent shows.`,
            T`**Saat Matahari terbenam pada tanggal 29, astronom memberikan waktu konjungsi, umur Bulan, tinggi Bulan di atas ufuk, elongasinya dari Matahari, dan lag antara terbenamnya Matahari dan Bulan; semua kriteria disusun dari beberapa angka ini.**
- **Konjungsi (ijtimak)**: saat Bulan dan Matahari memiliki bujur ekliptika yang sama, yaitu bulan baru astronomis. Sebelum konjungsi sama sekali belum ada sabit baru.
- **Umur**: jumlah jam dari konjungsi sampai Matahari terbenam.
- **Tinggi**: seberapa tinggi pusat Bulan berada di atas ufuk saat Matahari terbenam.
- **Elongasi**: sudut antara pusat Bulan dan pusat Matahari. Sabit yang tipis adalah tepi separuh Bulan yang terang, dan makin besar elongasinya, makin lebar sabitnya.
- **Lag**: jumlah menit dari terbenamnya Matahari sampai terbenamnya Bulan, yaitu waktu yang tersedia untuk mengamati.
- **Iluminasi**: bagian piringan yang terang, di bawah $1\%$ pada sore pertama yang biasa.

Matahari terbenam adalah saat tepi atas Matahari menyentuh ufuk. Fase-fase Bulan sendiri dijelaskan di [bagian fase Bulan](article:moon-rotation-and-revolution#phases).

**Tiga macam tinggi, satu Bulan.** Bulan itu dekat, sekitar $60$ kali jari-jari Bumi, sehingga tempat kita melihat berpengaruh. Dilihat dari pusat Bumi, Bulan tampak lebih tinggi daripada dilihat dari permukaan: selisihnya, yaitu paralaks, hampir $1^\circ$ di dekat ufuk. Udara membelokkan cahaya di dekat ufuk dan mengangkat semua benda sekitar setengah derajat, yaitu refraksi. Jadi ada tiga macam tinggi: tinggi geosentrik, dari pusat Bumi; tinggi toposentrik, dari pengamat tanpa udara; dan tinggi teramati, yaitu toposentrik ditambah refraksi. BMKG dan Kementerian Agama melaporkan tinggi teramati; KHGT memakai tinggi geosentrik. Elongasi juga punya versi geosentrik dan toposentrik, yang berselisih beberapa persepuluh derajat.

**Contoh.** Pada sore 19 Maret 2026, yaitu 29 Ramadan 1447 menurut hitungan pemerintah, konjungsi terjadi pukul 01:23 UTC, 08:23 WIB. Saat Matahari terbenam di Sabang, BMKG mencatat tinggi hilal $3{,}13^\circ$, elongasi $6{,}10^\circ$, umur $10{,}4$ jam, dan lag $15{,}7$ menit; di Merauke hanya $0{,}91^\circ$ dan $4{,}56^\circ$. Pada langit di bawah ini, Matahari dan Bulan digambar empat kali lebih besar daripada yang tampak agar sabitnya terlihat.`,
          ),
        },
        { kind: 'widget', name: 'hlsky' },
      ],
    },

    /* ----------------------------------------------------------------------------- MABIMS */
    {
      id: 'mabims',
      heading: L('What is the MABIMS criterion?', 'Apa itu kriteria MABIMS?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Since 2022 Indonesia's government has used the new MABIMS criterion: at sunset the hilal must be at least $3^\circ$ above the horizon and at least $6.4^\circ$ from the Sun somewhere in Indonesia; only then can a sighting be accepted and the new month begin.**

MABIMS is the forum of the religious affairs ministers of Brunei Darussalam, Indonesia, Malaysia and Singapore. Until 2021 the four countries used an older rule, often called "2-3-8": an altitude of at least $2^\circ$, and either an elongation of at least $3^\circ$ or an age of at least $8$ hours. Astronomers criticized it because no crescent has ever been reliably seen that low and that close to the Sun. The new values come from the sighting record: $6.4^\circ$ is the smallest elongation at which a crescent was seen with optical aid in the collection of $737$ observations studied by Mohammad Odeh in 2006, and $3^\circ$ keeps the hilal above the thickest, haziest air at the horizon.

**How it is measured.** BMKG and the Ministry of Religious Affairs give the observed altitude of the Moon's center and the geocentric elongation, and that is what the widgets here use. Some astronomers, among them Thomas Djamaluddin, argue that both numbers should be topocentric, as in Odeh's data. Most months are far from the line and the choice does not matter; on a borderline evening it can.

**The sidang isbat.** On the evening of the 29th the Ministry holds a meeting, the sidang isbat. It hears the hisab data, from BMKG among others, and reports from rukyat teams at dozens of places across the country; BMKG alone observes from $37$ sites. If the hilal meets the criterion somewhere in Indonesia and a sighting is reported and accepted, the next day is the first of the month; if not, the month is completed to $30$ days. Nahdlatul Ulama does its own rukyat and since 2022 uses the same $3^\circ$ and $6.4^\circ$ as the condition for accepting a sighting. Malaysia, Brunei and Singapore use the same criterion but announce their own decisions.

**Decided by a hundredth of a degree.** On the evening of 28 February 2025 the hilal met MABIMS only at the western tip of Aceh, where our calculation puts the elongation at $6.40^\circ$, right on the line; a little further east it was just below. Ramadan 1446 began on Saturday 1 March 2025. In the picture below, each dot is a place on one evening: the green box is MABIMS, the dashed box the old 2-3-8 rule.`,
            T`**Sejak 2022 pemerintah Indonesia memakai kriteria baru MABIMS: saat Matahari terbenam, hilal harus berada minimal $3^\circ$ di atas ufuk dan minimal $6{,}4^\circ$ dari Matahari di suatu tempat di Indonesia; hanya dengan itu kesaksian rukyat dapat diterima dan bulan baru dimulai.**

MABIMS adalah forum menteri agama Brunei Darussalam, Indonesia, Malaysia, dan Singapura. Sampai 2021 keempat negara memakai kriteria lama yang sering disebut "2-3-8": tinggi minimal $2^\circ$, dan elongasi minimal $3^\circ$ atau umur minimal $8$ jam. Para astronom mengkritiknya karena belum pernah ada hilal yang terlihat dengan meyakinkan serendah dan sedekat itu dengan Matahari. Nilai-nilai yang baru berasal dari catatan pengamatan: $6{,}4^\circ$ adalah elongasi terkecil ketika hilal terlihat dengan alat bantu optik dalam kumpulan $737$ pengamatan yang dipelajari Mohammad Odeh pada 2006, dan $3^\circ$ menjaga hilal tetap di atas lapisan udara paling tebal dan paling berkabut di dekat ufuk.

**Cara mengukurnya.** BMKG dan Kementerian Agama memberikan tinggi teramati pusat Bulan dan elongasi geosentrik, dan itulah yang dipakai widget di sini. Sebagian astronom, di antaranya Thomas Djamaluddin, berpendapat bahwa kedua angka itu seharusnya toposentrik, seperti pada data Odeh. Kebanyakan bulan jauh dari garis batas sehingga pilihan ini tidak berpengaruh; pada sore yang berada di garis batas, pilihan ini bisa berpengaruh.

**Sidang isbat.** Pada sore tanggal 29, Kementerian Agama menggelar sidang isbat. Sidang ini mendengar data hisab, antara lain dari BMKG, dan laporan tim rukyat di puluhan tempat di seluruh Indonesia; BMKG sendiri mengamati dari $37$ lokasi. Jika hilal memenuhi kriteria di suatu tempat di Indonesia dan ada kesaksian yang dilaporkan dan diterima, keesokan harinya adalah tanggal 1; jika tidak, bulan digenapkan menjadi $30$ hari. Nahdlatul Ulama melakukan rukyat sendiri dan sejak 2022 memakai $3^\circ$ dan $6{,}4^\circ$ yang sama sebagai syarat diterimanya kesaksian. Malaysia, Brunei, dan Singapura memakai kriteria yang sama tetapi mengumumkan keputusannya masing-masing.

**Ditentukan oleh seperseratus derajat.** Pada sore 28 Februari 2025, hilal memenuhi MABIMS hanya di ujung barat Aceh, dengan elongasi menurut perhitungan kami $6{,}40^\circ$, tepat di garis batas; sedikit ke timur nilainya sudah di bawah batas. Ramadan 1446 dimulai Sabtu, 1 Maret 2025. Pada gambar di bawah ini, setiap titik adalah satu tempat pada satu sore: kotak hijau adalah MABIMS, kotak bergaris putus-putus adalah kriteria lama 2-3-8.`,
          ),
        },
        { kind: 'widget', name: 'hlplane' },
      ],
    },

    /* ----------------------------------------------------------------------------- KHGT */
    {
      id: 'khgt',
      heading: L('What is KHGT, the global Hijri calendar Muhammadiyah uses?', 'Apa itu KHGT, kalender Hijriah global yang dipakai Muhammadiyah?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**KHGT, Kalender Hijriah Global Tunggal or the single global Hijri calendar, gives the whole world one date: a month begins the next day everywhere if, before 24:00 UTC, the hilal is at least $5^\circ$ high and $8^\circ$ from the Sun at sunset somewhere on land.**

The rule was adopted by the International Congress for the Unification of the Hijri Calendar in Istanbul in May 2016. Muhammadiyah decided in 2024 to follow it and uses it from 1447 H, in place of the wujudul hilal criterion it had used for decades. In short:
1. **The criterion.** At sunset somewhere on land, the geocentric altitude is at least $5^\circ$ and the geocentric elongation at least $8^\circ$.
2. **The deadline.** That must happen before 24:00 UTC; the month then begins on the next day everywhere.
3. **The Americas.** If it happens only after 24:00 UTC, the month still begins on the next day when the criterion is met on the mainland of the Americas and the conjunction came before dawn in New Zealand.
4. **One date.** The calendar's days run from midnight to midnight, so every country has the same date on the same day.

**Wujudul hilal**, Muhammadiyah's rule until 1446 H, needed only two things at sunset in Indonesia: the conjunction before sunset, and the Moon setting after the Sun. There was no minimum height, so a hilal a fraction of a degree high counted. The last Muhammadiyah decision made with it was Eid al-Fitr 1446, on Monday 31 March 2025.

**Ramadan 1447, a month decided in Alaska.** The conjunction on 17 February 2026 came at 12:01 UTC, 19:01 WIB, after sunset everywhere in Indonesia; at sunset the hilal was below the horizon across the country, by about $1^\circ$ in Aceh and by more than $2^\circ$ in Papua. Even wujudul hilal would have given Thursday 19 February. But hours later, at sunset in western Alaska, the geocentric altitude reached $5^\circ$ and the elongation $8^\circ$: our calculation puts Bethel right on the line and Hooper Bay, on the coast, a little past it. That was after 24:00 UTC, on the mainland of the Americas, and the conjunction had come before dawn in New Zealand, so KHGT gave Wednesday 18 February 2026 for the whole world. The government began on Thursday 19 February.

The map below colors each patch of the Earth by what it sees at its own sunset on the chosen evening.`,
            T`**KHGT, Kalender Hijriah Global Tunggal, memberi satu tanggal untuk seluruh dunia: bulan baru dimulai keesokan harinya di mana pun jika, sebelum pukul 24:00 UTC, hilal setinggi minimal $5^\circ$ dan berjarak $8^\circ$ dari Matahari saat Matahari terbenam di suatu daratan.**

Aturan ini disepakati dalam Kongres Internasional Penyatuan Kalender Hijriah di Istanbul pada Mei 2016. Muhammadiyah memutuskan pada 2024 untuk mengikutinya dan memakainya sejak 1447 H, menggantikan kriteria wujudul hilal yang dipakai selama puluhan tahun. Ringkasnya:
1. **Kriteria.** Saat Matahari terbenam di suatu daratan, tinggi geosentrik minimal $5^\circ$ dan elongasi geosentrik minimal $8^\circ$.
2. **Batas waktu.** Hal itu harus terjadi sebelum pukul 24:00 UTC; bulan baru lalu dimulai keesokan harinya di mana pun.
3. **Benua Amerika.** Jika baru terjadi setelah pukul 24:00 UTC, bulan baru tetap dimulai keesokan harinya bila kriteria terpenuhi di daratan benua Amerika dan konjungsi terjadi sebelum fajar di Selandia Baru.
4. **Satu tanggal.** Hari dalam kalender ini berlangsung dari tengah malam ke tengah malam, sehingga semua negara memiliki tanggal yang sama pada hari yang sama.

**Wujudul hilal**, kriteria Muhammadiyah sampai 1446 H, hanya memerlukan dua hal saat Matahari terbenam di Indonesia: konjungsi sebelum Matahari terbenam, dan Bulan terbenam setelah Matahari. Tidak ada tinggi minimal, sehingga hilal yang tingginya sepersekian derajat pun dihitung. Keputusan Muhammadiyah terakhir yang memakainya adalah Idulfitri 1446, Senin, 31 Maret 2025.

**Ramadan 1447, bulan yang ditentukan di Alaska.** Konjungsi pada 17 Februari 2026 terjadi pukul 12:01 UTC, 19:01 WIB, setelah Matahari terbenam di seluruh Indonesia; saat Matahari terbenam, hilal berada di bawah ufuk di seluruh negeri, sekitar $1^\circ$ di bawahnya di Aceh dan lebih dari $2^\circ$ di Papua. Wujudul hilal pun akan memberi Kamis, 19 Februari. Namun beberapa jam kemudian, saat Matahari terbenam di Alaska bagian barat, tinggi geosentrik mencapai $5^\circ$ dan elongasi $8^\circ$: menurut perhitungan kami, Bethel tepat di garis batas dan Hooper Bay, di pesisir, sedikit melewatinya. Itu terjadi setelah pukul 24:00 UTC, di daratan benua Amerika, dan konjungsi terjadi sebelum fajar di Selandia Baru, sehingga KHGT memberi Rabu, 18 Februari 2026 untuk seluruh dunia. Pemerintah memulai pada Kamis, 19 Februari.

Peta di bawah ini mewarnai setiap petak Bumi menurut apa yang terlihat saat Matahari terbenam di tempat itu pada sore yang dipilih.`,
          ),
        },
        { kind: 'widget', name: 'hlmap' },
      ],
    },

    /* ----------------------------------------------------------------------------- other countries */
    {
      id: 'other-countries',
      heading: L('How do other countries decide the start of Ramadan?', 'Bagaimana negara lain menentukan awal Ramadan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Countries use one of three approaches: a sighting inside the country, a sighting anywhere that their authorities accept, or a calendar calculated in advance; for Ramadan 1447 that split the Muslim world between Wednesday 18 and Thursday 19 February 2026.**
- **Saudi Arabia.** The civil Umm al-Qura calendar starts a month on the day after the 29th when, at Mecca, the conjunction comes before sunset and the Moon sets after the Sun. For Ramadan, Shawwal and Dhu al-Hijjah the Supreme Court decides on sighting reports. Ramadan 1447 began on 18 February. On the evening of 17 February the hilal at Mecca was only about $0.4^\circ$ high and $1.8^\circ$ from the Sun, far below every visibility criterion, and astronomers questioned the sighting. Eid al-Fitr was on Friday 20 March 2026, after Ramadan was completed to $30$ days.
- **The Gulf and nearby Arab states.** The UAE, Kuwait, Bahrain, Iraq, Yemen, Lebanon and Palestine also began on 18 February.
- **Malaysia, Brunei and Singapore.** The same MABIMS criterion as Indonesia, with their own sightings: 19 February.
- **Turkey.** The Presidency of Religious Affairs, Diyanet, publishes a calculated calendar. From 1979 to 2014 it used the $5^\circ$ and $8^\circ$ values of the 1978 Istanbul conference; Ramadan 1447 began on 19 February.
- **Egypt and Oman** began on 19 February, by their own sighting and calculation.
- **South Asia.** Pakistan, India and Bangladesh rely on national or regional sighting committees, so they often begin a day after the Gulf.
- **North America.** The Fiqh Council of North America announces dates calculated in advance: 18 February for 1447. Many mosques follow a local sighting instead.

| Country or body | Method | 1 Ramadan 1447 |
|---|---|---|
| Indonesia, government and NU | MABIMS and sighting | Thursday 19 February 2026 |
| Muhammadiyah | KHGT | Wednesday 18 February 2026 |
| Malaysia, Brunei, Singapore | MABIMS and sighting | Thursday 19 February 2026 |
| Saudi Arabia | sighting accepted by the Supreme Court | Wednesday 18 February 2026 |
| UAE, Kuwait | sighting | Wednesday 18 February 2026 |
| Turkey | calculated calendar | Thursday 19 February 2026 |
| Egypt, Oman | sighting and calculation | Thursday 19 February 2026 |
| Fiqh Council of North America | calculation | Wednesday 18 February 2026 |`,
            T`**Negara-negara memakai salah satu dari tiga cara: rukyat di dalam negeri, rukyat di mana pun yang diterima otoritasnya, atau kalender yang dihitung jauh sebelumnya; pada Ramadan 1447 hal itu membagi dunia Islam antara Rabu, 18 dan Kamis, 19 Februari 2026.**
- **Arab Saudi.** Kalender sipil Umm al-Qura memulai bulan sehari setelah tanggal 29 jika, di Makkah, konjungsi terjadi sebelum Matahari terbenam dan Bulan terbenam setelah Matahari. Untuk Ramadan, Syawal, dan Zulhijah, Mahkamah Agung memutuskan berdasarkan laporan rukyat. Ramadan 1447 dimulai 18 Februari. Pada sore 17 Februari, hilal di Makkah hanya sekitar $0{,}4^\circ$ tingginya dan $1{,}8^\circ$ dari Matahari, jauh di bawah semua kriteria visibilitas, dan para astronom mempertanyakan kesaksian itu. Idulfitri jatuh pada Jumat, 20 Maret 2026, setelah Ramadan digenapkan menjadi $30$ hari.
- **Negara Teluk dan negara Arab di sekitarnya.** Uni Emirat Arab, Kuwait, Bahrain, Irak, Yaman, Lebanon, dan Palestina juga memulai pada 18 Februari.
- **Malaysia, Brunei, dan Singapura.** Kriteria MABIMS yang sama dengan Indonesia, dengan rukyat masing-masing: 19 Februari.
- **Turki.** Direktorat Urusan Agama, Diyanet, menerbitkan kalender hasil hisab. Dari 1979 sampai 2014 Diyanet memakai nilai $5^\circ$ dan $8^\circ$ dari konferensi Istanbul 1978; Ramadan 1447 dimulai 19 Februari.
- **Mesir dan Oman** memulai pada 19 Februari, berdasarkan rukyat dan hisab mereka sendiri.
- **Asia Selatan.** Pakistan, India, dan Bangladesh mengandalkan komite rukyat nasional atau daerah, sehingga sering memulai sehari setelah negara Teluk.
- **Amerika Utara.** Fiqh Council of North America mengumumkan tanggal yang dihitung jauh sebelumnya: 18 Februari untuk 1447. Banyak masjid mengikuti rukyat setempat.

| Negara atau lembaga | Cara | 1 Ramadan 1447 |
|---|---|---|
| Indonesia, pemerintah dan NU | MABIMS dan rukyat | Kamis, 19 Februari 2026 |
| Muhammadiyah | KHGT | Rabu, 18 Februari 2026 |
| Malaysia, Brunei, Singapura | MABIMS dan rukyat | Kamis, 19 Februari 2026 |
| Arab Saudi | rukyat yang diterima Mahkamah Agung | Rabu, 18 Februari 2026 |
| Uni Emirat Arab, Kuwait | rukyat | Rabu, 18 Februari 2026 |
| Turki | kalender hasil hisab | Kamis, 19 Februari 2026 |
| Mesir, Oman | rukyat dan hisab | Kamis, 19 Februari 2026 |
| Fiqh Council of North America | hisab | Rabu, 18 Februari 2026 |`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- why the dates differ */
    {
      id: 'why-dates-differ',
      heading: L('Why do Indonesia, Muhammadiyah and Saudi Arabia get different dates?', 'Mengapa Indonesia, Muhammadiyah, dan Arab Saudi bisa mendapat tanggal berbeda?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The dates differ when the hilal on the evening of the 29th falls between the criteria: high enough for one rule but not for another, or meeting a rule somewhere in the world but not where another rule looks.** Three things separate the rules:
1. **The threshold.** Wujudul hilal and Umm al-Qura need only a Moon that sets after the Sun, MABIMS needs $3^\circ$ and $6.4^\circ$, and KHGT needs $5^\circ$ and $8^\circ$.
2. **The place.** MABIMS looks only inside Indonesia; KHGT looks at every land on Earth, and the farther west, the older and higher the Moon is at sunset; Umm al-Qura looks only at Mecca.
3. **The quantity.** Observed or geocentric altitude, geocentric or topocentric elongation.

**Eid al-Fitr 1447 shows all three.** On the evening of 19 March 2026 the hilal in Indonesia reached at most $3.13^\circ$ in altitude and $6.10^\circ$ in elongation, so MABIMS was not met anywhere: Ramadan was completed to $30$ days and the government's Eid fell on Saturday 21 March. KHGT found $5^\circ$ and $8^\circ$ at sunset in Mecca, before 24:00 UTC, and gave Friday 20 March; Saudi Arabia also celebrated on Friday 20 March. The old 2-3-8 rule would have given Friday too: Sabang met $2^\circ$, and the Moon was more than $8$ hours old.

**Most months agree.** Ramadan 1446 began on Saturday 1 March 2025 for the government, Muhammadiyah and Saudi Arabia alike, and by calculation every rule gives Monday 8 February 2027 for Ramadan 1448. A difference appears only when the hilal on the 29th is between about $0^\circ$ and $5^\circ$ high in Indonesia or the Moon is high only far to the west.

Choose a month below to compare the first day each rule gives with the day that was announced.`,
            T`**Tanggal berbeda ketika hilal pada sore tanggal 29 berada di antara kriteria-kriteria itu: cukup tinggi untuk satu kriteria tetapi tidak untuk kriteria lain, atau memenuhi suatu kriteria di suatu tempat di dunia tetapi tidak di tempat yang dilihat kriteria lain.** Tiga hal membedakan kriteria-kriteria itu:
1. **Ambang batas.** Wujudul hilal dan Umm al-Qura hanya memerlukan Bulan yang terbenam setelah Matahari, MABIMS memerlukan $3^\circ$ dan $6{,}4^\circ$, dan KHGT memerlukan $5^\circ$ dan $8^\circ$.
2. **Tempat.** MABIMS hanya melihat wilayah Indonesia; KHGT melihat seluruh daratan di Bumi, dan makin ke barat, makin tua dan makin tinggi Bulan saat Matahari terbenam; Umm al-Qura hanya melihat Makkah.
3. **Besaran.** Tinggi teramati atau geosentrik, elongasi geosentrik atau toposentrik.

**Idulfitri 1447 menunjukkan ketiganya.** Pada sore 19 Maret 2026, hilal di Indonesia paling tinggi $3{,}13^\circ$ dengan elongasi paling besar $6{,}10^\circ$, sehingga MABIMS tidak terpenuhi di mana pun: Ramadan digenapkan $30$ hari dan Idulfitri versi pemerintah jatuh pada Sabtu, 21 Maret. KHGT mendapati $5^\circ$ dan $8^\circ$ saat Matahari terbenam di Makkah, sebelum pukul 24:00 UTC, dan memberi Jumat, 20 Maret; Arab Saudi juga berlebaran pada Jumat, 20 Maret. Kriteria lama 2-3-8 juga akan memberi hari Jumat: Sabang memenuhi $2^\circ$, dan umur Bulan lebih dari $8$ jam.

**Kebanyakan bulan sepakat.** Ramadan 1446 dimulai Sabtu, 1 Maret 2025 bagi pemerintah, Muhammadiyah, dan Arab Saudi, dan menurut hisab semua kriteria memberi Senin, 8 Februari 2027 untuk Ramadan 1448. Perbedaan baru muncul ketika hilal pada tanggal 29 tingginya antara sekitar $0^\circ$ dan $5^\circ$ di Indonesia, atau Bulan hanya tinggi jauh di barat.

Pilih satu bulan di bawah ini untuk membandingkan hari pertama menurut setiap kriteria dengan hari yang diumumkan.`,
          ),
        },
        { kind: 'widget', name: 'hlcompare' },
      ],
    },

    /* ----------------------------------------------------------------------------- visibility */
    {
      id: 'visibility',
      heading: L('When can the hilal actually be seen?', 'Kapan hilal benar-benar dapat dilihat?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A crescent cannot be seen closer than about $7^\circ$ to the Sun, the Danjon limit, and naked-eye sightings of a Moon younger than about $15$ hours are very rare; modern criteria such as Odeh's predict visibility from the height of the Moon above the Sun and the width of the crescent.**

In the 1930s André Danjon noticed that near new moon the crescent is shorter than half a circle, and that close to the Sun it disappears entirely; he put the limit at about $7^\circ$. Odeh's lowest sighting with optical aid, at $6.4^\circ$, is close to it. Above that limit, seeing the hilal depends on contrast: a crescent a fraction of an arcminute wide, low in a bright twilight sky, through thick air near the horizon.

**Odeh's criterion** uses two numbers at the best time to look, sunset plus four-ninths of the lag. The arc of vision $\text{ARCV}$ is the Moon's altitude minus the Sun's altitude, and the crescent width $W$ in arcminutes is the Moon's semidiameter times $1-\cos(\text{elongation})$. Then
$$V=\text{ARCV}-\left(-0.1018W^3+0.7319W^2-6.3226W+7.1651\right),$$
and the zones are: A, $V\ge5.65$, visible to the naked eye; B, $V\ge2$, visible to the eye in perfect conditions; C, $V\ge-0.96$, needs binoculars or a telescope; D, below that, not visible even with a telescope.

On the evening of 19 March 2026, Banda Aceh was in zone D ($V\approx-2.9$) while Mecca was in zone C. On the evening of 18 February 2026, when Muhammadiyah and Saudi Arabia had already fasted one day, Banda Aceh had the hilal $10^\circ$ high and $12.2^\circ$ from the Sun, zone B. Cameras that image the Moon in daylight can catch it even at the moment of conjunction, but the criteria are about the crescent after sunset.`,
            T`**Hilal tidak dapat terlihat jika jaraknya dari Matahari kurang dari sekitar $7^\circ$, yaitu limit Danjon, dan rukyat dengan mata telanjang untuk Bulan yang umurnya kurang dari sekitar $15$ jam sangat jarang; kriteria modern seperti kriteria Odeh memperkirakan visibilitas dari ketinggian Bulan terhadap Matahari dan lebar sabitnya.**

Pada 1930-an André Danjon memperhatikan bahwa menjelang bulan baru, sabit Bulan lebih pendek daripada setengah lingkaran, dan bahwa di dekat Matahari sabit itu hilang sama sekali; ia menetapkan batasnya sekitar $7^\circ$. Rukyat dengan alat optik terendah dalam data Odeh, pada $6{,}4^\circ$, dekat dengan batas itu. Di atas batas itu, terlihat atau tidaknya hilal bergantung pada kontras: sabit yang lebarnya sepersekian menit busur, rendah di langit senja yang terang, menembus udara tebal di dekat ufuk.

**Kriteria Odeh** memakai dua angka pada waktu terbaik untuk mengamati, yaitu saat Matahari terbenam ditambah empat per sembilan lag. Busur penglihatan $\text{ARCV}$ adalah tinggi Bulan dikurangi tinggi Matahari, dan lebar sabit $W$ dalam menit busur adalah semidiameter Bulan dikalikan $1-\cos(\text{elongasi})$. Lalu
$$V=\text{ARCV}-\left(-0{,}1018W^3+0{,}7319W^2-6{,}3226W+7{,}1651\right),$$
dan zonanya adalah: A, $V\ge5{,}65$, terlihat dengan mata telanjang; B, $V\ge2$, terlihat dengan mata bila kondisi sempurna; C, $V\ge-0{,}96$, perlu binokular atau teleskop; D, di bawahnya, tidak terlihat walau dengan teleskop.

Pada sore 19 Maret 2026, Banda Aceh berada di zona D ($V\approx-2{,}9$) sedangkan Makkah di zona C. Pada sore 18 Februari 2026, ketika Muhammadiyah dan Arab Saudi sudah berpuasa satu hari, hilal di Banda Aceh setinggi $10^\circ$ dan berjarak $12{,}2^\circ$ dari Matahari, zona B. Kamera yang memotret Bulan di siang hari bahkan dapat menangkapnya tepat saat konjungsi, tetapi kriteria-kriteria itu berbicara tentang sabit setelah Matahari terbenam.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- 1448 */
    {
      id: 'ramadan-1448',
      heading: L('When does Ramadan 1448 begin?', 'Kapan awal Ramadan 1448?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**By calculation Ramadan 1448 begins on Monday 8 February 2027 under every criterion in this article; Muhammadiyah has already announced that date, and the government will decide at its sidang isbat at the end of Sha'ban.**

The conjunction is on Saturday 6 February 2027 at 15:56 UTC, 22:56 WIB, after sunset in Indonesia. The same new moon passes in front of the Sun and makes an annular solar eclipse, seen from South America and Africa. On the evening of Sunday 7 February the hilal is well placed: in Jakarta about $6.2^\circ$ high and $8.9^\circ$ from the Sun, so MABIMS is met easily. KHGT is met first at sunset in northern Australia, before 24:00 UTC. Wujudul hilal and Umm al-Qura give the same day.

**Eid al-Fitr 1448 will probably differ.** The next conjunction is on Monday 8 March 2027 at 09:29 UTC, 16:29 WIB. That evening the Moon sets before the Sun everywhere in Indonesia, about $2.3^\circ$ below the horizon in Jakarta, so by MABIMS the month is completed to $30$ days and Eid falls on Wednesday 10 March 2027. For KHGT the criterion is met only after 24:00 UTC, in western Mexico; the conjunction came before dawn in New Zealand, so the Americas rule gives Tuesday 9 March 2027, the date Muhammadiyah has announced. Umm al-Qura also gives Tuesday. Only the sidang isbat can confirm the government's date.`,
            T`**Menurut hisab, Ramadan 1448 dimulai Senin, 8 Februari 2027 menurut semua kriteria dalam artikel ini; Muhammadiyah sudah mengumumkan tanggal itu, dan pemerintah akan memutuskannya dalam sidang isbat di akhir Syakban.**

Konjungsi terjadi Sabtu, 6 Februari 2027 pukul 15:56 UTC, 22:56 WIB, setelah Matahari terbenam di Indonesia. Bulan baru yang sama melintas di depan Matahari dan menimbulkan gerhana Matahari cincin, yang terlihat dari Amerika Selatan dan Afrika. Pada sore Minggu, 7 Februari, posisi hilal sudah baik: di Jakarta sekitar $6{,}2^\circ$ tingginya dan $8{,}9^\circ$ dari Matahari, sehingga MABIMS terpenuhi dengan mudah. KHGT terpenuhi pertama kali saat Matahari terbenam di Australia utara, sebelum pukul 24:00 UTC. Wujudul hilal dan Umm al-Qura memberi hari yang sama.

**Idulfitri 1448 kemungkinan berbeda.** Konjungsi berikutnya terjadi Senin, 8 Maret 2027 pukul 09:29 UTC, 16:29 WIB. Sore itu Bulan terbenam sebelum Matahari di seluruh Indonesia, sekitar $2{,}3^\circ$ di bawah ufuk di Jakarta, sehingga menurut MABIMS bulan digenapkan $30$ hari dan Idulfitri jatuh pada Rabu, 10 Maret 2027. Bagi KHGT, kriteria baru terpenuhi setelah pukul 24:00 UTC, di Meksiko bagian barat; konjungsi terjadi sebelum fajar di Selandia Baru, sehingga ketentuan benua Amerika memberi Selasa, 9 Maret 2027, tanggal yang sudah diumumkan Muhammadiyah. Umm al-Qura juga memberi hari Selasa. Hanya sidang isbat yang dapat memastikan tanggal versi pemerintah.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- code */
    {
      id: 'hilal-in-code',
      heading: L('How do you check the hilal criteria with code?', 'Bagaimana memeriksa kriteria hilal dengan kode?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Take the numbers BMKG publishes for each place, the sunset and moonset times, the altitude and the elongation, work out the age and the lag, and test each criterion with a simple comparison.** The hard part, the position of the Moon, is done by BMKG with long series of terms; once the numbers are there, a criterion is one line of code. Turning the Moon's place among the stars into an altitude and an azimuth over a town is spherical trigonometry, the same tool that gives [the qibla direction](article:qibla-direction#spherical-triangle).

The Python sample uses four rows of BMKG's table for 19 March 2026 and shows why the old 2-3-8 rule would have accepted Sabang while the new MABIMS rule accepts nowhere. The JavaScript sample computes Odeh's $V$ and zone for four evenings, and the smallest arc of vision a crescent of a given width needs. The C++ sample finds the mean new moon with the formula in chapter 49 of Jean Meeus's Astronomical Algorithms and shows how far the true conjunction is from it: the mean is off by more than half a day, which is why calendars use the full theory.`,
            T`**Ambil angka yang diterbitkan BMKG untuk setiap tempat, yaitu waktu terbenam Matahari dan Bulan, tinggi, dan elongasi, hitung umur dan lag, lalu uji setiap kriteria dengan perbandingan sederhana.** Bagian yang sulit, yaitu posisi Bulan, dikerjakan BMKG dengan deret suku yang panjang; setelah angkanya tersedia, satu kriteria hanyalah satu baris kode. Mengubah posisi Bulan di antara bintang-bintang menjadi tinggi dan azimut di atas suatu kota adalah trigonometri bola, alat yang sama yang memberi [arah kiblat](article:qibla-direction#spherical-triangle).

Contoh Python memakai empat baris tabel BMKG untuk 19 Maret 2026 dan menunjukkan mengapa kriteria lama 2-3-8 akan menerima Sabang, sedangkan kriteria baru MABIMS tidak menerima satu tempat pun. Contoh JavaScript menghitung $V$ dan zona Odeh untuk empat sore, serta busur penglihatan terkecil yang diperlukan sabit dengan lebar tertentu. Contoh C++ mencari bulan baru rata-rata dengan rumus pada bab 49 buku Astronomical Algorithms karya Jean Meeus dan menunjukkan seberapa jauh konjungsi sebenarnya dari nilai itu: nilai rata-rata meleset lebih dari setengah hari, sehingga kalender memakai teori lengkap.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('Python', 'Python'),
          code: `from datetime import datetime, timedelta, timezone

CONJ = datetime(2026, 3, 19, 1, 23, 23, tzinfo=timezone.utc)  # BMKG
WIB = timezone(timedelta(hours=7))
WIT = timezone(timedelta(hours=9))

# BMKG, evening of 19 March 2026: sunset, moonset, altitude, elongation
ROWS = [
    ("Sabang", WIB, "18:49:36", "19:05:16", 3.131, 6.1028),
    ("Jakarta", WIB, "18:03:58", "18:14:22", 1.9525, 5.7055),
    ("Yogyakarta", WIB, "17:49:53", "17:59:21", 1.739, 5.5833),
    ("Merauke", WIT, "17:49:50", "17:55:26", 0.9075, 4.558),
]

def at(tz, hms):
    h, m, s = map(int, hms.split(":"))
    return datetime(2026, 3, 19, h, m, s, tzinfo=tz)

def yes(ok):
    return "yes" if ok else "no"

for name, tz, sunset, moonset, alt, elong in ROWS:
    age = (at(tz, sunset) - CONJ).total_seconds() / 3600
    lag = (at(tz, moonset) - at(tz, sunset)).total_seconds() / 60
    mabims = alt >= 3 and elong >= 6.4
    old = alt >= 2 and (elong >= 3 or age >= 8)
    wujud = age > 0 and lag > 0
    print(f"{name:<10} age {age:5.2f} h, lag {lag:4.1f} min: "
          f"MABIMS {yes(mabims)}, old MABIMS {yes(old)}, wujud {yes(wujud)}")

# Sabang     age 10.44 h, lag 15.7 min: MABIMS no, old MABIMS yes, wujud yes
# Jakarta    age  9.68 h, lag 10.4 min: MABIMS no, old MABIMS no, wujud yes
# Yogyakarta age  9.44 h, lag  9.5 min: MABIMS no, old MABIMS no, wujud yes
# Merauke    age  7.44 h, lag  5.6 min: MABIMS no, old MABIMS no, wujud yes`,
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('JavaScript', 'JavaScript'),
          code: `// Odeh (2006): from the arc of vision ARCV (degrees) and the crescent width W (arcminutes)
// at the best time, sunset plus 4/9 of the lag, to the value V and a zone
const curve = (w) => -0.1018 * w ** 3 + 0.7319 * w ** 2 - 6.3226 * w + 7.1651
function odeh(arcv, w) {
  const v = arcv - curve(w)
  const zone = v >= 5.65 ? 'A' : v >= 2 ? 'B' : v >= -0.96 ? 'C' : 'D'
  return { v, zone }
}

const evenings = [
  ['Banda Aceh, 19 Mar 2026', 3.77, 0.072],
  ['Mecca, 19 Mar 2026', 6.73, 0.129],
  ['Darwin, 7 Feb 2027', 5.85, 0.131],
  ['Banda Aceh, 18 Feb 2026', 10.86, 0.314],
]
for (const [where, arcv, w] of evenings) {
  const { v, zone } = odeh(arcv, w)
  console.log(where + ': V = ' + v.toFixed(2) + ', zone ' + zone)
}

// the arc of vision a crescent of width W needs to be seen with a telescope (zone C)
for (const w of [0.1, 0.3, 0.6]) console.log("W = " + w + "': ARCV at least " + (curve(w) - 0.96).toFixed(2))

// Banda Aceh, 19 Mar 2026: V = -2.94, zone D
// Mecca, 19 Mar 2026: V = 0.37, zone C
// Darwin, 7 Feb 2027: V = -0.50, zone C
// Banda Aceh, 18 Feb 2026: V = 5.61, zone B
// W = 0.1': ARCV at least 5.58
// W = 0.3': ARCV at least 4.37
// W = 0.6': ARCV at least 2.65`,
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('C++', 'C++'),
          code: `#include <cmath>
#include <cstdio>
using namespace std;

// Julian day of a date and time in UT (Meeus, chapter 7)
double julianDay(int y, int m, int d, int h, int mi) {
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  int a = y / 100;
  int b = 2 - a + a / 4;
  return floor(365.25 * (y + 4716)) + floor(30.6001 * (m + 1)) + d + b - 1524.5 + (h + mi / 60.0) / 24;
}

// the mean new moon number k (Meeus, chapter 49), less 69 seconds of Delta T
double meanNewMoon(int k) {
  double T = k / 1236.85;
  return 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T - 69.1 / 86400;
}

// print a Julian day as a date and time
void printDate(double jd) {
  double j = jd + 0.5;
  int Z = (int)floor(j);
  double F = j - Z;
  int a = (int)((Z - 1867216.25) / 36524.25);
  int A = Z + 1 + a - a / 4;
  int B = A + 1524;
  int C = (int)((B - 122.1) / 365.25);
  int D = (int)(365.25 * C);
  int E = (int)((B - D) / 30.6001);
  int day = B - D - (int)(30.6001 * E);
  int m = E < 14 ? E - 1 : E - 13;
  int y = m > 2 ? C - 4716 : C - 4715;
  int mins = (int)floor(F * 1440 + 0.5);
  printf("%04d-%02d-%02d %02d:%02d", y, m, day, mins / 60, mins % 60);
}

int main() {
  int ks[3] = {323, 324, 335};
  // the true conjunctions: Ramadan and Shawwal 1447, Ramadan 1448
  double truth[3] = {julianDay(2026, 2, 17, 12, 1), julianDay(2026, 3, 19, 1, 23), julianDay(2027, 2, 6, 15, 56)};
  for (int i = 0; i < 3; i++) {
    double jd = meanNewMoon(ks[i]);
    printf("k %d: mean ", ks[i]);
    printDate(jd);
    printf(" UT; true one %.1f h later\\n", (truth[i] - jd) * 24);
  }
  return 0;
}

/* output:
k 323: mean 2026-02-16 23:27 UT; true one 12.6 h later
k 324: mean 2026-03-18 12:11 UT; true one 13.2 h later
k 335: mean 2027-02-06 08:16 UT; true one 7.7 h later
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('How did the rules for the hilal develop?', 'Bagaimana kriteria hilal berkembang?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**People have predicted the first crescent for more than two thousand years, from Babylonian rules of thumb to criteria fitted to hundreds of modern sightings; the rules used for Ramadan today date from 2016 and 2022.**
- **Babylon, last centuries BCE.** Babylonian astronomers expected the crescent when the Moon set at least $48$ minutes after the Sun, a rule still quoted today.
- **Baghdad, 9th and 10th centuries.** Muslim astronomers such as Thabit ibn Qurra and al-Battani wrote methods for predicting the first visibility of the crescent from the Moon's distance below the horizon and from the Sun.
- **Danjon, 1936.** André Danjon described the shortening of the crescent and the limit of about $7^\circ$ named after him.
- **Istanbul, 1978.** A conference on the Hijri calendar proposed $5^\circ$ of altitude and $8^\circ$ of elongation; Turkey used them for decades.
- **Yallop, 1997.** Bernard Yallop of the Royal Greenwich Observatory published the q-test, built on the arc of vision and the crescent width.
- **Odeh, 2006.** Mohammad Odeh fitted a criterion to $737$ observations; his smallest elongation with optical aid, $6.4^\circ$, went into MABIMS.
- **Istanbul, 2016.** The International Congress for the Unification of the Hijri Calendar adopted a single global calendar with $5^\circ$ and $8^\circ$.
- **MABIMS, 2022.** Indonesia moved from the 2-3-8 rule to $3^\circ$ and $6.4^\circ$.
- **Muhammadiyah, 1447 H.** Ramadan 1447 was the first Ramadan Muhammadiyah set by KHGT.`,
            T`**Manusia sudah memperkirakan munculnya hilal selama lebih dari dua ribu tahun, dari aturan praktis Babilonia sampai kriteria yang disesuaikan dengan ratusan pengamatan modern; kriteria yang dipakai untuk Ramadan sekarang berasal dari 2016 dan 2022.**
- **Babilonia, abad-abad terakhir SM.** Astronom Babilonia memperkirakan hilal terlihat bila Bulan terbenam minimal $48$ menit setelah Matahari, aturan yang masih dikutip sampai sekarang.
- **Bagdad, abad ke-9 dan ke-10.** Astronom Muslim seperti Tsabit bin Qurrah dan al-Battani menulis cara memperkirakan kenampakan pertama hilal dari jarak Bulan di bawah ufuk dan dari Matahari.
- **Danjon, 1936.** André Danjon menjelaskan memendeknya sabit dan batas sekitar $7^\circ$ yang kemudian dinamai menurut namanya.
- **Istanbul, 1978.** Sebuah konferensi tentang kalender Hijriah mengusulkan tinggi $5^\circ$ dan elongasi $8^\circ$; Turki memakainya selama puluhan tahun.
- **Yallop, 1997.** Bernard Yallop dari Royal Greenwich Observatory menerbitkan uji q, yang disusun dari busur penglihatan dan lebar sabit.
- **Odeh, 2006.** Mohammad Odeh menyusun kriteria dari $737$ pengamatan; elongasi terkecilnya dengan alat optik, $6{,}4^\circ$, dipakai dalam MABIMS.
- **Istanbul, 2016.** Kongres Internasional Penyatuan Kalender Hijriah menyepakati satu kalender global dengan $5^\circ$ dan $8^\circ$.
- **MABIMS, 2022.** Indonesia beralih dari kriteria 2-3-8 ke $3^\circ$ dan $6{,}4^\circ$.
- **Muhammadiyah, 1447 H.** Ramadan 1447 adalah Ramadan pertama yang ditetapkan Muhammadiyah dengan KHGT.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What are the common mistakes about the start of Ramadan?', 'Apa kesalahan umum tentang awal Ramadan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The most common mistakes about the start of Ramadan are the seven below, each with what is actually true.**

| Mistake | Correct |
|---|---|
| ❌ The month begins at the conjunction | It begins after the evening on which the hilal counts; the conjunction is only the first condition. |
| ❌ If the Moon is above the horizon, it can be seen | At $1^\circ$ or $2^\circ$ the crescent is far too thin and faint; it needs height, distance from the Sun and a darker sky. |
| ❌ Hisab and rukyat give different Moon positions | They agree on the sky; they apply different rules. |
| ❌ Every report means the same thing by altitude | Geocentric, topocentric and observed altitudes differ by about a degree. |
| ❌ KHGT means the hilal was seen in Indonesia | KHGT counts a hilal anywhere on land, even in Alaska. |
| ❌ Saudi Arabia always starts a day earlier | Often, not always: Ramadan 1446 began on 1 March 2025 for both. |
| ❌ A Hijri month can have $28$ or $31$ days | It always has $29$ or $30$. |`,
            T`**Kesalahan paling umum tentang awal Ramadan adalah tujuh hal berikut, masing-masing dengan yang sebenarnya.**

| Kesalahan | Yang benar |
|---|---|
| ❌ Bulan baru dimulai saat konjungsi | Bulan baru dimulai setelah sore ketika hilal memenuhi; konjungsi hanyalah syarat pertama. |
| ❌ Jika Bulan di atas ufuk, Bulan pasti terlihat | Pada $1^\circ$ atau $2^\circ$ sabitnya terlalu tipis dan redup; diperlukan ketinggian, jarak dari Matahari, dan langit yang lebih gelap. |
| ❌ Hisab dan rukyat memberi posisi Bulan yang berbeda | Keduanya sepakat tentang langit; yang berbeda adalah kriterianya. |
| ❌ Semua laporan memaksudkan tinggi yang sama | Tinggi geosentrik, toposentrik, dan teramati berselisih sekitar satu derajat. |
| ❌ KHGT berarti hilal terlihat di Indonesia | KHGT menghitung hilal di daratan mana pun, bahkan di Alaska. |
| ❌ Arab Saudi selalu memulai sehari lebih awal | Sering, tetapi tidak selalu: Ramadan 1446 dimulai 1 Maret 2025 bagi keduanya. |
| ❌ Bulan Hijriah bisa $28$ atau $31$ hari | Selalu $29$ atau $30$ hari. |`,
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
              L(T`A Hijri month always has $29$ or $30$ days.`, T`Bulan Hijriah selalu $29$ atau $30$ hari.`),
              L(T`The new month begins at the moment of the conjunction.`, T`Bulan baru dimulai tepat saat konjungsi.`),
              L(T`MABIMS asks for an altitude of at least $3^\circ$ and an elongation of at least $6.4^\circ$.`, T`MABIMS mensyaratkan tinggi minimal $3^\circ$ dan elongasi minimal $6{,}4^\circ$.`),
              L(T`KHGT gives every country the same date.`, T`KHGT memberi tanggal yang sama untuk semua negara.`),
              L(T`The geocentric altitude of the Moon is lower than the topocentric one.`, T`Tinggi geosentrik Bulan lebih rendah daripada tinggi toposentriknya.`),
              L(T`Wujudul hilal has no minimum altitude.`, T`Wujudul hilal tidak memiliki tinggi minimal.`),
            ],
            answer: [true, false, true, true, false, true],
            explain: L(
              T`A month has $29$ or $30$ days and begins after the evening on which the hilal counts, not at the conjunction. MABIMS is $3^\circ$ and $6.4^\circ$, KHGT gives one date to the whole world, and wujudul hilal only asks the Moon to set after the Sun. Seen from Earth's center the Moon is higher, by the parallax of almost $1^\circ$.`,
              T`Satu bulan lamanya $29$ atau $30$ hari dan dimulai setelah sore ketika hilal memenuhi, bukan saat konjungsi. MABIMS adalah $3^\circ$ dan $6{,}4^\circ$, KHGT memberi satu tanggal untuk seluruh dunia, dan wujudul hilal hanya mensyaratkan Bulan terbenam setelah Matahari. Dilihat dari pusat Bumi, Bulan lebih tinggi, sebesar paralaks yang hampir $1^\circ$.`,
            ),
            hint: L(T`From where is the Moon higher, the center of the Earth or its surface? And when does a Hijri day begin?`, T`Dari mana Bulan tampak lebih tinggi, dari pusat Bumi atau dari permukaannya? Dan kapan hari Hijriah dimulai?`),
          },
        },
        {
          kind: 'activity',
          title: L('How old is the Moon?', 'Berapa umur Bulan?'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`Sunset at 18:49 WIB is 11:49 UTC, because WIB is UTC + 7.`, T`Matahari terbenam pukul 18:49 WIB sama dengan 11:49 UTC, karena WIB adalah UTC + 7.`), L(T`From 01:23 to 11:49 is $10$ hours and $26$ minutes.`, T`Dari 01:23 sampai 11:49 adalah $10$ jam $26$ menit.`)],
            explain: L(T`$11{:}49-01{:}23=10$ h $26$ min, and $10+\frac{26}{60}\approx10.43$ hours.`, T`$11{:}49-01{:}23=10$ jam $26$ menit, dan $10+\frac{26}{60}\approx10{,}43$ jam.`),
            prompt: L(T`The conjunction was at 01:23 UTC on 19 March 2026, and the Sun set in Sabang at 18:49 WIB. How old was the Moon at sunset, in hours to two decimal places?`, T`Konjungsi terjadi pukul 01:23 UTC pada 19 Maret 2026, dan Matahari terbenam di Sabang pukul 18:49 WIB. Berapa umur Bulan saat Matahari terbenam, dalam jam sampai dua angka di belakang koma?`),
            given: String.raw`\text{01:23 UTC},\ \text{18:49 WIB}`,
            blanks: [{ label: 'h ≈', answer: 10 + 26 / 60, tol: 0.02 }],
          },
        },
        {
          kind: 'activity',
          title: L('Which rule is met?', 'Kriteria mana yang terpenuhi?'),
          step: {
            kind: 'quiz',
            id: 'p3',
            prompt: L(T`At sunset the hilal is $3.13^\circ$ high and $6.10^\circ$ from the Sun, and the Moon is $10.4$ hours old. Which rules are met?`, T`Saat Matahari terbenam, hilal setinggi $3{,}13^\circ$ dan berjarak $6{,}10^\circ$ dari Matahari, dan umur Bulan $10{,}4$ jam. Kriteria mana yang terpenuhi?`),
            options: [
              L('MABIMS, old MABIMS and wujudul hilal', 'MABIMS, MABIMS lama, dan wujudul hilal'),
              L('Old MABIMS and wujudul hilal, but not MABIMS', 'MABIMS lama dan wujudul hilal, tetapi tidak MABIMS'),
              L('Only wujudul hilal', 'Hanya wujudul hilal'),
              L('None of them', 'Tidak satu pun'),
            ],
            answer: 1,
            explain: L(
              T`The altitude passes $3^\circ$, but the elongation $6.10^\circ$ is below $6.4^\circ$, so MABIMS fails. The old rule needs $2^\circ$ and either $3^\circ$ of elongation or $8$ hours, both met, and wujudul hilal needs only a Moon above the horizon after a conjunction.`,
              T`Tingginya melewati $3^\circ$, tetapi elongasi $6{,}10^\circ$ di bawah $6{,}4^\circ$, sehingga MABIMS tidak terpenuhi. Kriteria lama memerlukan $2^\circ$ dan elongasi $3^\circ$ atau umur $8$ jam, keduanya terpenuhi, dan wujudul hilal hanya memerlukan Bulan di atas ufuk setelah konjungsi.`,
            ),
            hint: L(T`Check both numbers of MABIMS, not only the altitude.`, T`Periksa kedua angka MABIMS, bukan hanya tingginya.`),
          },
        },
        {
          kind: 'activity',
          title: L('How long to 6.4°?', 'Berapa lama sampai 6,4°?'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`The Moon gains about $12.19^\circ$ on the Sun in $24$ hours.`, T`Bulan menjauh dari Matahari sekitar $12{,}19^\circ$ dalam $24$ jam.`), L(T`Hours $=\frac{6.4}{12.19}\cdot24$.`, T`Jam $=\frac{6{,}4}{12{,}19}\cdot24$.`)],
            explain: L(T`$\frac{6.4}{12.19}\cdot24\approx12.6$ hours. In practice the Moon's latitude and its changing speed move this by several hours either way.`, T`$\frac{6{,}4}{12{,}19}\cdot24\approx12{,}6$ jam. Dalam kenyataan, lintang Bulan dan kecepatannya yang berubah-ubah menggeser angka ini beberapa jam ke kedua arah.`),
            prompt: L(T`If the elongation grew from $0^\circ$ at the conjunction at the mean rate of $12.19^\circ$ a day, how many hours would the Moon need to reach $6.4^\circ$, to one decimal place?`, T`Jika elongasi bertambah dari $0^\circ$ saat konjungsi dengan laju rata-rata $12{,}19^\circ$ per hari, berapa jam yang diperlukan Bulan untuk mencapai $6{,}4^\circ$, sampai satu angka di belakang koma?`),
            given: String.raw`12.19^\circ/\text{day}`,
            blanks: [{ label: 'h ≈', answer: (6.4 / 12.19) * 24, tol: 0.1 }],
          },
        },
        {
          kind: 'activity',
          title: L('No hilal on the 29th', 'Hilal tidak terlihat pada tanggal 29'),
          step: {
            kind: 'quiz',
            id: 'p5',
            prompt: L(T`The 29th of Ramadan falls on Thursday 19 March, and that evening the hilal does not meet the criterion. When is the first of Shawwal?`, T`Tanggal 29 Ramadan jatuh pada Kamis, 19 Maret, dan sore itu hilal tidak memenuhi kriteria. Kapan tanggal 1 Syawal?`),
            options: [L('Thursday 19 March', 'Kamis, 19 Maret'), L('Friday 20 March', 'Jumat, 20 Maret'), L('Saturday 21 March', 'Sabtu, 21 Maret'), L('Sunday 22 March', 'Minggu, 22 Maret')],
            answer: 2,
            explain: L(
              T`Ramadan is completed to $30$ days: Friday 20 March is the 30th, so the first of Shawwal is Saturday 21 March. That is what happened in Indonesia in 2026.`,
              T`Ramadan digenapkan menjadi $30$ hari: Jumat, 20 Maret adalah tanggal 30, sehingga 1 Syawal adalah Sabtu, 21 Maret. Itulah yang terjadi di Indonesia pada 2026.`,
            ),
            hint: L(T`Istikmal: what is the date of Friday then?`, T`Istikmal: jadi hari Jumat itu tanggal berapa?`),
          },
        },
        {
          kind: 'activity',
          title: L('The parallax of the Moon', 'Paralaks Bulan'),
          step: {
            kind: 'math',
            id: 'p6',
            hints: [L(T`Seen from the Moon, Earth's radius of $6\,378$ km at a distance of $384\,400$ km spans an angle whose sine is $\frac{6378}{384400}$.`, T`Dilihat dari Bulan, jari-jari Bumi $6\,378$ km pada jarak $384\,400$ km membentuk sudut yang sinusnya $\frac{6378}{384400}$.`)],
            explain: L(T`$\arcsin\frac{6378}{384400}\approx0.95^\circ$: the Moon on the horizon is almost a degree lower for an observer on the surface than from Earth's center.`, T`$\arcsin\frac{6378}{384400}\approx0{,}95^\circ$: Bulan di ufuk hampir satu derajat lebih rendah bagi pengamat di permukaan daripada dari pusat Bumi.`),
            prompt: L(T`Earth's radius is $6\,378$ km and the Moon is $384\,400$ km away. What is the Moon's horizontal parallax, $\arcsin\frac{R}{d}$, in degrees to two decimal places?`, T`Jari-jari Bumi $6\,378$ km dan jarak Bulan $384\,400$ km. Berapa paralaks horizontal Bulan, $\arcsin\frac{R}{d}$, dalam derajat sampai dua angka di belakang koma?`),
            given: String.raw`R=6\,378,\ d=384\,400`,
            blanks: [{ label: '° ≈', answer: (Math.asin(6378 / 384400) * 180) / Math.PI, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('Why 18 February?', 'Mengapa 18 Februari?'),
          step: {
            kind: 'quiz',
            id: 'p7',
            prompt: L(T`On 17 February 2026 the hilal was below the horizon everywhere in Indonesia, yet KHGT gave Wednesday 18 February. Why?`, T`Pada 17 Februari 2026 hilal berada di bawah ufuk di seluruh Indonesia, tetapi KHGT memberi Rabu, 18 Februari. Mengapa?`),
            options: [
              L('The hilal was seen in Mecca', 'Hilal terlihat di Makkah'),
              L('KHGT uses the conjunction alone', 'KHGT hanya memakai konjungsi'),
              L('The criterion was met on the mainland of the Americas, and the conjunction came before dawn in New Zealand', 'Kriteria terpenuhi di daratan benua Amerika, dan konjungsi terjadi sebelum fajar di Selandia Baru'),
              L('Muhammadiyah still used wujudul hilal', 'Muhammadiyah masih memakai wujudul hilal'),
            ],
            answer: 2,
            explain: L(
              T`At sunset in western Alaska the geocentric altitude reached $5^\circ$ and the elongation $8^\circ$. That was after 24:00 UTC, but on the mainland of the Americas, and the conjunction at 12:01 UTC was before dawn in New Zealand, so the exception for the Americas applied.`,
              T`Saat Matahari terbenam di Alaska bagian barat, tinggi geosentrik mencapai $5^\circ$ dan elongasi $8^\circ$. Itu terjadi setelah pukul 24:00 UTC, tetapi di daratan benua Amerika, dan konjungsi pukul 12:01 UTC terjadi sebelum fajar di Selandia Baru, sehingga ketentuan khusus benua Amerika berlaku.`,
            ),
            hint: L(T`Look at rule 3 of KHGT.`, T`Perhatikan ketentuan ke-3 KHGT.`),
          },
        },
      ],
    },

    /* ----------------------------------------------------------------------------- summary */
    {
      id: 'summary',
      heading: L('Summary: the start of Ramadan at a glance', 'Ringkasan: awal Ramadan sekilas'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`- **The rule:** on the evening of the 29th the hilal decides; if it does not count, the month is completed to $30$ days.
- **The numbers:** conjunction, age, altitude (geocentric, topocentric or observed), elongation, lag and illumination.
- **MABIMS:** observed altitude $3^\circ$ and elongation $6.4^\circ$ somewhere in Indonesia, used by the government and NU since 2022.
- **KHGT:** $5^\circ$ and $8^\circ$ anywhere on land before 24:00 UTC, or on the mainland of the Americas after it; Muhammadiyah from 1447 H.
- **Other rules:** wujudul hilal and Umm al-Qura only need the Moon to set after the Sun, at Yogyakarta or Mecca.
- **Visibility:** no crescent closer than about $7^\circ$ to the Sun; Odeh's zones A to D predict how it can be seen.
- **Ramadan 1447:** 18 February 2026 for Muhammadiyah and Saudi Arabia, 19 February for the government.
- **Ramadan 1448:** 8 February 2027 by every rule; Eid al-Fitr 1448 is 9 March 2027 by KHGT and 10 March by MABIMS calculation.`,
            T`- **Aturan:** pada sore tanggal 29 hilal menentukan; jika tidak memenuhi, bulan digenapkan menjadi $30$ hari.
- **Angka-angka:** konjungsi, umur, tinggi (geosentrik, toposentrik, atau teramati), elongasi, lag, dan iluminasi.
- **MABIMS:** tinggi teramati $3^\circ$ dan elongasi $6{,}4^\circ$ di suatu tempat di Indonesia, dipakai pemerintah dan NU sejak 2022.
- **KHGT:** $5^\circ$ dan $8^\circ$ di daratan mana pun sebelum pukul 24:00 UTC, atau di daratan benua Amerika sesudahnya; Muhammadiyah sejak 1447 H.
- **Kriteria lain:** wujudul hilal dan Umm al-Qura hanya memerlukan Bulan terbenam setelah Matahari, di Yogyakarta atau Makkah.
- **Visibilitas:** tidak ada hilal yang lebih dekat dari sekitar $7^\circ$ dari Matahari; zona Odeh A sampai D memperkirakan cara melihatnya.
- **Ramadan 1447:** 18 Februari 2026 bagi Muhammadiyah dan Arab Saudi, 19 Februari bagi pemerintah.
- **Ramadan 1448:** 8 Februari 2027 menurut semua kriteria; Idulfitri 1448 jatuh 9 Maret 2027 menurut KHGT dan 10 Maret menurut hisab MABIMS.`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Hilal', 'Hilal'), definition: L('The thin young crescent seen low in the western sky just after sunset, a day or so after new moon.', 'Bulan sabit muda yang tipis, terlihat rendah di langit barat sesaat setelah Matahari terbenam, sekitar sehari setelah bulan baru.') },
    { term: L('Rukyat', 'Rukyat'), definition: L('Looking for the hilal after sunset on the 29th of a Hijri month, with the eye or with optical aid.', 'Kegiatan mengamati hilal setelah Matahari terbenam pada tanggal 29 bulan Hijriah, dengan mata atau dengan alat optik.') },
    { term: L('Hisab', 'Hisab'), definition: L('Calculating the positions of the Sun and the Moon in advance to decide when a Hijri month begins.', 'Perhitungan posisi Matahari dan Bulan jauh sebelumnya untuk menentukan kapan bulan Hijriah dimulai.') },
    { term: L('Istikmal', 'Istikmal'), definition: L('Completing a Hijri month to thirty days when the hilal is not seen or does not meet the criterion.', 'Penggenapan bulan Hijriah menjadi tiga puluh hari ketika hilal tidak terlihat atau tidak memenuhi kriteria.') },
    { term: L('Conjunction (ijtimak)', 'Konjungsi (ijtimak)'), definition: L('The moment the Moon and the Sun have the same ecliptic longitude, the astronomical new moon.', 'Saat Bulan dan Matahari memiliki bujur ekliptika yang sama, yaitu bulan baru astronomis.') },
    { term: L('Imkan rukyat', 'Imkan rukyat'), definition: L('A visibility criterion: the minimum position of the hilal at which a sighting is considered possible and can be accepted.', 'Kriteria kemungkinan terlihatnya hilal: posisi minimal hilal yang dianggap memungkinkan untuk dilihat sehingga kesaksian dapat diterima.') },
    { term: L('Wujudul hilal', 'Wujudul hilal'), definition: L('The criterion that a month begins if the conjunction comes before sunset and the Moon sets after the Sun.', 'Kriteria bahwa bulan baru dimulai jika konjungsi terjadi sebelum Matahari terbenam dan Bulan terbenam setelah Matahari.') },
    { term: L('Sidang isbat', 'Sidang isbat'), definition: L('The meeting held by Indonesia’s Ministry of Religious Affairs on the 29th to set the first day of the month.', 'Sidang yang digelar Kementerian Agama pada tanggal 29 untuk menetapkan hari pertama bulan Hijriah.') },
    { term: L('Danjon limit', 'Limit Danjon'), definition: L('The smallest elongation, about seven degrees, at which a lunar crescent can form and be seen at all.', 'Elongasi terkecil, sekitar tujuh derajat, yang masih memungkinkan sabit Bulan terbentuk dan terlihat.') },
    { term: L('Topocentric', 'Toposentrik'), definition: L('Measured from the observer on Earth’s surface rather than from Earth’s center, which matters for the nearby Moon.', 'Diukur dari pengamat di permukaan Bumi, bukan dari pusat Bumi, yang berpengaruh untuk Bulan yang dekat.') },
  ],

  howTo: [
    {
      name: L('How to check whether the hilal meets the MABIMS criterion', 'Cara memeriksa apakah hilal memenuhi kriteria MABIMS'),
      description: L('Use the calculated positions for the evening of the 29th and compare them with three degrees and six point four degrees.', 'Gunakan posisi hasil hisab untuk sore tanggal 29 dan bandingkan dengan tiga derajat dan enam koma empat derajat.'),
      steps: [
        { name: L('Find the conjunction', 'Cari waktu konjungsi'), text: L('Look up the time of the conjunction; if it comes after sunset everywhere in Indonesia, the criterion cannot be met that evening.', 'Cari waktu konjungsi; jika konjungsi terjadi setelah Matahari terbenam di seluruh Indonesia, kriteria tidak mungkin terpenuhi sore itu.') },
        { name: L('Get the sunset data', 'Ambil data saat Matahari terbenam'), text: L('Take the hilal data for many Indonesian places at sunset, for example from the BMKG report, with altitude and elongation.', 'Ambil data hilal untuk banyak tempat di Indonesia saat Matahari terbenam, misalnya dari laporan BMKG, lengkap dengan tinggi dan elongasi.') },
        { name: L('Compare the altitude', 'Bandingkan tingginya'), text: L('Check that the observed altitude of the Moon’s center is at least 3 degrees.', 'Periksa apakah tinggi teramati pusat Bulan minimal 3 derajat.') },
        { name: L('Compare the elongation', 'Bandingkan elongasinya'), text: L('Check that the elongation from the Sun is at least 6.4 degrees at the same place.', 'Periksa apakah elongasi dari Matahari minimal 6,4 derajat di tempat yang sama.') },
        { name: L('Decide', 'Putuskan'), text: L('If one place meets both, a sighting can be accepted and the month begins the next day; otherwise it is completed to 30 days.', 'Jika ada satu tempat yang memenuhi keduanya, kesaksian dapat diterima dan bulan baru dimulai besok; jika tidak, bulan digenapkan menjadi 30 hari.') },
      ],
    },
  ],

  faq: [
    {
      q: L('When does Ramadan 1448 start?', 'Kapan Ramadan 1448 dimulai?'),
      a: L(
        'By calculation, on Monday 8 February 2027. The conjunction is on 6 February at 22:56 WIB, and on the evening of 7 February the hilal is about 6 degrees high in Jakarta, so MABIMS, KHGT and the other rules all agree. Muhammadiyah has announced that date; the government decides at its sidang isbat.',
        'Menurut hisab, Senin, 8 Februari 2027. Konjungsi terjadi 6 Februari pukul 22:56 WIB, dan pada sore 7 Februari hilal sekitar 6 derajat tingginya di Jakarta, sehingga MABIMS, KHGT, dan kriteria lainnya sepakat. Muhammadiyah sudah mengumumkan tanggal itu; pemerintah memutuskannya dalam sidang isbat.',
      ),
    },
    {
      q: L('Why did Muhammadiyah and the government start Ramadan 1447 on different days?', 'Mengapa Muhammadiyah dan pemerintah memulai Ramadan 1447 pada hari berbeda?'),
      a: L(
        'On 17 February 2026 the hilal was below the horizon everywhere in Indonesia, so the government completed Sha’ban and began on Thursday 19 February. Muhammadiyah’s KHGT looks at the whole world: that evening the criterion was met in Alaska, so it began on Wednesday 18 February.',
        'Pada 17 Februari 2026 hilal berada di bawah ufuk di seluruh Indonesia, sehingga pemerintah menggenapkan Syakban dan memulai pada Kamis, 19 Februari. KHGT Muhammadiyah melihat seluruh dunia: sore itu kriterianya terpenuhi di Alaska, sehingga Muhammadiyah memulai pada Rabu, 18 Februari.',
      ),
    },
    {
      q: L('What are the MABIMS criteria for the hilal?', 'Apa saja kriteria MABIMS untuk hilal?'),
      a: L(
        'At sunset the hilal must be at least 3 degrees above the horizon and at least 6.4 degrees from the Sun. Brunei, Indonesia, Malaysia and Singapore adopted these values, and Indonesia has used them since 2022 in place of the older rule of 2 degrees, 3 degrees or 8 hours.',
        'Saat Matahari terbenam, hilal harus berada minimal 3 derajat di atas ufuk dan minimal 6,4 derajat dari Matahari. Brunei, Indonesia, Malaysia, dan Singapura menyepakati nilai ini, dan Indonesia memakainya sejak 2022 menggantikan kriteria lama 2 derajat, 3 derajat, atau 8 jam.',
      ),
    },
    {
      q: L('What does KHGT stand for?', 'Apa kepanjangan KHGT?'),
      a: L(
        'Kalender Hijriah Global Tunggal, the single global Hijri calendar. It follows the 2016 Istanbul congress: a month begins the next day everywhere if the hilal reaches 5 degrees of altitude and 8 degrees of elongation somewhere on land before midnight UTC, with an extra rule for the Americas.',
        'Kalender Hijriah Global Tunggal. Kalender ini mengikuti kongres Istanbul 2016: bulan baru dimulai keesokan harinya di mana pun jika hilal mencapai tinggi 5 derajat dan elongasi 8 derajat di suatu daratan sebelum tengah malam UTC, dengan ketentuan tambahan untuk benua Amerika.',
      ),
    },
    {
      q: L('Why does Saudi Arabia often start Ramadan before Indonesia?', 'Mengapa Arab Saudi sering memulai Ramadan lebih dulu daripada Indonesia?'),
      a: L(
        'Mecca is about four hours of longitude west of Indonesia, so the Moon is older and higher at sunset there. Saudi Arabia also accepts sighting reports of a very low hilal, and its Umm al-Qura calendar only asks the Moon to set after the Sun, a much lower bar than MABIMS.',
        'Makkah terletak sekitar empat jam bujur di sebelah barat Indonesia, sehingga Bulan sudah lebih tua dan lebih tinggi saat Matahari terbenam di sana. Arab Saudi juga menerima laporan rukyat hilal yang sangat rendah, dan kalender Umm al-Qura hanya mensyaratkan Bulan terbenam setelah Matahari, jauh lebih rendah daripada MABIMS.',
      ),
    },
    {
      q: L('Can the hilal be seen with the naked eye on the first evening?', 'Apakah hilal dapat dilihat dengan mata telanjang pada sore pertama?'),
      a: L(
        'Often not. A hilal that just meets MABIMS is usually in Odeh’s zone C or D, which needs a telescope or cannot be seen at all. A day later, about 10 degrees high and 12 degrees from the Sun, it is usually easy to see in a clear sky.',
        'Sering kali tidak. Hilal yang baru saja memenuhi MABIMS biasanya berada di zona C atau D menurut Odeh, yang memerlukan teleskop atau sama sekali tidak terlihat. Sehari kemudian, sekitar 10 derajat tingginya dan 12 derajat dari Matahari, hilal biasanya mudah dilihat bila langit cerah.',
      ),
    },
    {
      q: L('Are hisab calculations accurate enough?', 'Apakah perhitungan hisab cukup akurat?'),
      a: L(
        'Yes. Modern calculations give the time of the conjunction to within seconds and the Moon’s altitude to a few hundredths of a degree, as close as anyone can measure at the horizon. Disagreements about the start of Ramadan come from the criteria, not from the arithmetic.',
        'Ya. Perhitungan modern memberi waktu konjungsi sampai ketelitian detik dan tinggi Bulan sampai beberapa perseratus derajat, sedekat yang dapat diukur siapa pun di ufuk. Perbedaan awal Ramadan berasal dari kriterianya, bukan dari hitungannya.',
      ),
    },
  ],

  references: [
    { title: 'Informasi Prakiraan Hilal saat Matahari Terbenam Tanggal 19 Maret 2026 M (Penentu Awal Bulan Syawal 1447 H)', author: 'Badan Meteorologi, Klimatologi, dan Geofisika (BMKG)', year: 2026, source: 'bmkg.go.id' },
    { title: 'New Criterion for Lunar Crescent Visibility', author: 'Mohammad Sh. Odeh', year: 2006, source: 'Experimental Astronomy 18, 39–64' },
    { title: 'A Method for Predicting the First Sighting of the New Crescent Moon', author: 'B. D. Yallop', year: 1997, source: 'NAO Technical Note No. 69, HM Nautical Almanac Office' },
    { title: 'Astronomical Algorithms, 2nd edition', author: 'Jean Meeus', year: 1998, source: 'Willmann-Bell, chapters 7, 25, 40, 47 and 49' },
    { title: 'Kalender Hijriah Global Tunggal', author: 'Majelis Tarjih dan Tajdid PP Muhammadiyah', year: 2024, source: 'muhammadiyah.or.id' },
  ],

  related: ['moon-rotation-and-revolution', 'qibla-direction', 'prayer-times', 'basic-trigonometry'],
}
