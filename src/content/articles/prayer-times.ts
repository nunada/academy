import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './prayer-times.meta'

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
    T`**Prayer times are computed from the position of the Sun: Dhuhr begins just after solar noon, Fajr and Isha when the Sun is a set angle below the horizon, Maghrib at sunset, and Asr when a shadow has grown by a set length.** A table needs only the date, the latitude, the longitude, the time zone and a calculation method.`,
    T`**Jadwal sholat dihitung dari posisi Matahari: Zuhur mulai sesaat setelah tengah hari matahari, Subuh dan Isya saat Matahari berada pada sudut tertentu di bawah ufuk, Magrib saat matahari terbenam, dan Asar saat bayangan sudah bertambah panjang tertentu.** Jadwal hanya memerlukan tanggal, lintang, bujur, zona waktu, dan metode hitung.`,
  ),

  keyPoints: [
    L(
      T`Dhuhr follows solar noon, $12+Z-\lambda/15-E$, so it moves with longitude and with the equation of time, by half an hour over a year in Jakarta once rounding is included.`,
      T`Zuhur mengikuti tengah hari matahari, $12+Z-\lambda/15-E$, sehingga bergeser menurut bujur dan perata waktu, setengah jam dalam setahun di Jakarta setelah pembulatan.`,
    ),
    L(
      T`Every other time comes from one equation, $\cos H=\frac{\sin h-\sin\varphi\sin\delta}{\cos\varphi\cos\delta}$, with a different Sun altitude $h$.`,
      T`Semua waktu lainnya berasal dari satu persamaan, $\cos H=\frac{\sin h-\sin\varphi\sin\delta}{\cos\varphi\cos\delta}$, dengan tinggi Matahari $h$ yang berbeda-beda.`,
    ),
    L(
      T`Kemenag in Indonesia takes Fajr at $20^\circ$ below the horizon and Isha at $18^\circ$; Muhammadiyah moved Fajr to $18^\circ$ in 2021, about $8$ minutes later.`,
      T`Kementerian Agama RI menetapkan Subuh pada $20^\circ$ di bawah ufuk dan Isya pada $18^\circ$; Muhammadiyah memindahkan Subuh ke $18^\circ$ pada 2021, sekitar $8$ menit lebih lambat.`,
    ),
    L(
      T`Asr begins when a shadow is longer than at noon by the height of the object, or by twice the height in the Hanafi school.`,
      T`Asar mulai ketika bayangan bertambah dari panjangnya saat tengah hari sebesar tinggi benda, atau dua kali tinggi benda menurut mazhab Hanafi.`,
    ),
    L(
      T`Indonesian tables add a precaution of $2$ to $3$ minutes, called ihtiyat, and print Imsak $10$ minutes before Fajr.`,
      T`Jadwal Indonesia menambahkan pengaman $2$ sampai $3$ menit, yang disebut ihtiyat, dan mencetak Imsak $10$ menit sebelum Subuh.`,
    ),
    L(
      T`At high latitudes the Sun may never sink $18^\circ$ in summer, and a separate rule must divide the night.`,
      T`Di lintang tinggi, pada musim panas Matahari bisa tidak pernah turun sampai $18^\circ$, sehingga diperlukan aturan tersendiri yang membagi malam.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- what decides */
    {
      id: 'what-decides-prayer-times',
      heading: L('What decides the time of each prayer?', 'Apa yang menentukan waktu setiap salat?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The Sun decides it. Each of the five daily prayers opens at an event that can be seen in the sky, and astronomy turns that event into a clock time.** The Qur'an says that prayer is prescribed at fixed times (4:103) and names the span from the decline of the Sun to the dark of the night, and the dawn (17:78). A hadith in Sahih Muslim (number 612) describes the limits with shadows and twilight.

| Prayer | Begins when | Sun at that moment |
|---|---|---|
| Fajr | true dawn appears | a fixed angle below the horizon, in the east |
| Dhuhr | the Sun has passed its highest point | on the meridian, just past it |
| Asr | a shadow has grown by the height of its object | well above the horizon, in the west |
| Maghrib | the Sun has set | its upper edge on the horizon |
| Isha | the evening twilight has gone | a fixed angle below the horizon, in the west |

Fajr ends at sunrise, Dhuhr when Asr begins, Asr at sunset, Maghrib when Isha begins, and Isha is generally allowed until dawn, with an earlier preferred limit. Printed tables add two more lines that are not obligatory prayers: Imsak, a warning shortly before Fajr, and Duha, the start of the voluntary morning prayer.

The widget below draws the altitude of the Sun through a whole day. Every line of the schedule is a point on that curve.`,
            T`**Mataharilah yang menentukannya. Tiap salat lima waktu dibuka oleh suatu peristiwa yang tampak di langit, dan astronomi mengubah peristiwa itu menjadi jam.** Al-Qur'an menyebut salat sebagai kewajiban yang waktunya sudah ditentukan (4:103) dan menyebut rentang dari tergelincirnya matahari sampai gelap malam, serta fajar (17:78). Sebuah hadis dalam Sahih Muslim (nomor 612) menjelaskan batas-batasnya dengan bayangan dan cahaya senja.

| Salat | Mulai ketika | Matahari saat itu |
|---|---|---|
| Subuh | fajar sidik terbit | pada sudut tetap di bawah ufuk, di timur |
| Zuhur | Matahari sudah melewati titik tertingginya | baru saja melewati meridian |
| Asar | bayangan bertambah sebesar tinggi bendanya | masih cukup tinggi, di barat |
| Magrib | Matahari sudah terbenam | tepi atasnya di ufuk |
| Isya | cahaya senja sudah hilang | pada sudut tetap di bawah ufuk, di barat |

Subuh berakhir saat matahari terbit, Zuhur saat Asar masuk, Asar saat matahari terbenam, Magrib saat Isya masuk, dan Isya pada umumnya boleh sampai fajar, dengan batas utama yang lebih awal. Jadwal cetak menambahkan dua baris yang bukan salat wajib: Imsak, pengingat sesaat sebelum Subuh, dan Duha (dhuha), awal salat sunah pagi hari.

Salat, yang sering ditulis sholat atau shalat, karena itu mengikuti jam Matahari, bukan jam dinding. Widget di bawah menggambar tinggi Matahari sepanjang satu hari penuh. Setiap baris jadwal adalah satu titik pada kurva itu.`,
          ),
        },
        { kind: 'widget', name: 'slaltitude' },
      ],
    },

    /* ----------------------------------------------------------------------------- schedule */
    {
      id: 'schedule-for-your-city',
      heading: L('How can you see a prayer schedule for any city?', 'Bagaimana melihat jadwal sholat untuk sembarang kota?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Pick a city or let the browser read your location, choose a date and a method, and the table below computes all the times on your own device.** It starts on 11 February 2027, in Ramadan 1448, in Jakarta with the parameters of the Indonesian Ministry of Religious Affairs, known as Kemenag.

The column "computed" gives the exact second from astronomy. The column "table" gives what would be printed after the precaution and rounding explained in the section on ihtiyat further down. Switching the method, the Asr rule or the high-latitude rule shows at once which lines depend on that choice and which do not. With the height left at $0$ m, sunrise and Maghrib differ by a minute from the worked example further down, which uses $30$ m.`,
            T`**Pilih kota atau biarkan browser membaca lokasimu, tentukan tanggal dan metode, lalu tabel di bawah menghitung semua waktunya di perangkatmu sendiri.** Tabel dimulai pada 11 Februari 2027, dalam Ramadan 1448, di Jakarta dengan parameter Kementerian Agama RI (Kemenag), sehingga juga bisa dibaca sebagai jadwal salat dan imsakiyah hari itu.

Kolom "hasil hitung" memberi detik tepat dari astronomi. Kolom "jadwal" memberi angka yang akan dicetak setelah pengaman dan pembulatan yang dijelaskan pada bagian ihtiyat di bawah. Mengganti metode, aturan Asar, atau aturan lintang tinggi langsung memperlihatkan baris mana yang bergantung pada pilihan itu dan mana yang tidak. Dengan tinggi tempat $0$ m, terbit dan Magrib berbeda satu menit dari contoh hitungan di bawah, yang memakai $30$ m.`,
          ),
        },
        { kind: 'widget', name: 'slschedule' },
      ],
    },

    /* ----------------------------------------------------------------------------- dhuhr */
    {
      id: 'dhuhr',
      heading: L('When does Dhuhr begin?', 'Kapan waktu Zuhur mulai?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Dhuhr begins when the Sun has just passed the meridian, so the whole calculation starts with solar noon.** In clock hours it is

$$T_{noon}=12+Z-\frac{\lambda}{15}-E$$

where $Z$ is the time zone in hours ahead of UTC, $\lambda$ the longitude (east positive) and $E$ the equation of time in hours. The term $\lambda/15$ is there because the Earth turns $15^\circ$ an hour. The equation of time is the difference between the sundial and the clock, which the article on the Earth [explains in detail](article:earth-rotation-and-revolution#equation-of-time).

Take Jakarta on 11 February 2027 at $106.8283^\circ$ east, in the zone $Z=7$. The equation of time that day is $-14.19$ minutes, so

$$T_{noon}=12+7-\frac{106.8283}{15}+\frac{14.19}{60}=12.1147\ \text{h},$$

which is 12:06:53. With the precaution, the table prints 12:10.

The longitude term is why cities in one time zone have different schedules. On that same day, with Kemenag parameters:

| City | Zone | Fajr | Dhuhr | Maghrib |
|---|---|---|---|---|
| Jayapura | WIT, UTC+9 | 04:28 | 11:55 | 18:00 |
| Surabaya | WIB, UTC+7 | 04:14 | 11:47 | 17:56 |
| Jakarta | WIB, UTC+7 | 04:39 | 12:10 | 18:19 |
| Makassar | WITA, UTC+8 | 04:50 | 12:20 | 18:28 |
| Banda Aceh | WIB, UTC+7 | 05:38 | 12:56 | 18:53 |

Surabaya, Jakarta and Banda Aceh share one clock, yet Banda Aceh prays Dhuhr $69$ minutes after Surabaya, because it lies about $17^\circ$ farther west. How the zones were drawn is told in the section on [time zones](article:earth-rotation-and-revolution#time-zones).`,
            T`**Zuhur mulai ketika Matahari baru saja melewati meridian, jadi seluruh hitungan berawal dari tengah hari matahari.** Dalam jam setempat rumusnya

$$T_{siang}=12+Z-\frac{\lambda}{15}-E$$

dengan $Z$ zona waktu dalam jam di depan UTC, $\lambda$ bujur (timur positif), dan $E$ perata waktu dalam jam. Suku $\lambda/15$ muncul karena Bumi berputar $15^\circ$ per jam. Perata waktu adalah selisih antara jam matahari dan jam biasa, yang [dijelaskan rinci](article:earth-rotation-and-revolution#equation-of-time) dalam artikel tentang Bumi.

Ambil Jakarta pada 11 Februari 2027 di bujur $106{,}8283^\circ$ timur, zona $Z=7$. Perata waktu hari itu $-14{,}19$ menit, sehingga

$$T_{siang}=12+7-\frac{106{,}8283}{15}+\frac{14{,}19}{60}=12{,}1147\ \text{jam},$$

yaitu 12:06:53. Dengan pengaman, jadwal mencetak 12:10.

Suku bujur itulah sebabnya kota-kota dalam satu zona waktu memiliki jadwal berbeda. Pada hari yang sama, dengan parameter Kemenag:

| Kota | Zona | Subuh | Zuhur | Magrib |
|---|---|---|---|---|
| Jayapura | WIT, UTC+9 | 04:28 | 11:55 | 18:00 |
| Surabaya | WIB, UTC+7 | 04:14 | 11:47 | 17:56 |
| Jakarta | WIB, UTC+7 | 04:39 | 12:10 | 18:19 |
| Makassar | WITA, UTC+8 | 04:50 | 12:20 | 18:28 |
| Banda Aceh | WIB, UTC+7 | 05:38 | 12:56 | 18:53 |

Surabaya, Jakarta, dan Banda Aceh memakai jam yang sama, tetapi Banda Aceh salat Zuhur $69$ menit setelah Surabaya karena letaknya sekitar $17^\circ$ lebih ke barat. Pembagian zonanya diceritakan pada bagian [pembagian waktu](article:earth-rotation-and-revolution#time-zones).`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- hour angle */
    {
      id: 'hour-angle',
      heading: L('How is a Sun altitude turned into a clock time?', 'Bagaimana tinggi Matahari diubah menjadi jam?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Solve one spherical triangle for the hour angle $H$, divide it by $15$ to get hours, and subtract it from noon for a morning time or add it for an afternoon time.**

$$\cos H=\frac{\sin h-\sin\varphi\sin\delta}{\cos\varphi\cos\delta},\qquad T=T_{noon}\mp\frac{H}{15^\circ}$$

Here $h$ is the altitude of the Sun (negative below the horizon), $\varphi$ your latitude and $\delta$ the declination of the Sun, the latitude over which it stands. Only $h$ differs from one prayer to the next. The declination runs between $23.44^\circ$ north and south and [changes the length of the day](article:earth-rotation-and-revolution#day-length).

For Fajr in Jakarta on 11 February 2027, $\varphi=-6.1805^\circ$, $\delta=-14.20^\circ$ and $h=-20^\circ$:

$$\cos H=\frac{-0.34202-(-0.10766)(-0.24532)}{(0.99419)(0.96944)}=-0.3823$$

so $H=112.47^\circ$, or $7.498$ hours. Fajr is $12.1147-7.498=4.616$ h, that is 04:36:59.

One refinement matters for accuracy. The declination and the equation of time change during the day, so a good program recomputes the Sun at the time it has just found and repeats until the answer stops moving. Two or three rounds are enough. Inverting a cosine like this is the everyday work of [trigonometric equations](article:trigonometric-equations).

If the right-hand side falls outside $-1$ to $1$, the equation has no solution: on that day the Sun never reaches altitude $h$. That happens only far from the equator.`,
            T`**Selesaikan satu segitiga bola untuk sudut jam $H$, bagi dengan $15$ agar menjadi jam, lalu kurangkan dari tengah hari untuk waktu pagi atau tambahkan untuk waktu sore.**

$$\cos H=\frac{\sin h-\sin\varphi\sin\delta}{\cos\varphi\cos\delta},\qquad T=T_{siang}\mp\frac{H}{15^\circ}$$

Di sini $h$ tinggi Matahari (negatif di bawah ufuk), $\varphi$ lintang tempat, dan $\delta$ deklinasi Matahari, yaitu lintang tempat Matahari berada tepat di atasnya. Hanya $h$ yang berbeda dari satu salat ke salat lain. Deklinasi bergerak antara $23{,}44^\circ$ utara dan selatan dan [mengubah panjang siang](article:earth-rotation-and-revolution#day-length). Inilah inti rumus waktu salat dari Matahari.

Untuk Subuh di Jakarta pada 11 Februari 2027, $\varphi=-6{,}1805^\circ$, $\delta=-14{,}20^\circ$, dan $h=-20^\circ$:

$$\cos H=\frac{-0{,}34202-(-0{,}10766)(-0{,}24532)}{(0{,}99419)(0{,}96944)}=-0{,}3823$$

sehingga $H=112{,}47^\circ$, atau $7{,}498$ jam. Subuh adalah $12{,}1147-7{,}498=4{,}616$ jam, yaitu 04:36:59.

Ada satu penyempurnaan yang penting untuk ketelitian. Deklinasi dan perata waktu berubah sepanjang hari, jadi program yang baik menghitung ulang posisi Matahari pada waktu yang baru ditemukan, lalu mengulang sampai hasilnya tidak bergeser. Dua atau tiga putaran sudah cukup. Membalik kosinus seperti ini adalah pekerjaan sehari-hari dalam [persamaan trigonometri](article:trigonometric-equations).

Jika ruas kanan berada di luar $-1$ sampai $1$, persamaan tidak punya penyelesaian: pada hari itu Matahari tidak pernah mencapai tinggi $h$. Hal itu hanya terjadi jauh dari khatulistiwa.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- maghrib */
    {
      id: 'sunrise-and-maghrib',
      heading: L('When are sunrise and Maghrib exactly?', 'Kapan tepatnya matahari terbit dan waktu Magrib?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Maghrib is sunset, the moment the upper edge of the Sun disappears; at that moment its center is not at $0^\circ$ but about $0.833^\circ$ below the horizon.** Two things add up. The air bends light, lifting the image of the Sun by about $34$ arcminutes at the horizon, and the Sun is a disc whose radius is about $16$ arcminutes.

An observer standing high above the surroundings sees farther down, past the level horizon. This dip is about $1.76\sqrt{m}$ arcminutes for a height of $m$ meters, so the altitude used for sunrise and Maghrib is

$$h_0=-(0.833^\circ+0.0293^\circ\sqrt{m})$$

For the Jakarta example:

| Height above the surroundings | $h_0$ | Sunrise | Maghrib |
|---|---|---|---|
| $0$ m | $-0.833^\circ$ | 05:57:09 | 18:16:32 |
| $30$ m | $-0.994^\circ$ | 05:56:29 | 18:17:12 |
| $100$ m | $-1.126^\circ$ | 05:55:56 | 18:17:45 |
| $1000$ m | $-1.760^\circ$ | 05:53:18 | 18:20:23 |

The height that counts is the height above the ground or sea that forms your horizon, not the height of a city above sea level when the land around it is just as high. Real refraction also varies with temperature and pressure, which is one reason for adding a precaution of a few minutes.`,
            T`**Magrib adalah saat matahari terbenam, ketika tepi atas Matahari menghilang; pada saat itu pusatnya tidak berada di $0^\circ$ melainkan sekitar $0{,}833^\circ$ di bawah ufuk.** Dua hal dijumlahkan. Udara membelokkan cahaya sehingga bayangan Matahari terangkat sekitar $34$ menit busur di ufuk, dan Matahari adalah piringan berjari-jari sekitar $16$ menit busur.

Pengamat yang berdiri tinggi di atas sekitarnya melihat lebih jauh ke bawah, melewati ufuk datar. Kerendahan ufuk ini sekitar $1{,}76\sqrt{m}$ menit busur untuk tinggi $m$ meter, sehingga tinggi Matahari untuk terbit dan Magrib adalah

$$h_0=-(0{,}833^\circ+0{,}0293^\circ\sqrt{m})$$

Untuk contoh Jakarta:

| Tinggi di atas sekitarnya | $h_0$ | Terbit | Magrib |
|---|---|---|---|
| $0$ m | $-0{,}833^\circ$ | 05:57:09 | 18:16:32 |
| $30$ m | $-0{,}994^\circ$ | 05:56:29 | 18:17:12 |
| $100$ m | $-1{,}126^\circ$ | 05:55:56 | 18:17:45 |
| $1000$ m | $-1{,}760^\circ$ | 05:53:18 | 18:20:23 |

Tinggi yang diperhitungkan adalah tinggi di atas tanah atau laut yang membentuk ufukmu, bukan ketinggian kota dari permukaan laut bila daratan di sekitarnya sama tingginya. Pembiasan yang sebenarnya juga berubah menurut suhu dan tekanan, salah satu alasan ditambahkannya pengaman beberapa menit. Dengan demikian waktu magrib saat matahari terbenam selalu sedikit lebih lambat daripada saat pusat Matahari menyentuh ufuk datar.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- fajr and isha */
    {
      id: 'fajr-and-isha',
      heading: L('Why are Fajr and Isha defined by an angle?', 'Mengapa Subuh dan Isya ditentukan dengan sudut?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Dawn and the end of dusk are changes of light, and the amount of light in the sky depends mainly on how far the Sun is below the horizon, so each authority fixes an angle.** Fajr is the true dawn, a band of light spreading along the eastern horizon. Isha begins when the evening twilight has faded from the west. Astronomers call the sky fully dark when the Sun is $18^\circ$ down.

Where exactly the first light becomes visible is a matter of observation, and observers disagree. Haze, city lamps, moonlight and the eye all matter. That is why published angles range from $12^\circ$ to $20^\circ$.

How much is one degree worth in minutes? It depends on how steeply the Sun comes up. In Jakarta on 11 February 2027:

| Angle used for Fajr | Computed Fajr |
|---|---|
| $15^\circ$ | 04:58:02 |
| $18^\circ$ | 04:45:25 |
| $19^\circ$ | 04:41:12 |
| $20^\circ$ | 04:36:59 |

Near the equator one degree is a little over $4$ minutes. In London on 15 March 2027 the Sun climbs at a shallower slant: Fajr is 05:03:15 at $12^\circ$, 04:43:25 at $15^\circ$ and 04:23:12 at $18^\circ$, close to $7$ minutes a degree.

A few authorities do not use an angle for Isha at all. Umm al-Qura in Saudi Arabia counts $90$ minutes after Maghrib, and $120$ minutes during Ramadan.`,
            T`**Fajar dan berakhirnya senja adalah perubahan cahaya, dan terang langit terutama bergantung pada seberapa dalam Matahari di bawah ufuk, sehingga tiap otoritas menetapkan sebuah sudut.** Subuh adalah fajar sidik, pita cahaya yang melebar di sepanjang ufuk timur. Isya mulai ketika cahaya senja sudah hilang dari langit barat. Astronom menyebut langit gelap sempurna ketika Matahari berada $18^\circ$ di bawah ufuk.

Kapan persisnya cahaya pertama terlihat adalah urusan pengamatan, dan para pengamat tidak sepakat. Kabut, lampu kota, cahaya bulan, dan mata pengamat semuanya berpengaruh. Karena itu sudut yang diterbitkan berkisar dari $12^\circ$ sampai $20^\circ$.

Berapa menit nilai satu derajat? Tergantung seberapa curam Matahari naik. Di Jakarta pada 11 Februari 2027:

| Sudut Subuh | Hasil hitung Subuh |
|---|---|
| $15^\circ$ | 04:58:02 |
| $18^\circ$ | 04:45:25 |
| $19^\circ$ | 04:41:12 |
| $20^\circ$ | 04:36:59 |

Di dekat khatulistiwa satu derajat bernilai sedikit di atas $4$ menit. Di London pada 15 Maret 2027 Matahari naik lebih landai: Subuh 05:03:15 pada $12^\circ$, 04:43:25 pada $15^\circ$, dan 04:23:12 pada $18^\circ$, hampir $7$ menit per derajat.

Beberapa otoritas sama sekali tidak memakai sudut untuk Isya. Umm al-Qura di Arab Saudi menghitung $90$ menit setelah Magrib, dan $120$ menit selama Ramadan.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- asr */
    {
      id: 'asr',
      heading: L('How is the time of Asr calculated?', 'Bagaimana cara menghitung waktu Asar?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Asr begins when the shadow of an upright object has grown, beyond its length at noon, by the height of the object; the Hanafi school waits until it has grown by twice the height.**

For a stick of length $1$, the noon shadow is $\tan|\varphi-\delta|$. So the Asr shadow is that plus $k$, where $k=1$ (Shafi'i, Maliki and Hanbali) or $k=2$ (Hanafi). A shadow of length $s$ means a Sun altitude with $\cot h=s$:

$$\cot h_{Asr}=k+\tan|\varphi-\delta|$$

In Jakarta on 11 February 2027, $\delta$ is about $-14.05^\circ$ in mid-afternoon, so $|\varphi-\delta|=7.87^\circ$ and $\tan 7.87^\circ=0.138$. For $k=1$, $\cot h=1.138$ gives $h=41.30^\circ$, and the hour angle formula gives 15:22:32. For $k=2$, $h=25.07^\circ$ and the time is 16:29:31, $67$ minutes later.

The noon shadow term is essential. Without it, a rule such as "when the shadow equals the stick" would fail in a winter far from the equator, where the shadow is longer than the stick even at noon.`,
            T`**Asar mulai ketika bayangan benda tegak sudah bertambah, melebihi panjangnya saat tengah hari, sebesar tinggi benda itu; mazhab Hanafi menunggu sampai bertambah dua kali tinggi benda.**

Untuk tongkat sepanjang $1$, bayangan tengah hari adalah $\tan|\varphi-\delta|$. Jadi bayangan awal waktu Asar adalah nilai itu ditambah $k$, dengan $k=1$ (Syafi'i, Maliki, dan Hanbali) atau $k=2$ (Hanafi). Bayangan sepanjang $s$ berarti tinggi Matahari dengan $\cot h=s$:

$$\cot h_{Asar}=k+\tan|\varphi-\delta|$$

Di Jakarta pada 11 Februari 2027, $\delta$ sekitar $-14{,}05^\circ$ pada sore hari, sehingga $|\varphi-\delta|=7{,}87^\circ$ dan $\tan 7{,}87^\circ=0{,}138$. Untuk $k=1$, $\cot h=1{,}138$ memberi $h=41{,}30^\circ$, dan rumus sudut jam memberi 15:22:32. Untuk $k=2$, $h=25{,}07^\circ$ dan waktunya 16:29:31, $67$ menit lebih lambat.

Suku bayangan tengah hari itu mutlak perlu. Tanpanya, aturan semacam "ketika bayangan sama dengan tongkat" akan gagal pada musim dingin jauh dari khatulistiwa, saat bayangan sudah lebih panjang daripada tongkat sejak tengah hari.`,
          ),
        },
        { kind: 'widget', name: 'slshadow' },
      ],
    },

    /* ----------------------------------------------------------------------------- imsak and duha */
    {
      id: 'imsak-and-duha',
      heading: L('What are Imsak and Duha in a schedule?', 'Apa arti Imsak dan Duha dalam jadwal?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Imsak is a reminder printed $10$ minutes before Fajr, and Duha marks the time when the voluntary morning prayer may begin, taken in Indonesian tables as a Sun altitude of $4.5^\circ$.**

Imsak is not the start of the fast. The fast begins at Fajr (Qur'an 2:187); the earlier line gives people time to finish the pre-dawn meal, sahur, without cutting it fine. Ramadan tables that carry this line are called imsakiyah schedules, and the first day of the month they begin on is a separate question, covered in [how the start of Ramadan is determined](article:start-of-ramadan).

Duha cannot start at sunrise itself, a time when voluntary prayer is discouraged, so tables wait until the Sun is "a spear's length" above the horizon. An altitude of $4.5^\circ$ puts that about $23$ minutes after sunrise in Jakarta. In the Jakarta example the computed sunrise is 05:56:29 and the computed Duha limit 06:19:16.`,
            T`**Imsak adalah pengingat yang dicetak $10$ menit sebelum Subuh, dan Duha menandai saat salat sunah pagi boleh dimulai, yang dalam jadwal Indonesia diambil pada tinggi Matahari $4{,}5^\circ$.**

Imsak bukan awal puasa. Puasa dimulai saat fajar (Al-Qur'an 2:187); baris yang lebih awal itu memberi waktu untuk menyelesaikan sahur tanpa terlalu mepet. Jadwal Ramadan yang memuat baris ini disebut jadwal imsakiyah, sedangkan penetapan hari pertamanya adalah persoalan tersendiri yang dibahas dalam [cara menentukan awal bulan Ramadan](article:start-of-ramadan). Jadi waktu imsak sebelum Subuh hanyalah ancang-ancang.

Duha tidak bisa mulai tepat saat matahari terbit, waktu yang dimakruhkan untuk salat sunah, sehingga jadwal menunggu sampai Matahari setinggi "satu tombak" di atas ufuk. Tinggi $4{,}5^\circ$ jatuh sekitar $23$ menit setelah terbit di Jakarta. Dalam contoh Jakarta, hasil hitung terbit adalah 05:56:29 dan batas Duha 06:19:16. Itulah jawaban untuk pertanyaan waktu dhuha dimulai jam berapa pada hari tersebut.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- ihtiyat */
    {
      id: 'ihtiyat',
      heading: L('What is ihtiyat and how are the minutes rounded?', 'Apa itu ihtiyat dan bagaimana menitnya dibulatkan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Ihtiyat means precaution: a few minutes added so that a printed time is never earlier than the true one anywhere in the area the table serves.** One table covers a whole city, whose eastern and western edges differ by up to a minute or so, and it absorbs differences in height, refraction and clocks.

The rule below is the one that reproduces the Kemenag-based tables used for the checks in this article:

| Line | Added to the computed time | Rounded |
|---|---|---|
| Imsak | $10$ minutes before the printed Fajr | already whole |
| Fajr | $+2$ min | up |
| Sunrise | $-2$ min | down |
| Duha | $+2$ min | up |
| Dhuhr | $+3$ min | up |
| Asr, Maghrib, Isha | $+2$ min | up |

Sunrise is moved the other way because it ends the time of Fajr: caution there means ending early. Other countries have their own habits, and many tables abroad simply round to the nearest minute.

As a test, the engine of this article, given a point in central Jakarta and a height of $30$ m, returns all eight times of the myQuran table, which publishes Kemenag-based schedules, for 11 February 2027: 04:29, 04:39, 05:54, 06:22, 12:10, 15:25, 18:20 and 19:31. The reference point and height behind that service are not stated, so with another point a line can differ by a minute.`,
            T`**Ihtiyat berarti kehati-hatian: beberapa menit ditambahkan agar waktu yang dicetak tidak pernah mendahului waktu sebenarnya di mana pun dalam wilayah yang dilayani jadwal itu.** Satu jadwal mencakup seluruh kota, yang ujung timur dan baratnya bisa berselisih sekitar satu menit, sekaligus menampung perbedaan ketinggian, pembiasan, dan jam.

Aturan berikut adalah aturan yang menghasilkan ulang jadwal berbasis Kemenag yang dipakai untuk pemeriksaan artikel ini:

| Baris | Ditambahkan pada hasil hitung | Dibulatkan |
|---|---|---|
| Imsak | $10$ menit sebelum Subuh yang dicetak | sudah bulat |
| Subuh | $+2$ menit | ke atas |
| Terbit | $-2$ menit | ke bawah |
| Duha | $+2$ menit | ke atas |
| Zuhur | $+3$ menit | ke atas |
| Asar, Magrib, Isya | $+2$ menit | ke atas |

Terbit digeser ke arah sebaliknya karena menjadi akhir waktu Subuh: berhati-hati di sini berarti mengakhiri lebih awal. Negara lain punya kebiasaan sendiri, dan banyak jadwal di luar negeri cukup membulatkan ke menit terdekat. Ihtiyat jadwal salat karena itu adalah keputusan penerbit, bukan hasil astronomi.

Sebagai uji, mesin hitung artikel ini, diberi sebuah titik di Jakarta Pusat dan tinggi $30$ m, menghasilkan kedelapan waktu pada jadwal myQuran, yang menerbitkan jadwal berbasis Kemenag, untuk 11 Februari 2027: 04:29, 04:39, 05:54, 06:22, 12:10, 15:25, 18:20, dan 19:31. Titik acuan dan ketinggian yang dipakai layanan itu tidak disebutkan, jadi dengan titik lain satu baris bisa berbeda satu menit.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- worked example */
    {
      id: 'worked-example',
      heading: L('How do you calculate a Jakarta schedule by hand?', 'Bagaimana menghitung jadwal Jakarta secara manual?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Compute solar noon once, then apply the hour angle formula with the altitude of each prayer, add the precaution and round.** Date: 11 February 2027. Place: $\varphi=-6.1805^\circ$, $\lambda=106.8283^\circ$, $Z=7$, height $30$ m. Solar noon: $12.1147$ h (12:06:53).

| Time | $h$ | $\delta$ | $H/15$ (hours) | Computed | Printed |
|---|---|---|---|---|---|
| Fajr | $-20^\circ$ | $-14.20^\circ$ | $-7.498$ | 04:36:59 | 04:39 |
| Sunrise | $-0.994^\circ$ | $-14.18^\circ$ | $-6.173$ | 05:56:29 | 05:54 |
| Duha | $+4.5^\circ$ | $-14.18^\circ$ | $-5.793$ | 06:19:16 | 06:22 |
| Dhuhr | highest | $-14.10^\circ$ | $0$ | 12:06:53 | 12:10 |
| Asr | $+41.30^\circ$ | $-14.05^\circ$ | $+3.261$ | 15:22:32 | 15:25 |
| Maghrib | $-0.994^\circ$ | $-14.01^\circ$ | $+6.172$ | 18:17:12 | 18:20 |
| Isha | $-18^\circ$ | $-14.00^\circ$ | $+7.355$ | 19:28:11 | 19:31 |

Imsak is $10$ minutes before the printed Fajr: 04:29.

Notice the declination creeping from $-14.20^\circ$ to $-14.00^\circ$ during the day as the Sun moves north toward the March equinox. Using the noon value for every line would shift a few results by some seconds, which now and then is enough to change the printed minute.`,
            T`**Hitung tengah hari matahari sekali, lalu terapkan rumus sudut jam dengan tinggi Matahari tiap salat, tambahkan pengaman, dan bulatkan.** Tanggal: 11 Februari 2027. Tempat: $\varphi=-6{,}1805^\circ$, $\lambda=106{,}8283^\circ$, $Z=7$, tinggi $30$ m. Tengah hari matahari: $12{,}1147$ jam (12:06:53).

| Waktu | $h$ | $\delta$ | $H/15$ (jam) | Hasil hitung | Dicetak |
|---|---|---|---|---|---|
| Subuh | $-20^\circ$ | $-14{,}20^\circ$ | $-7{,}498$ | 04:36:59 | 04:39 |
| Terbit | $-0{,}994^\circ$ | $-14{,}18^\circ$ | $-6{,}173$ | 05:56:29 | 05:54 |
| Duha | $+4{,}5^\circ$ | $-14{,}18^\circ$ | $-5{,}793$ | 06:19:16 | 06:22 |
| Zuhur | tertinggi | $-14{,}10^\circ$ | $0$ | 12:06:53 | 12:10 |
| Asar | $+41{,}30^\circ$ | $-14{,}05^\circ$ | $+3{,}261$ | 15:22:32 | 15:25 |
| Magrib | $-0{,}994^\circ$ | $-14{,}01^\circ$ | $+6{,}172$ | 18:17:12 | 18:20 |
| Isya | $-18^\circ$ | $-14{,}00^\circ$ | $+7{,}355$ | 19:28:11 | 19:31 |

Imsak $10$ menit sebelum Subuh yang dicetak: 04:29.

Perhatikan deklinasi yang merayap dari $-14{,}20^\circ$ ke $-14{,}00^\circ$ sepanjang hari ketika Matahari bergerak ke utara menuju ekuinoks Maret. Memakai nilai tengah hari untuk semua baris akan menggeser beberapa hasil sejumlah detik, yang kadang cukup untuk mengubah menit yang dicetak.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- Indonesia */
    {
      id: 'kemenag-and-muhammadiyah',
      heading: L('Why do Kemenag and Muhammadiyah differ at Fajr?', 'Mengapa waktu Subuh Kemenag dan Muhammadiyah berbeda?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**They use different twilight angles: Kemenag keeps Fajr at $20^\circ$ below the horizon, while Muhammadiyah moved it to $18^\circ$, which makes its Fajr about $8$ minutes later.**

Muhammadiyah's Tarjih national congress decided the change at the end of 2020, and the central board put it into force by decree number 734/KEP/I.0/B/2021, announced in March 2021. It rests on measurements of morning sky brightness by research groups linked to Muhammadiyah universities. Isha stays at $18^\circ$.

The Ministry of Religious Affairs did not change. In December 2020 its director general for Muslim community guidance said that the $20^\circ$ criterion was sound both in jurisprudence and in science, pointing to dawn observations in 2018 at Labuan Bajo and to work in Banyuwangi by the astronomy institute of Nahdlatul Ulama.

For Jakarta on 15 March 2027, before any precaution:

| Line | Kemenag ($20^\circ$, $18^\circ$) | Muhammadiyah ($18^\circ$, $18^\circ$) |
|---|---|---|
| Fajr | 04:40 | 04:48 |
| Dhuhr | 12:02 | 12:02 |
| Maghrib | 18:06 | 18:06 |
| Isha | 19:15 | 19:15 |

Only Fajr, and with it Imsak, differs. During Ramadan the difference touches the end of sahur, so it is worth knowing which table your household follows.`,
            T`**Keduanya memakai sudut fajar yang berbeda: Kemenag mempertahankan Subuh pada $20^\circ$ di bawah ufuk, sedangkan Muhammadiyah memindahkannya ke $18^\circ$, sehingga Subuhnya sekitar $8$ menit lebih lambat.**

Musyawarah Nasional Tarjih Muhammadiyah memutuskan perubahan itu pada akhir 2020, dan Pimpinan Pusat memberlakukannya lewat keputusan nomor 734/KEP/I.0/B/2021 yang diumumkan pada Maret 2021. Dasarnya pengukuran kecerlangan langit pagi oleh lembaga-lembaga riset pada perguruan tinggi Muhammadiyah. Isya tetap $18^\circ$.

Kementerian Agama tidak mengubah kriterianya. Pada Desember 2020 Direktur Jenderal Bimbingan Masyarakat Islam menyatakan bahwa kriteria $20^\circ$ benar secara fikih dan sains, dengan merujuk pengamatan fajar pada 2018 di Labuan Bajo serta penelitian di Banyuwangi oleh Lembaga Falakiyah Nahdlatul Ulama.

Untuk Jakarta pada 15 Maret 2027, sebelum pengaman apa pun:

| Baris | Kemenag ($20^\circ$, $18^\circ$) | Muhammadiyah ($18^\circ$, $18^\circ$) |
|---|---|---|
| Subuh | 04:40 | 04:48 |
| Zuhur | 12:02 | 12:02 |
| Magrib | 18:06 | 18:06 |
| Isya | 19:15 | 19:15 |

Hanya Subuh, dan karena itu Imsak, yang berbeda. Perbedaan jadwal Kemenag dan Muhammadiyah ini terasa pada Ramadan karena menyentuh batas akhir sahur, jadi ada baiknya tahu jadwal mana yang diikuti di rumah.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- methods */
    {
      id: 'calculation-methods',
      heading: L('Which calculation methods are used around the world?', 'Metode perhitungan apa saja yang dipakai di dunia?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Dozens of authorities publish their own parameters, and they differ almost entirely in the angles for Fajr and Isha.** The values below are those listed by widely used calculation libraries.

| Method | Fajr | Isha |
|---|---|---|
| Kemenag, Indonesia | $20^\circ$ | $18^\circ$ |
| Muhammadiyah | $18^\circ$ | $18^\circ$ |
| MUIS, Singapore | $20^\circ$ | $18^\circ$ |
| JAKIM, Malaysia (since 2019–2020) | $18^\circ$ | $18^\circ$ |
| Muslim World League | $18^\circ$ | $17^\circ$ |
| ISNA, North America | $15^\circ$ | $15^\circ$ |
| Egyptian General Authority of Survey | $19.5^\circ$ | $17.5^\circ$ |
| University of Islamic Sciences, Karachi | $18^\circ$ | $18^\circ$ |
| Umm al-Qura, Makkah | $18.5^\circ$ | $90$ min after Maghrib |
| Kuwait | $18^\circ$ | $17.5^\circ$ |
| Qatar | $18^\circ$ | $90$ min after Maghrib |
| Diyanet, Turkey (library approximation) | $18^\circ$ | $17^\circ$ |
| UOIF, France | $12^\circ$ | $12^\circ$ |

Malaysia is a recent example of a change: its national fatwa committee agreed in November 2019 to take Fajr at $18^\circ$ instead of $20^\circ$, and the states adopted it one after another. Some software still lists the old value, so check the date of whatever you use.

A method may also carry small fixed offsets or its own rounding, which a table of angles does not show. The widget compares the angles alone, for one city and date.`,
            T`**Puluhan otoritas menerbitkan parameternya sendiri, dan perbedaannya hampir seluruhnya pada sudut Subuh dan Isya.** Nilai di bawah ini adalah yang tercantum pada pustaka perhitungan yang banyak dipakai.

| Metode | Subuh | Isya |
|---|---|---|
| Kemenag, Indonesia | $20^\circ$ | $18^\circ$ |
| Muhammadiyah | $18^\circ$ | $18^\circ$ |
| MUIS, Singapura | $20^\circ$ | $18^\circ$ |
| JAKIM, Malaysia (sejak 2019–2020) | $18^\circ$ | $18^\circ$ |
| Liga Muslim Dunia | $18^\circ$ | $17^\circ$ |
| ISNA, Amerika Utara | $15^\circ$ | $15^\circ$ |
| Otoritas Survei Mesir | $19{,}5^\circ$ | $17{,}5^\circ$ |
| Universitas Ilmu Islam Karachi | $18^\circ$ | $18^\circ$ |
| Umm al-Qura, Makkah | $18{,}5^\circ$ | $90$ menit setelah Magrib |
| Kuwait | $18^\circ$ | $17{,}5^\circ$ |
| Qatar | $18^\circ$ | $90$ menit setelah Magrib |
| Diyanet, Turki (pendekatan pustaka) | $18^\circ$ | $17^\circ$ |
| UOIF, Prancis | $12^\circ$ | $12^\circ$ |

Malaysia adalah contoh perubahan yang belum lama: komite fatwa nasionalnya pada November 2019 sepakat mengambil Subuh pada $18^\circ$ menggantikan $20^\circ$, dan negeri-negeri bagiannya menerapkannya satu per satu. Sebagian perangkat lunak masih mencantumkan nilai lama, jadi periksa tanggal apa pun yang kamu pakai.

Sebuah metode juga bisa membawa koreksi menit tetap atau cara pembulatan sendiri, yang tidak tampak pada tabel sudut. Widget ini membandingkan sudutnya saja, untuk satu kota dan tanggal.`,
          ),
        },
        { kind: 'widget', name: 'slcompare' },
      ],
    },

    /* ----------------------------------------------------------------------------- year */
    {
      id: 'through-the-year',
      heading: L('How do prayer times change through a year?', 'Bagaimana jadwal salat berubah sepanjang tahun?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Two things move them: the equation of time shifts the whole day earlier or later, and the declination of the Sun stretches or squeezes the distance of each time from noon.**

Even on the equator's doorstep the change is easy to notice. In Jakarta in 2027, with Kemenag parameters and the precaution:

| Line | Earliest | Latest | Range |
|---|---|---|---|
| Fajr | 04:05 (18 November) | 04:45 (14 July) | $40$ min |
| Sunrise | 05:23 (5 November) | 06:02 (6 July) | $39$ min |
| Dhuhr | 11:40 (24 October) | 12:10 (31 January) | $30$ min |
| Maghrib | 17:46 (17 May) | 18:20 (26 January) | $34$ min |
| Isha | 18:58 (6 October) | 19:33 (15 January) | $35$ min |

Each of the earliest and latest values lasts for several days; the date shown is the first of them. Far from the equator the swing is hours. In London, with Muslim World League angles and the angle-based rule explained below:

| 2027 | Fajr | Dhuhr | Asr | Maghrib | Isha |
|---|---|---|---|---|---|
| 21 March | 04:08 | 12:08 | 15:26 | 18:15 | 20:02 |
| 21 June | 02:31 | 13:02 | 17:25 | 21:22 | 23:27 |
| 21 September | 04:50 | 12:54 | 16:13 | 19:02 | 20:49 |
| 21 December | 05:59 | 11:58 | 13:37 | 15:53 | 17:51 |

The jump in Dhuhr between March and June is mostly summer time, when British clocks run one hour ahead.`,
            T`**Dua hal menggesernya: perata waktu memajukan atau memundurkan seluruh hari, dan deklinasi Matahari merentangkan atau merapatkan jarak tiap waktu dari tengah hari.** Itulah jawaban mengapa jadwal salat berubah setiap hari.

Bahkan di dekat khatulistiwa perubahannya mudah terasa. Di Jakarta pada 2027, dengan parameter Kemenag dan pengaman:

| Baris | Paling awal | Paling lambat | Rentang |
|---|---|---|---|
| Subuh | 04:05 (18 November) | 04:45 (14 Juli) | $40$ menit |
| Terbit | 05:23 (5 November) | 06:02 (6 Juli) | $39$ menit |
| Zuhur | 11:40 (24 Oktober) | 12:10 (31 Januari) | $30$ menit |
| Magrib | 17:46 (17 Mei) | 18:20 (26 Januari) | $34$ menit |
| Isya | 18:58 (6 Oktober) | 19:33 (15 Januari) | $35$ menit |

Tiap nilai paling awal dan paling lambat bertahan beberapa hari; tanggal yang ditulis adalah yang pertama. Jauh dari khatulistiwa ayunannya berjam-jam. Di London, dengan sudut Liga Muslim Dunia dan aturan berbasis sudut yang dijelaskan di bawah:

| 2027 | Subuh | Zuhur | Asar | Magrib | Isya |
|---|---|---|---|---|---|
| 21 Maret | 04:08 | 12:08 | 15:26 | 18:15 | 20:02 |
| 21 Juni | 02:31 | 13:02 | 17:25 | 21:22 | 23:27 |
| 21 September | 04:50 | 12:54 | 16:13 | 19:02 | 20:49 |
| 21 Desember | 05:59 | 11:58 | 13:37 | 15:53 | 17:51 |

Lompatan Zuhur antara Maret dan Juni sebagian besar akibat waktu musim panas, ketika jam di Inggris dimajukan satu jam.`,
          ),
        },
        { kind: 'widget', name: 'slyear' },
      ],
    },

    /* ----------------------------------------------------------------------------- high latitudes */
    {
      id: 'high-latitudes',
      heading: L('What happens when twilight never ends?', 'Bagaimana jika senja tidak pernah berakhir?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**In summer at high latitudes the Sun does not sink far enough, the equation for Fajr and Isha has no solution, and a rule that shares out the night takes its place.** In London in 2027 the Sun never reaches $18^\circ$ below the horizon from 23 May to 21 July; in Oslo the gap lasts from 22 April to 21 August.

Three rules are common. Each measures from sunrise backward for Fajr and from sunset forward for Isha, using a share of the night:

- **Middle of the night:** half of the night.
- **One seventh:** one seventh of the night.
- **Angle based:** the angle divided by $60$, so $18/60$ of the night for an angle of $18^\circ$.

The rule is also applied when the angle is reached but gives a time beyond that share. London on 21 June 2027 has sunrise at 04:43 and sunset at 21:22, a night of about $7.36$ hours:

| Rule (Muslim World League angles) | Fajr | Isha |
|---|---|---|
| no rule | none | none |
| middle of the night | 01:02 | 01:02 |
| one seventh | 03:40 | 22:25 |
| angle based | 02:31 | 23:27 |

The results differ by more than two and a half hours, so here the choice matters far more than any decimal in the astronomy. Still farther north, as in Tromsø, the Sun may not set at all for weeks, or not rise. Then even these rules fail, and communities follow the times of a nearer latitude or of Makkah, by the ruling of their scholars.`,
            T`**Pada musim panas di lintang tinggi, Matahari tidak turun cukup dalam, persamaan untuk Subuh dan Isya tidak punya penyelesaian, dan aturan yang membagi malam mengambil alih.** Di London pada 2027 Matahari tidak pernah mencapai $18^\circ$ di bawah ufuk dari 23 Mei sampai 21 Juli; di Oslo celahnya berlangsung dari 22 April sampai 21 Agustus.

Tiga aturan umum dipakai. Masing-masing mengukur mundur dari saat terbit untuk Subuh dan maju dari saat terbenam untuk Isya, memakai sebagian dari malam:

- **Tengah malam:** setengah malam.
- **Sepertujuh malam:** sepertujuh dari malam.
- **Berbasis sudut:** sudut dibagi $60$, jadi $18/60$ malam untuk sudut $18^\circ$.

Aturan itu juga diterapkan bila sudutnya tercapai tetapi menghasilkan waktu yang melewati bagian tersebut. London pada 21 Juni 2027 mengalami terbit pukul 04:43 dan terbenam pukul 21:22, malam sekitar $7{,}36$ jam:

| Aturan (sudut Liga Muslim Dunia) | Subuh | Isya |
|---|---|---|
| tanpa aturan | tidak ada | tidak ada |
| tengah malam | 01:02 | 01:02 |
| sepertujuh malam | 03:40 | 22:25 |
| berbasis sudut | 02:31 | 23:27 |

Hasilnya berselisih lebih dari dua setengah jam, sehingga untuk waktu salat di lintang tinggi pilihan aturan jauh lebih berpengaruh daripada angka desimal mana pun dalam astronominya. Lebih jauh ke utara, seperti di Tromsø, Matahari bisa tidak terbenam sama sekali selama berminggu-minggu, atau tidak terbit. Saat itu aturan ini pun gagal, dan masyarakat mengikuti jadwal lintang yang lebih dekat atau jadwal Makkah, menurut fatwa ulama mereka.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- code */
    {
      id: 'prayer-times-in-code',
      heading: L('How can you compute prayer times in code?', 'Bagaimana menghitung jadwal salat dengan kode?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A complete table needs only a short model of the Sun and a loop over the altitudes.** The Python program uses the low-precision solar formulas published by the US Naval Observatory, good to about one arcminute, and reproduces the Jakarta example to the second. The JavaScript program applies the three high-latitude rules to London. The C++ program solves the Asr shadow rule.`,
            T`**Jadwal lengkap hanya memerlukan model Matahari yang ringkas dan perulangan atas tinggi Matahari.** Program Python memakai rumus Matahari ketelitian rendah yang diterbitkan US Naval Observatory, akurat sampai sekitar satu menit busur, dan menghasilkan ulang contoh Jakarta sampai detiknya. Program JavaScript menerapkan tiga aturan lintang tinggi pada London. Program C++ menyelesaikan aturan bayangan Asar.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('Python', 'Python'),
          code: `from math import sin, cos, tan, asin, acos, atan, atan2, radians as rad, degrees as deg, floor, ceil
from datetime import date

lat, lon, tz, height = -6.1805, 106.8283, 7, 30   # a point in central Jakarta, WIB
day = date(2027, 2, 11)
jd0 = day.toordinal() + 1721424.5                 # Julian day at 00:00 UTC

def sun(jd):                                      # low-precision formulas of the US Naval Observatory
    d = jd - 2451545.0
    g = rad(357.529 + 0.98560028 * d)
    q = 280.459 + 0.98564736 * d
    L = rad(q + 1.915 * sin(g) + 0.020 * sin(2 * g))
    e = rad(23.439 - 0.00000036 * d)
    ra = deg(atan2(cos(e) * sin(L), cos(L))) / 15
    eqt = (q / 15 - ra + 12) % 24 - 12            # hours
    return deg(asin(sin(e) * sin(L))), eqt

def when(side, altitude=None):                    # side -1: before noon, +1: after, 0: noon
    t = 12 + 6 * side
    for _ in range(5):
        dec, eqt = sun(jd0 + (t - tz) / 24)
        t = 12 + tz - lon / 15 - eqt
        if side:
            h, p, d = rad(altitude(dec)), rad(lat), rad(dec)
            c = (sin(h) - sin(p) * sin(d)) / (cos(p) * cos(d))
            t += side * deg(acos(c)) / 15
    return t

edge = -(0.8333 + 0.0293 * height ** 0.5)
asr = lambda dec: deg(atan(1 / (1 + tan(rad(abs(lat - dec))))))
rows = [("Fajr", when(-1, lambda d: -20), 2), ("Sunrise", when(-1, lambda d: edge), -2),
        ("Duha", when(-1, lambda d: 4.5), 2), ("Dhuhr", when(0), 3), ("Asr", when(1, asr), 2),
        ("Maghrib", when(1, lambda d: edge), 2), ("Isha", when(1, lambda d: -18), 2)]

def hm(m):
    return f"{m // 60:02d}:{m % 60:02d}"

for name, t, safety in rows:
    s = round(t * 3600)
    m = t * 60 + safety
    m = floor(m) if name == "Sunrise" else ceil(m)
    print(f"{name:7} computed {s // 3600:02d}:{s // 60 % 60:02d}:{s % 60:02d}  table {hm(m)}")
    if name == "Fajr":
        print(f"Imsak   table {hm(m - 10)}")

# Fajr    computed 04:36:59  table 04:39
# Imsak   table 04:29
# Sunrise computed 05:56:29  table 05:54
# Duha    computed 06:19:16  table 06:22
# Dhuhr   computed 12:06:53  table 12:10
# Asr     computed 15:22:32  table 15:25
# Maghrib computed 18:17:12  table 18:20
# Isha    computed 19:28:11  table 19:31`,
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('JavaScript', 'JavaScript'),
          code: `// London, 21 June 2027: sunrise and sunset in hours, British Summer Time
const sunrise = 4 + 43 / 60 + 3 / 3600
const sunset = 21 + 21 / 60 + 31 / 3600
const night = 24 - (sunset - sunrise)

const hm = (h) => {
  const m = Math.round(h * 60) % 1440
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')
}
const rules = {
  'middle of the night': () => 1 / 2,
  'one seventh': () => 1 / 7,
  'angle based': (angle) => angle / 60,
}

console.log('night: ' + night.toFixed(2) + ' hours')
for (const [name, part] of Object.entries(rules)) {
  const fajr = sunrise - part(18) * night // Muslim World League: 18 and 17 degrees
  const isha = sunset + part(17) * night
  console.log(name + ': Fajr ' + hm(fajr) + ', Isha ' + hm(isha))
}

// night: 7.36 hours
// middle of the night: Fajr 01:02, Isha 01:02
// one seventh: Fajr 03:40, Isha 22:25
// angle based: Fajr 02:31, Isha 23:27`,
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('C++', 'C++'),
          code: `#include <cmath>
#include <cstdio>
using namespace std;

const double PI = 3.14159265358979323846;

int main() {
  double lat = -6.1805; // Jakarta
  double dec = -14.054; // the Sun in mid-afternoon, 11 February 2027
  double d = fabs(lat - dec) * PI / 180;
  printf("noon shadow: %.3f stick lengths\\n",tan(d));
  for (int k = 1; k <= 2; k++) {
    double h = atan(1 / (k + tan(d))); // cot h = k + tan|lat - dec|
    double c = (sin(h) - sin(lat * PI / 180) * sin(dec * PI / 180)) / (cos(lat * PI / 180) * cos(dec * PI / 180));
    double hours = acos(c) * 180 / PI / 15;
    printf("shadow + %d: Sun %.2f degrees high; %.3f h after noon\\n",k,h * 180 / PI,hours);
  }
  return 0;
}

/* output:
noon shadow: 0.138 stick lengths
shadow + 1: Sun 41.30 degrees high; 3.261 h after noon
shadow + 2: Sun 25.06 degrees high; 4.377 h after noon
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('Who first computed tables of prayer times?', 'Siapa yang dahulu menyusun tabel waktu salat?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Astronomers of the medieval Islamic world did, and some mosques employed a timekeeper, the muwaqqit, for the work.** Finding the times by shadows is as old as the sundial, but tables let a muezzin know them in advance and under cloud.

A large corpus of timekeeping tables computed for Cairo is generally attributed to Ibn Yunus, who worked there around the year $1000$. In fourteenth-century Damascus, Shams al-Din al-Khalili, a muwaqqit at the Umayyad Mosque and a colleague of the astronomer Ibn al-Shatir, computed tables for the latitude of the city that stayed in use there until the nineteenth century. He also tabulated the [direction of the qibla](article:qibla-direction) for a wide range of places.

The mathematics inside those tables is the same spherical trigonometry used above. What has changed is the effort: values that took years of hand calculation now take a few milliseconds.`,
            T`**Para astronom dunia Islam abad pertengahan yang menyusunnya, dan sebagian masjid mempekerjakan juru waktu, yang disebut muwaqqit, untuk pekerjaan itu.** Menentukan waktu dengan bayangan sama tuanya dengan jam matahari, tetapi tabel membuat muazin mengetahuinya jauh hari, bahkan saat langit mendung.

Sekumpulan besar tabel penentu waktu yang dihitung untuk Kairo umumnya dikaitkan dengan Ibnu Yunus, yang berkarya di sana sekitar tahun $1000$. Di Damaskus abad keempat belas, Syamsuddin al-Khalili, muwaqqit di Masjid Umayyah dan rekan astronom Ibnu asy-Syathir, menghitung tabel untuk lintang kota itu yang terus dipakai di sana sampai abad kesembilan belas. Ia juga menyusun tabel [arah kiblat](article:qibla-direction) untuk banyak sekali tempat.

Matematika di dalam tabel-tabel itu adalah trigonometri bola yang sama dengan yang dipakai di atas. Yang berubah adalah tenaganya: nilai yang dahulu memerlukan hitungan tangan bertahun-tahun kini selesai dalam beberapa milidetik.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What are the common mistakes about prayer schedules?', 'Apa kesalahan umum tentang jadwal salat?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The most common mistakes in reading and computing prayer schedules are these seven, each with what is actually true.**

| Mistake | Correct |
|---|---|
| ❌ Dhuhr begins at 12:00 | It follows solar noon, which depends on longitude and the date. |
| ❌ One schedule serves a whole time zone | Each degree of longitude shifts it by $4$ minutes, and latitude matters too. |
| ❌ Maghrib is when the center of the Sun reaches $0^\circ$ | It is when the upper edge disappears, with the center near $-0.833^\circ$. |
| ❌ Imsak is when the fast begins | The fast begins at Fajr; Imsak is a reminder before it. |
| ❌ The Asr shadow equals the height of the object | It is the noon shadow plus the height, or plus twice the height. |
| ❌ All apps use the same angles | Fajr and Isha angles differ between authorities, so times differ. |
| ❌ Last year's table can be reused anywhere | A table belongs to its place and method; copying it across cities shifts every line. |`,
            T`**Kesalahan paling umum dalam membaca dan menghitung jadwal salat adalah tujuh hal berikut, masing-masing dengan yang sebenarnya.**

| Kesalahan | Yang benar |
|---|---|
| ❌ Zuhur mulai pukul 12:00 | Zuhur mengikuti tengah hari matahari, yang bergantung pada bujur dan tanggal. |
| ❌ Satu jadwal berlaku untuk seluruh zona waktu | Tiap satu derajat bujur menggesernya $4$ menit, dan lintang juga berpengaruh. |
| ❌ Magrib adalah saat pusat Matahari mencapai $0^\circ$ | Magrib adalah saat tepi atasnya hilang, ketika pusatnya di sekitar $-0{,}833^\circ$. |
| ❌ Imsak adalah awal puasa | Puasa mulai saat Subuh; Imsak pengingat sebelumnya. |
| ❌ Bayangan awal Asar sama dengan tinggi benda | Bayangan tengah hari ditambah tinggi benda, atau ditambah dua kalinya. |
| ❌ Semua aplikasi memakai sudut yang sama | Sudut Subuh dan Isya berbeda antarotoritas, sehingga waktunya berbeda. |
| ❌ Jadwal satu kota bisa dipakai di kota lain | Jadwal melekat pada tempat dan metodenya; menyalinnya ke kota lain menggeser setiap baris. |`,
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
              L(T`Dhuhr begins just after the Sun crosses the meridian.`, T`Zuhur mulai sesaat setelah Matahari melintasi meridian.`),
              L(T`A larger Fajr angle gives a later Fajr.`, T`Sudut Subuh yang lebih besar membuat Subuh lebih lambat.`),
              L(T`The Hanafi Asr is later than the Asr of the other three schools.`, T`Asar menurut Hanafi lebih lambat daripada menurut tiga mazhab lainnya.`),
              L(T`At sunset the center of the Sun is above the horizon.`, T`Saat terbenam pusat Matahari berada di atas ufuk.`),
              L(T`Two cities on the same meridian have Dhuhr at the same moment.`, T`Dua kota pada meridian yang sama masuk Zuhur pada saat yang sama.`),
              L(T`In London every June night the Sun goes $18^\circ$ below the horizon.`, T`Di London setiap malam bulan Juni Matahari turun $18^\circ$ di bawah ufuk.`),
            ],
            answer: [true, false, true, false, true, false],
            explain: L(
              T`Dhuhr follows the meridian crossing, which depends only on longitude and date. A larger angle means a darker sky and an earlier Fajr. Hanafi waits for a longer shadow. At sunset the center is about $0.833^\circ$ below. London never reaches $18^\circ$ from late May to late July.`,
              T`Zuhur mengikuti lintasan meridian, yang hanya bergantung pada bujur dan tanggal. Sudut lebih besar berarti langit lebih gelap dan Subuh lebih awal. Hanafi menunggu bayangan lebih panjang. Saat terbenam pusat Matahari sekitar $0{,}833^\circ$ di bawah ufuk. London tidak pernah mencapai $18^\circ$ dari akhir Mei sampai akhir Juli.`,
            ),
            hint: L(T`Picture the Sun before dawn: when is it deeper, earlier or later? And where is its center when only the top edge shows?`, T`Bayangkan Matahari sebelum fajar: kapan ia lebih dalam, lebih awal atau lebih lambat? Dan di mana pusatnya ketika hanya tepi atasnya terlihat?`),
          },
        },
        {
          kind: 'activity',
          title: L('Longitude and Dhuhr', 'Bujur dan Zuhur'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`The Earth turns $1^\circ$ in $4$ minutes.`, T`Bumi berputar $1^\circ$ dalam $4$ menit.`), L(T`The difference in longitude is $17.43^\circ$.`, T`Selisih bujurnya $17{,}43^\circ$.`)],
            explain: L(T`$(112.75-95.32)\times 4=69.7$ minutes. Latitude does not enter, because solar noon depends only on longitude.`, T`$(112{,}75-95{,}32)\times 4=69{,}7$ menit. Lintang tidak ikut, karena tengah hari matahari hanya bergantung pada bujur.`),
            prompt: L(T`Surabaya is at $112.75^\circ$ east and Banda Aceh at $95.32^\circ$ east. How many minutes after Surabaya does solar noon come in Banda Aceh? Give one decimal place.`, T`Surabaya di $112{,}75^\circ$ bujur timur dan Banda Aceh di $95{,}32^\circ$ bujur timur. Berapa menit setelah Surabaya tengah hari matahari tiba di Banda Aceh? Tulis satu angka di belakang koma.`),
            given: String.raw`\Delta t=\Delta\lambda\times 4\ \text{min}`,
            blanks: [{ label: { en: '\\text{min} \\approx', id: '\\text{menit} \\approx' }, answer: (112.75 - 95.32) * 4, tol: 0.1 }],
          },
        },
        {
          kind: 'activity',
          title: L('Solar noon', 'Tengah hari matahari'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`Use $T=12+Z-\lambda/15-E$ with $E$ in hours.`, T`Gunakan $T=12+Z-\lambda/15-E$ dengan $E$ dalam jam.`), L(T`$E=-14/60$ h, and $105/15=7$.`, T`$E=-14/60$ jam, dan $105/15=7$.`)],
            explain: L(T`$12+7-7+14/60$ gives $12$ h $14$ min: noon is $14$ minutes after 12:00.`, T`$12+7-7+14/60$ memberi $12$ jam $14$ menit: tengah hari $14$ menit setelah pukul 12:00.`),
            prompt: L(T`At $105^\circ$ east in the zone UTC+7, with an equation of time of $-14$ minutes, how many minutes after 12:00 is solar noon?`, T`Di $105^\circ$ bujur timur pada zona UTC+7, dengan perata waktu $-14$ menit, berapa menit setelah pukul 12:00 tengah hari matahari terjadi?`),
            given: String.raw`Z=7,\ \lambda=105^\circ,\ E=-14\ \text{min}`,
            blanks: [{ label: { en: '\\text{min} =', id: '\\text{menit} =' }, answer: 14, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('The Asr altitude', 'Tinggi Matahari saat Asar'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`$\cot h=1+\tan|\varphi-\delta|$, so $h=\arctan\frac{1}{1+\tan|\varphi-\delta|}$.`, T`$\cot h=1+\tan|\varphi-\delta|$, jadi $h=\arctan\frac{1}{1+\tan|\varphi-\delta|}$.`), L(T`$\tan 0^\circ=0$.`, T`$\tan 0^\circ=0$.`)],
            explain: L(T`With the Sun overhead at noon the noon shadow is zero, so $\cot h=1$ and $h=45^\circ$.`, T`Jika Matahari tepat di atas kepala saat tengah hari, bayangan tengah hari nol, sehingga $\cot h=1$ dan $h=45^\circ$.`),
            prompt: L(T`On a day when the noon Sun is exactly overhead ($\varphi=\delta$), how high is the Sun, in degrees, when Asr begins under the rule with $k=1$?`, T`Pada hari ketika Matahari tengah hari tepat di atas kepala ($\varphi=\delta$), berapa tinggi Matahari, dalam derajat, saat Asar mulai menurut aturan $k=1$?`),
            given: String.raw`\cot h=k+\tan|\varphi-\delta|`,
            blanks: [{ label: 'h =', answer: 45, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('Which line moves?', 'Baris mana yang bergeser?'),
          step: {
            kind: 'quiz',
            id: 'p5',
            prompt: L(T`A table switches its Fajr angle from $20^\circ$ to $18^\circ$ and changes nothing else. Which lines change?`, T`Sebuah jadwal mengganti sudut Subuh dari $20^\circ$ menjadi $18^\circ$ tanpa mengubah hal lain. Baris mana yang berubah?`),
            options: [
              L('All of them', 'Semuanya'),
              L('Fajr and Imsak', 'Subuh dan Imsak'),
              L('Fajr and Isha', 'Subuh dan Isya'),
              L('Fajr and sunrise', 'Subuh dan Terbit'),
            ],
            answer: 1,
            explain: L(T`Only Fajr depends on that angle, and Imsak is counted back from Fajr.`, T`Hanya Subuh yang bergantung pada sudut itu, dan Imsak dihitung mundur dari Subuh.`),
            hint: L(T`Which printed line is not computed on its own but taken from another one?`, T`Baris mana yang tidak dihitung sendiri melainkan diturunkan dari baris lain?`),
          },
        },
        {
          kind: 'activity',
          title: L('A seventh of the night', 'Sepertujuh malam'),
          step: {
            kind: 'math',
            id: 'p6',
            hints: [L(T`The night lasts $7$ hours, that is $420$ minutes.`, T`Malam berlangsung $7$ jam, yaitu $420$ menit.`), L(T`Divide by $7$.`, T`Bagi dengan $7$.`)],
            explain: L(T`$420/7=60$ minutes, so Isha is one hour after sunset.`, T`$420/7=60$ menit, jadi Isya satu jam setelah matahari terbenam.`),
            prompt: L(T`The Sun sets at 22:00 and rises at 05:00. Under the one-seventh rule, how many minutes after sunset is Isha?`, T`Matahari terbenam pukul 22:00 dan terbit pukul 05:00. Menurut aturan sepertujuh malam, Isya berapa menit setelah terbenam?`),
            given: String.raw`\text{Isha}=\text{sunset}+\tfrac17\times\text{night}`,
            blanks: [{ label: { en: '\\text{min} =', id: '\\text{menit} =' }, answer: 60, tol: 0.01 }],
          },
        },
      ],
    },

    /* ----------------------------------------------------------------------------- summary */
    {
      id: 'summary',
      heading: L('Summary: prayer times at a glance', 'Ringkasan: waktu salat sekilas'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`- **Dhuhr:** just after solar noon, $T_{noon}=12+Z-\lambda/15-E$.
- **Any altitude:** $\cos H=\frac{\sin h-\sin\varphi\sin\delta}{\cos\varphi\cos\delta}$, then $T=T_{noon}\mp H/15^\circ$.
- **Sunrise and Maghrib:** $h=-0.833^\circ$, lower for a high observer.
- **Fajr and Isha:** a twilight angle chosen by the authority; Kemenag uses $20^\circ$ and $18^\circ$.
- **Asr:** $\cot h=k+\tan|\varphi-\delta|$ with $k=1$, or $2$ for Hanafi.
- **Imsak and Duha:** $10$ minutes before Fajr, and a Sun altitude of $4.5^\circ$.
- **Ihtiyat:** a few minutes of precaution, then rounding.
- **High latitudes:** share out the night by half, a seventh or the angle over $60$.
- **For worship:** follow the table of your local authority.`,
            T`- **Zuhur:** sesaat setelah tengah hari matahari, $T_{siang}=12+Z-\lambda/15-E$.
- **Tinggi apa pun:** $\cos H=\frac{\sin h-\sin\varphi\sin\delta}{\cos\varphi\cos\delta}$, lalu $T=T_{siang}\mp H/15^\circ$.
- **Terbit dan Magrib:** $h=-0{,}833^\circ$, lebih rendah untuk pengamat yang tinggi.
- **Subuh dan Isya:** sudut senja pilihan otoritas; Kemenag memakai $20^\circ$ dan $18^\circ$.
- **Asar:** $\cot h=k+\tan|\varphi-\delta|$ dengan $k=1$, atau $2$ menurut Hanafi.
- **Imsak dan Duha:** $10$ menit sebelum Subuh, dan tinggi Matahari $4{,}5^\circ$.
- **Ihtiyat:** pengaman beberapa menit, lalu pembulatan.
- **Lintang tinggi:** bagi malam dengan setengah, sepertujuh, atau sudut per $60$.
- **Untuk ibadah:** ikuti jadwal otoritas setempat.`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Solar noon', 'Tengah hari matahari'), definition: L('The moment the Sun crosses your meridian and stands highest in the sky for that day.', 'Saat Matahari melintasi meridian tempatmu dan berada paling tinggi di langit pada hari itu.') },
    { term: L('Hour angle', 'Sudut jam'), definition: L('The angle the Earth must still turn, or has turned, between a moment and solar noon.', 'Sudut yang masih harus atau sudah ditempuh putaran Bumi antara suatu saat dan tengah hari matahari.') },
    { term: L('Declination', 'Deklinasi'), definition: L('The latitude at which the Sun is straight overhead on a given moment.', 'Lintang tempat Matahari tepat berada di atas kepala pada suatu saat.') },
    { term: L('Equation of time', 'Perata waktu'), definition: L('The difference between the time on a sundial and the average time our clocks keep.', 'Selisih antara waktu pada jam matahari dan waktu rata-rata yang diikuti jam kita.') },
    { term: L('Twilight angle', 'Sudut senja'), definition: L('How far below the horizon the Sun is taken to be at the first dawn light or the last evening light.', 'Seberapa dalam Matahari dianggap berada di bawah ufuk saat cahaya fajar pertama atau cahaya senja terakhir.') },
    { term: L('Ihtiyat', 'Ihtiyat'), definition: L('A precaution of a few minutes added to computed times so that no prayer is called too early.', 'Pengaman beberapa menit yang ditambahkan pada hasil hitung agar tidak ada salat yang diserukan terlalu awal.') },
    { term: L('Imsak', 'Imsak'), definition: L('A line in Indonesian and Malaysian tables that warns of Fajr about ten minutes ahead.', 'Baris pada jadwal Indonesia dan Malaysia yang mengingatkan datangnya Subuh sekitar sepuluh menit sebelumnya.') },
    { term: L('Duha', 'Duha'), definition: L('The voluntary prayer of the morning, which may start once the Sun has risen well above the horizon.', 'Salat sunah pagi hari, yang boleh dimulai setelah Matahari naik cukup tinggi di atas ufuk.') },
    { term: L('Muwaqqit', 'Muwaqqit'), definition: L('A mosque astronomer whose office was to determine the times of prayer.', 'Ahli astronomi masjid yang bertugas menentukan waktu-waktu salat.') },
  ],

  howTo: [
    {
      name: L('How to calculate the prayer times for one day', 'Cara menghitung waktu salat untuk satu hari'),
      description: L('With the date, your coordinates, the time zone and a method, five steps give the whole table.', 'Dengan tanggal, koordinat, zona waktu, dan metode, lima langkah menghasilkan seluruh jadwal.'),
      steps: [
        { name: L('Collect the inputs', 'Kumpulkan masukan'), text: L('Note your latitude, longitude, time zone, the date and the Fajr and Isha angles of your method.', 'Catat lintang, bujur, zona waktu, tanggal, serta sudut Subuh dan Isya dari metodemu.') },
        { name: L('Look up the Sun', 'Cari data Matahari'), text: L('Find the declination of the Sun and the equation of time for the date from an almanac or a formula.', 'Cari deklinasi Matahari dan perata waktu pada tanggal itu dari almanak atau rumus.') },
        { name: L('Compute solar noon', 'Hitung tengah hari matahari'), text: L('Take 12 plus the time zone, subtract the longitude divided by 15 and subtract the equation of time in hours.', 'Ambil 12 ditambah zona waktu, kurangi bujur dibagi 15, lalu kurangi perata waktu dalam jam.') },
        { name: L('Apply the hour angle formula', 'Terapkan rumus sudut jam'), text: L('For each altitude solve for the hour angle, divide by 15, and subtract from noon for morning times or add for evening times.', 'Untuk tiap tinggi Matahari, cari sudut jamnya, bagi 15, lalu kurangkan dari tengah hari untuk waktu pagi atau tambahkan untuk waktu sore.') },
        { name: L('Add the precaution and round', 'Tambahkan pengaman dan bulatkan'), text: L('Add the ihtiyat of your table, round to whole minutes, and compare with the official schedule.', 'Tambahkan ihtiyat jadwalmu, bulatkan ke menit, lalu bandingkan dengan jadwal resmi.') },
      ],
    },
  ],

  faq: [
    {
      q: L('How are prayer times calculated?', 'Bagaimana cara menghitung jadwal sholat?'),
      a: L(
        'They are computed from the position of the Sun. Solar noon gives Dhuhr; fixed angles below the horizon give Fajr and Isha; sunset gives Maghrib; and the length of a shadow gives Asr. The inputs are the date, latitude, longitude, time zone and method.',
        'Waktunya dihitung dari posisi Matahari. Tengah hari matahari memberi Zuhur; sudut tetap di bawah ufuk memberi Subuh dan Isya; terbenamnya Matahari memberi Magrib; dan panjang bayangan memberi Asar. Masukannya tanggal, lintang, bujur, zona waktu, dan metode.',
      ),
    },
    {
      q: L('Why do two prayer apps show different Fajr times?', 'Mengapa dua aplikasi menampilkan waktu Subuh yang berbeda?'),
      a: L(
        'Usually because they use different twilight angles, anywhere from 12 to 20 degrees, which changes Fajr by many minutes. Coordinates, height, rounding and the added precaution account for smaller differences of a minute or two.',
        'Biasanya karena sudut fajarnya berbeda, antara 12 sampai 20 derajat, yang menggeser Subuh banyak menit. Koordinat, ketinggian, pembulatan, dan pengaman menjelaskan selisih kecil satu atau dua menit.',
      ),
    },
    {
      q: L('What angle does Indonesia use for Fajr and Isha?', 'Berapa sudut Subuh dan Isya yang dipakai di Indonesia?'),
      a: L(
        'The Ministry of Religious Affairs takes Fajr when the Sun is 20 degrees below the eastern horizon and Isha when it is 18 degrees below the western one. Muhammadiyah has used 18 degrees for both since 2021.',
        'Kementerian Agama RI mengambil Subuh saat Matahari 20 derajat di bawah ufuk timur dan Isya saat 18 derajat di bawah ufuk barat. Muhammadiyah memakai 18 derajat untuk keduanya sejak 2021.',
      ),
    },
    {
      q: L('Does the fast start at Imsak or at Fajr?', 'Apakah puasa dimulai saat imsak atau saat Subuh?'),
      a: L(
        'The fast starts at Fajr. Imsak is printed about ten minutes earlier as a reminder to finish the pre-dawn meal in good time; eating between Imsak and Fajr is still allowed.',
        'Puasa dimulai saat Subuh. Imsak dicetak sekitar sepuluh menit lebih awal sebagai pengingat agar sahur selesai pada waktunya; makan di antara Imsak dan Subuh masih diperbolehkan.',
      ),
    },
    {
      q: L('Why is Asr different for the Hanafi school?', 'Mengapa waktu Asar mazhab Hanafi berbeda?'),
      a: L(
        'The Shafi’i, Maliki and Hanbali schools begin Asr when a shadow has grown by the height of its object beyond the noon shadow, while the Hanafi school waits until it has grown by twice the height. In Jakarta that is about an hour later.',
        'Mazhab Syafi’i, Maliki, dan Hanbali memulai Asar ketika bayangan bertambah sebesar tinggi benda dari bayangan tengah hari, sedangkan mazhab Hanafi menunggu sampai bertambah dua kali tinggi benda. Di Jakarta itu sekitar satu jam lebih lambat.',
      ),
    },
    {
      q: L('Can I calculate prayer times without an internet connection?', 'Bisakah jadwal salat dihitung tanpa internet?'),
      a: L(
        'Yes. The astronomy fits in a few dozen lines of code, as in the Python program in this article. A device only needs the date, its coordinates and the time zone, so the whole table can be computed offline.',
        'Bisa. Astronominya muat dalam beberapa puluh baris kode, seperti program Python pada artikel ini. Perangkat hanya memerlukan tanggal, koordinat, dan zona waktu, sehingga seluruh jadwal dapat dihitung tanpa jaringan.',
      ),
    },
    {
      q: L('Do prayer times change when you climb a tall building?', 'Apakah waktu salat berubah di gedung tinggi?'),
      a: L(
        'Sunrise and sunset do, slightly. From 100 meters above the surroundings the horizon is lower, so in Jakarta the Sun sets a little over a minute later than for an observer on level ground. People on high floors should keep that in mind at Maghrib.',
        'Waktu terbit dan terbenam berubah sedikit. Dari 100 meter di atas sekitarnya ufuk lebih rendah, sehingga di Jakarta Matahari terbenam sedikit lebih dari satu menit lebih lambat daripada bagi pengamat di tanah datar. Penghuni lantai tinggi perlu mengingatnya saat Magrib.',
      ),
    },
  ],

  references: [
    { title: 'Prayer Times Calculation (documentation)', author: 'PrayTimes.org', year: 2026, source: 'praytimes.org/docs/calculation' },
    { title: 'Calculation methods (data service)', author: 'Islamic Network, Aladhan', year: 2026, source: 'api.aladhan.com/v1/methods' },
    { title: 'Jadwal sholat harian, data based on Kemenag RI', author: 'myQuran', year: 2026, source: 'api.myquran.com' },
    { title: 'Muhammadiyah Resmi Koreksi Waktu Salat Subuh: Mundur 8 Menit', author: 'CNN Indonesia', year: 2021, source: 'cnnindonesia.com' },
    { title: 'Kemenag: Kriteria Waktu Subuh -20 Derajat Benar secara Fiqih dan Sains', author: 'NU Online', year: 2020, source: 'nu.or.id' },
    { title: 'Jais: Eight minutes added to Subuh prayer time in Selangor from tomorrow', author: 'Malay Mail', year: 2019, source: 'malaymail.com' },
    { title: 'Computing Approximate Solar Coordinates', author: 'US Naval Observatory', year: 2026, source: 'aa.usno.navy.mil' },
    { title: 'Khalīlī: Shams al-Dīn, in The Biographical Encyclopedia of Astronomers', author: 'David A. King', year: 2007, source: 'Springer' },
    { title: 'Astronomical Algorithms, 2nd edition', author: 'Jean Meeus', year: 1998, source: 'Willmann-Bell' },
  ],

  related: ['qibla-direction', 'earth-rotation-and-revolution', 'start-of-ramadan', 'trigonometric-equations'],
}
