import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './volumes-using-cylindrical-shells.meta'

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
    T`**The shell method finds the volume of a solid of revolution by adding thin tubes: $V=\int_a^b2\pi r\,h\,dx$, where $r$ is the shell radius and $h$ the shell height.** Draw a strip parallel to the axis of revolution. Its distance from the axis is $r$, its length is $h$, and turning it sweeps a cylindrical shell of volume about $2\pi r\,h\,\Delta x$.`,
    T`**Metode kulit silinder mencari volume benda putar dengan menjumlahkan tabung-tabung tipis: $V=\int_a^b2\pi r\,h\,dx$, dengan $r$ jari-jari kulit dan $h$ tinggi kulit.** Gambar sebuah pias yang sejajar sumbu putar. Jaraknya ke sumbu adalah $r$, panjangnya $h$, dan bila diputar ia menyapu kulit silinder bervolume sekitar $2\pi r\,h\,\Delta x$.`,
  ),

  keyPoints: [
    L(
      T`A thin shell unrolls into an almost flat slab: length $2\pi r$, height $h$, thickness $\Delta x$.`,
      T`Kulit tipis dapat dibuka menjadi lempeng yang hampir datar: panjang $2\pi r$, tinggi $h$, tebal $\Delta x$.`,
    ),
    L(
      T`Shell strips are parallel to the axis of revolution; a vertical axis uses $dx$ and a horizontal axis uses $dy$.`,
      T`Pias kulit sejajar sumbu putar; sumbu tegak memakai $dx$ dan sumbu mendatar memakai $dy$.`,
    ),
    L(
      T`The radius is the distance to the axis: about the line $x=-1$ it is $x+1$, about $x=5$ it is $5-x$.`,
      T`Jari-jari adalah jarak ke sumbu: terhadap garis $x=-1$ besarnya $x+1$, terhadap $x=5$ besarnya $5-x$.`,
    ),
    L(
      T`Shells and washers always give the same volume, so choose the one whose integral is easier to write.`,
      T`Metode kulit dan metode cincin selalu memberi volume yang sama, jadi pilih yang integralnya lebih mudah ditulis.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- the method */
    {
      id: 'shell-method',
      heading: L('What is the shell method?', 'Apa itu metode kulit silinder?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The shell method cuts a solid of revolution into thin tubes that share the axis, one inside the other, and adds their volumes with an integral.** It is the second way to measure such solids, next to [disks and washers](article:volumes-using-cross-sections#washer-method), which slice across the axis.

**Example 1.** The region between $y=3x-x^2$ and the $x$ axis, for $0\le x\le3$, turns about the line $x=-1$. Washers would need the left and right edge of the parabola as functions of $y$. Shells need only the parabola as it is. A vertical strip at $x$ has height $h=3x-x^2$ and lies $r=x+1$ from the axis, so
$$V=\int_0^32\pi(x+1)\left(3x-x^2\right)dx$$
$$=2\pi\int_0^3\left(3x+2x^2-x^3\right)dx$$
$$=2\pi\cdot\frac{45}{4}=\frac{45\pi}{2}\approx70.686.$$

| Step | What to do |
|---|---|
| 1 | Draw the region, the axis and one strip parallel to the axis |
| 2 | Write the radius: the distance from the strip to the axis |
| 3 | Write the height: the length of the strip |
| 4 | Integrate $2\pi rh$ across the region |

In the widget, add shells one by one and open any of them.`,
            T`**Metode kulit silinder memotong benda putar menjadi tabung-tabung tipis yang bersumbu sama, satu di dalam yang lain, lalu menjumlahkan volumenya dengan integral.** Ini cara kedua mengukur benda seperti itu, di samping [metode cakram dan cincin](article:volumes-using-cross-sections#washer-method) yang mengiris melintang sumbu.

**Contoh 1.** Daerah di antara $y=3x-x^2$ dan sumbu $x$, untuk $0\le x\le3$, diputar mengelilingi garis $x=-1$. Metode cincin memerlukan tepi kiri dan kanan parabola sebagai fungsi $y$. Metode kulit cukup memakai parabolanya apa adanya. Pias tegak di $x$ tingginya $h=3x-x^2$ dan berjarak $r=x+1$ dari sumbu, sehingga
$$V=\int_0^32\pi(x+1)\left(3x-x^2\right)dx$$
$$=2\pi\int_0^3\left(3x+2x^2-x^3\right)dx$$
$$=2\pi\cdot\frac{45}{4}=\frac{45\pi}{2}\approx70{,}686.$$

| Langkah | Yang dilakukan |
|---|---|
| 1 | Gambar daerah, sumbu, dan satu pias sejajar sumbu |
| 2 | Tulis jari-jari: jarak pias ke sumbu |
| 3 | Tulis tinggi: panjang pias |
| 4 | Integralkan $2\pi rh$ melintasi daerah |

Pada widget, tambahkan kulit satu per satu dan buka salah satunya.`,
          ),
        },
        { kind: 'widget', name: 'shbuild' },
        {
          kind: 'text',
          text: L(
            T`For Example 1, $3$ shells add up to $74.613$, $6$ shells to $71.668$ and $12$ shells to $70.931$. The exact value is $70.686$, so each doubling divides the error by about $4$.`,
            T`Untuk Contoh 1, $3$ kulit berjumlah $74{,}613$, $6$ kulit $71{,}668$, dan $12$ kulit $70{,}931$. Nilai eksaknya $70{,}686$, jadi setiap penggandaan membagi galat kira-kira dengan $4$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- 2 pi r h */
    {
      id: 'why-2-pi-r-h',
      heading: L('Why is the volume of a thin shell 2πrh times its thickness?', 'Mengapa volume kulit tipis sama dengan 2πrh kali tebalnya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A shell is a large cylinder with a smaller one removed, and the difference factors into circumference times height times thickness.** Let the outer radius be $R$, the inner radius $r_0$ and the height $h$. It is a [hollow cylinder](article:cylinder#hollow-cylinder):
$$\pi R^2h-\pi r_0^2h=\pi(R+r_0)(R-r_0)\,h$$
$$=2\pi\cdot\frac{R+r_0}{2}\cdot h\cdot(R-r_0).$$

Here $\frac{R+r_0}{2}$ is the mean radius $r$ and $R-r_0$ is the thickness $\Delta x$. So the volume is exactly $2\pi r\,h\,\Delta x$, not just roughly. For $r_0=2$, $R=2.1$ and $h=5$ both sides give $2.05\pi\approx6.440$.

**Picture it unrolled.** Cut the tube along one side and flatten it. It becomes a slab whose length is the [circumference](article:circles#pi-circumference) $2\pi r$, whose height is $h$ and whose thickness is $\Delta x$. Adding the shells gives a Riemann sum, and its limit is the [definite integral](article:definite-integral)
$$V=\int_a^b2\pi\,r(x)\,h(x)\,dx.$$

The approximation enters only through the height, which changes a little across the strip.`,
            T`**Kulit adalah tabung besar yang dikurangi tabung kecil, dan selisihnya dapat difaktorkan menjadi keliling kali tinggi kali tebal.** Misalkan jari-jari luar $R$, jari-jari dalam $r_0$, dan tingginya $h$. Bentuknya [tabung berongga](article:cylinder#hollow-cylinder):
$$\pi R^2h-\pi r_0^2h=\pi(R+r_0)(R-r_0)\,h$$
$$=2\pi\cdot\frac{R+r_0}{2}\cdot h\cdot(R-r_0).$$

Di sini $\frac{R+r_0}{2}$ adalah jari-jari rata-rata $r$ dan $R-r_0$ adalah tebal $\Delta x$. Jadi volumenya tepat $2\pi r\,h\,\Delta x$, bukan sekadar kira-kira. Untuk $r_0=2$, $R=2{,}1$, dan $h=5$ kedua ruas memberi $2{,}05\pi\approx6{,}440$.

**Bayangkan dibuka.** Potong tabung itu di satu sisi lalu ratakan. Ia menjadi lempeng yang panjangnya [keliling](article:circles#pi-circumference) $2\pi r$, tingginya $h$, dan tebalnya $\Delta x$. Menjumlahkan semua kulit memberi jumlah Riemann, dan limitnya adalah [integral tentu](article:definite-integral)
$$V=\int_a^b2\pi\,r(x)\,h(x)\,dx.$$

Hampiran hanya masuk lewat tinggi, yang sedikit berubah di sepanjang lebar pias.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- vertical axes */
    {
      id: 'vertical-lines',
      heading: L('How do you use shells about any vertical line?', 'Bagaimana memakai metode kulit untuk garis tegak mana pun?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Keep vertical strips, measure the radius from the line $x=c$, and take the height as top minus bottom.** For a region between $y=f(x)$ above and $y=g(x)$ below, on $[a,b]$, with the axis not cutting it:

| Axis | Radius | Height |
|---|---|---|
| $y$ axis | $x$ | $f(x)-g(x)$ |
| $x=c$, left of the region | $x-c$ | $f(x)-g(x)$ |
| $x=c$, right of the region | $c-x$ | $f(x)-g(x)$ |

The height is the same difference used for the [area between curves](article:area-between-curves#the-formula).

**Example 2.** The region under $y=\sqrt x$ for $0\le x\le4$ turns about the $y$ axis:
$$V=2\pi\int_0^4x\sqrt x\,dx$$
$$=2\pi\cdot\frac{64}{5}=\frac{128\pi}{5}\approx80.425.$$

**Example 3.** The region between $y=x$ and $y=x^2$ turns about the $y$ axis:
$$V=2\pi\int_0^1x\left(x-x^2\right)dx=\frac{\pi}{6}.$$
About the line $x=2$ instead, only the radius changes, to $2-x$:
$$V=2\pi\int_0^1(2-x)\left(x-x^2\right)dx=\frac{\pi}{2}.$$`,
            T`**Tetap pakai pias tegak, ukur jari-jari dari garis $x=c$, dan ambil tinggi sebagai atas dikurangi bawah.** Untuk daerah di antara $y=f(x)$ di atas dan $y=g(x)$ di bawah, pada $[a,b]$, dengan sumbu yang tidak memotongnya:

| Sumbu | Jari-jari | Tinggi |
|---|---|---|
| sumbu $y$ | $x$ | $f(x)-g(x)$ |
| $x=c$, di kiri daerah | $x-c$ | $f(x)-g(x)$ |
| $x=c$, di kanan daerah | $c-x$ | $f(x)-g(x)$ |

Tingginya sama dengan selisih yang dipakai pada [luas daerah di antara dua kurva](article:area-between-curves#the-formula).

**Contoh 2.** Daerah di bawah $y=\sqrt x$ untuk $0\le x\le4$ diputar mengelilingi sumbu $y$:
$$V=2\pi\int_0^4x\sqrt x\,dx$$
$$=2\pi\cdot\frac{64}{5}=\frac{128\pi}{5}\approx80{,}425.$$

**Contoh 3.** Daerah di antara $y=x$ dan $y=x^2$ diputar mengelilingi sumbu $y$:
$$V=2\pi\int_0^1x\left(x-x^2\right)dx=\frac{\pi}{6}.$$
Bila terhadap garis $x=2$, hanya jari-jarinya yang berubah, menjadi $2-x$:
$$V=2\pi\int_0^1(2-x)\left(x-x^2\right)dx=\frac{\pi}{2}.$$`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- horizontal axes */
    {
      id: 'horizontal-axes',
      heading: L('What changes for a horizontal axis?', 'Apa yang berubah untuk sumbu mendatar?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Everything turns a quarter turn: the strips are horizontal, the variable is $y$, and the height of a shell is the right edge minus the left edge.**

**Example 4.** Turn the region under $y=\sqrt x$, $0\le x\le4$, about the $x$ axis. A horizontal strip at height $y$ runs from $x=y^2$ to $x=4$, so $r=y$ and $h=4-y^2$:
$$V=2\pi\int_0^2y\left(4-y^2\right)dy$$
$$=2\pi\cdot4=8\pi\approx25.133.$$
The [disk method](article:volumes-using-cross-sections#disk-method) gives the same $8\pi$ from $\pi\int_0^4x\,dx$.

**Example 5.** The same region about the line $y=2$, which lies above it. The radius becomes $2-y$:
$$V=2\pi\int_0^2(2-y)\left(4-y^2\right)dy$$
$$=\frac{40\pi}{3}\approx41.888.$$

A quick check: the volume equals the area of the region times the distance its center travels. The area is $\frac{16}{3}$ and the center is at height $\frac34$, so $2\pi\left(2-\frac34\right)\cdot\frac{16}{3}=\frac{40\pi}{3}$.`,
            T`**Semuanya berputar seperempat putaran: piasnya mendatar, peubahnya $y$, dan tinggi kulit adalah tepi kanan dikurangi tepi kiri.**

**Contoh 4.** Putar daerah di bawah $y=\sqrt x$, $0\le x\le4$, mengelilingi sumbu $x$. Pias mendatar di ketinggian $y$ membentang dari $x=y^2$ sampai $x=4$, jadi $r=y$ dan $h=4-y^2$:
$$V=2\pi\int_0^2y\left(4-y^2\right)dy$$
$$=2\pi\cdot4=8\pi\approx25{,}133.$$
[Metode cakram](article:volumes-using-cross-sections#disk-method) memberi $8\pi$ yang sama dari $\pi\int_0^4x\,dx$.

**Contoh 5.** Daerah yang sama terhadap garis $y=2$, yang berada di atasnya. Jari-jarinya menjadi $2-y$:
$$V=2\pi\int_0^2(2-y)\left(4-y^2\right)dy$$
$$=\frac{40\pi}{3}\approx41{,}888.$$

Periksa cepat: volume sama dengan luas daerah kali jarak yang ditempuh pusatnya. Luasnya $\frac{16}{3}$ dan pusatnya di ketinggian $\frac34$, jadi $2\pi\left(2-\frac34\right)\cdot\frac{16}{3}=\frac{40\pi}{3}$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- shells or washers */
    {
      id: 'shells-or-washers',
      heading: L('Shells or washers: which should you use?', 'Metode kulit atau cincin: mana yang dipakai?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Choose the strip that is easy to describe: parallel to the axis it makes a shell, perpendicular to the axis it makes a disk or washer.**

| Axis | Shells | Washers |
|---|---|---|
| horizontal | strips in $y$, $dy$ | strips in $x$, $dx$ |
| vertical | strips in $x$, $dx$ | strips in $y$, $dy$ |

Two warning signs point to shells:

- To use washers you would have to solve $y=f(x)$ for $x$, and that is hard or impossible.
- Washers would need two or more integrals because an edge of the strip changes from one curve to another.

**Example 6.** The region under $y=x^3+x$ for $0\le x\le1$ turns about the $y$ axis. Washers would need $x$ from the cubic. Shells are done in one line:
$$V=2\pi\int_0^1x\left(x^3+x\right)dx=\frac{16\pi}{15}\approx3.351.$$

In the widget, switch the method and watch the strip turn while the volume stays the same.`,
            T`**Pilih pias yang mudah digambarkan: bila sejajar sumbu hasilnya kulit, bila tegak lurus sumbu hasilnya cakram atau cincin.**

| Sumbu | Metode kulit | Metode cincin |
|---|---|---|
| mendatar | pias dalam $y$, $dy$ | pias dalam $x$, $dx$ |
| tegak | pias dalam $x$, $dx$ | pias dalam $y$, $dy$ |

Dua tanda yang mengarahkan ke metode kulit:

- Untuk memakai cincin kamu harus menyelesaikan $y=f(x)$ menjadi $x$, padahal itu sulit atau mustahil.
- Cincin memerlukan dua integral atau lebih karena ujung pias berpindah dari satu kurva ke kurva lain.

**Contoh 6.** Daerah di bawah $y=x^3+x$ untuk $0\le x\le1$ diputar mengelilingi sumbu $y$. Cincin memerlukan $x$ dari persamaan pangkat tiga. Kulit selesai dalam satu baris:
$$V=2\pi\int_0^1x\left(x^3+x\right)dx=\frac{16\pi}{15}\approx3{,}351.$$

Pada widget, ganti metodenya dan lihat piasnya berganti arah sementara volumenya tetap.`,
          ),
        },
        { kind: 'widget', name: 'shboth' },
      ],
    },

    /* ----------------------------------------------------------------------------- equivalence */
    {
      id: 'why-they-agree',
      heading: L('Why do shells and washers give the same volume?', 'Mengapa metode kulit dan cincin memberi volume yang sama?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Build the solid up to a moving edge $t$: both formulas start at zero and grow at the same rate, so they are equal.** Take $f$ increasing on $[a,b]$ with $a\ge0$ and inverse $g$. Turn the region above $y=f(x)$ and below $y=f(t)$, from $x=a$ to $x=t$, about the $y$ axis.

**Washers** are stacked along $y$:
$$W(t)=\pi\int_{f(a)}^{f(t)}\left(g(y)^2-a^2\right)dy.$$

**Shells** stand along $x$:
$$S(t)=\int_a^t2\pi x\left(f(t)-f(x)\right)dx.$$

Both vanish at $t=a$. By the [first part of the Fundamental Theorem](article:fundamental-theorem-of-calculus#part-1), and since $g(f(t))=t$,
$$W'(t)=\pi\left(t^2-a^2\right)f'(t).$$
For $S$, write it as $\pi\left(t^2-a^2\right)f(t)-\int_a^t2\pi x\,f(x)\,dx$ and differentiate. The two terms $2\pi t\,f(t)$ cancel and
$$S'(t)=\pi\left(t^2-a^2\right)f'(t).$$

Same start and same rate mean $W(t)=S(t)$ for every $t$.`,
            T`**Bangun bendanya sampai tepi bergerak $t$: kedua rumus mulai dari nol dan bertambah dengan laju yang sama, sehingga nilainya sama.** Ambil $f$ naik pada $[a,b]$ dengan $a\ge0$ dan inversnya $g$. Putar daerah di atas $y=f(x)$ dan di bawah $y=f(t)$, dari $x=a$ sampai $x=t$, mengelilingi sumbu $y$.

**Cincin** disusun sepanjang $y$:
$$W(t)=\pi\int_{f(a)}^{f(t)}\left(g(y)^2-a^2\right)dy.$$

**Kulit** berdiri sepanjang $x$:
$$S(t)=\int_a^t2\pi x\left(f(t)-f(x)\right)dx.$$

Keduanya nol di $t=a$. Menurut [bagian pertama Teorema Dasar Kalkulus](article:fundamental-theorem-of-calculus#part-1), dan karena $g(f(t))=t$,
$$W'(t)=\pi\left(t^2-a^2\right)f'(t).$$
Untuk $S$, tulis sebagai $\pi\left(t^2-a^2\right)f(t)-\int_a^t2\pi x\,f(x)\,dx$ lalu turunkan. Dua suku $2\pi t\,f(t)$ saling menghapus dan
$$S'(t)=\pi\left(t^2-a^2\right)f'(t).$$

Awal yang sama dan laju yang sama berarti $W(t)=S(t)$ untuk setiap $t$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- napkin ring */
    {
      id: 'napkin-ring',
      heading: L("Why does the napkin ring's volume ignore the size of the sphere?", 'Mengapa volume cincin serbet tidak bergantung pada besar bola?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Drill a round hole through the center of a sphere: if the ring that is left has height $h$, its volume is $\frac{\pi h^3}{6}$, whatever the radius of the sphere.** Let the sphere have radius $R$ and the hole radius $a$. The shell at distance $x$ from the axis reaches from the bottom of the sphere to the top, a height of $2\sqrt{R^2-x^2}$. Shells run from $x=a$ to $x=R$:
$$V=4\pi\int_a^Rx\sqrt{R^2-x^2}\,dx$$
$$=\frac{4\pi}{3}\left(R^2-a^2\right)^{3/2}.$$

The height of the ring is $h=2\sqrt{R^2-a^2}$, so $\sqrt{R^2-a^2}=\frac h2$ and
$$V=\frac{4\pi}{3}\left(\frac h2\right)^3=\frac{\pi h^3}{6}.$$

**Example 7.** A hole of radius $3$ through a sphere of radius $5$ leaves a ring of height $8$ and volume $\frac{256\pi}{3}\approx268.083$. The [sphere](article:sphere#volume) had $\frac{500\pi}{3}\approx523.599$, so the drill removed $\frac{244\pi}{3}\approx255.516$.

With no hole, $a=0$ and $h=2R$, and the same integral gives the volume of the whole sphere, $\frac43\pi R^3$. Shells give the [cone](article:cone#volume) just as fast: $\int_0^r2\pi x\cdot H\left(1-\frac xr\right)dx=\frac13\pi r^2H$.`,
            T`**Bor lubang bundar melalui pusat bola: bila cincin yang tersisa tingginya $h$, volumenya $\frac{\pi h^3}{6}$, berapa pun jari-jari bolanya.** Misalkan bola berjari-jari $R$ dan lubangnya berjari-jari $a$. Kulit pada jarak $x$ dari sumbu membentang dari dasar bola sampai puncaknya, setinggi $2\sqrt{R^2-x^2}$. Kulit berjalan dari $x=a$ sampai $x=R$:
$$V=4\pi\int_a^Rx\sqrt{R^2-x^2}\,dx$$
$$=\frac{4\pi}{3}\left(R^2-a^2\right)^{3/2}.$$

Tinggi cincinnya $h=2\sqrt{R^2-a^2}$, sehingga $\sqrt{R^2-a^2}=\frac h2$ dan
$$V=\frac{4\pi}{3}\left(\frac h2\right)^3=\frac{\pi h^3}{6}.$$

**Contoh 7.** Lubang berjari-jari $3$ pada bola berjari-jari $5$ menyisakan cincin setinggi $8$ dengan volume $\frac{256\pi}{3}\approx268{,}083$. [Bola](article:sphere#volume) utuhnya $\frac{500\pi}{3}\approx523{,}599$, jadi bor membuang $\frac{244\pi}{3}\approx255{,}516$.

Tanpa lubang, $a=0$ dan $h=2R$, dan integral yang sama memberi volume bola utuh, $\frac43\pi R^3$. Metode kulit juga cepat memberi [kerucut](article:cone#volume): $\int_0^r2\pi x\cdot H\left(1-\frac xr\right)dx=\frac13\pi r^2H$.`,
          ),
        },
        { kind: 'widget', name: 'shring' },
        {
          kind: 'text',
          text: L(
            T`The widget shows the reason. At height $y$ the slice of the ring has area $\pi\left(\frac{h^2}{4}-y^2\right)$, with no $R$ in it. It is exactly the slice of a ball of diameter $h$, and solids with equal slices have equal volumes.`,
            T`Widget memperlihatkan sebabnya. Di ketinggian $y$ irisan cincin luasnya $\pi\left(\frac{h^2}{4}-y^2\right)$, tanpa $R$. Itu persis irisan bola berdiameter $h$, dan benda dengan irisan sama bervolume sama.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- bell curve */
    {
      id: 'bell-curve',
      heading: L('How do shells find the area under the bell curve?', 'Bagaimana kulit silinder menemukan luas di bawah kurva lonceng?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Measure one bell-shaped hill in two ways: shells give $\pi$, slices give the square of the unknown area, so that area is $\sqrt\pi$.** The curve $y=e^{-x^2}$ has no elementary antiderivative, yet the area under it can be found exactly. Turn it about its middle line to get the hill $z=e^{-r^2}$, where $r$ is the distance from the center.

**By shells.** The shell of radius $r$ has height $e^{-r^2}$. Over the whole plane, taken as the limit of larger and larger disks,
$$V=\int_0^\infty2\pi r\,e^{-r^2}\,dr$$
$$=\pi\left[-e^{-r^2}\right]_0^\infty=\pi.$$

**By slices.** Since $r^2=x^2+y^2$, the height is $e^{-x^2}\cdot e^{-y^2}$. Let $I$ be the area under the whole curve $e^{-x^2}$. A cross-section at a fixed $x$ has area $A(x)=e^{-x^2}\cdot I$, so the [method of slicing](article:volumes-using-cross-sections#method-of-slicing) gives
$$V=\int_{-\infty}^{\infty}e^{-x^2}\cdot I\,dx=I^2.$$

Therefore $I^2=\pi$ and $I=\sqrt\pi\approx1.772$. Half of it, $\frac{\sqrt\pi}{2}\approx0.886$, is the limit that appears for the [area function with no formula](article:fundamental-theorem-of-calculus#no-formula).`,
            T`**Ukur satu bukit berbentuk lonceng dengan dua cara: kulit silinder memberi $\pi$, irisan memberi kuadrat luas yang dicari, sehingga luas itu $\sqrt\pi$.** Kurva $y=e^{-x^2}$ tidak mempunyai antiturunan elementer, tetapi luas di bawahnya dapat dicari secara eksak. Putar kurva itu mengelilingi garis tengahnya untuk mendapat bukit $z=e^{-r^2}$, dengan $r$ jarak dari pusat.

**Dengan kulit.** Kulit berjari-jari $r$ tingginya $e^{-r^2}$. Di seluruh bidang, diambil sebagai limit cakram yang makin besar,
$$V=\int_0^\infty2\pi r\,e^{-r^2}\,dr$$
$$=\pi\left[-e^{-r^2}\right]_0^\infty=\pi.$$

**Dengan irisan.** Karena $r^2=x^2+y^2$, tingginya $e^{-x^2}\cdot e^{-y^2}$. Misalkan $I$ luas di bawah seluruh kurva $e^{-x^2}$. Penampang pada $x$ tertentu luasnya $A(x)=e^{-x^2}\cdot I$, sehingga [metode irisan](article:volumes-using-cross-sections#method-of-slicing) memberi
$$V=\int_{-\infty}^{\infty}e^{-x^2}\cdot I\,dx=I^2.$$

Jadi $I^2=\pi$ dan $I=\sqrt\pi\approx1{,}772$. Separuhnya, $\frac{\sqrt\pi}{2}\approx0{,}886$, adalah limit yang muncul pada [fungsi luas yang tak punya rumus](article:fundamental-theorem-of-calculus#no-formula).`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('Who first added up cylindrical surfaces?', 'Siapa yang pertama menjumlahkan permukaan silinder?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**In 1643 Evangelista Torricelli, a follower of Galileo, measured an infinitely long solid by splitting it into cylindrical surfaces.**

Turn the hyperbola $xy=1$ about the $y$ axis and keep everything within $x\le\frac1a$, above the $x$ axis. The solid shoots up forever near the axis. Torricelli noticed that every cylindrical surface inside it has the same area:
$$2\pi x\cdot\frac1x=2\pi.$$
That is the area of a circle of radius $\sqrt2$. Matching each surface with one such circle, he concluded that the endless solid equals an ordinary cylinder of radius $\sqrt2$ and height $\frac1a$. In today's notation,
$$V=\int_0^{1/a}2\pi x\cdot\frac1x\,dx=\frac{2\pi}{a},$$
which is the shell method.

- He wrote that the result may seem incredible, and gave a second proof in the older style of exhaustion.
- The figure is now called Torricelli's trumpet or Gabriel's horn; those names are not his.
- **Seki Kōwa**, in 17th century Japan, studied the ring left in a drilled sphere and called it an arc-ring.
- **Abraham de Moivre** met the bell integral in 1733. The idea of squaring it to find its value goes back to **Siméon Denis Poisson**.

For the older story of slices, from Archimedes to Cavalieri, see [volumes before calculus](article:volumes-using-cross-sections#history).`,
            T`**Pada 1643 Evangelista Torricelli, pengikut Galileo, mengukur sebuah benda yang panjangnya tak hingga dengan memecahnya menjadi permukaan-permukaan silinder.**

Putar hiperbola $xy=1$ mengelilingi sumbu $y$ dan ambil semua bagian dengan $x\le\frac1a$ di atas sumbu $x$. Di dekat sumbu benda itu menjulang tanpa akhir. Torricelli melihat bahwa setiap permukaan silinder di dalamnya luasnya sama:
$$2\pi x\cdot\frac1x=2\pi.$$
Itu luas lingkaran berjari-jari $\sqrt2$. Dengan memasangkan tiap permukaan dengan satu lingkaran seperti itu, ia menyimpulkan bahwa benda tak berujung itu sama dengan tabung biasa berjari-jari $\sqrt2$ dan tinggi $\frac1a$. Dalam notasi sekarang,
$$V=\int_0^{1/a}2\pi x\cdot\frac1x\,dx=\frac{2\pi}{a},$$
yaitu metode kulit silinder.

- Ia menulis bahwa hasil itu mungkin tampak sulit dipercaya, lalu memberi bukti kedua dengan cara lama, metode penghabisan (exhaustion).
- Bangun itu kini disebut terompet Torricelli atau terompet Gabriel; kedua nama itu bukan darinya.
- **Seki Kōwa**, di Jepang abad ke-17, mempelajari cincin sisa bola yang dibor dan menamainya cincin busur.
- **Abraham de Moivre** menjumpai integral lonceng pada 1733. Gagasan mengkuadratkannya untuk mencari nilainya berasal dari **Siméon Denis Poisson**.

Untuk kisah irisan yang lebih tua, dari Archimedes sampai Cavalieri, lihat [volume sebelum kalkulus](article:volumes-using-cross-sections#history).`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- code */
    {
      id: 'shells-in-code',
      heading: L('How do you add up shells with code?', 'Bagaimana menjumlahkan kulit silinder dengan kode?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Loop over thin strips, and for each add $2\pi$ times the radius, the height and the width.** The Python program does Example 1 with the middle of each strip.`,
            T`**Ulangi untuk tiap pias tipis, dan tambahkan $2\pi$ kali jari-jari, tinggi, dan lebarnya.** Program Python mengerjakan Contoh 1 dengan titik tengah tiap pias.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('Shells about the line x = -1', 'Kulit mengelilingi garis x = -1'),
          code: `import math

def shells(radius, height, a, b, n):
    width = (b - a) / n
    total = 0.0
    for i in range(n):
        mid = a + (i + 0.5) * width
        total += 2 * math.pi * radius(mid) * height(mid) * width
    return total

exact = 45 * math.pi / 2
for n in (3, 6, 60):
    v = shells(lambda x: x + 1, lambda x: 3 * x - x * x, 0, 3, n)
    print(f"n = {n}: {v:.4f}, error {v - exact:.4f}")
print(f"exact: {exact:.4f}")
# n = 3: 74.6128, error 3.9270
# n = 6: 71.6676, error 0.9817
# n = 60: 70.6957, error 0.0098
# exact: 70.6858`,
        },
        {
          kind: 'text',
          text: L(
            T`The JavaScript program compares both methods on Example 4. The washers are right from the start, because their area $\pi x$ is a straight line, while the shells close in on $8\pi$.`,
            T`Program JavaScript membandingkan kedua metode pada Contoh 4. Cincin sudah tepat sejak awal, karena luasnya $\pi x$ berupa garis lurus, sedangkan kulit terus mendekati $8\pi$.`,
          ),
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('Shells against washers', 'Kulit melawan cincin'),
          code: `function sum(f, a, b, n) {
  const width = (b - a) / n
  let total = 0
  for (let i = 0; i < n; i++) total += f(a + (i + 0.5) * width) * width
  return total
}

const shells = (n) => sum((y) => 2 * Math.PI * y * (4 - y * y), 0, 2, n)
const washers = (n) => sum((x) => Math.PI * Math.sqrt(x) ** 2, 0, 4, n)

for (const n of [4, 16, 64]) {
  console.log('n = ' + n + ': shells ' + shells(n).toFixed(4) + ', washers ' + washers(n).toFixed(4))
}
console.log('exact: ' + (8 * Math.PI).toFixed(4))
// n = 4: shells 25.9181, washers 25.1327
// n = 16: shells 25.1818, washers 25.1327
// n = 64: shells 25.1358, washers 25.1327
// exact: 25.1327`,
        },
        {
          kind: 'text',
          text: L(
            T`The C++ program adds the shells of the bell-shaped hill out to radius $6$, where the height is already about $2\cdot10^{-16}$. The square root of the volume is the area under the bell curve.`,
            T`Program C++ menjumlahkan kulit bukit lonceng sampai jari-jari $6$, tempat tingginya sudah sekitar $2\cdot10^{-16}$. Akar kuadrat volumenya adalah luas di bawah kurva lonceng.`,
          ),
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('The bell curve by shells', 'Kurva lonceng dengan kulit silinder'),
          code: `#include <cstdio>
#include <cmath>
using namespace std;

// volume under z = exp(-r*r), added up shell by shell
double hill(double reach, int n) {
    double pi = acos(-1.0);
    double w = reach / n;
    double volume = 0;
    for (int i = 0; i < n; i++) {
        double r = (i + 0.5) * w;
        volume += 2 * pi * r * exp(-r * r) * w;
    }
    return volume;
}

int main() {
    double v = hill(6, 600);
    printf("volume: %.4f\\n", v);
    printf("square root: %.4f\\n", sqrt(v));
    printf("sqrt(pi): %.4f\\n", sqrt(acos(-1.0)));
    return 0;
}
/* output:
volume: 3.1416
square root: 1.7725
sqrt(pi): 1.7725
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What mistakes happen with the shell method?', 'Kesalahan apa yang sering terjadi pada metode kulit?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Most wrong answers come from reading the radius or the height from the wrong place.**

| Mistake | Correct |
|---|---|
| ❌ Radius $x$ when the axis is $x=-1$ | The distance to the axis is $x+1$. |
| ❌ Radius $x-5$ for an axis on the right | A radius is not negative: $5-x$. |
| ❌ Height $f(x)$ when there is a lower curve $g$ | The height is $f(x)-g(x)$. |
| ❌ Writing $\pi r h$ | The circumference is $2\pi r$. |
| ❌ Strips perpendicular to the axis | Those make disks or washers. |
| ❌ A vertical axis with $dy$ | Shell strips are parallel to the axis, so use $dx$. |
| ❌ Squaring the radius | The shell formula has $r$, not $r^2$. |
| ❌ Using a region that the axis cuts through | The two sides sweep the same space; split the region first. |`,
            T`**Sebagian besar jawaban salah berasal dari jari-jari atau tinggi yang dibaca dari tempat yang keliru.**

| Kesalahan | Yang benar |
|---|---|
| ❌ Jari-jari $x$ padahal sumbunya $x=-1$ | Jarak ke sumbu adalah $x+1$. |
| ❌ Jari-jari $x-5$ untuk sumbu di kanan | Jari-jari tidak negatif: $5-x$. |
| ❌ Tinggi $f(x)$ padahal ada kurva bawah $g$ | Tingginya $f(x)-g(x)$. |
| ❌ Menulis $\pi r h$ | Kelilingnya $2\pi r$. |
| ❌ Pias tegak lurus sumbu | Itu menghasilkan cakram atau cincin. |
| ❌ Sumbu tegak dengan $dy$ | Pias kulit sejajar sumbu, jadi pakai $dx$. |
| ❌ Mengkuadratkan jari-jari | Rumus kulit memakai $r$, bukan $r^2$. |
| ❌ Memakai daerah yang terpotong sumbu | Kedua sisi menyapu ruang yang sama; pecah dulu daerahnya. |`,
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
          kind: 'activity',
          title: L('A first set of shells', 'Kulit pertama'),
          step: {
            kind: 'math',
            id: 'p1',
            hints: [L(T`A vertical strip at $x$ has radius $x$ and height $x^2$.`, T`Pias tegak di $x$ berjari-jari $x$ dan tinggi $x^2$.`), L(T`Integrate $2\pi x^3$ from $0$ to $2$.`, T`Integralkan $2\pi x^3$ dari $0$ sampai $2$.`)],
            explain: L(T`$V=2\pi\int_0^2x^3\,dx=8\pi\approx25.133$.`, T`$V=2\pi\int_0^2x^3\,dx=8\pi\approx25{,}133$.`),
            prompt: L(T`The region under $y=x^2$ for $0\le x\le2$ turns about the $y$ axis. Find the volume.`, T`Daerah di bawah $y=x^2$ untuk $0\le x\le2$ diputar mengelilingi sumbu $y$. Carilah volumenya.`),
            given: String.raw`y=x^2,\quad 0\le x\le2`,
            blanks: [{ label: 'V =', answer: 25.1327, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('A dome', 'Sebuah kubah'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`The parabola meets the $x$ axis at $0$ and $2$.`, T`Parabola memotong sumbu $x$ di $0$ dan $2$.`), L(T`Integrate $2\pi x\left(2x-x^2\right)$.`, T`Integralkan $2\pi x\left(2x-x^2\right)$.`)],
            explain: L(T`$V=2\pi\int_0^2\left(2x^2-x^3\right)dx=2\pi\cdot\frac43=\frac{8\pi}{3}\approx8.378$.`, T`$V=2\pi\int_0^2\left(2x^2-x^3\right)dx=2\pi\cdot\frac43=\frac{8\pi}{3}\approx8{,}378$.`),
            prompt: L(T`The region between $y=2x-x^2$ and the $x$ axis turns about the $y$ axis. Find the volume.`, T`Daerah di antara $y=2x-x^2$ dan sumbu $x$ diputar mengelilingi sumbu $y$. Carilah volumenya.`),
            given: String.raw`y=2x-x^2`,
            blanks: [{ label: 'V =', answer: 8.3776, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('An axis on the right', 'Sumbu di kanan'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`The radius is the distance from $x$ to $4$.`, T`Jari-jarinya adalah jarak dari $x$ ke $4$.`), L(T`Integrate $2\pi(4-x)\sqrt x$ from $0$ to $4$.`, T`Integralkan $2\pi(4-x)\sqrt x$ dari $0$ sampai $4$.`)],
            explain: L(T`$V=2\pi\left(\frac{64}{3}-\frac{64}{5}\right)=\frac{256\pi}{15}\approx53.617$.`, T`$V=2\pi\left(\frac{64}{3}-\frac{64}{5}\right)=\frac{256\pi}{15}\approx53{,}617$.`),
            prompt: L(T`The region under $y=\sqrt x$ for $0\le x\le4$ turns about the line $x=4$. Find the volume.`, T`Daerah di bawah $y=\sqrt x$ untuk $0\le x\le4$ diputar mengelilingi garis $x=4$. Carilah volumenya.`),
            given: String.raw`y=\sqrt x,\quad x=4`,
            blanks: [{ label: 'V =', answer: 53.6165, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('Horizontal shells', 'Kulit mendatar'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`A horizontal strip at height $y$ runs from $y^2$ to $4$.`, T`Pias mendatar di ketinggian $y$ membentang dari $y^2$ sampai $4$.`), L(T`The radius from the line $y=-1$ is $y+1$.`, T`Jari-jari dari garis $y=-1$ adalah $y+1$.`)],
            explain: L(T`$V=2\pi\int_0^2(y+1)\left(4-y^2\right)dy=\frac{56\pi}{3}\approx58.643$.`, T`$V=2\pi\int_0^2(y+1)\left(4-y^2\right)dy=\frac{56\pi}{3}\approx58{,}643$.`),
            prompt: L(T`The region under $y=\sqrt x$ for $0\le x\le4$ turns about the line $y=-1$. Find the volume with shells.`, T`Daerah di bawah $y=\sqrt x$ untuk $0\le x\le4$ diputar mengelilingi garis $y=-1$. Carilah volumenya dengan metode kulit.`),
            given: String.raw`y=\sqrt x,\quad y=-1`,
            blanks: [{ label: 'V =', answer: 58.6431, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('A ring of height 6', 'Cincin setinggi 6'),
          step: {
            kind: 'math',
            id: 'p5',
            hints: [L(T`The radius of the sphere is not needed.`, T`Jari-jari bolanya tidak diperlukan.`), L(T`Use $\frac{\pi h^3}{6}$ with $h=6$.`, T`Pakai $\frac{\pi h^3}{6}$ dengan $h=6$.`)],
            explain: L(T`$V=\frac{\pi\cdot6^3}{6}=36\pi\approx113.097$.`, T`$V=\frac{\pi\cdot6^3}{6}=36\pi\approx113{,}097$.`),
            prompt: L(T`A hole is drilled through the center of the Earth, leaving a ring $6$ centimeters high. Find its volume in cubic centimeters.`, T`Sebuah lubang dibor melalui pusat Bumi, menyisakan cincin setinggi $6$ sentimeter. Carilah volumenya dalam sentimeter kubik.`),
            given: String.raw`h=6`,
            blanks: [{ label: 'V =', answer: 113.097, tol: 0.05 }],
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
              L(T`A thin shell of radius $r$, height $h$ and thickness $\Delta x$ has volume about $2\pi rh\,\Delta x$.`, T`Kulit tipis berjari-jari $r$, tinggi $h$, dan tebal $\Delta x$ bervolume sekitar $2\pi rh\,\Delta x$.`),
              L(T`For shells about the $y$ axis you integrate with respect to $y$.`, T`Untuk kulit mengelilingi sumbu $y$, integralnya terhadap $y$.`),
              L(T`For a region with $x\ge0$, the shell radius about $x=-2$ is $x+2$.`, T`Untuk daerah dengan $x\ge0$, jari-jari kulit terhadap $x=-2$ adalah $x+2$.`),
              L(T`Shells and washers can give different volumes for the same solid.`, T`Kulit dan cincin dapat memberi volume berbeda untuk benda yang sama.`),
              L(T`The ring left in a drilled sphere, of height $h$, has volume $\frac{\pi h^3}{6}$.`, T`Cincin sisa bola yang dibor, setinggi $h$, bervolume $\frac{\pi h^3}{6}$.`),
            ],
            answer: [true, false, true, false, true],
            explain: L(
              T`Unrolled, a shell is a slab $2\pi r$ by $h$ by $\Delta x$. Strips about the $y$ axis are vertical and stack along $x$. The distance from $x$ to $-2$ is $x+2$. Both methods measure the same solid. The ring's volume depends only on its height.`,
              T`Bila dibuka, kulit adalah lempeng $2\pi r$ kali $h$ kali $\Delta x$. Pias terhadap sumbu $y$ tegak dan tersusun sepanjang $x$. Jarak dari $x$ ke $-2$ adalah $x+2$. Kedua metode mengukur benda yang sama. Volume cincin hanya bergantung pada tingginya.`,
            ),
            hint: L(T`Picture one strip and the shell it sweeps.`, T`Bayangkan satu pias dan kulit yang disapunya.`),
          },
        },
        {
          kind: 'activity',
          title: L('Pick the integral', 'Pilih integralnya'),
          step: {
            kind: 'quiz',
            id: 'p7',
            prompt: L(T`The region between $y=x$ and $y=x^2$ turns about the line $x=-1$. Which integral gives the volume?`, T`Daerah di antara $y=x$ dan $y=x^2$ diputar mengelilingi garis $x=-1$. Integral mana yang memberi volumenya?`),
            options: [
              L(T`$2\pi\int_0^1(x+1)\left(x-x^2\right)dx$`, T`$2\pi\int_0^1(x+1)\left(x-x^2\right)dx$`),
              L(T`$2\pi\int_0^1x\left(x-x^2\right)dx$`, T`$2\pi\int_0^1x\left(x-x^2\right)dx$`),
              L(T`$2\pi\int_0^1(x-1)\left(x-x^2\right)dx$`, T`$2\pi\int_0^1(x-1)\left(x-x^2\right)dx$`),
              L(T`$\pi\int_0^1(x+1)\left(x-x^2\right)dx$`, T`$\pi\int_0^1(x+1)\left(x-x^2\right)dx$`),
            ],
            answer: 0,
            explain: L(T`The strip at $x$ is $x+1$ from the line $x=-1$ and has height $x-x^2$.`, T`Pias di $x$ berjarak $x+1$ dari garis $x=-1$ dan tingginya $x-x^2$.`),
            hint: L(T`Find how far a strip at $x$ is from the line $x=-1$.`, T`Cari jarak pias di $x$ dari garis $x=-1$.`),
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
            T`**Draw a strip parallel to the axis, read its radius and its length, and integrate $2\pi rh$.**

| Case | Radius | Height | Variable |
|---|---|---|---|
| about $x=c$ | $x-c$ or $c-x$ | top − bottom | $dx$ |
| about $y=c$ | $y-c$ or $c-y$ | right − left | $dy$ |
| drilled sphere | $x$ | $2\sqrt{R^2-x^2}$ | $dx$ |
| bell hill | $r$ | $e^{-r^2}$ | $dr$ |

Volumes are now settled in two ways. The next question in integral calculus is about the curve itself: [how long it is](article:arc-length#length-of-a-curve).`,
            T`**Gambar pias sejajar sumbu, baca jari-jari dan panjangnya, lalu integralkan $2\pi rh$.**

| Kasus | Jari-jari | Tinggi | Peubah |
|---|---|---|---|
| terhadap $x=c$ | $x-c$ atau $c-x$ | atas − bawah | $dx$ |
| terhadap $y=c$ | $y-c$ atau $c-y$ | kanan − kiri | $dy$ |
| bola berlubang | $x$ | $2\sqrt{R^2-x^2}$ | $dx$ |
| bukit lonceng | $r$ | $e^{-r^2}$ | $dr$ |

Volume kini dapat dihitung dengan dua cara. Pertanyaan berikutnya dalam kalkulus integral menyangkut kurvanya sendiri: [berapa panjangnya](article:arc-length#length-of-a-curve).`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Cylindrical shell', 'Kulit silinder'), definition: L('The tube between two cylinders that share an axis.', 'Tabung di antara dua silinder yang bersumbu sama.') },
    { term: L('Shell method', 'Metode kulit silinder'), definition: L('Finding the volume of a solid of revolution by integrating 2 pi times radius times height.', 'Mencari volume benda putar dengan mengintegralkan 2 pi kali jari-jari kali tinggi.') },
    { term: L('Shell radius', 'Jari-jari kulit'), definition: L('The distance from the axis of revolution to the strip that sweeps the shell.', 'Jarak dari sumbu putar ke pias yang menyapu kulit.') },
    { term: L('Shell height', 'Tinggi kulit'), definition: L('The length of the strip, measured along the axis.', 'Panjang pias, diukur sejajar sumbu.') },
    { term: L('Thickness variable', 'Peubah tebal'), definition: L('The variable of integration, which measures across the axis.', 'Peubah integrasi, yang mengukur melintang sumbu.') },
    { term: L('Napkin ring', 'Cincin serbet'), definition: L('What is left of a ball after a round hole is drilled through its center.', 'Sisa bola setelah lubang bundar dibor melalui pusatnya.') },
    { term: L("Torricelli's trumpet", 'Terompet Torricelli'), definition: L('An endless horn made by turning a hyperbola, with a finite volume.', 'Terompet tak berujung dari hiperbola yang diputar, dengan volume berhingga.') },
    { term: L('Gaussian integral', 'Integral Gauss'), definition: L('The area under the curve e to the minus x squared over the whole line, equal to the square root of pi.', 'Luas di bawah kurva e pangkat negatif x kuadrat pada seluruh garis, sama dengan akar pi.') },
  ],

  howTo: [
    {
      name: L('How to find a volume with the shell method', 'Cara mencari volume dengan metode kulit silinder'),
      description: L('Five steps from a region to a number.', 'Lima langkah dari daerah menjadi bilangan.'),
      steps: [
        { name: L('Sketch region and axis', 'Gambar daerah dan sumbu'), text: L('Draw the region, mark the axis of revolution and find where the boundary curves meet.', 'Gambar daerahnya, tandai sumbu putar, dan cari titik potong kurva batas.') },
        { name: L('Draw a parallel strip', 'Gambar pias sejajar'), text: L('Draw one thin strip parallel to the axis; its width gives the variable of integration.', 'Gambar satu pias tipis sejajar sumbu; lebarnya menentukan peubah integrasi.') },
        { name: L('Read the radius', 'Baca jari-jarinya'), text: L('Subtract so that the distance from the axis to the strip comes out positive.', 'Kurangkan sehingga jarak dari sumbu ke pias bernilai positif.') },
        { name: L('Read the height', 'Baca tingginya'), text: L('Take top minus bottom for a vertical strip, right minus left for a horizontal one.', 'Ambil atas dikurangi bawah untuk pias tegak, kanan dikurangi kiri untuk pias mendatar.') },
        { name: L('Integrate 2πrh', 'Integralkan 2πrh'), text: L('Integrate 2 pi times radius times height across the region and compare the result with a cylinder that holds the solid.', 'Integralkan 2 pi kali jari-jari kali tinggi melintasi daerah dan bandingkan hasilnya dengan tabung yang memuat bendanya.') },
      ],
    },
  ],

  faq: [
    {
      q: L('What is the formula of the shell method?', 'Apa rumus metode kulit silinder?'),
      a: L(
        'The volume is the integral of 2 pi times the shell radius times the shell height, taken across the region. About a vertical axis the variable is x, and about a horizontal axis it is y.',
        'Volume adalah integral 2 pi kali jari-jari kulit kali tinggi kulit, diambil melintasi daerah. Untuk sumbu tegak peubahnya x, dan untuk sumbu mendatar peubahnya y.',
      ),
    },
    {
      q: L('When is the shell method better than washers?', 'Kapan metode kulit lebih baik daripada metode cincin?'),
      a: L(
        'Use shells when the strip parallel to the axis is the easy one to describe, for example when washers would require solving the curve for the other variable or splitting the region into pieces.',
        'Pakai metode kulit bila pias sejajar sumbu lebih mudah digambarkan, misalnya ketika metode cincin mengharuskan menyelesaikan kurva ke peubah lain atau memecah daerah menjadi beberapa bagian.',
      ),
    },
    {
      q: L('Why is there a 2 pi r and not pi r squared?', 'Mengapa ada 2 pi r dan bukan pi r kuadrat?'),
      a: L(
        'A shell is not a filled circle. Unrolled, it is a thin slab whose length is the circumference of the circle, 2 pi r, so its volume is circumference times height times thickness.',
        'Kulit bukan lingkaran penuh. Bila dibuka, ia lempeng tipis yang panjangnya keliling lingkaran, 2 pi r, sehingga volumenya keliling kali tinggi kali tebal.',
      ),
    },
    {
      q: L('Can the shell radius be negative?', 'Bolehkah jari-jari kulit bernilai negatif?'),
      a: L(
        'No. It is a distance. Write the larger coordinate minus the smaller one: x minus c when the axis is to the left of the region, and c minus x when the axis is to the right.',
        'Tidak. Jari-jari adalah jarak. Tulis koordinat yang lebih besar dikurangi yang lebih kecil: x dikurangi c bila sumbu di kiri daerah, dan c dikurangi x bila sumbu di kanan.',
      ),
    },
    {
      q: L('Does the shell method work for regions between two curves?', 'Apakah metode kulit berlaku untuk daerah di antara dua kurva?'),
      a: L(
        'Yes. The height of each shell is the length of the strip inside the region, the upper curve minus the lower one. Where the curves cross, split the integral at the crossing points.',
        'Ya. Tinggi tiap kulit adalah panjang pias di dalam daerah, kurva atas dikurangi kurva bawah. Bila kurvanya berpotongan, pecah integral di titik potongnya.',
      ),
    },
    {
      q: L('Does an endless solid always have an infinite volume?', 'Apakah benda tak berujung selalu bervolume tak hingga?'),
      a: L(
        "No. Torricelli's trumpet goes on forever but has a finite volume, because it narrows fast enough. Its surface area, on the other hand, is infinite.",
        'Tidak. Terompet Torricelli berlanjut tanpa akhir tetapi volumenya berhingga, karena menyempit cukup cepat. Sebaliknya, luas permukaannya tak hingga.',
      ),
    },
  ],

  references: [
    { title: "Thomas' Calculus: Early Transcendentals in SI Units (15th ed.), Section 6.2: Volumes Using Cylindrical Shells", author: 'Joel Hass, Christopher Heil, Maurice D. Weir et al.', year: 2023, source: 'Pearson' },
    { title: 'Disks and Shells Revisited, The American Mathematical Monthly 98(2), 154–156', author: 'Walter Carlip', year: 1991, source: 'Taylor & Francis' },
    { title: 'A History of Mathematics: An Introduction (3rd ed.), Section 15.2: Areas and Volumes', author: 'Victor J. Katz', year: 2008, source: 'Pearson' },
    { title: 'A History of Japanese Mathematics', author: 'David Eugene Smith, Yoshio Mikami', year: 1914, source: 'Open Court' },
  ],

  related: ['volumes-using-cross-sections', 'definite-integral', 'sphere', 'cylinder'],
}
