import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './definite-integral.meta'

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
    T`**The definite integral $\int_a^b f(x)\,dx$ is the single number that the Riemann sums of $f$ on $[a,b]$ approach when the width of the widest piece shrinks to zero.** It exists for every continuous function, it equals the area under a graph that stays above the axis, and area below the axis counts as negative.`,
    T`**Integral tentu $\int_a^b f(x)\,dx$ adalah satu bilangan yang didekati jumlah Riemann dari $f$ pada $[a,b]$ ketika lebar bagian terlebar mengecil menuju nol.** Nilainya ada untuk setiap fungsi kontinu, sama dengan luas di bawah grafik yang berada di atas sumbu, sedangkan luas di bawah sumbu dihitung negatif.`,
  ),

  keyPoints: [
    L(
      T`$\int_a^b f(x)\,dx=\lim_{\Vert P\Vert\to0}\sum f(c_k)\,\Delta x_k$, provided the same limit appears for every choice of partitions and sample points.`,
      T`$\int_a^b f(x)\,dx=\lim_{\Vert P\Vert\to0}\sum f(c_k)\,\Delta x_k$, asalkan limit yang sama muncul untuk setiap pilihan partisi dan titik sampel.`,
    ),
    L(
      T`A function that is continuous on $[a,b]$, or has only finitely many jumps there, is integrable.`,
      T`Fungsi yang kontinu pada $[a,b]$, atau hanya punya berhingga banyak lompatan di sana, terintegralkan.`,
    ),
    L(
      T`The integral is area above the axis minus area below it, and swapping the limits changes its sign.`,
      T`Integral adalah luas di atas sumbu dikurangi luas di bawahnya, dan menukar batasnya mengubah tandanya.`,
    ),
    L(
      T`Integrals split over sums, constant factors and adjacent intervals, and always lie between $\min f\cdot(b-a)$ and $\max f\cdot(b-a)$.`,
      T`Integral dapat dipecah pada jumlah, faktor konstan, dan selang yang bersambungan, dan selalu berada di antara $\min f\cdot(b-a)$ dan $\max f\cdot(b-a)$.`,
    ),
    L(
      T`$\int_a^b c\,dx=c(b-a)$, $\int_a^b x\,dx=\frac{b^2-a^2}{2}$ and $\int_a^b x^2\,dx=\frac{b^3-a^3}{3}$.`,
      T`$\int_a^b c\,dx=c(b-a)$, $\int_a^b x\,dx=\frac{b^2-a^2}{2}$, dan $\int_a^b x^2\,dx=\frac{b^3-a^3}{3}$.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- the definition */
    {
      id: 'what-is-a-definite-integral',
      heading: L('What is a definite integral?', 'Apa itu integral tentu?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**It is the limit of Riemann sums: cut the interval into pieces, multiply a value of the function on each piece by the width of the piece, add, and make all the pieces thinner and thinner.** When every such procedure leads to one and the same number, that number is the definite integral.

A [Riemann sum](article:sigma-notation-and-limits-of-finite-sums#riemann-sums) on a partition of $[a,b]$ has the form $\sum_{k=1}^{n} f(c_k)\,\Delta x_k$, with $c_k$ any point of the $k$-th piece. The [norm](article:sigma-notation-and-limits-of-finite-sums#norm-of-a-partition) $\Vert P\Vert$ is the width of the widest piece. In symbols:

$$\int_a^b f(x)\,dx=\lim_{\Vert P\Vert\to0}\sum_{k=1}^{n}f(c_k)\,\Delta x_k$$

This is more demanding than an ordinary limit in $n$. The partition may have pieces of any widths, and the sample points may be chosen anywhere inside them. All those choices have to agree in the end.

When they do, $f$ is called integrable on $[a,b]$.`,
            T`**Ini limit jumlah Riemann: potong selangnya, kalikan sebuah nilai fungsi pada tiap bagian dengan lebar bagian itu, jumlahkan, lalu buat semua bagian makin tipis.** Jika setiap cara seperti itu menuju satu bilangan yang sama, bilangan itulah integral tentunya.

[Jumlah Riemann](article:sigma-notation-and-limits-of-finite-sums#riemann-sums) pada partisi $[a,b]$ berbentuk $\sum_{k=1}^{n} f(c_k)\,\Delta x_k$, dengan $c_k$ titik mana pun pada bagian ke-$k$. [Norma](article:sigma-notation-and-limits-of-finite-sums#norm-of-a-partition) $\Vert P\Vert$ adalah lebar bagian terlebar. Dalam lambang:

$$\int_a^b f(x)\,dx=\lim_{\Vert P\Vert\to0}\sum_{k=1}^{n}f(c_k)\,\Delta x_k$$

Ini lebih menuntut daripada limit biasa terhadap $n$. Partisinya boleh punya bagian selebar apa pun, dan titik sampelnya boleh dipilih di mana saja di dalamnya. Semua pilihan itu harus sepakat pada akhirnya.

Jika sepakat, $f$ disebut terintegralkan pada $[a,b]$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- the notation */
    {
      id: 'reading-the-integral-sign',
      heading: L('How do you read the integral sign and its limits?', 'Bagaimana membaca tanda integral beserta batasnya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**$\int_a^b f(x)\,dx$ is read "the integral from $a$ to $b$ of $f$ of $x$, $dx$", and each part of it remembers a part of the Riemann sum.**

| Part | Name | What it replaces in the sum |
|---|---|---|
| $\int$ | integral sign | the sigma $\sum$, as a stretched S |
| $a$ | lower limit of integration | the first point of the partition |
| $b$ | upper limit of integration | the last point of the partition |
| $f(x)$ | integrand | the heights $f(c_k)$ |
| $dx$ | names the variable of integration | the widths $\Delta x_k$ |

The letter inside does not change the value:

$$\int_0^2 x^2\,dx=\int_0^2 t^2\,dt=\int_0^2 u^2\,du$$

All three describe the same sums, so $x$, $t$ and $u$ are called dummy variables, exactly like the index of a sum. The value depends only on the function and the two limits.

The result is a number. That is the difference from the [indefinite integral](article:antiderivatives#indefinite-integral) $\int f(x)\,dx$, written without limits, which stands for a family of functions.`,
            T`**$\int_a^b f(x)\,dx$ dibaca "integral dari $a$ sampai $b$ dari $f$ dari $x$, $dx$", dan tiap bagiannya mengingat satu bagian jumlah Riemann.**

| Bagian | Nama | Pengganti apa pada jumlah |
|---|---|---|
| $\int$ | tanda integral | sigma $\sum$, sebagai huruf S yang diregangkan |
| $a$ | batas bawah integrasi | titik pertama partisi |
| $b$ | batas atas integrasi | titik terakhir partisi |
| $f(x)$ | integran | tinggi $f(c_k)$ |
| $dx$ | menyebut peubah integrasi | lebar $\Delta x_k$ |

Huruf di dalamnya tidak mengubah nilai:

$$\int_0^2 x^2\,dx=\int_0^2 t^2\,dt=\int_0^2 u^2\,du$$

Ketiganya menggambarkan jumlah yang sama, sehingga $x$, $t$, dan $u$ disebut peubah boneka, persis seperti indeks pada jumlah. Nilainya hanya bergantung pada fungsi dan kedua batas.

Hasilnya sebuah bilangan. Itulah bedanya dengan [integral tak tentu](article:antiderivatives#indefinite-integral) $\int f(x)\,dx$, yang ditulis tanpa batas dan mewakili satu keluarga fungsi.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- epsilon and delta */
    {
      id: 'epsilon-and-delta',
      heading: L('What does the definition with epsilon and delta say?', 'Apa isi definisi dengan epsilon dan delta?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The number $J$ is the definite integral if, for every tolerance $\varepsilon>0$, there is a $\delta>0$ such that every Riemann sum on every partition with $\Vert P\Vert<\delta$ lies within $\varepsilon$ of $J$.**

$$\Vert P\Vert<\delta\quad\Rightarrow\quad\left\vert\sum_{k=1}^{n}f(c_k)\,\Delta x_k-J\right\vert<\varepsilon$$

Read it as a game. A challenger names the accuracy $\varepsilon$. You answer with a width $\delta$. From then on the challenger may cut the interval and pick the points however they like, as long as no piece is as wide as $\delta$, and the sum must still be within $\varepsilon$ of $J$.

For an increasing function the game is easy to win. On each piece the sum and the integral both lie between the left-end and right-end rectangles, and all those differences stacked together have a total height of $f(b)-f(a)$. So the distance from $J$ is less than $\left(f(b)-f(a)\right)\Vert P\Vert$.

For $x^2$ on $[0,2]$ this is $4\Vert P\Vert$, and $\delta=\frac{\varepsilon}{4}$ wins: with $\varepsilon=0.1$ any partition whose pieces are narrower than $0.025$ will do. The widget draws thirty partitions at random each time. Loosen the bound on the norm tenfold and take the right ends, and the sums leave the band.`,
            T`**Bilangan $J$ adalah integral tentu jika untuk setiap toleransi $\varepsilon>0$ ada $\delta>0$ sehingga setiap jumlah Riemann pada setiap partisi dengan $\Vert P\Vert<\delta$ berjarak kurang dari $\varepsilon$ dari $J$.**

$$\Vert P\Vert<\delta\quad\Rightarrow\quad\left\vert\sum_{k=1}^{n}f(c_k)\,\Delta x_k-J\right\vert<\varepsilon$$

Bacalah sebagai permainan. Penantang menyebut ketelitian $\varepsilon$. Kamu menjawab dengan lebar $\delta$. Setelah itu penantang boleh memotong selang dan memilih titik sesukanya, asalkan tidak ada bagian selebar $\delta$ atau lebih, dan jumlahnya tetap harus berjarak kurang dari $\varepsilon$ dari $J$.

Untuk fungsi naik permainan ini mudah dimenangkan. Pada tiap bagian, jumlah dan integral sama-sama berada di antara persegi panjang ujung kiri dan ujung kanan, dan semua selisih itu jika ditumpuk tingginya $f(b)-f(a)$. Jadi jarak dari $J$ kurang dari $\left(f(b)-f(a)\right)\Vert P\Vert$.

Untuk $x^2$ pada $[0,2]$ itu $4\Vert P\Vert$, dan $\delta=\frac{\varepsilon}{4}$ menang: dengan $\varepsilon=0{,}1$, partisi apa pun yang bagiannya lebih sempit dari $0{,}025$ sudah cukup. Widget menarik tiga puluh partisi acak setiap kali. Longgarkan batas normanya sepuluh kali dan ambil ujung kanan, maka jumlah-jumlahnya keluar dari pita.`,
          ),
        },
        { kind: 'widget', name: 'dieps' },
      ],
    },

    /* ----------------------------------------------------------------------------- integrability */
    {
      id: 'integrable-functions',
      heading: L('Which functions are integrable?', 'Fungsi apa saja yang terintegralkan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Every function that is continuous on $[a,b]$ is integrable there, and so is a bounded function with only finitely many jumps.**

The idea is to compare two special sums. The upper sum uses the largest value of $f$ on each piece, the lower sum the smallest, and every Riemann sum is caught between them. If the gap between upper and lower sum can be made as small as we like, all sums are forced to one number.

| Function | Lower and upper sums with $n$ equal pieces | Gap | Integrable? |
|---|---|---|---|
| $x^2$ on $[0,2]$ | both tend to $\frac83$ | $\frac8n$ | yes |
| $1$ before $x=1$, $3$ from there on, on $[0,2]$ | both tend to $4$ | $\frac4n$ | yes |
| $1$ at rationals, $0$ at irrationals, on $[0,1]$ | always $0$ and $1$ | $1$ | no |

A single jump does no harm: only the one piece that contains it keeps a gap, and that piece gets thinner.

The last function was described by Dirichlet. Every piece, however short, contains rational and irrational numbers. Picking rational sample points gives the sum $1$, picking irrational ones gives $0$, so no number can be the limit. It has no definite integral in this sense.`,
            T`**Setiap fungsi yang kontinu pada $[a,b]$ terintegralkan di sana, demikian pula fungsi terbatas yang hanya punya berhingga banyak lompatan.**

Gagasannya adalah membandingkan dua jumlah khusus. Jumlah atas memakai nilai terbesar $f$ pada tiap bagian, jumlah bawah memakai nilai terkecil, dan setiap jumlah Riemann terjepit di antaranya. Jika selisih jumlah atas dan bawah bisa dibuat sekecil yang kita mau, semua jumlah dipaksa menuju satu bilangan.

| Fungsi | Jumlah bawah dan atas dengan $n$ bagian sama | Selisih | Terintegralkan? |
|---|---|---|---|
| $x^2$ pada $[0,2]$ | keduanya menuju $\frac83$ | $\frac8n$ | ya |
| $1$ sebelum $x=1$, $3$ mulai dari sana, pada $[0,2]$ | keduanya menuju $4$ | $\frac4n$ | ya |
| $1$ di rasional, $0$ di irasional, pada $[0,1]$ | selalu $0$ dan $1$ | $1$ | tidak |

Satu lompatan tidak merusak: hanya satu bagian yang memuatnya yang menyisakan selisih, dan bagian itu makin tipis.

Fungsi terakhir digambarkan oleh Dirichlet. Setiap bagian, sependek apa pun, memuat bilangan rasional dan irasional. Memilih titik sampel rasional memberi jumlah $1$, memilih yang irasional memberi $0$, sehingga tidak ada bilangan yang bisa menjadi limitnya. Dalam pengertian ini ia tidak punya integral tentu.`,
          ),
        },
        { kind: 'widget', name: 'dijump' },
      ],
    },

    /* ----------------------------------------------------------------------------- from the definition */
    {
      id: 'evaluating-from-the-definition',
      heading: L('How do you evaluate an integral from the definition?', 'Bagaimana menghitung integral langsung dari definisinya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Once a function is known to be integrable, any convenient partition will do, so take $n$ equal pieces with right ends and let $n$ grow.**

$$\int_a^b f(x)\,dx=\lim_{n\to\infty}\sum_{k=1}^{n}f\!\left(a+k\,\frac{b-a}{n}\right)\frac{b-a}{n}$$

Take $\int_1^3 x^2\,dx$. The width is $\frac2n$ and the right ends are $x_k=1+\frac{2k}{n}$:

$$\sum_{k=1}^{n}\left(1+\frac{4k}{n}+\frac{4k^2}{n^2}\right)\frac2n=2+4\left(1+\frac1n\right)+\frac43\left(1+\frac1n\right)\left(2+\frac1n\right)$$

The limit is $2+4+\frac83=\frac{26}{3}$.

| $n$ | right-end sum |
|---|---|
| $10$ | $9.48$ |
| $100$ | $8.7468$ |
| $1000$ | $8.674668$ |

The sums creep down toward $\frac{26}{3}\approx 8.666667$. Without the theorem on integrability this calculation would only show what one family of sums does; with it, the answer holds for all of them.`,
            T`**Begitu fungsinya diketahui terintegralkan, partisi mana pun yang nyaman boleh dipakai, jadi ambil $n$ bagian sama dengan ujung kanan lalu besarkan $n$.**

$$\int_a^b f(x)\,dx=\lim_{n\to\infty}\sum_{k=1}^{n}f\!\left(a+k\,\frac{b-a}{n}\right)\frac{b-a}{n}$$

Ambil $\int_1^3 x^2\,dx$. Lebarnya $\frac2n$ dan ujung kanannya $x_k=1+\frac{2k}{n}$:

$$\sum_{k=1}^{n}\left(1+\frac{4k}{n}+\frac{4k^2}{n^2}\right)\frac2n=2+4\left(1+\frac1n\right)+\frac43\left(1+\frac1n\right)\left(2+\frac1n\right)$$

Limitnya $2+4+\frac83=\frac{26}{3}$.

| $n$ | jumlah ujung kanan |
|---|---|
| $10$ | $9{,}48$ |
| $100$ | $8{,}7468$ |
| $1000$ | $8{,}674668$ |

Jumlahnya merayap turun menuju $\frac{26}{3}\approx 8{,}666667$. Tanpa teorema keterintegralan, hitungan ini hanya menunjukkan perilaku satu keluarga jumlah; dengan teorema itu, jawabannya berlaku untuk semuanya.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- signed area */
    {
      id: 'signed-area',
      heading: L('Can a definite integral be negative?', 'Bisakah integral tentu bernilai negatif?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Yes: where the graph is below the axis the heights $f(c_k)$ are negative, so that area is subtracted.** For $a<b$ the integral is the area above the axis minus the area below it.

For $x-1$ on $[0,3]$ there is a triangle of area $\frac12$ below the axis and a triangle of area $2$ above it:

$$\int_0^3(x-1)\,dx=2-\frac12=\frac32$$

The total area between graph and axis is different: $2+\frac12=\frac52$. It is the integral of the absolute value, $\int_0^3\left\vert x-1\right\vert dx$. The same idea, applied to the gap between two graphs instead of a graph and the axis, gives the [area between curves](article:area-between-curves).

| Integral | Area above | Area below | Value | Total area |
|---|---|---|---|---|
| $\int_0^3(x-1)\,dx$ | $2$ | $\frac12$ | $\frac32$ | $\frac52$ |
| $\int_0^{2\pi}\sin x\,dx$ | $2$ | $2$ | $0$ | $4$ |
| $\int_0^3(x^2-4)\,dx$ | $\frac73$ | $\frac{16}{3}$ | $-3$ | $\frac{23}{3}$ |

An integral of $0$ therefore does not mean that nothing is there. It means the parts balance.

When the graph never goes below the axis, the integral is the area under it. In fact this is how the area of such a region with a curved edge is defined. Try moving the upper limit to the left of the lower one in the widget: every width $\Delta x_k$ turns negative and the sign flips.`,
            T`**Bisa: di tempat grafik berada di bawah sumbu, tinggi $f(c_k)$ negatif, sehingga luas itu dikurangkan.** Untuk $a<b$ integralnya adalah luas di atas sumbu dikurangi luas di bawahnya.

Untuk $x-1$ pada $[0,3]$ ada segitiga seluas $\frac12$ di bawah sumbu dan segitiga seluas $2$ di atasnya:

$$\int_0^3(x-1)\,dx=2-\frac12=\frac32$$

Luas total antara grafik dan sumbu berbeda: $2+\frac12=\frac52$. Itu integral dari nilai mutlaknya, $\int_0^3\left\vert x-1\right\vert dx$. Gagasan yang sama, diterapkan pada jarak antara dua grafik dan bukan antara grafik dan sumbu, menghasilkan [luas di antara kurva](article:area-between-curves).

| Integral | Luas di atas | Luas di bawah | Nilai | Luas total |
|---|---|---|---|---|
| $\int_0^3(x-1)\,dx$ | $2$ | $\frac12$ | $\frac32$ | $\frac52$ |
| $\int_0^{2\pi}\sin x\,dx$ | $2$ | $2$ | $0$ | $4$ |
| $\int_0^3(x^2-4)\,dx$ | $\frac73$ | $\frac{16}{3}$ | $-3$ | $\frac{23}{3}$ |

Jadi integral bernilai $0$ tidak berarti tidak ada apa-apa. Artinya bagian-bagiannya seimbang.

Jika grafik tidak pernah turun di bawah sumbu, integralnya adalah luas di bawahnya. Begitulah sebenarnya luas daerah semacam itu, yang bertepi lengkung, didefinisikan. Coba geser batas atas ke kiri batas bawah pada widget: setiap lebar $\Delta x_k$ menjadi negatif dan tandanya berbalik.`,
          ),
        },
        { kind: 'widget', name: 'disigned' },
      ],
    },

    /* ----------------------------------------------------------------------------- geometry */
    {
      id: 'integrals-from-geometry',
      heading: L('Which integrals can be found with geometry?', 'Integral apa yang bisa dicari dengan geometri?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Whenever the region is made of rectangles, triangles and pieces of [circles](article:circles), add their areas with the sign of their side of the axis, and no limit has to be computed.**

| Integral | Pieces | Value |
|---|---|---|
| $\int_1^3(2x+1)\,dx$ | rectangle $6$ and triangle $4$ | $10$ |
| $\int_0^4\left\vert x-1\right\vert dx$ | triangles $\frac12$ and $\frac92$ | $5$ |
| $\int_{-2}^{2}\sqrt{4-x^2}\,dx$ | half disk of radius $2$ | $2\pi$ |
| $\int_0^1\left(1+\sqrt{1-x^2}\right)dx$ | square $1$ and quarter disk | $1+\frac{\pi}{4}$ |
| $\int_0^3(x-2)\,dx$ | $2$ below and $\frac12$ above | $-\frac32$ |
| $\int_{-2}^{2}x^3\,dx$ | two equal regions on opposite sides | $0$ |

The graph of $y=\sqrt{4-x^2}$ is the upper half of the circle $x^2+y^2=4$, which is why its integral involves $\pi$.

The last line needs no area at all: $x^3$ is odd, so each piece on the right has a mirror image of the opposite sign on the left.`,
            T`**Setiap kali daerahnya tersusun dari persegi panjang, segitiga, dan potongan [lingkaran](article:circles), jumlahkan luasnya dengan tanda sesuai sisi sumbunya, dan tidak ada limit yang perlu dihitung.**

| Integral | Bagian | Nilai |
|---|---|---|
| $\int_1^3(2x+1)\,dx$ | persegi panjang $6$ dan segitiga $4$ | $10$ |
| $\int_0^4\left\vert x-1\right\vert dx$ | segitiga $\frac12$ dan $\frac92$ | $5$ |
| $\int_{-2}^{2}\sqrt{4-x^2}\,dx$ | setengah cakram berjari-jari $2$ | $2\pi$ |
| $\int_0^1\left(1+\sqrt{1-x^2}\right)dx$ | persegi $1$ dan seperempat cakram | $1+\frac{\pi}{4}$ |
| $\int_0^3(x-2)\,dx$ | $2$ di bawah dan $\frac12$ di atas | $-\frac32$ |
| $\int_{-2}^{2}x^3\,dx$ | dua daerah sama besar pada sisi berlawanan | $0$ |

Grafik $y=\sqrt{4-x^2}$ adalah setengah atas lingkaran $x^2+y^2=4$, sebab itulah integralnya memuat $\pi$.

Baris terakhir tidak memerlukan luas sama sekali: $x^3$ fungsi ganjil, sehingga tiap bagian di kanan punya bayangan bertanda berlawanan di kiri.`,
          ),
        },
        { kind: 'widget', name: 'digeom' },
      ],
    },

    /* ----------------------------------------------------------------------------- properties */
    {
      id: 'properties',
      heading: L('What are the properties of definite integrals?', 'Apa saja sifat integral tentu?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**There are two conventions about the limits and five properties that follow from the same behavior of finite sums.** Here $f$ and $g$ are integrable and $k$ is a constant.

| Property | Formula |
|---|---|
| order of the limits (a definition) | $\int_b^a f\,dx=-\int_a^b f\,dx$ |
| zero width (a definition) | $\int_a^a f\,dx=0$ |
| constant multiple | $\int_a^b k\,f\,dx=k\int_a^b f\,dx$ |
| sum and difference | $\int_a^b(f\pm g)\,dx=\int_a^b f\,dx\pm\int_a^b g\,dx$ |
| additivity | $\int_a^c f\,dx+\int_c^b f\,dx=\int_a^b f\,dx$ |
| max-min inequality, $a\le b$ | $\min f\cdot(b-a)\le\int_a^b f\,dx\le\max f\cdot(b-a)$ |
| domination, $a\le b$ | if $f\ge g$ then $\int_a^b f\,dx\ge\int_a^b g\,dx$ |

Suppose $\int_0^2 f=4$, $\int_0^5 f=1$ and $\int_0^2 g=-3$. Then:

- $\int_2^0 f=-4$, by the order of the limits.
- $\int_0^2(3f-2g)=3\cdot4-2\cdot(-3)=18$.
- $\int_2^5 f=\int_0^5 f-\int_0^2 f=1-4=-3$, by additivity.

Thanks to the first convention, additivity holds even when $c$ lies outside the interval, as long as $f$ is integrable on all the intervals involved. There is no rule for a product: $\int fg$ is not $\int f\cdot\int g$.`,
            T`**Ada dua kesepakatan tentang batas dan lima sifat yang diturunkan dari perilaku yang sama pada jumlah hingga.** Di sini $f$ dan $g$ terintegralkan dan $k$ konstanta.

| Sifat | Rumus |
|---|---|
| urutan batas (definisi) | $\int_b^a f\,dx=-\int_a^b f\,dx$ |
| lebar nol (definisi) | $\int_a^a f\,dx=0$ |
| kelipatan konstanta | $\int_a^b k\,f\,dx=k\int_a^b f\,dx$ |
| jumlah dan selisih | $\int_a^b(f\pm g)\,dx=\int_a^b f\,dx\pm\int_a^b g\,dx$ |
| keaditifan | $\int_a^c f\,dx+\int_c^b f\,dx=\int_a^b f\,dx$ |
| ketaksamaan maks-min, $a\le b$ | $\min f\cdot(b-a)\le\int_a^b f\,dx\le\max f\cdot(b-a)$ |
| dominasi, $a\le b$ | jika $f\ge g$ maka $\int_a^b f\,dx\ge\int_a^b g\,dx$ |

Misalkan $\int_0^2 f=4$, $\int_0^5 f=1$, dan $\int_0^2 g=-3$. Maka:

- $\int_2^0 f=-4$, karena urutan batasnya.
- $\int_0^2(3f-2g)=3\cdot4-2\cdot(-3)=18$.
- $\int_2^5 f=\int_0^5 f-\int_0^2 f=1-4=-3$, karena keaditifan.

Berkat kesepakatan pertama, keaditifan tetap berlaku walaupun $c$ berada di luar selang, asalkan $f$ terintegralkan pada semua selang yang terlibat. Tidak ada sifat untuk hasil kali: $\int fg$ bukan $\int f\cdot\int g$.`,
          ),
        },
        { kind: 'widget', name: 'diadd' },
      ],
    },

    /* ----------------------------------------------------------------------------- standard integrals */
    {
      id: 'integrals-of-powers',
      heading: L('What are the integrals of a constant, x and x squared?', 'Berapa integral dari konstanta, x, dan x kuadrat?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**For any limits $a$ and $b$: $\int_a^b c\,dx=c(b-a)$, $\int_a^b x\,dx=\frac{b^2-a^2}{2}$ and $\int_a^b x^2\,dx=\frac{b^3-a^3}{3}$.**

The first is a rectangle. For the others, the [limits of sums on $[0,b]$](article:sigma-notation-and-limits-of-finite-sums#areas-under-power-functions) give $\frac{b^2}{2}$ and $\frac{b^3}{3}$, and additivity moves the starting point:

$$\int_a^b x^2\,dx=\int_0^b x^2\,dx-\int_0^a x^2\,dx=\frac{b^3}{3}-\frac{a^3}{3}$$

For instance $\int_1^4 x^2\,dx=\frac{64-1}{3}=21$.

Together with the sum and multiple properties this covers every polynomial of degree two:

$$\int_1^3\left(3x^2-2x+4\right)dx=3\cdot\frac{26}{3}-2\cdot 4+4\cdot 2=26$$

The pattern $\frac{b^{p+1}-a^{p+1}}{p+1}$ continues to higher powers. Explaining why an [antiderivative](article:antiderivatives) shows up here, for every continuous function, is the work of the [Fundamental Theorem of Calculus](article:fundamental-theorem-of-calculus#part-2).`,
            T`**Untuk batas $a$ dan $b$ mana pun: $\int_a^b c\,dx=c(b-a)$, $\int_a^b x\,dx=\frac{b^2-a^2}{2}$, dan $\int_a^b x^2\,dx=\frac{b^3-a^3}{3}$.**

Yang pertama sebuah persegi panjang. Untuk yang lain, [limit jumlah pada $[0,b]$](article:sigma-notation-and-limits-of-finite-sums#areas-under-power-functions) memberi $\frac{b^2}{2}$ dan $\frac{b^3}{3}$, dan keaditifan memindahkan titik awalnya:

$$\int_a^b x^2\,dx=\int_0^b x^2\,dx-\int_0^a x^2\,dx=\frac{b^3}{3}-\frac{a^3}{3}$$

Misalnya $\int_1^4 x^2\,dx=\frac{64-1}{3}=21$.

Bersama sifat jumlah dan kelipatan, ini mencakup setiap polinomial berderajat dua:

$$\int_1^3\left(3x^2-2x+4\right)dx=3\cdot\frac{26}{3}-2\cdot 4+4\cdot 2=26$$

Pola $\frac{b^{p+1}-a^{p+1}}{p+1}$ berlanjut ke pangkat lebih tinggi. Menjelaskan mengapa [antiturunan](article:antiderivatives) muncul di sini, untuk setiap fungsi kontinu, adalah tugas [Teorema Dasar Kalkulus](article:fundamental-theorem-of-calculus#part-2).`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- bounds */
    {
      id: 'bounding-an-integral',
      heading: L('How can you bound an integral without computing it?', 'Bagaimana membatasi integral tanpa menghitungnya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Hold the integrand between two things you can integrate: its smallest and largest values, or two simpler functions that stay below and above it.**

The graph of $\sqrt{1+x^3}$ rises from $1$ to $\sqrt2$ on $[0,1]$, so the max-min inequality gives at once

$$1\le\int_0^1\sqrt{1+x^3}\,dx\le\sqrt2$$

Domination does better. For $u\ge0$ one has $1\le\sqrt{1+u}\le 1+\frac u2$, and with $u=x^3$ the integral lies between $1$ and $\frac98$.

| Integral $J$ | Max-min | Closer functions | Value from fine sums |
|---|---|---|---|
| $\int_0^1\sqrt{1+x^3}\,dx$ | $1\le J\le 1.41421$ | $1\le J\le 1.125$ | $1.111448$ |
| $\int_0^1 e^{-x^2}\,dx$ | $0.36788\le J\le 1$ | $0.66667\le J\le 0.7854$ | $0.746824$ |
| $\int_0^{\pi/2}\sin x\,dx$ | $0\le J\le 1.5708$ | $0.7854\le J\le 1.2337$ | $1$ |

In the second row the closer functions are $1-x^2$ and $\frac{1}{1+x^2}$, and the integral of the latter over $[0,1]$ is $\frac{\pi}{4}$. In the third they are $\frac{2x}{\pi}$, a chord of the sine curve, and $x$, its tangent at $0$.

Bounds like these catch mistakes: a computed value outside the window is certainly wrong.`,
            T`**Apit integrannya di antara dua hal yang bisa kamu integralkan: nilai terkecil dan terbesarnya, atau dua fungsi sederhana yang selalu di bawah dan di atasnya.**

Grafik $\sqrt{1+x^3}$ naik dari $1$ ke $\sqrt2$ pada $[0,1]$, sehingga ketaksamaan maks-min langsung memberi

$$1\le\int_0^1\sqrt{1+x^3}\,dx\le\sqrt2$$

Dominasi memberi hasil lebih baik. Untuk $u\ge0$ berlaku $1\le\sqrt{1+u}\le 1+\frac u2$, dan dengan $u=x^3$ integralnya berada di antara $1$ dan $\frac98$.

| Integral $J$ | Maks-min | Fungsi yang lebih dekat | Nilai dari jumlah halus |
|---|---|---|---|
| $\int_0^1\sqrt{1+x^3}\,dx$ | $1\le J\le 1{,}41421$ | $1\le J\le 1{,}125$ | $1{,}111448$ |
| $\int_0^1 e^{-x^2}\,dx$ | $0{,}36788\le J\le 1$ | $0{,}66667\le J\le 0{,}7854$ | $0{,}746824$ |
| $\int_0^{\pi/2}\sin x\,dx$ | $0\le J\le 1{,}5708$ | $0{,}7854\le J\le 1{,}2337$ | $1$ |

Pada baris kedua fungsi yang lebih dekat itu $1-x^2$ dan $\frac{1}{1+x^2}$, dan integral yang terakhir pada $[0,1]$ adalah $\frac{\pi}{4}$. Pada baris ketiga keduanya $\frac{2x}{\pi}$, tali busur kurva sinus, dan $x$, garis singgungnya di $0$.

Batas seperti ini menangkap kesalahan: nilai hitungan di luar jendelanya pasti salah.`,
          ),
        },
        { kind: 'widget', name: 'dibounds' },
      ],
    },

    /* ----------------------------------------------------------------------------- average value */
    {
      id: 'integral-and-average',
      heading: L('How does an integral define the average of a function?', 'Bagaimana integral mendefinisikan rata-rata suatu fungsi?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The average value of an integrable function on $[a,b]$ is its integral divided by the length of the interval.**

$$\mathrm{av}(f)=\frac{1}{b-a}\int_a^b f(x)\,dx$$

It is the limit of ordinary averages. Take $n$ evenly spaced values and average them: $\frac1n\sum f(c_k)$. Since $\Delta x=\frac{b-a}{n}$, this equals $\frac{1}{b-a}\sum f(c_k)\,\Delta x$, a Riemann sum divided by $b-a$.

For $x^2$ on $[0,3]$ the integral is $9$, so the average is $3$. The function takes that value at $x=\sqrt3\approx1.732$. For $x-1$ on the same interval the average is $\frac{3/2}{3}=\frac12$.

This turns the [estimate of an average from samples](article:area-and-estimating-with-finite-sums#average-value-of-a-function) into an exact definition, valid also for functions that change sign.`,
            T`**Nilai rata-rata fungsi terintegralkan pada $[a,b]$ adalah integralnya dibagi panjang selang.**

$$\mathrm{av}(f)=\frac{1}{b-a}\int_a^b f(x)\,dx$$

Ini limit dari rata-rata biasa. Ambil $n$ nilai yang tersebar merata lalu rata-ratakan: $\frac1n\sum f(c_k)$. Karena $\Delta x=\frac{b-a}{n}$, ini sama dengan $\frac{1}{b-a}\sum f(c_k)\,\Delta x$, jumlah Riemann dibagi $b-a$.

Untuk $x^2$ pada $[0,3]$ integralnya $9$, jadi rata-ratanya $3$. Fungsi mengambil nilai itu di $x=\sqrt3\approx1{,}732$. Untuk $x-1$ pada selang yang sama rata-ratanya $\frac{3/2}{3}=\frac12$.

Ini mengubah [taksiran rata-rata dari sampel](article:area-and-estimating-with-finite-sums#average-value-of-a-function) menjadi definisi eksak, yang berlaku juga untuk fungsi yang berganti tanda.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- numerics */
    {
      id: 'approximating-an-integral',
      heading: L('How do you approximate an integral that has no simple formula?', 'Bagaimana menghampiri integral yang tak punya rumus sederhana?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Compute a Riemann sum with many pieces; taking the heights at the midpoints is usually a very good choice.**

$$\int_a^b f(x)\,dx\approx\frac{b-a}{n}\left(f(c_1)+f(c_2)+\cdots+f(c_n)\right),\qquad c_k=a+\left(k-\tfrac12\right)\frac{b-a}{n}$$

The function $e^{-x^2}$ is a famous case: it is continuous, so its integral exists, yet no formula made of the familiar functions is an antiderivative of it. On $[0,1]$ the value is about $0.746824$.

| $n$ | midpoint sum | its error | right-end sum |
|---|---|---|---|
| $2$ | $0.754598$ | $0.007774$ | $0.573340$ |
| $5$ | $0.748053$ | $0.001229$ | $0.681156$ |
| $10$ | $0.747131$ | $0.000307$ | $0.714605$ |
| $100$ | $0.746827$ | $0.000003$ | $0.743657$ |

With ten times as many pieces the midpoint error falls about a hundredfold, while the right-end error falls only about tenfold. On a short piece a smooth graph is nearly a straight line, and for a straight line the midpoint rectangle has exactly the right area.`,
            T`**Hitung jumlah Riemann dengan banyak bagian; mengambil tinggi di titik tengah biasanya pilihan yang sangat baik.**

$$\int_a^b f(x)\,dx\approx\frac{b-a}{n}\left(f(c_1)+f(c_2)+\cdots+f(c_n)\right),\qquad c_k=a+\left(k-\tfrac12\right)\frac{b-a}{n}$$

Fungsi $e^{-x^2}$ contoh terkenal: ia kontinu, jadi integralnya ada, tetapi tidak ada rumus dari fungsi-fungsi yang lazim yang menjadi antiturunannya. Pada $[0,1]$ nilainya sekitar $0{,}746824$.

| $n$ | jumlah titik tengah | galatnya | jumlah ujung kanan |
|---|---|---|---|
| $2$ | $0{,}754598$ | $0{,}007774$ | $0{,}573340$ |
| $5$ | $0{,}748053$ | $0{,}001229$ | $0{,}681156$ |
| $10$ | $0{,}747131$ | $0{,}000307$ | $0{,}714605$ |
| $100$ | $0{,}746827$ | $0{,}000003$ | $0{,}743657$ |

Dengan bagian sepuluh kali lebih banyak, galat titik tengah turun sekitar seratus kali, sedangkan galat ujung kanan hanya turun sekitar sepuluh kali. Pada bagian yang pendek, grafik mulus hampir berupa garis lurus, dan untuk garis lurus persegi panjang titik tengah luasnya tepat.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- code */
    {
      id: 'integrals-in-code',
      heading: L('How do you compute a definite integral in code?', 'Bagaimana menghitung integral tentu dengan kode?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A loop over the pieces is enough for an approximation, and running it with more pieces shows how far the digits have settled.** The Python program uses the midpoint rule, then a partition with random cuts and random points, and last compares an integral with a total area.`,
            T`**Satu perulangan atas bagian-bagian cukup untuk hampiran, dan menjalankannya dengan bagian lebih banyak menunjukkan sejauh mana angkanya sudah mantap.** Program Python memakai aturan titik tengah, lalu partisi dengan potongan dan titik acak, dan terakhir membandingkan integral dengan luas total.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('Midpoint sums, a random partition, and total area', 'Jumlah titik tengah, partisi acak, dan luas total'),
          code: `import math
import random

def midpoint(f, a, b, n):
    h = (b - a) / n
    return sum(f(a + (k + 0.5) * h) for k in range(n)) * h

f = lambda x: math.exp(-x * x)
for n in (2, 5, 10, 100):
    print(n, f"{midpoint(f, 0, 1, n):.6f}")

# random cuts and random sample points approach the same number
random.seed(1)
cuts = sorted([0.0, 1.0] + [random.random() for _ in range(9999)])
total = sum(f(random.uniform(x0, x1)) * (x1 - x0) for x0, x1 in zip(cuts, cuts[1:]))
print(f"{total:.4f}")

g = lambda x: x - 1
print(f"integral {midpoint(g, 0, 3, 3000):.4f}")
print(f"total area {midpoint(lambda x: abs(g(x)), 0, 3, 3000):.4f}")
# 2 0.754598
# 5 0.748053
# 10 0.747131
# 100 0.746827
# 0.7468
# integral 1.5000
# total area 2.5000`,
        },
        {
          kind: 'text',
          text: L(
            T`For an increasing function the left-end sum is a lower sum and the right-end sum an upper sum, so a program can report a window that is certain to contain the integral.`,
            T`Untuk fungsi naik, jumlah ujung kiri adalah jumlah bawah dan jumlah ujung kanan adalah jumlah atas, sehingga program bisa melaporkan jendela yang pasti memuat integralnya.`,
          ),
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('A guaranteed window for an increasing function', 'Jendela yang pasti untuk fungsi naik'),
          code: `const f = (x) => Math.sqrt(1 + x ** 3)

// n equal pieces of [0, 1]; t says where in each piece the height is taken
function sum(n, t) {
  let s = 0
  for (let k = 0; k < n; k++) s += f((k + t) / n) / n
  return s
}

for (const n of [1, 10, 100, 1000]) {
  console.log(\`n = \${n}: \${sum(n, 0).toFixed(5)} <= J <= \${sum(n, 1).toFixed(5)}\`)
}
console.log(\`midpoint: \${sum(1000, 0.5).toFixed(6)}\`)
// n = 1: 1.00000 <= J <= 1.41421
// n = 10: 1.09162 <= J <= 1.13304
// n = 100: 1.10939 <= J <= 1.11353
// n = 1000: 1.11124 <= J <= 1.11166
// midpoint: 1.111448`,
        },
        {
          kind: 'text',
          text: L(
            T`The C++ program plays the epsilon game for $x^2$ on $[0,2]$: it takes enough equal pieces to make them narrower than $\delta=\frac\varepsilon4$ and measures the error that remains.`,
            T`Program C++ memainkan permainan epsilon untuk $x^2$ pada $[0,2]$: ia mengambil cukup banyak bagian sama agar lebarnya kurang dari $\delta=\frac\varepsilon4$ lalu mengukur galat yang tersisa.`,
          ),
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('Choosing delta from epsilon', 'Memilih delta dari epsilon'),
          code: `#include <cstdio>

int main() {
    double eps[3] = {0.5, 0.1, 0.01};
    int pieces[3] = {17, 81, 801};
    for (int i = 0; i < 3; i++) {
        double delta = eps[i] / 4;
        int n = pieces[i];
        double h = 2.0 / n;
        double s = 0;
        for (int k = 1; k <= n; k++) s += (k * h) * (k * h) * h;
        printf("eps %.2f: width %.6f < %.6f; error %.5f\\n", eps[i], h, delta, s - 8.0 / 3);
    }
    return 0;
}
/* output:
eps 0.50: width 0.117647 < 0.125000; error 0.23991
eps 0.10: width 0.024691 < 0.025000; error 0.04959
eps 0.01: width 0.002497 < 0.002500; error 0.00500
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('Who defined the definite integral?', 'Siapa yang mendefinisikan integral tentu?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Leibniz gave the sign in 1675, Cauchy gave a definition by sums for continuous functions in 1823, and Riemann gave the general definition in 1854.**

Leibniz wrote a long letter S, for summa, to stand for a sum of infinitely many thin strips. The habit of placing the two limits below and above the sign goes back to Joseph Fourier, whose book on heat appeared in 1822.

Augustin-Louis Cauchy defined the integral of a continuous function as the limit of sums that use the left end of each piece, and argued that the limit exists. In 1829 Dirichlet pointed to the function that takes one value at rationals and another at irrationals as something integration could not handle.

Bernhard Riemann, in the work he presented in 1854 and that was published after his death, allowed any sample point in each piece and asked which functions then have a limit. Gaston Darboux reformulated the theory with upper and lower sums in 1875.

In 1902 Henri Lebesgue built a more powerful integral, which cuts up the values of a function instead of its domain. With it, Dirichlet's function has the integral $0$.`,
            T`**Leibniz memberi lambangnya pada 1675, Cauchy memberi definisi lewat jumlah untuk fungsi kontinu pada 1823, dan Riemann memberi definisi umum pada 1854.**

Leibniz menulis huruf S panjang, dari summa, untuk mewakili jumlah tak hingga banyak jalur tipis. Kebiasaan menaruh kedua batas di bawah dan di atas tandanya berasal dari Joseph Fourier, yang bukunya tentang panas terbit pada 1822.

Augustin-Louis Cauchy mendefinisikan integral fungsi kontinu sebagai limit jumlah yang memakai ujung kiri tiap bagian, dan memberi argumen bahwa limitnya ada. Pada 1829 Dirichlet menunjuk fungsi yang mengambil satu nilai di bilangan rasional dan nilai lain di bilangan irasional sebagai sesuatu yang tidak bisa ditangani pengintegralan.

Bernhard Riemann, dalam karya yang ia sampaikan pada 1854 dan terbit setelah ia wafat, membolehkan titik sampel sembarang pada tiap bagian lalu bertanya fungsi mana yang tetap punya limit. Gaston Darboux merumuskan ulang teorinya dengan jumlah atas dan bawah pada 1875.

Pada 1902 Henri Lebesgue membangun integral yang lebih kuat, yang memotong nilai fungsi, bukan daerah asalnya. Dengannya, fungsi Dirichlet punya integral $0$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What are the common mistakes with definite integrals?', 'Apa kesalahan umum pada integral tentu?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**These eight slips cause most wrong answers about definite integrals, each shown with the correct statement.**

| Mistake | Correct |
|---|---|
| ❌ An integral is always an area, so it is never negative | Area below the axis counts as negative. |
| ❌ Total area between graph and axis equals $\int_a^b f$ | Total area is $\int_a^b\vert f\vert$; split where $f$ changes sign. |
| ❌ $\int_b^a f=\int_a^b f$ | Swapping the limits changes the sign. |
| ❌ $\int_a^b fg=\int_a^b f\cdot\int_a^b g$ | There is no product rule for integrals. |
| ❌ $\int_a^b 5\,dx=5$ | It is a rectangle: $5(b-a)$. |
| ❌ $\int_a^b x^2\,dx=\frac{(b-a)^3}{3}$ | Subtract the cubes: $\frac{b^3-a^3}{3}$. |
| ❌ A function with a jump has no integral | Finitely many jumps are allowed in a bounded function. |
| ❌ An integral of $0$ means $f$ is $0$ | Positive and negative parts may balance. |`,
            T`**Delapan kekeliruan ini penyebab sebagian besar jawaban salah tentang integral tentu, masing-masing dengan pernyataan yang benar.**

| Kesalahan | Yang benar |
|---|---|
| ❌ Integral selalu luas, jadi tidak pernah negatif | Luas di bawah sumbu dihitung negatif. |
| ❌ Luas total antara grafik dan sumbu sama dengan $\int_a^b f$ | Luas total adalah $\int_a^b\vert f\vert$; pecah di tempat $f$ berganti tanda. |
| ❌ $\int_b^a f=\int_a^b f$ | Menukar batas mengubah tandanya. |
| ❌ $\int_a^b fg=\int_a^b f\cdot\int_a^b g$ | Tidak ada sifat perkalian untuk integral. |
| ❌ $\int_a^b 5\,dx=5$ | Itu persegi panjang: $5(b-a)$. |
| ❌ $\int_a^b x^2\,dx=\frac{(b-a)^3}{3}$ | Kurangkan pangkat tiganya: $\frac{b^3-a^3}{3}$. |
| ❌ Fungsi yang melompat tidak punya integral | Berhingga banyak lompatan boleh pada fungsi terbatas. |
| ❌ Integral bernilai $0$ berarti $f$ sama dengan $0$ | Bagian positif dan negatifnya bisa seimbang. |`,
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
            'Try each one with pencil and paper before you type. When an answer misses, open a hint and have another go.',
            'Kerjakan tiap soal dengan pensil dan kertas sebelum mengetik. Jika jawabannya meleset, buka petunjuknya lalu coba lagi.',
          ),
        },
        {
          kind: 'activity',
          title: L('Use the properties', 'Pakai sifatnya'),
          step: {
            kind: 'math',
            id: 'p1',
            hints: [L(T`For the first, subtract the integral over $[1,3]$ from the one over $[1,5]$.`, T`Untuk yang pertama, kurangkan integral pada $[1,3]$ dari integral pada $[1,5]$.`), L(T`For the second, take $2$ times one integral minus $3$ times the other.`, T`Untuk yang kedua, ambil $2$ kali integral yang satu dikurangi $3$ kali yang lain.`)],
            explain: L(T`$\int_3^5 f=7-10=-3$ and $\int_1^5(2f-3g)=14+6=20$.`, T`$\int_3^5 f=7-10=-3$ dan $\int_1^5(2f-3g)=14+6=20$.`),
            prompt: L(T`Given $\int_1^5 f=7$, $\int_1^3 f=10$ and $\int_1^5 g=-2$, find $A=\int_3^5 f$ and $B=\int_1^5(2f-3g)$.`, T`Diketahui $\int_1^5 f=7$, $\int_1^3 f=10$, dan $\int_1^5 g=-2$, carilah $A=\int_3^5 f$ dan $B=\int_1^5(2f-3g)$.`),
            given: String.raw`\int_1^5 f=7,\quad\int_1^3 f=10,\quad\int_1^5 g=-2`,
            blanks: [
              { label: 'A =', answer: -3, tol: 0.001 },
              { label: 'B =', answer: 20, tol: 0.001 },
            ],
          },
        },
        {
          kind: 'activity',
          title: L('See the shape', 'Kenali bentuknya'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`Square $y=\sqrt{9-x^2}$ and recognize the curve.`, T`Kuadratkan $y=\sqrt{9-x^2}$ lalu kenali kurvanya.`), L(T`It is half of a disk of radius $3$.`, T`Itu setengah cakram berjari-jari $3$.`)],
            explain: L(T`$\frac12\pi\cdot 3^2=\frac{9\pi}{2}\approx 14.137$.`, T`$\frac12\pi\cdot 3^2=\frac{9\pi}{2}\approx 14{,}137$.`),
            prompt: L(T`Evaluate the integral with geometry, to two decimals.`, T`Hitung integralnya dengan geometri, sampai dua desimal.`),
            given: String.raw`\int_{-3}^{3}\sqrt{9-x^2}\,dx`,
            blanks: [{ label: 'J ≈', answer: 14.137, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('Integral and total area', 'Integral dan luas total'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`The graph crosses the axis at $x=2$.`, T`Grafiknya memotong sumbu di $x=2$.`), L(T`The two triangles have areas $2$ and $\frac92$.`, T`Luas kedua segitiganya $2$ dan $\frac92$.`)],
            explain: L(T`$J=\frac92-2=2.5$ and $S=\frac92+2=6.5$.`, T`$J=\frac92-2=2{,}5$ dan $S=\frac92+2=6{,}5$.`),
            prompt: L(T`For $f(x)=x-2$ on $[0,5]$, find the integral $J$ and the total area $S$ between the graph and the axis.`, T`Untuk $f(x)=x-2$ pada $[0,5]$, carilah integral $J$ dan luas total $S$ antara grafik dan sumbu.`),
            given: String.raw`J=\int_0^5(x-2)\,dx`,
            blanks: [
              { label: 'J =', answer: 2.5, tol: 0.001 },
              { label: 'S =', answer: 6.5, tol: 0.001 },
            ],
          },
        },
        {
          kind: 'activity',
          title: L('An integral and an average', 'Integral dan rata-rata'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`Use $\frac{b^3-a^3}{3}$.`, T`Pakai $\frac{b^3-a^3}{3}$.`), L(T`For the average, divide by the length $5-2$.`, T`Untuk rata-ratanya, bagi dengan panjang $5-2$.`)],
            explain: L(T`$J=\frac{125-8}{3}=39$ and the average is $\frac{39}{3}=13$.`, T`$J=\frac{125-8}{3}=39$ dan rata-ratanya $\frac{39}{3}=13$.`),
            prompt: L(T`Find $J=\int_2^5 x^2\,dx$ and the average value $m$ of $x^2$ on $[2,5]$.`, T`Carilah $J=\int_2^5 x^2\,dx$ dan nilai rata-rata $m$ dari $x^2$ pada $[2,5]$.`),
            given: String.raw`J=\int_2^5 x^2\,dx`,
            blanks: [
              { label: 'J =', answer: 39, tol: 0.001 },
              { label: 'm =', answer: 13, tol: 0.001 },
            ],
          },
        },
        {
          kind: 'activity',
          title: L('Answer the challenge', 'Jawab tantangannya'),
          step: {
            kind: 'math',
            id: 'p5',
            hints: [L(T`For an increasing function the error is less than $\left(f(b)-f(a)\right)\Vert P\Vert$.`, T`Untuk fungsi naik galatnya kurang dari $\left(f(b)-f(a)\right)\Vert P\Vert$.`), L(T`Here $f(2)-f(0)=6$.`, T`Di sini $f(2)-f(0)=6$.`)],
            explain: L(T`$6\,\delta=0.3$ gives $\delta=0.05$.`, T`$6\,\delta=0{,}3$ memberi $\delta=0{,}05$.`),
            prompt: L(T`For $f(x)=3x$ on $[0,2]$ and $\varepsilon=0.3$, which $\delta$ does the bound for increasing functions give?`, T`Untuk $f(x)=3x$ pada $[0,2]$ dan $\varepsilon=0{,}3$, $\delta$ berapa yang diberikan batas untuk fungsi naik?`),
            given: String.raw`\left(f(2)-f(0)\right)\delta=\varepsilon`,
            blanks: [{ label: 'δ =', answer: 0.05, tol: 0.001 }],
          },
        },
        {
          kind: 'activity',
          title: L('True or false?', 'Benar atau salah?'),
          step: {
            kind: 'judge',
            id: 'p6',
            prompt: L('Decide whether each statement is True or False.', 'Tentukan tiap pernyataan Benar atau Salah.'),
            statements: [
              L(T`$\int_4^4 f(x)\,dx=0$ whenever $f(4)$ exists.`, T`$\int_4^4 f(x)\,dx=0$ asalkan $f(4)$ ada.`),
              L(T`$\int_0^1 x\cdot x\,dx=\int_0^1 x\,dx\cdot\int_0^1 x\,dx$.`, T`$\int_0^1 x\cdot x\,dx=\int_0^1 x\,dx\cdot\int_0^1 x\,dx$.`),
              L(T`A function that is continuous on $[a,b]$ is integrable there.`, T`Fungsi yang kontinu pada $[a,b]$ terintegralkan di sana.`),
              L(T`A bounded function with one jump cannot be integrated.`, T`Fungsi terbatas dengan satu lompatan tidak bisa diintegralkan.`),
              L(T`If $a<b$ and $f\le g$ on $[a,b]$, then $\int_a^b f\le\int_a^b g$.`, T`Jika $a<b$ dan $f\le g$ pada $[a,b]$, maka $\int_a^b f\le\int_a^b g$.`),
            ],
            answer: [true, false, true, false, true],
            explain: L(
              T`An interval of no width gives $0$. The left side is $\frac13$, the right side $\frac14$. Continuity guarantees the limit. One jump leaves a gap only on one shrinking piece. Larger heights give larger sums.`,
              T`Selang tanpa lebar memberi $0$. Ruas kirinya $\frac13$, ruas kanannya $\frac14$. Kekontinuan menjamin limitnya. Satu lompatan hanya menyisakan selisih pada satu bagian yang menyusut. Tinggi yang lebih besar memberi jumlah yang lebih besar.`,
            ),
            hint: L(T`Test the product statement by computing both sides, and picture the sums for the others.`, T`Uji pernyataan hasil kali dengan menghitung kedua ruas, dan bayangkan jumlahnya untuk yang lain.`),
          },
        },
        {
          kind: 'activity',
          title: L('A sure window', 'Jendela yang pasti'),
          step: {
            kind: 'quiz',
            id: 'p7',
            prompt: L(T`What does the max-min inequality say about $J=\int_1^3\sqrt{x+1}\,dx$?`, T`Apa kata ketaksamaan maks-min tentang $J=\int_1^3\sqrt{x+1}\,dx$?`),
            options: [
              L(T`$2\sqrt2\le J\le 4$`, T`$2\sqrt2\le J\le 4$`),
              L(T`$\sqrt2\le J\le 2$`, T`$\sqrt2\le J\le 2$`),
              L(T`$2\le J\le 2\sqrt2$`, T`$2\le J\le 2\sqrt2$`),
              L(T`$4\le J\le 8$`, T`$4\le J\le 8$`),
            ],
            answer: 0,
            explain: L(T`On $[1,3]$ the integrand runs from $\sqrt2$ to $2$, and the interval has length $2$.`, T`Pada $[1,3]$ integrannya berjalan dari $\sqrt2$ sampai $2$, dan panjang selangnya $2$.`),
            hint: L(T`Find the smallest and the largest value of the integrand, then multiply by the length.`, T`Cari nilai terkecil dan terbesar integran, lalu kalikan dengan panjang selang.`),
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
            T`**A definite integral is the common limit of all Riemann sums, it measures signed area, and a short list of properties turns known integrals into new ones.**

| Idea | Formula | Remember |
|---|---|---|
| definition | $\lim_{\Vert P\Vert\to0}\sum f(c_k)\,\Delta x_k$ | every choice must agree |
| integrable | continuous, or finitely many jumps and bounded | Dirichlet's function is not |
| signed area | above minus below | total area uses $\vert f\vert$ |
| reversed limits | $\int_b^a f=-\int_a^b f$ | zero width gives $0$ |
| linearity | $\int(kf+g)=k\int f+\int g$ | no rule for products |
| additivity | $\int_a^c f+\int_c^b f=\int_a^b f$ | split at kinks and sign changes |
| bounds | $\min f\cdot(b-a)\le J\le\max f\cdot(b-a)$ | for $a\le b$ |
| average | $\frac{1}{b-a}\int_a^b f$ | limit of ordinary averages |
| midpoint rule | $\frac{b-a}{n}\sum f(c_k)$ | error falls about as $\frac{1}{n^2}$ |

What is still missing is a quick way to compute these numbers. The [Fundamental Theorem of Calculus](article:fundamental-theorem-of-calculus) supplies it by linking the definite integral to antiderivatives.`,
            T`**Integral tentu adalah limit bersama semua jumlah Riemann, mengukur luas bertanda, dan sederet sifat mengubah integral yang sudah diketahui menjadi integral baru.**

| Gagasan | Rumus | Ingat |
|---|---|---|
| definisi | $\lim_{\Vert P\Vert\to0}\sum f(c_k)\,\Delta x_k$ | semua pilihan harus sepakat |
| terintegralkan | kontinu, atau terbatas dengan berhingga lompatan | fungsi Dirichlet tidak |
| luas bertanda | atas dikurangi bawah | luas total memakai $\vert f\vert$ |
| batas dibalik | $\int_b^a f=-\int_a^b f$ | lebar nol memberi $0$ |
| kelinearan | $\int(kf+g)=k\int f+\int g$ | tidak ada sifat untuk hasil kali |
| keaditifan | $\int_a^c f+\int_c^b f=\int_a^b f$ | pecah di titik patah dan ganti tanda |
| batas nilai | $\min f\cdot(b-a)\le J\le\max f\cdot(b-a)$ | untuk $a\le b$ |
| rata-rata | $\frac{1}{b-a}\int_a^b f$ | limit rata-rata biasa |
| aturan titik tengah | $\frac{b-a}{n}\sum f(c_k)$ | galatnya turun kira-kira seperti $\frac{1}{n^2}$ |

Yang masih kurang adalah cara cepat menghitung bilangan-bilangan ini. [Teorema Dasar Kalkulus](article:fundamental-theorem-of-calculus) menyediakannya dengan menghubungkan integral tentu dengan antiturunan.`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Definite integral', 'Integral tentu'), definition: L('The number that all Riemann sums of a function on an interval approach as the widest piece shrinks to zero.', 'Bilangan yang didekati semua jumlah Riemann suatu fungsi pada selang ketika bagian terlebar mengecil menuju nol.') },
    { term: L('Integrand', 'Integran'), definition: L('The function that stands between the integral sign and the differential.', 'Fungsi yang berada di antara tanda integral dan diferensial.') },
    { term: L('Limits of integration', 'Batas integrasi'), definition: L('The two numbers below and above the integral sign that give the ends of the interval.', 'Dua bilangan di bawah dan di atas tanda integral yang menyatakan ujung selang.') },
    { term: L('Integrable function', 'Fungsi terintegralkan'), definition: L('A function whose Riemann sums approach one and the same number for every choice of partitions and sample points.', 'Fungsi yang jumlah Riemann-nya menuju satu bilangan yang sama untuk setiap pilihan partisi dan titik sampel.') },
    { term: L('Dummy variable', 'Peubah boneka'), definition: L('The variable of integration, whose letter can be changed without changing the value.', 'Peubah integrasi, yang hurufnya boleh diganti tanpa mengubah nilai.') },
    { term: L('Signed area', 'Luas bertanda'), definition: L('Area counted as positive above the axis and as negative below it.', 'Luas yang dihitung positif di atas sumbu dan negatif di bawahnya.') },
    { term: L('Upper and lower sum', 'Jumlah atas dan bawah'), definition: L('The sums built from the largest and from the smallest value of the function on each piece.', 'Jumlah yang disusun dari nilai terbesar dan dari nilai terkecil fungsi pada tiap bagian.') },
    { term: L('Average value', 'Nilai rata-rata'), definition: L('The integral of a function divided by the length of the interval.', 'Integral suatu fungsi dibagi panjang selangnya.') },
    { term: L('Midpoint rule', 'Aturan titik tengah'), definition: L('A way to approximate an integral with equal pieces whose heights are taken at their middles.', 'Cara menghampiri integral dengan bagian sama lebar yang tingginya diambil di tengah.') },
  ],

  howTo: [
    {
      name: L('How to evaluate a definite integral using its properties and areas', 'Cara menghitung integral tentu dengan sifat dan luas'),
      description: L('When the integrand is built from straight pieces, circles or low powers, five steps give the value.', 'Jika integran tersusun dari potongan garis lurus, lingkaran, atau pangkat rendah, lima langkah memberi nilainya.'),
      steps: [
        { name: L('Look at the limits', 'Periksa batasnya'), text: L('Equal limits give zero, and limits in reverse order can be swapped if the sign is changed.', 'Batas yang sama memberi nol, dan batas yang terbalik boleh ditukar asalkan tandanya diubah.') },
        { name: L('Split the interval', 'Pecah selangnya'), text: L('Cut it where the formula of the function changes or where the graph crosses the axis.', 'Potong di tempat rumus fungsinya berganti atau di tempat grafiknya memotong sumbu.') },
        { name: L('Separate the terms', 'Pisahkan sukunya'), text: L('Use the sum and constant multiple properties to reach simple integrals.', 'Pakai sifat jumlah dan kelipatan konstanta sampai tersisa integral sederhana.') },
        { name: L('Use areas or known integrals', 'Pakai luas atau integral baku'), text: L('Find each piece from a rectangle, triangle or circle, or from the formulas for constants, x and x squared.', 'Cari tiap bagian dari persegi panjang, segitiga, atau lingkaran, atau dari rumus untuk konstanta, x, dan x kuadrat.') },
        { name: L('Check the size', 'Periksa besarnya'), text: L('Compare the result with the smallest and largest value of the function times the length of the interval.', 'Bandingkan hasilnya dengan nilai terkecil dan terbesar fungsi dikali panjang selang.') },
      ],
    },
  ],

  faq: [
    {
      q: L('Is a definite integral a number or a function?', 'Apakah integral tentu berupa bilangan atau fungsi?'),
      a: L(
        'It is a number, fixed by the integrand and the two limits. The variable inside is only a placeholder, so renaming it changes nothing. A function appears only if one of the limits is itself allowed to vary.',
        'Ia berupa bilangan, ditentukan oleh integran dan kedua batas. Peubah di dalamnya hanya penampung, sehingga mengganti namanya tidak mengubah apa pun. Fungsi baru muncul jika salah satu batas dibiarkan berubah.',
      ),
    },
    {
      q: L('Is a definite integral always an area?', 'Apakah integral tentu selalu berupa luas?'),
      a: L(
        'Only when the integrand is never negative and the lower limit is smaller than the upper one. In general it is the area above the axis minus the area below it, and the total area needs the absolute value of the function.',
        'Hanya jika integran tidak pernah negatif dan batas bawah lebih kecil daripada batas atas. Secara umum ia luas di atas sumbu dikurangi luas di bawahnya, dan luas total memerlukan nilai mutlak fungsinya.',
      ),
    },
    {
      q: L('What happens if the upper limit is smaller than the lower limit?', 'Apa yang terjadi jika batas atas lebih kecil dari batas bawah?'),
      a: L(
        'The integral equals the integral with the limits in the usual order, with the sign changed. This agrees with the sums, since walking from right to left makes every width negative, and it keeps the additivity property true in all cases.',
        'Integralnya sama dengan integral dengan urutan batas yang lazim, tetapi tandanya dibalik. Ini sejalan dengan jumlahnya, sebab berjalan dari kanan ke kiri membuat setiap lebar negatif, dan membuat sifat keaditifan tetap benar dalam semua keadaan.',
      ),
    },
    {
      q: L('Can a function with a jump be integrated?', 'Bisakah fungsi yang melompat diintegralkan?'),
      a: L(
        'Yes, if it stays bounded and has only finitely many jumps. Only the few pieces that contain a jump keep a difference between largest and smallest value, and their total width goes to zero with the norm.',
        'Bisa, asalkan tetap terbatas dan lompatannya berhingga banyaknya. Hanya sedikit bagian yang memuat lompatan yang menyisakan selisih antara nilai terbesar dan terkecil, dan lebar totalnya menuju nol bersama norma.',
      ),
    },
    {
      q: L('How is a definite integral different from an indefinite integral?', 'Apa bedanya integral tentu dan integral tak tentu?'),
      a: L(
        'A definite integral has two limits and is a number defined as a limit of sums. An indefinite integral has no limits and stands for all the antiderivatives of a function. The Fundamental Theorem of Calculus connects the two ideas.',
        'Integral tentu punya dua batas dan merupakan bilangan yang didefinisikan sebagai limit jumlah. Integral tak tentu tidak punya batas dan mewakili semua antiturunan suatu fungsi. Teorema Dasar Kalkulus menghubungkan kedua gagasan itu.',
      ),
    },
    {
      q: L('Can I compute a definite integral without the Fundamental Theorem?', 'Bisakah integral tentu dihitung tanpa Teorema Dasar?'),
      a: L(
        'Yes. Geometry handles regions made of simple shapes, limits of sums handle low powers, the properties combine known results, and numerical sums approximate the rest to as many digits as the number of pieces allows.',
        'Bisa. Geometri menangani daerah dari bentuk sederhana, limit jumlah menangani pangkat rendah, sifat-sifatnya menggabungkan hasil yang sudah diketahui, dan jumlah numerik menghampiri sisanya sebanyak angka yang dimungkinkan oleh banyak bagiannya.',
      ),
    },
  ],

  references: [
    { title: "Thomas' Calculus: Early Transcendentals in SI Units (15th ed.), Section 5.3: The Definite Integral", author: 'Joel Hass, Christopher Heil, Maurice D. Weir et al.', year: 2023, source: 'Pearson' },
    { title: 'Calculus Volume 1, Section 5.2: The Definite Integral', author: 'Gilbert Strang, Edwin Herman et al.', year: 2016, source: 'openstax.org' },
    { title: 'A History of Mathematical Notations, Volume II', author: 'Florian Cajori', year: 1929, source: 'Open Court' },
    { title: "A Radical Approach to Lebesgue's Theory of Integration", author: 'David M. Bressoud', year: 2008, source: 'Cambridge University Press' },
  ],

  related: ['sigma-notation-and-limits-of-finite-sums', 'fundamental-theorem-of-calculus', 'antiderivatives', 'area-and-estimating-with-finite-sums'],
}
