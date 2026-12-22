import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './volumes-using-cross-sections.meta'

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
    T`**To find a volume using cross-sections, cut the solid into thin slices, write the area $A(x)$ of one slice, and integrate: $V=\int_a^bA(x)\,dx$.** A solid of revolution has circular slices, so $A=\pi R^2$ (the disk method) or, when there is a hole, $A=\pi\left(R^2-r^2\right)$ (the washer method). The radii are distances from the axis of revolution.`,
    T`**Untuk mencari volume dengan irisan penampang, potong benda menjadi irisan tipis, tulis luas $A(x)$ satu irisan, lalu integralkan: $V=\int_a^bA(x)\,dx$.** Benda putar mempunyai irisan lingkaran, jadi $A=\pi R^2$ (metode cakram) atau, bila ada lubangnya, $A=\pi\left(R^2-r^2\right)$ (metode cincin). Jari-jarinya adalah jarak dari sumbu putar.`,
  ),

  keyPoints: [
    L(
      T`The method of slicing: volume is the integral of the area of the cross-section, $V=\int_a^bA(x)\,dx$, with $a$ and $b$ the first and last slice.`,
      T`Metode irisan: volume adalah integral luas penampang, $V=\int_a^bA(x)\,dx$, dengan $a$ dan $b$ irisan pertama dan terakhir.`,
    ),
    L(
      T`When every cross-section is the same kind of shape on a side $s$, its area is $k\,s^2$: $k=1$ for a square and $\frac{\pi}{8}$ for a semicircle.`,
      T`Bila setiap penampang adalah bangun sejenis pada sisi $s$, luasnya $k\,s^2$: $k=1$ untuk persegi dan $\frac{\pi}{8}$ untuk setengah lingkaran.`,
    ),
    L(
      T`Disk method: turn a region that touches the axis and integrate $\pi R^2$, where $R$ is the distance from the axis to the curve.`,
      T`Metode cakram: putar daerah yang menempel pada sumbu dan integralkan $\pi R^2$, dengan $R$ jarak dari sumbu ke kurva.`,
    ),
    L(
      T`Washer method: with a hole, integrate $\pi\left(R^2-r^2\right)$, the outer disk minus the inner disk, never $\pi(R-r)^2$.`,
      T`Metode cincin: bila ada lubang, integralkan $\pi\left(R^2-r^2\right)$, cakram luar dikurangi cakram dalam, bukan $\pi(R-r)^2$.`,
    ),
    L(
      T`Slice perpendicular to the axis of revolution: a horizontal axis uses $dx$, a vertical axis uses $dy$.`,
      T`Iris tegak lurus pada sumbu putar: sumbu mendatar memakai $dx$, sumbu tegak memakai $dy$.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- slicing */
    {
      id: 'method-of-slicing',
      heading: L('How do you find a volume from cross-sections?', 'Bagaimana mencari volume dari penampangnya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Slice the solid by parallel planes, find the area $A(x)$ of the slice at each $x$, and integrate it from the first slice to the last: $V=\int_a^bA(x)\,dx$.** A **cross-section** is the flat region where a plane cuts the solid. A thin slab of width $\Delta x$ is almost a cylinder with that region as its base, so its volume is about $A(x)\,\Delta x$. Adding the slabs gives a Riemann sum, and its limit is the [definite integral](article:definite-integral) of $A$. This is the **method of slicing**.

| Step | What to do |
|---|---|
| 1 | Sketch the solid and one typical cross-section |
| 2 | Write the area $A(x)$ of that cross-section |
| 3 | Find the first and last value of $x$ |
| 4 | Integrate $A(x)$ between them |

**Example 1: squares on a disk.** The base is the disk $x^2+y^2\le4$, and every slice perpendicular to the $x$ axis is a square standing on the disk. At $x$ the disk reaches from $y=-\sqrt{4-x^2}$ to $y=\sqrt{4-x^2}$, so the side of the square is $s=2\sqrt{4-x^2}$ and its area is $A(x)=16-4x^2$. Then
$$V=\int_{-2}^{2}\left(16-4x^2\right)dx$$
$$=\left[16x-\frac{4x^3}{3}\right]_{-2}^{2}=\frac{128}{3}\approx42.667.$$

In the widget, pick a base and a shape, and add slabs.`,
            T`**Iris benda dengan bidang-bidang sejajar, cari luas $A(x)$ irisan di tiap $x$, lalu integralkan dari irisan pertama sampai terakhir: $V=\int_a^bA(x)\,dx$.** **Penampang** adalah daerah datar tempat sebuah bidang memotong benda. Lempeng tipis selebar $\Delta x$ hampir berupa tabung dengan daerah itu sebagai alas, sehingga volumenya sekitar $A(x)\,\Delta x$. Menjumlahkan lempeng menghasilkan jumlah Riemann, dan limitnya adalah [integral tentu](article:definite-integral) dari $A$. Inilah **metode irisan**.

| Langkah | Yang dilakukan |
|---|---|
| 1 | Gambar bendanya dan satu penampang khasnya |
| 2 | Tulis luas $A(x)$ penampang itu |
| 3 | Cari nilai $x$ pertama dan terakhir |
| 4 | Integralkan $A(x)$ di antara keduanya |

**Contoh 1: persegi di atas cakram.** Alasnya cakram $x^2+y^2\le4$, dan setiap irisan yang tegak lurus sumbu $x$ adalah persegi yang berdiri di atas cakram. Di $x$ cakram membentang dari $y=-\sqrt{4-x^2}$ sampai $y=\sqrt{4-x^2}$, sehingga sisi persegi $s=2\sqrt{4-x^2}$ dan luasnya $A(x)=16-4x^2$. Maka
$$V=\int_{-2}^{2}\left(16-4x^2\right)dx$$
$$=\left[16x-\frac{4x^3}{3}\right]_{-2}^{2}=\frac{128}{3}\approx42{,}667.$$

Pada widget, pilih alas dan bentuk penampang, lalu tambah lempengnya.`,
          ),
        },
        { kind: 'widget', name: 'vsslab' },
        {
          kind: 'text',
          text: L(
            T`With squares on the disk, $4$ slabs add up to $44$ and $8$ slabs to $43$, against the exact $42.667$. Doubling the number of slabs divides the error by about $4$, because each slab takes its section at the middle.`,
            T`Dengan persegi di atas cakram, $4$ lempeng berjumlah $44$ dan $8$ lempeng $43$, sedangkan nilai eksaknya $42{,}667$. Menggandakan banyak lempeng membagi galat kira-kira dengan $4$, karena tiap lempeng mengambil penampang di tengahnya.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- shapes */
    {
      id: 'section-shapes',
      heading: L('Which area formula does each cross-section shape use?', 'Rumus luas apa yang dipakai tiap bentuk penampang?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Every one of these shapes has area $A=k\,s^2$, where $s$ is the side that lies across the base, so only the constant $k$ changes from shape to shape.** On the disk of Example 1, $s^2=16-4x^2$, and $\int_{-2}^{2}s^2\,dx=\frac{128}{3}$.

| Cross-section | Area on side $s$ | Volume on the disk |
|---|---|---|
| square | $s^2$ | $\frac{128}{3}\approx42.667$ |
| semicircle with diameter $s$ | $\frac{\pi}{8}s^2$ | $\frac{16\pi}{3}\approx16.755$ |
| equilateral triangle | $\frac{\sqrt3}{4}s^2$ | $\frac{32\sqrt3}{3}\approx18.475$ |
| right isosceles, leg $s$ | $\frac12s^2$ | $\frac{64}{3}\approx21.333$ |
| right isosceles, long side $s$ | $\frac14s^2$ | $\frac{32}{3}\approx10.667$ |

**Example 2: slices on a triangle.** Take the triangle $0\le y\le x\le3$ as the base, so the side at $x$ is $s=x$. With squares the solid has volume $\int_0^3x^2\,dx=9$: it is a pyramid with a square end of side $3$ and length $3$, and indeed $\frac13\cdot3^2\cdot3=9$, the [volume of a pyramid](article:pyramid#volume). With semicircles instead, the solid is half of a [cone](article:cone#volume):
$$V=\frac{\pi}{8}\int_0^3x^2\,dx=\frac{9\pi}{8}.$$

The same recipe works for any base: find the two edges of the base on a slice, subtract them to get $s$, square, and multiply by $k$.`,
            T`**Semua bangun ini berluas $A=k\,s^2$, dengan $s$ sisi yang melintang pada alas, sehingga hanya konstanta $k$ yang berganti dari bangun ke bangun.** Pada cakram Contoh 1, $s^2=16-4x^2$, dan $\int_{-2}^{2}s^2\,dx=\frac{128}{3}$.

| Penampang | Luas pada sisi $s$ | Volume pada cakram |
|---|---|---|
| persegi | $s^2$ | $\frac{128}{3}\approx42{,}667$ |
| setengah lingkaran berdiameter $s$ | $\frac{\pi}{8}s^2$ | $\frac{16\pi}{3}\approx16{,}755$ |
| segitiga sama sisi | $\frac{\sqrt3}{4}s^2$ | $\frac{32\sqrt3}{3}\approx18{,}475$ |
| siku-siku sama kaki, kaki $s$ | $\frac12s^2$ | $\frac{64}{3}\approx21{,}333$ |
| siku-siku sama kaki, sisi miring $s$ | $\frac14s^2$ | $\frac{32}{3}\approx10{,}667$ |

**Contoh 2: irisan di atas segitiga.** Ambil segitiga $0\le y\le x\le3$ sebagai alas, sehingga sisi di $x$ adalah $s=x$. Dengan persegi bendanya bervolume $\int_0^3x^2\,dx=9$: itu limas dengan ujung persegi bersisi $3$ dan panjang $3$, dan memang $\frac13\cdot3^2\cdot3=9$, sesuai [volume limas](article:pyramid#volume). Bila dengan setengah lingkaran, bendanya separuh [kerucut](article:cone#volume):
$$V=\frac{\pi}{8}\int_0^3x^2\,dx=\frac{9\pi}{8}.$$

Resep yang sama berlaku untuk alas apa pun: cari kedua tepi alas pada sebuah irisan, kurangkan untuk mendapat $s$, kuadratkan, lalu kalikan dengan $k$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- direction */
    {
      id: 'slicing-direction',
      heading: L('Which direction should you slice?', 'Ke arah mana sebaiknya mengiris?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Slice in the direction in which the cross-sections are the shapes you know, because that direction is part of the definition of the solid.** Take the region $0\le y\le4-x^2$ as the base. Two different solids can be built on it with squares.

**Squares perpendicular to the $x$ axis.** The side at $x$ is the height of the region, $s=4-x^2$:
$$V=\int_{-2}^{2}\left(4-x^2\right)^2dx=\frac{512}{15}\approx34.133.$$

**Squares perpendicular to the $y$ axis.** The side at $y$ is the width of the region, from $-\sqrt{4-y}$ to $\sqrt{4-y}$, so $s=2\sqrt{4-y}$ and
$$V=\int_0^4\left(16-4y\right)dy=32.$$

The base is the same, but the solids are not, so the volumes differ. For one fixed solid it is the other way round: every direction of slicing gives the same volume, and you may pick the easier integral. The wedge further down shows this.`,
            T`**Iris ke arah yang penampangnya berupa bangun yang sudah kamu kenal, karena arah itu bagian dari definisi bendanya.** Ambil daerah $0\le y\le4-x^2$ sebagai alas. Dua benda berbeda dapat dibangun di atasnya dengan persegi.

**Persegi tegak lurus sumbu $x$.** Sisi di $x$ adalah tinggi daerah, $s=4-x^2$:
$$V=\int_{-2}^{2}\left(4-x^2\right)^2dx=\frac{512}{15}\approx34{,}133.$$

**Persegi tegak lurus sumbu $y$.** Sisi di $y$ adalah lebar daerah, dari $-\sqrt{4-y}$ sampai $\sqrt{4-y}$, sehingga $s=2\sqrt{4-y}$ dan
$$V=\int_0^4\left(16-4y\right)dy=32.$$

Alasnya sama, tetapi bendanya tidak, sehingga volumenya berbeda. Untuk satu benda yang tetap keadaannya terbalik: setiap arah pengirisan memberi volume yang sama, dan kamu boleh memilih integral yang lebih mudah. Baji di bawah memperlihatkannya.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- disks */
    {
      id: 'disk-method',
      heading: L('How does the disk method work?', 'Bagaimana cara kerja metode cakram?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**When a region that touches an axis turns about it, every cross-section perpendicular to the axis is a disk, so $V=\int_a^b\pi\left[R(x)\right]^2dx$, with $R(x)$ the distance from the axis to the curve.** The solid made this way is a **solid of revolution**, and integrating its disks is the **disk method**.

**Example 3: about the $x$ axis.** Turn the region under $y=x^2$ for $0\le x\le2$. The radius is $R=x^2$:
$$V=\pi\int_0^2x^4\,dx=\frac{32\pi}{5}\approx20.106.$$

**Example 4: about the $y$ axis.** Turn the region between the $y$ axis, the line $y=4$ and $y=x^2$. The slices are now horizontal, and the radius is the $x$ of the curve, $R=\sqrt y$:
$$V=\pi\int_0^4y\,dy=8\pi\approx25.133.$$

**Example 5: about the line $y=1$.** Turn the region between $y=x^2$ and $y=1$ about that line. The radius is measured from the line, $R=1-x^2$:
$$V=\pi\int_{-1}^{1}\left(1-x^2\right)^2dx=\frac{16\pi}{15}\approx3.351.$$

**Two checks against geometry.** A half disk of radius $a$ gives $R^2=a^2-x^2$ and the volume $\frac43\pi a^3$ of a [sphere](article:sphere#why-four-thirds). A right triangle gives $R=\frac{r}{h}x$ and the volume $\frac13\pi r^2h$ of a cone.

**A bowl.** The curve $y=\frac{x^2}{8}$, in centimeters, turned about the $y$ axis makes a bowl. Water of depth $h$ fills the disks with $x^2=8y$, so
$$V(h)=\pi\int_0^h8y\,dy=4\pi h^2.$$
At depth $8$ that is $256\pi\approx804$ cubic centimeters, and at depth $4$ only a quarter of it. How fast the level rises as water runs in is a [related rates](article:related-rates) question.`,
            T`**Bila daerah yang menempel pada sebuah sumbu diputar mengelilinginya, setiap penampang yang tegak lurus sumbu adalah cakram, sehingga $V=\int_a^b\pi\left[R(x)\right]^2dx$, dengan $R(x)$ jarak dari sumbu ke kurva.** Benda yang terbentuk begini disebut **benda putar**, dan mengintegralkan cakramnya adalah **metode cakram**.

**Contoh 3: mengelilingi sumbu $x$.** Putar daerah di bawah $y=x^2$ untuk $0\le x\le2$. Jari-jarinya $R=x^2$:
$$V=\pi\int_0^2x^4\,dx=\frac{32\pi}{5}\approx20{,}106.$$

**Contoh 4: mengelilingi sumbu $y$.** Putar daerah di antara sumbu $y$, garis $y=4$, dan $y=x^2$. Sekarang irisannya mendatar, dan jari-jarinya adalah $x$ pada kurva, $R=\sqrt y$:
$$V=\pi\int_0^4y\,dy=8\pi\approx25{,}133.$$

**Contoh 5: mengelilingi garis $y=1$.** Putar daerah di antara $y=x^2$ dan $y=1$ mengelilingi garis itu. Jari-jarinya diukur dari garis, $R=1-x^2$:
$$V=\pi\int_{-1}^{1}\left(1-x^2\right)^2dx=\frac{16\pi}{15}\approx3{,}351.$$

**Dua pemeriksaan dengan geometri.** Setengah cakram berjari-jari $a$ memberi $R^2=a^2-x^2$ dan volume $\frac43\pi a^3$ dari sebuah [bola](article:sphere#why-four-thirds). Segitiga siku-siku memberi $R=\frac{r}{h}x$ dan volume $\frac13\pi r^2h$ dari sebuah kerucut.

**Sebuah mangkuk.** Kurva $y=\frac{x^2}{8}$, dalam sentimeter, diputar mengelilingi sumbu $y$ membentuk mangkuk. Air sedalam $h$ mengisi cakram dengan $x^2=8y$, sehingga
$$V(h)=\pi\int_0^h8y\,dy=4\pi h^2.$$
Pada kedalaman $8$ volumenya $256\pi\approx804$ sentimeter kubik, dan pada kedalaman $4$ hanya seperempatnya. Seberapa cepat permukaan air naik saat air dituang adalah soal [laju terkait](article:related-rates).`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- washers */
    {
      id: 'washer-method',
      heading: L('When do you need the washer method?', 'Kapan metode cincin diperlukan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Use washers when the region does not reach the axis everywhere: the solid then has a hole, and each slice is a ring with area $\pi R^2-\pi r^2$.** Here $R$ is the distance from the axis to the far edge of the region and $r$ the distance to the near edge, so
$$V=\pi\int_a^b\left(R^2-r^2\right)dx.$$

**Example 6.** The region between $y=x$ and $y=x^2$ lies in $0\le x\le1$. Turned about the $x$ axis, it has $R=x$ and $r=x^2$:
$$V=\pi\int_0^1\left(x^2-x^4\right)dx=\frac{2\pi}{15}\approx0.419.$$

**Squaring the difference is wrong.** The ring's area is not $\pi(R-r)^2$, the area of a disk as wide as the ring. Here that mistake gives $\pi\int_0^1\left(x-x^2\right)^2dx=\frac{\pi}{30}$, a quarter of the true volume.

When $R$ and $r$ stay constant along the axis, the formula becomes $\pi\left(R^2-r^2\right)h$, the volume of a [pipe](article:cylinder#hollow-cylinder).

**About the $y$ axis.** The same region has horizontal slices from $x=y$ to $x=\sqrt y$, so
$$V=\pi\int_0^1\left(y-y^2\right)dy=\frac{\pi}{6}\approx0.524.$$`,
            T`**Pakai cincin bila daerah tidak menempel pada sumbu di setiap tempat: bendanya berlubang, dan tiap irisan adalah cincin berluas $\pi R^2-\pi r^2$.** Di sini $R$ jarak dari sumbu ke tepi jauh daerah dan $r$ jarak ke tepi dekat, sehingga
$$V=\pi\int_a^b\left(R^2-r^2\right)dx.$$

**Contoh 6.** Daerah di antara $y=x$ dan $y=x^2$ terletak pada $0\le x\le1$. Diputar mengelilingi sumbu $x$, daerah itu mempunyai $R=x$ dan $r=x^2$:
$$V=\pi\int_0^1\left(x^2-x^4\right)dx=\frac{2\pi}{15}\approx0{,}419.$$

**Mengkuadratkan selisih itu salah.** Luas cincin bukan $\pi(R-r)^2$, yaitu luas cakram selebar cincinnya. Di sini kesalahan itu memberi $\pi\int_0^1\left(x-x^2\right)^2dx=\frac{\pi}{30}$, seperempat volume yang benar.

Bila $R$ dan $r$ tetap sepanjang sumbu, rumusnya menjadi $\pi\left(R^2-r^2\right)h$, volume sebuah [pipa](article:cylinder#hollow-cylinder).

**Mengelilingi sumbu $y$.** Daerah yang sama mempunyai irisan mendatar dari $x=y$ sampai $x=\sqrt y$, sehingga
$$V=\pi\int_0^1\left(y-y^2\right)dy=\frac{\pi}{6}\approx0{,}524.$$`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- other axes */
    {
      id: 'other-axes',
      heading: L('How do you revolve a region about another line?', 'Bagaimana memutar daerah mengelilingi garis lain?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Nothing changes but the radii: measure $R$ and $r$ from the new line to the far and near edges of the region, and slice perpendicular to that line.** For a line $y=c$ the distances are differences of $y$ values, for a line $x=c$ differences of $x$ values.

**Example 7: about $y=2$.** The line is above the lens between $y=x^2$ and $y=x$, so the far edge is the parabola and the near edge is the line $y=x$: $R=2-x^2$ and $r=2-x$.
$$R^2-r^2=x^4-5x^2+4x$$
$$V=\pi\int_0^1\left(x^4-5x^2+4x\right)dx=\frac{8\pi}{15}.$$

The same lens about six lines:

| Axis | $R$ | $r$ | Volume |
|---|---|---|---|
| $y=0$ | $x$ | $x^2$ | $\frac{2\pi}{15}$ |
| $y=2$ | $2-x^2$ | $2-x$ | $\frac{8\pi}{15}$ |
| $y=-1$ | $x+1$ | $x^2+1$ | $\frac{7\pi}{15}$ |
| $x=0$ | $\sqrt y$ | $y$ | $\frac{\pi}{6}$ |
| $x=1$ | $1-y$ | $1-\sqrt y$ | $\frac{\pi}{6}$ |
| $x=-1$ | $\sqrt y+1$ | $y+1$ | $\frac{\pi}{2}$ |

**A check from Pappus.** If a region stays on one side of the axis, the volume equals its area times the distance its center of mass travels, $V=2\pi d\cdot A$. The lens has area $\frac16$ and center at $x=\frac12$, $y=\frac25$. For $y=2$ the distance is $d=\frac85$, and $2\pi\cdot\frac85\cdot\frac16=\frac{8\pi}{15}$. It also explains why $x=0$ and $x=1$ give the same volume: the center is halfway between them.`,
            T`**Hanya jari-jarinya yang berubah: ukur $R$ dan $r$ dari garis baru ke tepi jauh dan tepi dekat daerah, dan iris tegak lurus pada garis itu.** Untuk garis $y=c$ jaraknya selisih nilai $y$, untuk garis $x=c$ selisih nilai $x$.

**Contoh 7: mengelilingi $y=2$.** Garis itu berada di atas lensa di antara $y=x^2$ dan $y=x$, sehingga tepi jauhnya parabola dan tepi dekatnya garis $y=x$: $R=2-x^2$ dan $r=2-x$.
$$R^2-r^2=x^4-5x^2+4x$$
$$V=\pi\int_0^1\left(x^4-5x^2+4x\right)dx=\frac{8\pi}{15}.$$

Lensa yang sama mengelilingi enam garis:

| Sumbu | $R$ | $r$ | Volume |
|---|---|---|---|
| $y=0$ | $x$ | $x^2$ | $\frac{2\pi}{15}$ |
| $y=2$ | $2-x^2$ | $2-x$ | $\frac{8\pi}{15}$ |
| $y=-1$ | $x+1$ | $x^2+1$ | $\frac{7\pi}{15}$ |
| $x=0$ | $\sqrt y$ | $y$ | $\frac{\pi}{6}$ |
| $x=1$ | $1-y$ | $1-\sqrt y$ | $\frac{\pi}{6}$ |
| $x=-1$ | $\sqrt y+1$ | $y+1$ | $\frac{\pi}{2}$ |

**Pemeriksaan dari Pappus.** Bila daerah berada di satu sisi sumbu, volumenya sama dengan luasnya dikali jarak yang ditempuh pusat massanya, $V=2\pi d\cdot A$. Lensa itu berluas $\frac16$ dan berpusat di $x=\frac12$, $y=\frac25$. Untuk $y=2$ jaraknya $d=\frac85$, dan $2\pi\cdot\frac85\cdot\frac16=\frac{8\pi}{15}$. Ini juga menjelaskan mengapa $x=0$ dan $x=1$ memberi volume yang sama: pusatnya tepat di tengah keduanya.`,
          ),
        },
        { kind: 'widget', name: 'vsspin' },
        {
          kind: 'text',
          text: L(
            T`In the widget, move the axis away from the region and watch the volume grow in equal steps: Pappus says it is proportional to the distance from the axis to the center.`,
            T`Pada widget, jauhkan sumbu dari daerah dan lihat volumenya bertambah dengan langkah yang sama: menurut Pappus volumenya sebanding dengan jarak dari sumbu ke pusat daerah.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- famous */
    {
      id: 'famous-solids',
      heading: L('How do you slice a wedge, two crossed cylinders and a torus?', 'Bagaimana mengiris baji, dua tabung bersilang, dan torus?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Choose the slices that have a simple area: rectangles for the wedge, squares for the crossed cylinders and rings for the torus.**

**The wedge.** Cut a cylinder of radius $r$ by its base plane and by a second plane through a diameter of the base, at angle $\theta$ to it. Slices perpendicular to $x$, the distance from that diameter, are rectangles $2\sqrt{r^2-x^2}$ wide and $x\tan\theta$ high:
$$V=2\tan\theta\int_0^rx\sqrt{r^2-x^2}\,dx$$
$$V=\frac23r^3\tan\theta.$$
For $r=6$ and $\theta=30^\circ$ that is $48\sqrt3\approx83.14$. Slicing the other way, with planes perpendicular to the diameter, gives right triangles of area $\frac12\left(r^2-y^2\right)\tan\theta$, and integrating them from $-r$ to $r$ gives the same volume.

**Two crossed cylinders.** Two cylinders of radius $r$ have axes that meet at right angles; the solid inside both is called a **Steinmetz solid**. A plane parallel to both axes, at height $z$, cuts each cylinder in a strip $2\sqrt{r^2-z^2}$ wide, and the two strips cross in a square:
$$V=\int_{-r}^{r}4\left(r^2-z^2\right)dz=\frac{16}{3}r^3.$$
For $r=3$ the volume is exactly $144$, with no $\pi$ in it.

**The torus.** Turn a disk of radius $a$ about a line at distance $b\ge a$ from its center. A slice at height $y$ is a ring with $R=b+\sqrt{a^2-y^2}$ and $r=b-\sqrt{a^2-y^2}$, so $R^2-r^2=4b\sqrt{a^2-y^2}$. The integral of the root is half a disk, $\frac{\pi a^2}{2}$, hence
$$V=4\pi b\cdot\frac{\pi a^2}{2}=2\pi^2a^2b.$$
That is the disk area $\pi a^2$ times the length $2\pi b$ of the circle its center travels. For $a=1$ and $b=3$ it is about $59.22$.

**A twisted column.** Turn a square of side $s$ while it rises through a height $h$. Every slice still has area $s^2$, so $V=s^2h$, however many turns it makes. This is Cavalieri's principle, the reason a [leaning prism](article:prism#oblique-prism) keeps its volume.`,
            T`**Pilih irisan yang luasnya sederhana: persegi panjang untuk baji, persegi untuk tabung bersilang, dan cincin untuk torus.**

**Baji.** Potong tabung berjari-jari $r$ dengan bidang alasnya dan dengan bidang kedua yang melalui diameter alas, membentuk sudut $\theta$ dengannya. Irisan yang tegak lurus $x$, jarak dari diameter itu, adalah persegi panjang selebar $2\sqrt{r^2-x^2}$ dan setinggi $x\tan\theta$:
$$V=2\tan\theta\int_0^rx\sqrt{r^2-x^2}\,dx$$
$$V=\frac23r^3\tan\theta.$$
Untuk $r=6$ dan $\theta=30^\circ$ hasilnya $48\sqrt3\approx83{,}14$. Mengiris ke arah lain, dengan bidang yang tegak lurus pada diameter, memberi segitiga siku-siku berluas $\frac12\left(r^2-y^2\right)\tan\theta$, dan mengintegralkannya dari $-r$ sampai $r$ memberi volume yang sama.

**Dua tabung bersilang.** Dua tabung berjari-jari $r$ mempunyai sumbu yang berpotongan tegak lurus; benda yang berada di dalam keduanya disebut **benda Steinmetz**. Bidang yang sejajar kedua sumbu, pada ketinggian $z$, memotong tiap tabung menjadi pita selebar $2\sqrt{r^2-z^2}$, dan kedua pita bersilang dalam sebuah persegi:
$$V=\int_{-r}^{r}4\left(r^2-z^2\right)dz=\frac{16}{3}r^3.$$
Untuk $r=3$ volumenya tepat $144$, tanpa $\pi$ di dalamnya.

**Torus.** Putar cakram berjari-jari $a$ mengelilingi garis berjarak $b\ge a$ dari pusatnya. Irisan pada ketinggian $y$ adalah cincin dengan $R=b+\sqrt{a^2-y^2}$ dan $r=b-\sqrt{a^2-y^2}$, sehingga $R^2-r^2=4b\sqrt{a^2-y^2}$. Integral akarnya adalah setengah cakram, $\frac{\pi a^2}{2}$, sehingga
$$V=4\pi b\cdot\frac{\pi a^2}{2}=2\pi^2a^2b.$$
Itu luas cakram $\pi a^2$ dikali panjang $2\pi b$ lingkaran yang ditempuh pusatnya. Untuk $a=1$ dan $b=3$ nilainya sekitar $59{,}22$.

**Tiang terpuntir.** Putar sebuah persegi bersisi $s$ sambil menaikkannya setinggi $h$. Setiap irisan tetap berluas $s^2$, sehingga $V=s^2h$, berapa pun banyak putarannya. Inilah prinsip Cavalieri, alasan [prisma miring](article:prism#oblique-prism) mempertahankan volumenya.`,
          ),
        },
        { kind: 'widget', name: 'vsclassic' },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('Who first found volumes by slicing?', 'Siapa yang pertama menghitung volume dengan irisan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Archimedes in Greece and, later, Liu Hui and Zu Geng in China compared solids slice by slice, long before there was an integral sign.**

- **Archimedes, 3rd century BCE.** In The Method he found the volume common to two crossed cylinders. The text was lost for centuries and recovered in 1906.
- **Liu Hui, 3rd century.** He showed that an old Chinese rule for the sphere was wrong, built the solid common to two cylinders, which he called the double box-lid, and saw that the sphere is $\frac{\pi}{4}$ of it. He could not find its volume and left the question to others.
- **Zu Geng, 5th to 6th century.** The son of Zu Chongzhi stated that solids with equal cross-sections at every height have equal volumes. He compared the slices with a cube and a pyramid, found $\frac{16}{3}r^3$, and with it the volume of the sphere.
- **Pappus, 4th century.** He stated the theorem on solids of revolution used above.
- **Piero della Francesca, 15th century.** He found the volume of the two cylinders again, without knowing of Archimedes' work.
- **Johannes Kepler, 1615.** In a book on measuring wine barrels he computed many new solids of revolution, among them apple and lemon shapes, from thin pieces.
- **Bonaventura Cavalieri, 1635.** His geometry of indivisibles compared solids through all their slices at once.

The calculus of Newton and Leibniz turned these separate tricks into one rule: find $A(x)$ and integrate. For the area side of the same story, see [Archimedes and the parabola](article:area-between-curves#archimedes).`,
            T`**Archimedes di Yunani dan kemudian Liu Hui serta Zu Geng di Tiongkok membandingkan benda irisan demi irisan, jauh sebelum ada lambang integral.**

- **Archimedes, abad ke-3 SM.** Dalam The Method ia menemukan volume bagian bersama dua tabung yang bersilang. Naskahnya hilang berabad-abad dan ditemukan kembali pada 1906.
- **Liu Hui, abad ke-3.** Ia menunjukkan bahwa kaidah Tiongkok lama untuk bola itu salah, membangun benda bersama dua tabung, yang disebutnya tutup kotak ganda, dan melihat bahwa bola adalah $\frac{\pi}{4}$ darinya. Ia tidak dapat mencari volumenya dan menyerahkan pertanyaan itu kepada orang lain.
- **Zu Geng, abad ke-5 sampai ke-6.** Putra Zu Chongzhi ini menyatakan bahwa benda dengan penampang yang sama di setiap ketinggian bervolume sama. Ia membandingkan irisannya dengan kubus dan limas, mendapat $\frac{16}{3}r^3$, dan dengan itu volume bola.
- **Pappus, abad ke-4.** Ia menyatakan teorema benda putar yang dipakai di atas.
- **Piero della Francesca, abad ke-15.** Ia menemukan lagi volume kedua tabung itu, tanpa mengetahui karya Archimedes.
- **Johannes Kepler, 1615.** Dalam buku tentang mengukur tong anggur ia menghitung banyak benda putar baru, di antaranya bentuk apel dan lemon, dari keping-keping tipis.
- **Bonaventura Cavalieri, 1635.** Geometri indivisibel karyanya membandingkan benda lewat semua irisannya sekaligus.

Kalkulus Newton dan Leibniz mengubah berbagai siasat terpisah ini menjadi satu aturan: cari $A(x)$ lalu integralkan. Untuk sisi luas dari cerita yang sama, lihat [Archimedes dan parabola](article:area-between-curves#archimedes).`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- code */
    {
      id: 'volumes-in-code',
      heading: L('How do you compute a volume with code?', 'Bagaimana menghitung volume dengan kode?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Write the area of the cross-section as a function and add it up along the axis, with slabs or with Simpson's rule.** The Python program gives one integrator three area functions: squares on the disk, the washer of Example 7 and the torus. The numbers on the right are the exact values.`,
            T`**Tulis luas penampang sebagai fungsi lalu jumlahkan sepanjang sumbu, dengan lempeng atau dengan kaidah Simpson.** Program Python memberi satu pengintegral tiga fungsi luas: persegi di atas cakram, cincin Contoh 7, dan torus. Angka di sebelah kanan adalah nilai eksaknya.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('One integrator, three solids', 'Satu pengintegral, tiga benda'),
          code: `import math

def simpson(area, a, b, n=200):
    step = (b - a) / n
    total = area(a) + area(b)
    for i in range(1, n):
        total += (4 if i % 2 else 2) * area(a + i * step)
    return total * step / 3

def squares(x):                      # disk of radius 2, square sections
    side = 2 * math.sqrt(4 - x * x)
    return side * side

def washer(x):                       # y = x^2 .. y = x, turned about y = 2
    return math.pi * ((2 - x * x) ** 2 - (2 - x) ** 2)

def torus(y):                        # tube radius 1, center distance 3
    half = math.sqrt(max(0.0, 1 - y * y))
    return math.pi * ((3 + half) ** 2 - (3 - half) ** 2)

print(f"squares: {simpson(squares, -2, 2):.6f} {128 / 3:.6f}")
print(f"washer:  {simpson(washer, 0, 1):.6f} {8 * math.pi / 15:.6f}")
print(f"torus:   {simpson(torus, -1, 1, 20000):.4f} {6 * math.pi ** 2:.4f}")
# squares: 42.666667 42.666667
# washer:  1.675516 1.675516
# torus:   59.2176 59.2176`,
        },
        {
          kind: 'text',
          text: L(
            T`The torus needs many more steps than the others: its area function has a vertical tangent at both ends, where Simpson's rule loses its usual speed. The JavaScript program adds washers for Example 7, taking each at its middle.`,
            T`Torus memerlukan langkah yang jauh lebih banyak daripada yang lain: fungsi luasnya bergaris singgung tegak di kedua ujung, tempat kaidah Simpson kehilangan kecepatannya. Program JavaScript menjumlahkan cincin untuk Contoh 7, masing-masing diambil di tengahnya.`,
          ),
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('Washers about the line y = 2', 'Cincin mengelilingi garis y = 2'),
          code: `const outer = (x) => 2 - x * x
const inner = (x) => 2 - x

function washers(n) {
  const width = 1 / n
  let volume = 0
  for (let i = 0; i < n; i++) {
    const mid = (i + 0.5) * width
    volume += Math.PI * (outer(mid) ** 2 - inner(mid) ** 2) * width
  }
  return volume
}

for (const n of [1, 10, 100]) console.log('n = ' + n + ': ' + washers(n).toFixed(6))
console.log('exact: ' + ((8 * Math.PI) / 15).toFixed(6))
// n = 1: 2.552544
// n = 10: 1.683379
// n = 100: 1.675595
// exact: 1.675516`,
        },
        {
          kind: 'text',
          text: L(
            T`The C++ program slabs the crossed cylinders of radius $3$. The error goes from $4.5$ with four slabs to $1.125$ with eight: a quarter, as before.`,
            T`Program C++ membagi tabung bersilang berjari-jari $3$ menjadi lempeng. Galatnya turun dari $4{,}5$ dengan empat lempeng menjadi $1{,}125$ dengan delapan: seperempatnya, seperti sebelumnya.`,
          ),
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('Square slabs of two crossed cylinders', 'Lempeng persegi dari dua tabung bersilang'),
          code: `#include <cstdio>
using namespace std;

// two cylinders of radius r crossing at right angles
double crossed(double r, int n) {
    double w = 2 * r / n;
    double volume = 0;
    for (int i = 0; i < n; i++) {
        double z = -r + (i + 0.5) * w;
        double square = 4 * (r * r - z * z);
        volume += square * w;
    }
    return volume;
}

int main() {
    printf("4 slabs: %.4f\\n", crossed(3, 4));
    printf("8 slabs: %.4f\\n", crossed(3, 8));
    printf("100 slabs: %.4f\\n", crossed(3, 100));
    printf("exact: %.4f\\n", 16.0 * 3 * 3 * 3 / 3);
    return 0;
}
/* output:
4 slabs: 148.5000
8 slabs: 145.1250
100 slabs: 144.0072
exact: 144.0000
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What mistakes happen with disks, washers and slices?', 'Kesalahan apa yang sering terjadi pada cakram, cincin, dan irisan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Almost every wrong volume comes from a wrong radius, a wrong variable or a missing square.**

| Mistake | Correct |
|---|---|
| ❌ Washer area $\pi(R-r)^2$ | Outer disk minus inner disk: $\pi\left(R^2-r^2\right)$. |
| ❌ Using the curve's $y$ as the radius about the line $y=2$ | The radius is the distance to the axis, here $2-y$. |
| ❌ Integrating $\pi R$ instead of $\pi R^2$ | A disk's area has the radius squared. |
| ❌ Slicing about the $y$ axis with $dx$ and disks | Disks are perpendicular to the axis, so a vertical axis needs $dy$ and $x$ written in terms of $y$. |
| ❌ Using the side $s$ as the diameter and then writing $\pi s^2$ | A semicircle of diameter $s$ has area $\frac{\pi}{8}s^2$. |
| ❌ Taking half the width of a disk base as the side of the square | The side reaches across the whole base: $2\sqrt{4-x^2}$ in Example 1. |
| ❌ Forgetting $\pi$ for a solid of revolution | Its slices are circles; but a solid with square slices has no $\pi$. |
| ❌ Taking the limits from the radius | The limits are the first and last slice along the axis. |`,
            T`**Hampir semua volume yang salah berasal dari jari-jari yang salah, peubah yang salah, atau kuadrat yang terlupa.**

| Kesalahan | Yang benar |
|---|---|
| ❌ Luas cincin $\pi(R-r)^2$ | Cakram luar dikurangi cakram dalam: $\pi\left(R^2-r^2\right)$. |
| ❌ Memakai $y$ kurva sebagai jari-jari terhadap garis $y=2$ | Jari-jari adalah jarak ke sumbu, di sini $2-y$. |
| ❌ Mengintegralkan $\pi R$ dan bukan $\pi R^2$ | Luas cakram memakai jari-jari kuadrat. |
| ❌ Mengiris terhadap sumbu $y$ dengan $dx$ dan cakram | Cakram tegak lurus sumbu, jadi sumbu tegak memerlukan $dy$ dan $x$ yang dinyatakan dalam $y$. |
| ❌ Memakai sisi $s$ sebagai diameter lalu menulis $\pi s^2$ | Setengah lingkaran berdiameter $s$ luasnya $\frac{\pi}{8}s^2$. |
| ❌ Mengambil setengah lebar alas cakram sebagai sisi persegi | Sisi membentang selebar seluruh alas: $2\sqrt{4-x^2}$ pada Contoh 1. |
| ❌ Lupa $\pi$ pada benda putar | Irisannya lingkaran; tetapi benda beririsan persegi tidak memuat $\pi$. |
| ❌ Mengambil batas dari jari-jari | Batasnya adalah irisan pertama dan terakhir sepanjang sumbu. |`,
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
            'Draw one slice before you write the integral. When an answer misses, open a hint and have another go.',
            'Gambar satu irisan sebelum menulis integralnya. Jika jawabannya meleset, buka petunjuknya lalu coba lagi.',
          ),
        },
        {
          kind: 'activity',
          title: L('Disks about the x axis', 'Cakram mengelilingi sumbu x'),
          step: {
            kind: 'math',
            id: 'p1',
            hints: [L(T`The slice at $x$ is a disk with radius $\sqrt x$.`, T`Irisan di $x$ adalah cakram berjari-jari $\sqrt x$.`), L(T`The area is $\pi x$, and the limits are $0$ and $6$.`, T`Luasnya $\pi x$, dan batasnya $0$ dan $6$.`)],
            explain: L(T`$V=\pi\int_0^6x\,dx=18\pi\approx56.549$.`, T`$V=\pi\int_0^6x\,dx=18\pi\approx56{,}549$.`),
            prompt: L(T`The region under $y=\sqrt x$ for $0\le x\le6$ turns about the $x$ axis. Find the volume.`, T`Daerah di bawah $y=\sqrt x$ untuk $0\le x\le6$ diputar mengelilingi sumbu $x$. Carilah volumenya.`),
            given: String.raw`y=\sqrt x,\quad 0\le x\le6`,
            blanks: [{ label: 'V =', answer: 56.5487, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('A first washer', 'Cincin pertama'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`The curves meet at $x=0$ and $x=2$; on that stretch the line is farther from the $x$ axis.`, T`Kedua kurva bertemu di $x=0$ dan $x=2$; pada bagian itu garis lebih jauh dari sumbu $x$.`), L(T`$R=2x$ and $r=x^2$, so integrate $\pi\left(4x^2-x^4\right)$.`, T`$R=2x$ dan $r=x^2$, jadi integralkan $\pi\left(4x^2-x^4\right)$.`)],
            explain: L(T`$V=\pi\int_0^2\left(4x^2-x^4\right)dx=\pi\left(\frac{32}{3}-\frac{32}{5}\right)=\frac{64\pi}{15}\approx13.404$.`, T`$V=\pi\int_0^2\left(4x^2-x^4\right)dx=\pi\left(\frac{32}{3}-\frac{32}{5}\right)=\frac{64\pi}{15}\approx13{,}404$.`),
            prompt: L(T`The region between $y=2x$ and $y=x^2$ turns about the $x$ axis. Find the volume.`, T`Daerah di antara $y=2x$ dan $y=x^2$ diputar mengelilingi sumbu $x$. Carilah volumenya.`),
            given: String.raw`y=2x,\quad y=x^2`,
            blanks: [{ label: 'V =', answer: 13.4041, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('Squares on a bigger disk', 'Persegi di atas cakram yang lebih besar'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`The side of the square at $x$ is $2\sqrt{9-x^2}$.`, T`Sisi persegi di $x$ adalah $2\sqrt{9-x^2}$.`), L(T`Integrate $36-4x^2$ from $-3$ to $3$.`, T`Integralkan $36-4x^2$ dari $-3$ sampai $3$.`)],
            explain: L(T`$V=\int_{-3}^{3}\left(36-4x^2\right)dx=216-72=144$. It is the same number as for the crossed cylinders of radius $3$: their slices are the same squares.`, T`$V=\int_{-3}^{3}\left(36-4x^2\right)dx=216-72=144$. Bilangannya sama dengan tabung bersilang berjari-jari $3$: irisannya persegi yang sama.`),
            prompt: L(T`The base is the disk $x^2+y^2\le9$ and the slices perpendicular to the $x$ axis are squares. Find the volume.`, T`Alasnya cakram $x^2+y^2\le9$ dan irisan yang tegak lurus sumbu $x$ berupa persegi. Carilah volumenya.`),
            given: String.raw`x^2+y^2\le9`,
            blanks: [{ label: 'V =', answer: 144, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('An axis below the region', 'Sumbu di bawah daerah'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`Both radii are measured from $y=-1$.`, T`Kedua jari-jari diukur dari $y=-1$.`), L(T`$R=x^2+1$ and $r=1$.`, T`$R=x^2+1$ dan $r=1$.`)],
            explain: L(T`$V=\pi\int_0^1\left(x^4+2x^2\right)dx=\pi\left(\frac15+\frac23\right)=\frac{13\pi}{15}\approx2.723$.`, T`$V=\pi\int_0^1\left(x^4+2x^2\right)dx=\pi\left(\frac15+\frac23\right)=\frac{13\pi}{15}\approx2{,}723$.`),
            prompt: L(T`The region under $y=x^2$ for $0\le x\le1$ turns about the line $y=-1$. Find the volume.`, T`Daerah di bawah $y=x^2$ untuk $0\le x\le1$ diputar mengelilingi garis $y=-1$. Carilah volumenya.`),
            given: String.raw`y=x^2,\quad 0\le x\le1,\quad y=-1`,
            blanks: [{ label: 'V =', answer: 2.7227, tol: 0.005 }],
          },
        },
        {
          kind: 'activity',
          title: L('A doughnut', 'Sebuah donat'),
          step: {
            kind: 'math',
            id: 'p5',
            hints: [L(T`Use $2\pi^2a^2b$ with the tube radius $a$ and the center distance $b$.`, T`Pakai $2\pi^2a^2b$ dengan jari-jari pipa $a$ dan jarak pusat $b$.`), L(T`Here $a=2$ and $b=5$.`, T`Di sini $a=2$ dan $b=5$.`)],
            explain: L(T`$V=2\pi^2\cdot4\cdot5=40\pi^2\approx394.784$.`, T`$V=2\pi^2\cdot4\cdot5=40\pi^2\approx394{,}784$.`),
            prompt: L(T`A disk of radius $2$ turns about a line at distance $5$ from its center. Find the volume of the torus.`, T`Cakram berjari-jari $2$ diputar mengelilingi garis berjarak $5$ dari pusatnya. Carilah volume torusnya.`),
            given: String.raw`a=2,\quad b=5`,
            blanks: [{ label: 'V =', answer: 394.784, tol: 0.05 }],
          },
        },
        {
          kind: 'activity',
          title: L('True or false', 'Benar atau salah'),
          step: {
            kind: 'judge',
            id: 'p6',
            prompt: L('Decide whether each statement is True or False.', 'Tentukan tiap pernyataan Benar atau Salah.'),
            statements: [
              L(T`The area of a washer is $\pi(R-r)^2$.`, T`Luas sebuah cincin adalah $\pi(R-r)^2$.`),
              L(T`For a solid of revolution about the $y$ axis, disks are integrated with respect to $y$.`, T`Untuk benda putar mengelilingi sumbu $y$, cakram diintegralkan terhadap $y$.`),
              L(T`A semicircle with diameter $s$ has area $\frac{\pi}{8}s^2$.`, T`Setengah lingkaran berdiameter $s$ berluas $\frac{\pi}{8}s^2$.`),
              L(T`Twisting a column of square slices changes its volume.`, T`Memuntir tiang beririsan persegi mengubah volumenya.`),
              L(T`The solid inside two crossed cylinders of radius $r$ has volume $\frac{16}{3}r^3$.`, T`Benda di dalam dua tabung bersilang berjari-jari $r$ bervolume $\frac{16}{3}r^3$.`),
            ],
            answer: [false, true, true, false, true],
            explain: L(
              T`A washer is $\pi\left(R^2-r^2\right)$. Disks are perpendicular to the axis, so about the $y$ axis they stack along $y$. Half of $\pi\left(\frac s2\right)^2$ is $\frac{\pi}{8}s^2$. Twisting keeps every slice area, so the volume stays. The crossed cylinders have square slices.`,
              T`Cincin berluas $\pi\left(R^2-r^2\right)$. Cakram tegak lurus sumbu, sehingga terhadap sumbu $y$ tersusun sepanjang $y$. Separuh dari $\pi\left(\frac s2\right)^2$ adalah $\frac{\pi}{8}s^2$. Memuntir mempertahankan luas setiap irisan, sehingga volumenya tetap. Tabung bersilang beririsan persegi.`,
            ),
            hint: L(T`For each one, picture a single slice and write its area.`, T`Untuk tiap pernyataan, bayangkan satu irisan dan tulis luasnya.`),
          },
        },
        {
          kind: 'activity',
          title: L('Pick the integral', 'Pilih integralnya'),
          step: {
            kind: 'quiz',
            id: 'p7',
            prompt: L(T`The region between $y=x$ and $y=x^2$ turns about the line $y=1$. Which integral gives the volume?`, T`Daerah di antara $y=x$ dan $y=x^2$ diputar mengelilingi garis $y=1$. Integral mana yang memberi volumenya?`),
            options: [
              L(T`$\pi\int_0^1\left[(1-x^2)^2-(1-x)^2\right]dx$`, T`$\pi\int_0^1\left[(1-x^2)^2-(1-x)^2\right]dx$`),
              L(T`$\pi\int_0^1\left[(1-x)^2-(1-x^2)^2\right]dx$`, T`$\pi\int_0^1\left[(1-x)^2-(1-x^2)^2\right]dx$`),
              L(T`$\pi\int_0^1\left(x-x^2\right)^2dx$`, T`$\pi\int_0^1\left(x-x^2\right)^2dx$`),
              L(T`$\pi\int_0^1\left(x^2-x^4\right)dx$`, T`$\pi\int_0^1\left(x^2-x^4\right)dx$`),
            ],
            answer: 0,
            explain: L(T`From $y=1$ the parabola is farther away, so $R=1-x^2$ and $r=1-x$.`, T`Dari $y=1$ parabola lebih jauh, sehingga $R=1-x^2$ dan $r=1-x$.`),
            hint: L(T`Ask which of the two curves is farther from the line $y=1$.`, T`Tanyakan kurva mana yang lebih jauh dari garis $y=1$.`),
          },
        },
      ],
    },

    /* ----------------------------------------------------------------------------- summary */
    {
      id: 'summary',
      heading: L('Summary', 'Ringkasan'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A volume is the integral of the area of its cross-sections; the whole skill is to choose the slices and write their area.**

| Solid | Slice | Volume |
|---|---|---|
| any solid | area $A(x)$ | $\int_a^bA\,dx$ |
| shapes on a base | $k\,s^2$ | $k\int_a^bs^2\,dx$ |
| revolution, no hole | disk | $\pi\int_a^bR^2\,dx$ |
| revolution with a hole | washer | $\pi\int_a^b(R^2-r^2)\,dx$ |
| wedge | rectangle | $\frac23r^3\tan\theta$ |
| two crossed cylinders | square | $\frac{16}{3}r^3$ |
| torus | ring | $2\pi^2a^2b$ |

Some solids of revolution are awkward to slice across the axis. Slicing them parallel to the axis, into thin cylindrical shells, is the [shell method](article:volumes-using-cylindrical-shells).`,
            T`**Volume adalah integral luas penampangnya; seluruh keterampilannya adalah memilih irisan dan menuliskan luasnya.**

| Benda | Irisan | Volume |
|---|---|---|
| benda apa pun | luas $A(x)$ | $\int_a^bA\,dx$ |
| bangun di atas alas | $k\,s^2$ | $k\int_a^bs^2\,dx$ |
| benda putar tanpa lubang | cakram | $\pi\int_a^bR^2\,dx$ |
| benda putar berlubang | cincin | $\pi\int_a^b(R^2-r^2)\,dx$ |
| baji | persegi panjang | $\frac23r^3\tan\theta$ |
| dua tabung bersilang | persegi | $\frac{16}{3}r^3$ |
| torus | cincin | $2\pi^2a^2b$ |

Sebagian benda putar sulit diiris melintang sumbu. Mengirisnya sejajar sumbu, menjadi kulit tabung yang tipis, adalah [metode kulit silinder](article:volumes-using-cylindrical-shells).`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Cross-section', 'Penampang'), definition: L('The flat region in which a plane cuts a solid.', 'Daerah datar tempat sebuah bidang memotong benda.') },
    { term: L('Method of slicing', 'Metode irisan'), definition: L('Finding a volume as the integral of the areas of parallel cross-sections.', 'Mencari volume sebagai integral luas penampang-penampang sejajar.') },
    { term: L('Slab', 'Lempeng'), definition: L('A thin slice of a solid, whose volume is about the area of its cross-section times its thickness.', 'Irisan tipis sebuah benda, yang volumenya sekitar luas penampang dikali tebalnya.') },
    { term: L('Solid of revolution', 'Benda putar'), definition: L('The solid swept out when a plane region turns about a line in its plane.', 'Benda yang terbentuk ketika daerah datar diputar mengelilingi sebuah garis di bidangnya.') },
    { term: L('Axis of revolution', 'Sumbu putar'), definition: L('The line about which a region turns; radii are measured from it.', 'Garis tempat daerah diputar; jari-jari diukur darinya.') },
    { term: L('Disk method', 'Metode cakram'), definition: L('Integrating pi times the radius squared along the axis, for a solid with no hole.', 'Mengintegralkan pi kali jari-jari kuadrat sepanjang sumbu, untuk benda tanpa lubang.') },
    { term: L('Washer method', 'Metode cincin'), definition: L('Integrating the area of rings, pi times the outer radius squared minus the inner radius squared.', 'Mengintegralkan luas cincin, pi kali jari-jari luar kuadrat dikurangi jari-jari dalam kuadrat.') },
    { term: L('Torus', 'Torus'), definition: L('The doughnut shape swept out by a circle turning about a line that does not cross it.', 'Bentuk donat yang disapu lingkaran yang diputar mengelilingi garis yang tidak memotongnya.') },
    { term: L('Steinmetz solid', 'Benda Steinmetz'), definition: L('The solid common to two or more cylinders of equal radius whose axes cross at right angles.', 'Benda bersama dari dua tabung atau lebih berjari-jari sama yang sumbunya berpotongan tegak lurus.') },
  ],

  howTo: [
    {
      name: L('How to find a volume using cross-sections', 'Cara mencari volume dengan irisan penampang'),
      description: L('Five steps from a picture to a number.', 'Lima langkah dari gambar menjadi bilangan.'),
      steps: [
        { name: L('Sketch one slice', 'Gambar satu irisan'), text: L('Draw the solid or the region with its axis, and one slice perpendicular to the direction you integrate.', 'Gambar benda atau daerah beserta sumbunya, dan satu irisan yang tegak lurus arah integrasi.') },
        { name: L('Choose the variable', 'Pilih peubahnya'), text: L('Use x if the slices stack along the x axis and y if they stack along the y axis.', 'Pakai x bila irisan tersusun sepanjang sumbu x dan y bila tersusun sepanjang sumbu y.') },
        { name: L('Write the area of the slice', 'Tulis luas irisan'), text: L('Use k times the side squared for shapes on a base, or pi times the radius squared for disks and washers.', 'Pakai k kali sisi kuadrat untuk bangun di atas alas, atau pi kali jari-jari kuadrat untuk cakram dan cincin.') },
        { name: L('Find the limits', 'Cari batasnya'), text: L('Take the first and last slice, often the points where two boundary curves meet.', 'Ambil irisan pertama dan terakhir, sering kali titik tempat dua kurva batas bertemu.') },
        { name: L('Integrate and check', 'Integralkan dan periksa'), text: L('Evaluate the integral and compare it with a simple solid that holds it, such as a box or a cylinder.', 'Hitung integralnya dan bandingkan dengan benda sederhana yang memuatnya, seperti balok atau tabung.') },
      ],
    },
  ],

  faq: [
    {
      q: L('When do I use the disk method and when the washer method?', 'Kapan memakai metode cakram dan kapan metode cincin?'),
      a: L(
        'Look at one slice. If the region touches the axis of revolution there, the slice is a full disk. If there is a gap between the region and the axis, the slice is a ring, and you subtract the inner disk from the outer one.',
        'Lihat satu irisan. Jika daerah menempel pada sumbu putar di sana, irisannya cakram penuh. Jika ada celah antara daerah dan sumbu, irisannya cincin, dan cakram dalam dikurangkan dari cakram luar.',
      ),
    },
    {
      q: L('Do I integrate with respect to x or to y?', 'Apakah saya mengintegralkan terhadap x atau y?'),
      a: L(
        'For disks and washers the slices are perpendicular to the axis of revolution. A horizontal axis gives dx and a vertical axis gives dy. For a solid on a base, follow the direction in which the problem says the cross-sections are perpendicular.',
        'Untuk cakram dan cincin, irisannya tegak lurus sumbu putar. Sumbu mendatar memberi dx dan sumbu tegak memberi dy. Untuk benda di atas alas, ikuti arah yang disebut soal sebagai tegak lurus penampang.',
      ),
    },
    {
      q: L('Can the cross-sections be any shape?', 'Bolehkah penampangnya berbentuk apa saja?'),
      a: L(
        'Yes. The method of slicing only needs the area of each cross-section as a function of one variable. Squares, triangles, semicircles, rings and rectangles are common because their areas are easy to write, but any area that you can compute will do.',
        'Boleh. Metode irisan hanya memerlukan luas tiap penampang sebagai fungsi satu peubah. Persegi, segitiga, setengah lingkaran, cincin, dan persegi panjang sering dipakai karena luasnya mudah ditulis, tetapi luas apa pun yang dapat dihitung boleh.',
      ),
    },
    {
      q: L('What if the axis of revolution cuts through the region?', 'Bagaimana jika sumbu putar memotong daerahnya?'),
      a: L(
        'Then the two parts sweep through the same space and must not be counted twice. At each slice take the larger of the two distances from the axis as the outer radius, and use a radius of zero inside if the region reaches the axis.',
        'Maka kedua bagian menyapu ruang yang sama dan tidak boleh dihitung dua kali. Pada tiap irisan ambil jarak terbesar dari sumbu sebagai jari-jari luar, dan pakai jari-jari dalam nol bila daerahnya sampai ke sumbu.',
      ),
    },
    {
      q: L('Why does a volume by slicing not depend on the shape of the sides?', 'Mengapa volume dari irisan tidak bergantung pada bentuk sisi benda?'),
      a: L(
        'The integral only sees the area of each cross-section. Sliding or turning a slice in its own plane keeps its area, so a leaning or twisted solid has the same volume as a straight one with the same areas at every height.',
        'Integral hanya melihat luas tiap penampang. Menggeser atau memutar irisan di bidangnya sendiri mempertahankan luasnya, sehingga benda miring atau terpuntir bervolume sama dengan benda tegak yang luas penampangnya sama di setiap ketinggian.',
      ),
    },
    {
      q: L('How can I check a volume answer quickly?', 'Bagaimana memeriksa jawaban volume dengan cepat?'),
      a: L(
        'Compare it with a box or cylinder that holds the solid, since the answer must be smaller. Then add a few dozen thin slabs with a short program, each taken at its middle. The sum should agree with your answer to two or three digits.',
        'Bandingkan dengan balok atau tabung yang memuat bendanya, karena jawabannya harus lebih kecil. Lalu jumlahkan beberapa puluh lempeng tipis dengan program pendek, masing-masing diambil di tengahnya. Jumlahnya akan cocok dengan jawabanmu sampai dua atau tiga angka.',
      ),
    },
  ],

  references: [
    { title: "Thomas' Calculus: Early Transcendentals in SI Units (15th ed.), Section 6.1: Volumes Using Cross-Sections", author: 'Joel Hass, Christopher Heil, Maurice D. Weir et al.', year: 2023, source: 'Pearson' },
    { title: 'Calculus Volume 1, Section 6.2: Determining volumes by slicing', author: 'Gilbert Strang, Edwin Herman et al.', year: 2016, source: 'openstax.org' },
    { title: 'A History of Mathematics: An Introduction (3rd ed.), Chapter 7: Ancient and Medieval China', author: 'Victor J. Katz', year: 2008, source: 'Pearson' },
    { title: 'A History of Mathematics (3rd ed.), chapters on Archimedes of Syracuse and on the precursors of the calculus', author: 'Carl B. Boyer, Uta C. Merzbach', year: 2011, source: 'Wiley' },
  ],

  related: ['area-between-curves', 'definite-integral', 'pyramid', 'sphere'],
}
