import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './area-and-estimating-with-finite-sums.meta'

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
    T`**To estimate the area under a curve, cut the interval into n equal pieces, stand a rectangle on each piece, and add the areas: width times a height read from the function.** The same finite sum estimates the distance traveled from speed readings and the average value of a function, and it gets better as n grows.`,
    T`**Untuk menaksir luas di bawah kurva, potong selangnya menjadi n bagian sama, dirikan persegi panjang pada tiap bagian, lalu jumlahkan luasnya: lebar kali tinggi yang dibaca dari fungsi.** Jumlah hingga yang sama menaksir jarak tempuh dari data kecepatan dan nilai rata-rata fungsi, dan makin baik ketika n membesar.`,
  ),

  keyPoints: [
    L(
      T`A finite sum has the form $f(c_1)\Delta x+f(c_2)\Delta x+\dots+f(c_n)\Delta x$ with $\Delta x=\frac{b-a}{n}$ and one chosen point $c_k$ in each piece.`,
      T`Jumlah hingga berbentuk $f(c_1)\Delta x+f(c_2)\Delta x+\dots+f(c_n)\Delta x$ dengan $\Delta x=\frac{b-a}{n}$ dan satu titik pilihan $c_k$ pada tiap bagian.`,
    ),
    L(
      T`An upper sum takes the largest value on each piece and a lower sum the smallest, so the true area is trapped between them.`,
      T`Jumlah atas mengambil nilai terbesar pada tiap bagian dan jumlah bawah nilai terkecil, sehingga luas sebenarnya terjepit di antara keduanya.`,
    ),
    L(
      T`For a graph that only rises or only falls, the gap between the two sums is $|f(b)-f(a)|\,\Delta x$, so doubling $n$ halves it.`,
      T`Untuk grafik yang hanya naik atau hanya turun, selisih kedua jumlah itu $|f(b)-f(a)|\,\Delta x$, sehingga menggandakan $n$ memotongnya menjadi separuh.`,
    ),
    L(
      T`For the area under $9-x^2$ on $[0,3]$, a gap of at most $0.01$ needs $2700$ rectangles, while the midpoint sum is that close with $15$.`,
      T`Untuk luas di bawah $9-x^2$ pada $[0,3]$, selisih paling besar $0{,}01$ memerlukan $2700$ persegi panjang, sedangkan jumlah titik tengah sudah sedekat itu dengan $15$.`,
    ),
    L(
      T`Adding velocity times time estimates displacement; adding speed times time estimates the distance traveled.`,
      T`Menjumlahkan kecepatan bertanda kali waktu menaksir perpindahan; menjumlahkan kelajuan kali waktu menaksir jarak tempuh.`,
    ),
    L(
      T`The average value of a nonnegative function is the area under its graph divided by the length of the interval.`,
      T`Nilai rata-rata fungsi tak negatif adalah luas di bawah grafiknya dibagi panjang selangnya.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- the question */
    {
      id: 'area-under-a-curve',
      heading: L('How can you find the area under a curve?', 'Bagaimana mencari luas di bawah kurva?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Approximate it first with shapes whose area you already know, and rectangles are the simplest choice.** School geometry gives formulas for triangles, trapezoids, circles and other fixed shapes. It has no formula for the region under an arbitrary curved line.

Take the region above the horizontal axis, below the graph of $f(x)=9-x^2$, between $x=0$ and $x=3$. Its top edge is a parabola, so it is neither a rectangle nor a triangle.

Two quick facts already limit the answer. The region fits inside a rectangle $3$ wide and $9$ tall, so its area $A$ is less than $27$. It contains the triangle with corners $(0,0)$, $(3,0)$ and $(0,9)$, so $A$ is more than $13.5$. The rest of this article narrows that range as far as we like.

The idea has two steps that return in the whole of integral calculus: replace the hard shape by many easy ones, then watch what happens to the total as the pieces get thinner.`,
            T`**Hampiri dahulu dengan bangun yang luasnya sudah kamu ketahui, dan persegi panjang adalah pilihan paling sederhana.** Geometri sekolah memberi rumus untuk segitiga, trapesium, lingkaran, dan bangun tertentu lainnya. Ia tidak punya rumus untuk daerah di bawah garis lengkung sembarang.

Ambil daerah di atas sumbu mendatar, di bawah grafik $f(x)=9-x^2$, antara $x=0$ dan $x=3$. Tepi atasnya parabola, sehingga ia bukan persegi panjang dan bukan segitiga.

Dua fakta cepat sudah membatasi jawabannya. Daerah itu muat di dalam persegi panjang selebar $3$ dan setinggi $9$, sehingga luasnya $A$ kurang dari $27$. Ia memuat segitiga bertitik sudut $(0,0)$, $(3,0)$, dan $(0,9)$, sehingga $A$ lebih dari $13{,}5$. Sisa artikel ini mempersempit rentang itu sejauh yang kita mau.

Gagasannya dua langkah yang akan muncul terus sepanjang kalkulus integral: ganti bangun yang sulit dengan banyak bangun mudah, lalu amati jumlahnya ketika potongannya makin tipis.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- rectangles */
    {
      id: 'estimating-with-rectangles',
      heading: L('How do you estimate an area with rectangles?', 'Bagaimana menaksir luas dengan persegi panjang?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Divide the interval into n pieces of equal width, give each piece a rectangle whose height is a value of the function there, and add the n areas.** The pieces are called subintervals, and the width of each is

$$\Delta x=\frac{b-a}{n}$$

For $9-x^2$ on $[0,3]$ with $n=3$, the width is $\Delta x=1$ and the pieces are $[0,1]$, $[1,2]$ and $[2,3]$. Suppose the height of each rectangle is the value at the left end of its piece:

| Piece | Left end | Height $f$ | Area |
|---|---|---|---|
| $[0,1]$ | $0$ | $9$ | $9$ |
| $[1,2]$ | $1$ | $8$ | $8$ |
| $[2,3]$ | $2$ | $5$ | $5$ |

The total is $9+8+5=22$. Because the graph falls, each of these rectangles sticks out above the curve, so $22$ is too big.

Reading the heights at the right ends instead gives $8+5+0=13$. Those rectangles stay under the curve, so $13$ is too small. The third rectangle has height zero and adds nothing. In three lines of arithmetic the range for $A$ has shrunk from $(13.5,\,27)$ to $(13,\,22)$, and its upper end is much better.`,
            T`**Bagi selangnya menjadi n bagian selebar sama, beri tiap bagian persegi panjang yang tingginya sebuah nilai fungsi di situ, lalu jumlahkan ke-n luasnya.** Bagian-bagian itu disebut subselang, dan lebar masing-masing adalah

$$\Delta x=\frac{b-a}{n}$$

Untuk $9-x^2$ pada $[0,3]$ dengan $n=3$, lebarnya $\Delta x=1$ dan bagiannya $[0,1]$, $[1,2]$, serta $[2,3]$. Misalkan tinggi tiap persegi panjang adalah nilai di ujung kiri bagiannya:

| Bagian | Ujung kiri | Tinggi $f$ | Luas |
|---|---|---|---|
| $[0,1]$ | $0$ | $9$ | $9$ |
| $[1,2]$ | $1$ | $8$ | $8$ |
| $[2,3]$ | $2$ | $5$ | $5$ |

Jumlahnya $9+8+5=22$. Karena grafiknya turun, tiap persegi panjang ini menonjol di atas kurva, sehingga $22$ terlalu besar.

Jika tingginya dibaca di ujung kanan, hasilnya $8+5+0=13$. Persegi panjang itu tetap di bawah kurva, sehingga $13$ terlalu kecil. Persegi panjang ketiga tingginya nol dan tidak menambah apa pun. Dengan tiga baris hitungan, rentang untuk $A$ menyusut dari $(13{,}5;\,27)$ menjadi $(13;\,22)$, dan ujung atasnya jauh lebih baik.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- the three points */
    {
      id: 'left-right-and-midpoint-sums',
      heading: L('What are left, right and midpoint sums?', 'Apa itu jumlah kiri, kanan, dan titik tengah?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**They differ only in where each rectangle reads its height: at the left end of the piece, at the right end, or in the middle.** With the pieces $[x_{k-1},x_k]$:

| Name | Chosen point $c_k$ | $9-x^2$, $n=3$ | $9-x^2$, $n=6$ |
|---|---|---|---|
| left sum | $x_{k-1}$ | $22$ | $20.125$ |
| midpoint sum | $\frac{x_{k-1}+x_k}{2}$ | $18.25$ | $18.0625$ |
| right sum | $x_k$ | $13$ | $15.625$ |

For $n=3$ the midpoints are $0.5$, $1.5$ and $2.5$, with heights $8.75$, $6.75$ and $2.75$, so the midpoint sum is $18.25$.

The midpoint sum is often called the midpoint rule. Here it does far better than the other two, because the part of a rectangle that sticks out above the curve on one side of the middle nearly cancels the part that is missing on the other side.

Try the widget: choose a function, a rule and the number of rectangles, and read how far the total is from the exact area.`,
            T`**Ketiganya hanya berbeda pada tempat tiap persegi panjang membaca tingginya: di ujung kiri bagian, di ujung kanan, atau di tengah.** Dengan bagian $[x_{k-1},x_k]$:

| Nama | Titik pilihan $c_k$ | $9-x^2$, $n=3$ | $9-x^2$, $n=6$ |
|---|---|---|---|
| jumlah kiri | $x_{k-1}$ | $22$ | $20{,}125$ |
| jumlah titik tengah | $\frac{x_{k-1}+x_k}{2}$ | $18{,}25$ | $18{,}0625$ |
| jumlah kanan | $x_k$ | $13$ | $15{,}625$ |

Untuk $n=3$ titik tengahnya $0{,}5$, $1{,}5$, dan $2{,}5$, dengan tinggi $8{,}75$, $6{,}75$, dan $2{,}75$, sehingga jumlah titik tengahnya $18{,}25$.

Jumlah titik tengah sering disebut aturan titik tengah. Di sini hasilnya jauh lebih baik daripada dua yang lain, karena bagian persegi panjang yang menonjol di atas kurva pada satu sisi titik tengah hampir menutup bagian yang kurang pada sisi lainnya.

Coba widget berikut: pilih fungsi, aturan, dan banyak persegi panjang, lalu baca seberapa jauh jumlahnya dari luas eksak.`,
          ),
        },
        { kind: 'widget', name: 'fsrects' },
      ],
    },

    /* ----------------------------------------------------------------------------- upper and lower */
    {
      id: 'upper-and-lower-sums',
      heading: L('What are upper sums and lower sums?', 'Apa itu jumlah atas dan jumlah bawah?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**An upper sum takes the largest value of the function on each piece as the height, and a lower sum takes the smallest, so the area always lies between them.** These two are defined by the size of the value, not by a position in the piece.

For a graph that only falls, such as $9-x^2$ on $[0,3]$, the largest value of every piece sits at its left end. So here the upper sum is the left sum and the lower sum is the right sum:

$$13\le A\le 22$$

For a graph that only rises the roles swap. Knowing where a function rises or falls therefore matters; the [first derivative test](article:monotonic-functions-and-the-first-derivative-test) is the tool for finding that out.

A graph that does both needs more care. Take $g(x)=4x-x^2$ on $[0,4]$ with $n=3$. The pieces have width $\frac43$ and the top of the hill, at $x=2$, lies inside the middle piece. The upper height of that piece is $g(2)=4$, which is at neither end.

| Sum for $g$, $n=3$ | Heights | Total |
|---|---|---|
| lower | $0,\ \frac{32}{9},\ 0$ | $\frac{128}{27}\approx 4.741$ |
| left | $0,\ \frac{32}{9},\ \frac{32}{9}$ | $\frac{256}{27}\approx 9.481$ |
| midpoint | $\frac{20}{9},\ 4,\ \frac{20}{9}$ | $\frac{304}{27}\approx 11.259$ |
| upper | $\frac{32}{9},\ 4,\ \frac{32}{9}$ | $\frac{400}{27}\approx 14.815$ |

The exact area is $\frac{32}{3}\approx 10.667$. The left sum is below it here, but nothing in its definition promises that. Only the lower and upper sums come with a guarantee. To find the largest and smallest value on a piece, compare the ends with any turning point inside, which is the method of [extreme values on closed intervals](article:extreme-values-on-closed-intervals).`,
            T`**Jumlah atas mengambil nilai terbesar fungsi pada tiap bagian sebagai tinggi, dan jumlah bawah mengambil nilai terkecil, sehingga luasnya selalu di antara keduanya.** Dua jumlah ini ditentukan oleh besar nilainya, bukan oleh letak di dalam bagian.

Untuk grafik yang hanya turun, seperti $9-x^2$ pada $[0,3]$, nilai terbesar tiap bagian berada di ujung kirinya. Jadi di sini jumlah atas sama dengan jumlah kiri dan jumlah bawah sama dengan jumlah kanan:

$$13\le A\le 22$$

Untuk grafik yang hanya naik, perannya tertukar. Karena itu penting untuk tahu di mana fungsi naik atau turun; [uji turunan pertama](article:monotonic-functions-and-the-first-derivative-test) adalah alat untuk mengetahuinya.

Grafik yang naik lalu turun perlu lebih teliti. Ambil $g(x)=4x-x^2$ pada $[0,4]$ dengan $n=3$. Lebar bagiannya $\frac43$ dan puncak bukitnya, di $x=2$, berada di dalam bagian tengah. Tinggi atas bagian itu $g(2)=4$, yang tidak berada di ujung mana pun.

| Jumlah untuk $g$, $n=3$ | Tinggi | Total |
|---|---|---|
| bawah | $0;\ \frac{32}{9};\ 0$ | $\frac{128}{27}\approx 4{,}741$ |
| kiri | $0;\ \frac{32}{9};\ \frac{32}{9}$ | $\frac{256}{27}\approx 9{,}481$ |
| titik tengah | $\frac{20}{9};\ 4;\ \frac{20}{9}$ | $\frac{304}{27}\approx 11{,}259$ |
| atas | $\frac{32}{9};\ 4;\ \frac{32}{9}$ | $\frac{400}{27}\approx 14{,}815$ |

Luas eksaknya $\frac{32}{3}\approx 10{,}667$. Jumlah kiri di sini berada di bawahnya, tetapi definisinya tidak menjanjikan hal itu. Hanya jumlah bawah dan jumlah atas yang membawa jaminan. Untuk mencari nilai terbesar dan terkecil pada satu bagian, bandingkan kedua ujung dengan titik balik di dalamnya, yaitu cara pada [nilai ekstrem pada selang tertutup](article:extreme-values-on-closed-intervals).`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- refinement */
    {
      id: 'more-rectangles',
      heading: L('What happens when you use more rectangles?', 'Apa yang terjadi jika persegi panjangnya diperbanyak?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The lower sums climb, the upper sums come down, and both close in on the same number, which for our parabola is 18.**

| $n$ | Lower sum | Midpoint sum | Upper sum | Gap |
|---|---|---|---|---|
| $3$ | $13$ | $18.25$ | $22$ | $9$ |
| $6$ | $15.625$ | $18.0625$ | $20.125$ | $4.5$ |
| $12$ | $16.84375$ | $18.015625$ | $19.09375$ | $2.25$ |
| $96$ | $17.85889$ | $18.00024$ | $18.14014$ | $0.28125$ |
| $1000$ | $17.98650$ | $18.000002$ | $18.01350$ | $0.027$ |

Each time $n$ doubles, every old piece splits in two. On each half the largest value is at most what it was on the whole piece, so the upper sum cannot go up, and for the same reason the lower sum cannot go down.

The number $18$ is not guessed from the table alone. Archimedes proved that a parabolic segment has $\frac43$ of the area of the triangle inscribed in it. For the cap of $9-x^2$ over $[-3,3]$ that triangle has area $27$, so the cap has area $36$, and our region is half of it.

In the widget below, the darker lower rectangles sit under the curve and the second color shows the difference up to the upper rectangles. That colored band is the whole uncertainty.`,
            T`**Jumlah bawah naik, jumlah atas turun, dan keduanya mendekati bilangan yang sama, yaitu 18 untuk parabola kita.**

| $n$ | Jumlah bawah | Jumlah titik tengah | Jumlah atas | Selisih |
|---|---|---|---|---|
| $3$ | $13$ | $18{,}25$ | $22$ | $9$ |
| $6$ | $15{,}625$ | $18{,}0625$ | $20{,}125$ | $4{,}5$ |
| $12$ | $16{,}84375$ | $18{,}015625$ | $19{,}09375$ | $2{,}25$ |
| $96$ | $17{,}85889$ | $18{,}00024$ | $18{,}14014$ | $0{,}28125$ |
| $1000$ | $17{,}98650$ | $18{,}000002$ | $18{,}01350$ | $0{,}027$ |

Setiap kali $n$ digandakan, tiap bagian lama terbelah dua. Pada tiap belahan, nilai terbesarnya paling tinggi sama dengan nilai terbesar pada bagian utuh, sehingga jumlah atas tidak mungkin naik, dan dengan alasan yang sama jumlah bawah tidak mungkin turun.

Bilangan $18$ tidak hanya ditebak dari tabel. Archimedes membuktikan bahwa tembereng parabola luasnya $\frac43$ kali luas segitiga yang dilukis di dalamnya. Untuk kubah $9-x^2$ di atas $[-3,3]$, segitiga itu luasnya $27$, sehingga kubahnya $36$, dan daerah kita separuhnya.

Pada widget di bawah, persegi panjang bawah berada di bawah kurva dan warna kedua menunjukkan selisihnya sampai persegi panjang atas. Pita berwarna itulah seluruh ketidakpastiannya.`,
          ),
        },
        { kind: 'widget', name: 'fsbounds' },
      ],
    },

    /* ----------------------------------------------------------------------------- error */
    {
      id: 'how-large-is-the-error',
      heading: L('How large can the error be?', 'Seberapa besar galatnya bisa terjadi?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Any number between the lower and upper sum differs from the area by at most the gap between them, so the gap is a guaranteed error bound.** You do not need to know the area to compute it.

For a graph that only rises or only falls, the gap has a very short formula. Stack the small difference rectangles in one column: they have the same width and their heights add up to the total change of the function, so

$$U_n-L_n=|f(b)-f(a)|\,\Delta x$$

For $9-x^2$ on $[0,3]$ this is $9\cdot\frac3n=\frac{27}{n}$. To be sure of an error of at most $0.01$ we need $\frac{27}{n}\le 0.01$, that is $n\ge 2700$.

Taking the middle of the two sums does better: it is never further from the area than half the gap. For the parabola with $n=3$ that middle is $17.5$, off by $0.5$.

The midpoint sum is better still. For this particular parabola its error can be worked out exactly: it is $\frac{(\Delta x)^2}{4}=\frac{9}{4n^2}$ too big. An error of at most $0.01$ then needs only $n=15$. Doubling $n$ halves the error of a left or right sum but divides the midpoint error by four.

Whether the midpoint sum is too big or too small depends on the bend of the graph. Where the graph bends downward, as here, each midpoint rectangle overshoots; where it bends upward, it falls short. [Concavity](article:concavity-and-curve-sketching) is the name for that bend.`,
            T`**Bilangan apa pun di antara jumlah bawah dan jumlah atas berbeda dari luas paling banyak sebesar selisih keduanya, sehingga selisih itu batas galat yang pasti.** Kamu tidak perlu tahu luasnya untuk menghitungnya.

Untuk grafik yang hanya naik atau hanya turun, selisihnya punya rumus yang sangat pendek. Tumpuk persegi panjang selisih yang kecil-kecil menjadi satu kolom: lebarnya sama dan tingginya berjumlah perubahan total fungsi, sehingga

$$U_n-L_n=|f(b)-f(a)|\,\Delta x$$

Untuk $9-x^2$ pada $[0,3]$ nilainya $9\cdot\frac3n=\frac{27}{n}$. Agar galatnya pasti paling besar $0{,}01$, perlu $\frac{27}{n}\le 0{,}01$, yaitu $n\ge 2700$.

Mengambil nilai tengah kedua jumlah lebih baik: ia tidak pernah lebih jauh dari luas daripada separuh selisih. Untuk parabola dengan $n=3$ nilai tengahnya $17{,}5$, meleset $0{,}5$.

Jumlah titik tengah lebih baik lagi. Untuk parabola ini galatnya dapat dihitung tepat: ia terlalu besar $\frac{(\Delta x)^2}{4}=\frac{9}{4n^2}$. Galat paling besar $0{,}01$ pun hanya memerlukan $n=15$. Menggandakan $n$ memotong galat jumlah kiri atau kanan menjadi separuh, tetapi membagi galat titik tengah dengan empat.

Apakah jumlah titik tengah terlalu besar atau terlalu kecil bergantung pada lengkungan grafik. Di tempat grafik melengkung ke bawah, seperti di sini, persegi panjang titik tengah kelebihan; di tempat ia melengkung ke atas, kekurangan. [Kecekungan](article:concavity-and-curve-sketching) adalah nama untuk lengkungan itu.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- pi */
    {
      id: 'estimating-pi',
      heading: L('Can rectangles estimate pi?', 'Bisakah persegi panjang menaksir pi?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Yes: the quarter of the unit circle is the region under the square root of 1 minus x squared, and its area is a quarter of pi.** Four times any finite sum for $\sqrt{1-x^2}$ on $[0,1]$ is therefore an estimate of $\pi$. The graph only falls, so the right sums are lower bounds and the left sums are upper bounds.

| $n$ | $4\times$ lower sum | $4\times$ midpoint sum | $4\times$ upper sum |
|---|---|---|---|
| $4$ | $2.49571$ | $3.18393$ | $3.49571$ |
| $10$ | $2.90452$ | $3.15241$ | $3.30452$ |
| $100$ | $3.12042$ | $3.14194$ | $3.16042$ |
| $1000$ | $3.13956$ | $3.14160$ | $3.14356$ |

The gap here is $\frac4n$, so a thousand rectangles pin down $\pi$ only to within $0.004$. The midpoint column is closer, but it improves more slowly than for the parabola, because the circle drops almost vertically near $x=1$.

This is a slow way to compute $\pi$ and a very honest one: every line of the table is a proof that $\pi$ lies in a certain range, using nothing but squares, square roots and addition. The area formula itself is discussed in the article on [circles](article:circles).`,
            T`**Bisa: seperempat lingkaran satuan adalah daerah di bawah akar dari 1 dikurangi x kuadrat, dan luasnya seperempat pi.** Karena itu empat kali jumlah hingga apa pun untuk $\sqrt{1-x^2}$ pada $[0,1]$ adalah taksiran $\pi$. Grafiknya hanya turun, sehingga jumlah kanan adalah batas bawah dan jumlah kiri batas atas.

| $n$ | $4\times$ jumlah bawah | $4\times$ jumlah titik tengah | $4\times$ jumlah atas |
|---|---|---|---|
| $4$ | $2{,}49571$ | $3{,}18393$ | $3{,}49571$ |
| $10$ | $2{,}90452$ | $3{,}15241$ | $3{,}30452$ |
| $100$ | $3{,}12042$ | $3{,}14194$ | $3{,}16042$ |
| $1000$ | $3{,}13956$ | $3{,}14160$ | $3{,}14356$ |

Selisih di sini $\frac4n$, sehingga seribu persegi panjang hanya mengunci $\pi$ dalam jarak $0{,}004$. Kolom titik tengah lebih dekat, tetapi membaiknya lebih lambat daripada pada parabola, karena lingkaran turun hampir tegak di dekat $x=1$.

Ini cara yang lambat untuk menghitung $\pi$ dan sangat jujur: tiap baris tabel adalah bukti bahwa $\pi$ berada pada rentang tertentu, hanya dengan kuadrat, akar kuadrat, dan penjumlahan. Rumus luasnya dibahas pada artikel [lingkaran](article:circles).`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- distance */
    {
      id: 'distance-from-speed-readings',
      heading: L('How do you find a distance from speed readings?', 'Bagaimana mencari jarak dari data kecepatan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Treat the speed as constant during each short time step, multiply it by the length of the step, and add the products.** When only readings are available there is no formula to work with, and a finite sum is the natural estimate.

A motorbike leaves a traffic light and its speed is read every $2$ seconds:

| Time (s) | $0$ | $2$ | $4$ | $6$ | $8$ | $10$ | $12$ |
|---|---|---|---|---|---|---|---|
| Speed (m/s) | $0$ | $6$ | $10$ | $13$ | $15$ | $16$ | $16$ |

Using the reading at the start of each step (left sum):

$$2\,(0+6+10+13+15+16)=120\ \text{m}$$

Using the reading at the end of each step (right sum):

$$2\,(6+10+13+15+16+16)=152\ \text{m}$$

If the speed never dropped between readings, the bike covered at least $120$ m and at most $152$ m. The middle value, $136$ m, is then wrong by at most $16$ m. Reading the speed twice as often would halve that uncertainty.

A car works the same way: a table of speedometer readings gives an estimate of the length of a road even when the odometer is broken. Distance is the area under the speed graph, which is why one method serves both problems.`,
            T`**Anggap kecepatannya tetap selama tiap selang waktu yang pendek, kalikan dengan lamanya selang, lalu jumlahkan hasil kalinya.** Jika yang ada hanya data pembacaan, tidak ada rumus yang bisa diolah, dan jumlah hingga adalah taksiran yang wajar.

Sebuah motor berangkat dari lampu lalu lintas dan kecepatannya dibaca tiap $2$ detik:

| Waktu (s) | $0$ | $2$ | $4$ | $6$ | $8$ | $10$ | $12$ |
|---|---|---|---|---|---|---|---|
| Kecepatan (m/s) | $0$ | $6$ | $10$ | $13$ | $15$ | $16$ | $16$ |

Memakai data di awal tiap selang (jumlah kiri):

$$2\,(0+6+10+13+15+16)=120\ \text{m}$$

Memakai data di akhir tiap selang (jumlah kanan):

$$2\,(6+10+13+15+16+16)=152\ \text{m}$$

Jika kecepatannya tidak pernah turun di antara dua pembacaan, motor itu menempuh paling sedikit $120$ m dan paling banyak $152$ m. Nilai tengahnya, $136$ m, lalu meleset paling besar $16$ m. Membaca kecepatan dua kali lebih sering akan memotong ketidakpastian itu menjadi separuh.

Mobil sama saja: tabel pembacaan spidometer memberi taksiran panjang jalan meskipun odometernya rusak. Jarak adalah luas di bawah grafik kecepatan, karena itu satu cara melayani dua masalah.`,
          ),
        },
        { kind: 'widget', name: 'fsreadings' },
      ],
    },

    /* ----------------------------------------------------------------------------- there and back */
    {
      id: 'displacement-and-distance',
      heading: L('What is the difference between displacement and distance traveled?', 'Apa beda perpindahan dan jarak tempuh?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Displacement is the change of position, where going back cancels going forward; distance traveled counts every meter as positive.** Walk to a shop $300$ m away and home again: the distance is $600$ m and the displacement is zero.

Throw a ball straight up at $30$ m/s, with gravity rounded to $10$ m/s². Its velocity is $v(t)=30-10t$: positive while it rises, zero at $t=3$, negative while it falls. Over the first $5$ seconds it climbs $45$ m and then drops $20$ m. So its displacement is $25$ m and the distance traveled is $65$ m.

Two sums tell the two stories:

$$\text{displacement}\approx\sum v(t_k)\,\Delta t,\qquad \text{distance}\approx\sum |v(t_k)|\,\Delta t$$

With five steps of $1$ s and the velocity read at the middle of each step, the values are $25,\ 15,\ 5,\ -5,\ -15$. Their sum is $25$ m and the sum of their sizes is $65$ m, both exact here because the velocity is a straight line. With the left ends the values $30,\ 20,\ 10,\ 0,\ -10$ give $50$ m and $70$ m, which are rough.

The exact displacement can also be read from a position function, found by [antiderivatives](article:antiderivatives#motion); velocity as the rate of change of position is explained in [the derivative as a rate of change](article:the-derivative-as-a-rate-of-change).`,
            T`**Perpindahan adalah perubahan posisi, sehingga gerak kembali mengurangi gerak maju; jarak tempuh menghitung setiap meter sebagai positif.** Berjalanlah ke warung sejauh $300$ m lalu pulang: jaraknya $600$ m dan perpindahannya nol.

Lempar bola tegak ke atas dengan $30$ m/s, dengan gravitasi dibulatkan menjadi $10$ m/s². Kecepatannya $v(t)=30-10t$: positif saat naik, nol pada $t=3$, negatif saat turun. Selama $5$ detik pertama ia naik $45$ m lalu turun $20$ m. Jadi perpindahannya $25$ m dan jarak tempuhnya $65$ m.

Dua jumlah menceritakan dua hal itu:

$$\text{perpindahan}\approx\sum v(t_k)\,\Delta t,\qquad \text{jarak}\approx\sum |v(t_k)|\,\Delta t$$

Dengan lima selang $1$ s dan kecepatan dibaca di tengah tiap selang, nilainya $25;\ 15;\ 5;\ -5;\ -15$. Jumlahnya $25$ m dan jumlah besarnya $65$ m, keduanya tepat di sini karena kecepatannya berupa garis lurus. Dengan ujung kiri, nilai $30;\ 20;\ 10;\ 0;\ -10$ memberi $50$ m dan $70$ m, yang masih kasar.

Perpindahan eksak juga bisa dibaca dari fungsi posisi, yang dicari dengan [antiturunan](article:antiderivatives#motion); kecepatan sebagai laju perubahan posisi dijelaskan pada [turunan sebagai laju perubahan](article:the-derivative-as-a-rate-of-change).`,
          ),
        },
        { kind: 'widget', name: 'fstrip' },
      ],
    },

    /* ----------------------------------------------------------------------------- average */
    {
      id: 'average-value-of-a-function',
      heading: L('What is the average value of a function?', 'Apa itu nilai rata-rata suatu fungsi?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**For a nonnegative function it is the area under the graph divided by the length of the interval: the height of the rectangle with the same base and the same area.** Picture the region as water between two walls. When it settles flat, its depth is the average value.

A list of $n$ numbers is averaged by adding and dividing by $n$. A function has infinitely many values, so we sample it at $n$ evenly spread points. The average of the samples is exactly a finite sum divided by the length:

$$\frac{f(c_1)+\dots+f(c_n)}{n}=\frac{1}{b-a}\sum f(c_k)\,\Delta x$$

For $9-x^2$ on $[0,3]$ the average value is $\frac{18}{3}=6$. Three midpoint samples already give $\frac{8.75+6.75+2.75}{3}\approx 6.083$.

For $\sin x$ on $[0,\pi]$ the area is $2$, so the average value is $\frac{2}{\pi}\approx 0.6366$. Eight midpoint samples give $0.6407$. Halfway between the smallest value $0$ and the largest value $1$ would be $0.5$, which is wrong: the graph spends more of the interval high than low.

Weather data work this way too. Suppose the air temperature in the middle of each four-hour block of a day was $24,\ 23,\ 27,\ 32,\ 31,\ 26$ °C. The average estimate is $\frac{163}{6}\approx 27.2$ °C, while the midpoint of the highest and lowest reading is $27.5$ °C.`,
            T`**Untuk fungsi tak negatif, nilai rata-ratanya adalah luas di bawah grafik dibagi panjang selang: tinggi persegi panjang yang alasnya sama dan luasnya sama.** Bayangkan daerah itu sebagai air di antara dua dinding. Ketika sudah tenang dan rata, kedalamannya adalah nilai rata-rata.

Sederet $n$ bilangan dirata-ratakan dengan menjumlahkan lalu membagi dengan $n$. Fungsi punya tak berhingga nilai, sehingga kita mengambil sampel pada $n$ titik yang tersebar rata. Rata-rata sampel itu persis jumlah hingga dibagi panjang selang:

$$\frac{f(c_1)+\dots+f(c_n)}{n}=\frac{1}{b-a}\sum f(c_k)\,\Delta x$$

Untuk $9-x^2$ pada $[0,3]$ nilai rata-ratanya $\frac{18}{3}=6$. Tiga sampel titik tengah sudah memberi $\frac{8{,}75+6{,}75+2{,}75}{3}\approx 6{,}083$.

Untuk $\sin x$ pada $[0,\pi]$ luasnya $2$, sehingga nilai rata-ratanya $\frac{2}{\pi}\approx 0{,}6366$. Delapan sampel titik tengah memberi $0{,}6407$. Titik tengah antara nilai terkecil $0$ dan nilai terbesar $1$ adalah $0{,}5$, yang keliru: grafiknya lebih lama berada tinggi daripada rendah sepanjang selang.

Data cuaca bekerja dengan cara yang sama. Misalkan suhu udara di tengah tiap blok empat jam dalam sehari adalah $24;\ 23;\ 27;\ 32;\ 31;\ 26$ °C. Taksiran rata-ratanya $\frac{163}{6}\approx 27{,}2$ °C, sedangkan titik tengah data tertinggi dan terendah $27{,}5$ °C.`,
          ),
        },
        { kind: 'widget', name: 'fsaverage' },
      ],
    },

    /* ----------------------------------------------------------------------------- measured shapes */
    {
      id: 'irregular-shapes',
      heading: L('How do you estimate the area of an irregular shape?', 'Bagaimana menaksir luas bangun yang tidak beraturan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Measure its width at equally spaced places along one direction, multiply each width by the spacing, and add.** No formula for the outline is needed.

A fish pond is $24$ m long. Its width is measured every $4$ m:

| Place (m) | $0$ | $4$ | $8$ | $12$ | $16$ | $20$ | $24$ |
|---|---|---|---|---|---|---|---|
| Width (m) | $0$ | $7$ | $11$ | $12$ | $10$ | $6$ | $0$ |

The left sum is $4\,(0+7+11+12+10+6)=184$ m². The right sum uses $7,11,12,10,6,0$ and is also $184$ m², because the widths at the two ends are equal.

Another reading of the same data uses three strips $8$ m long, with the widths at $4$, $12$ and $20$ m as their midpoint heights: $8\,(7+12+6)=200$ m².

Here the two answers differ, and neither is a bound: the width rises and falls, and nobody measured between the stations. To report the area honestly, say how it was estimated, and measure more often where the shore turns quickly. Select the pond in the readings widget above to see both pictures.`,
            T`**Ukur lebarnya pada tempat berjarak sama sepanjang satu arah, kalikan tiap lebar dengan jaraknya, lalu jumlahkan.** Rumus untuk garis tepinya tidak diperlukan.

Sebuah kolam ikan panjangnya $24$ m. Lebarnya diukur tiap $4$ m:

| Letak (m) | $0$ | $4$ | $8$ | $12$ | $16$ | $20$ | $24$ |
|---|---|---|---|---|---|---|---|
| Lebar (m) | $0$ | $7$ | $11$ | $12$ | $10$ | $6$ | $0$ |

Jumlah kirinya $4\,(0+7+11+12+10+6)=184$ m². Jumlah kanan memakai $7, 11, 12, 10, 6, 0$ dan juga $184$ m², karena lebar di kedua ujungnya sama.

Pembacaan lain atas data yang sama memakai tiga jalur sepanjang $8$ m, dengan lebar di $4$, $12$, dan $20$ m sebagai tinggi titik tengahnya: $8\,(7+12+6)=200$ m².

Di sini dua jawabannya berbeda, dan keduanya bukan batas: lebarnya naik lalu turun, dan tidak ada yang mengukur di antara titik ukur. Agar luasnya dilaporkan dengan jujur, sebutkan cara menaksirnya, dan ukur lebih rapat di tempat tepi kolam berbelok tajam. Pilih kolam pada widget data di atas untuk melihat kedua gambarnya.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- the general form */
    {
      id: 'the-form-of-a-finite-sum',
      heading: L('What do all these estimates have in common?', 'Apa persamaan semua taksiran ini?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Every one of them is a sum of products: a value of a function at a chosen point, times the width of the piece around it.**

$$f(c_1)\,\Delta x+f(c_2)\,\Delta x+\dots+f(c_n)\,\Delta x$$

| Problem | The function value is | The width is | The sum estimates |
|---|---|---|---|
| area | a height | a length | area |
| distance | a speed | a time | distance traveled |
| displacement | a velocity | a time | change of position |
| average | any value | a length | $(b-a)$ times the average |
| pond | a width | a length | area |

Sums of this shape are called Riemann sums. Two questions remain open: how to write a sum with a thousand terms compactly, and what number the sums approach as $n$ grows without end. The first is answered by [sigma notation](article:sigma-notation-and-limits-of-finite-sums). The second defines the [definite integral](article:definite-integral), written $\int_a^b f(x)\,dx$.

The [Fundamental Theorem of Calculus](article:fundamental-theorem-of-calculus#part-2) then gives a shortcut: if $F'=f$, the integral equals $F(b)-F(a)$. For our parabola, $F(x)=9x-\frac{x^3}{3}$ gives $F(3)-F(0)=18$ in one line. Finding such an $F$ is the subject of [antiderivatives](article:antiderivatives). Finite sums remain the tool whenever $F$ cannot be written down or only data exist.`,
            T`**Semuanya adalah jumlah hasil kali: nilai fungsi pada titik pilihan, kali lebar bagian di sekitarnya.**

$$f(c_1)\,\Delta x+f(c_2)\,\Delta x+\dots+f(c_n)\,\Delta x$$

| Masalah | Nilai fungsinya | Lebarnya | Jumlahnya menaksir |
|---|---|---|---|
| luas | tinggi | panjang | luas |
| jarak | kelajuan | waktu | jarak tempuh |
| perpindahan | kecepatan bertanda | waktu | perubahan posisi |
| rata-rata | nilai apa saja | panjang | $(b-a)$ kali rata-rata |
| kolam | lebar | panjang | luas |

Jumlah berbentuk ini disebut jumlah Riemann. Dua pertanyaan masih terbuka: bagaimana menulis jumlah bersuku seribu dengan ringkas, dan bilangan apa yang didekati jumlah itu ketika $n$ membesar tanpa batas. Yang pertama dijawab oleh [notasi sigma](article:sigma-notation-and-limits-of-finite-sums). Yang kedua mendefinisikan [integral tentu](article:definite-integral), ditulis $\int_a^b f(x)\,dx$.

[Teorema Dasar Kalkulus](article:fundamental-theorem-of-calculus#part-2) lalu memberi jalan pintas: jika $F'=f$, integralnya sama dengan $F(b)-F(a)$. Untuk parabola kita, $F(x)=9x-\frac{x^3}{3}$ memberi $F(3)-F(0)=18$ dalam satu baris. Mencari $F$ seperti itu adalah pokok bahasan [antiturunan](article:antiderivatives). Jumlah hingga tetap menjadi alatnya ketika $F$ tidak bisa dituliskan atau yang ada hanya data.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- code */
    {
      id: 'finite-sums-in-code',
      heading: L('How do you compute finite sums in code?', 'Bagaimana menghitung jumlah hingga dengan kode?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**One loop is enough: step through the pieces, evaluate the function at the chosen point, add, and multiply by the width.** The Python program builds the table for the parabola and searches for the number of rectangles that a wanted accuracy needs. The JavaScript program works on the motorbike readings and on the thrown ball. The C++ program squeezes $\pi$ between a lower and an upper sum.`,
            T`**Satu perulangan sudah cukup: telusuri bagian-bagiannya, hitung nilai fungsi di titik pilihan, jumlahkan, lalu kalikan dengan lebarnya.** Program Python menyusun tabel untuk parabola dan mencari banyak persegi panjang yang diperlukan untuk ketelitian tertentu. Program JavaScript mengolah data motor dan bola yang dilempar. Program C++ menjepit $\pi$ di antara jumlah bawah dan jumlah atas.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('Python', 'Python'),
          code: `def finite_sum(f, a, b, n, where):
    dx = (b - a) / n
    return sum(f(a + (k + where) * dx) for k in range(n)) * dx

f = lambda x: 9 - x * x                # decreasing on [0, 3]

print("   n     lower  midpoint     upper")
for n in (3, 6, 12, 96):
    upper = finite_sum(f, 0, 3, n, 0)      # left ends
    lower = finite_sum(f, 0, 3, n, 1)      # right ends
    middle = finite_sum(f, 0, 3, n, 0.5)
    print(f"{n:4} {lower:9.4f} {middle:9.4f} {upper:9.4f}")

n = 1
while finite_sum(f, 0, 3, n, 0) - finite_sum(f, 0, 3, n, 1) > 0.01 + 1e-9:
    n += 1
print("rectangles for a gap of 0.01:", n)
n = 1
while abs(finite_sum(f, 0, 3, n, 0.5) - 18) > 0.01 + 1e-9:
    n += 1
print("rectangles for a midpoint error of 0.01:", n)

#    n     lower  midpoint     upper
#    3   13.0000   18.2500   22.0000
#    6   15.6250   18.0625   20.1250
#   12   16.8438   18.0156   19.0938
#   96   17.8589   18.0002   18.1401
# rectangles for a gap of 0.01: 2700
# rectangles for a midpoint error of 0.01: 15`,
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('JavaScript', 'JavaScript'),
          code: `const times = [0, 2, 4, 6, 8, 10, 12] // seconds
const speed = [0, 6, 10, 13, 15, 16, 16] // meters per second

let left = 0
let right = 0
for (let k = 0; k + 1 < times.length; k++) {
  const dt = times[k + 1] - times[k]
  left += speed[k] * dt
  right += speed[k + 1] * dt
}
console.log('motorbike: between ' + left + ' m and ' + right + ' m, middle ' + (left + right) / 2 + ' m')

// a ball thrown upward: displacement adds velocity, distance adds speed
const v = (t) => 30 - 10 * t
for (const n of [5, 10, 100]) {
  const dt = 5 / n
  let displacement = 0
  let distance = 0
  for (let k = 0; k < n; k++) {
    const value = v(k * dt) // left end of each step
    displacement += value * dt
    distance += Math.abs(value) * dt
  }
  console.log('n = ' + n + ': displacement ' + displacement.toFixed(3) + ' m, distance ' + distance.toFixed(3) + ' m')
}

// motorbike: between 120 m and 152 m, middle 136 m
// n = 5: displacement 50.000 m, distance 70.000 m
// n = 10: displacement 37.500 m, distance 67.500 m
// n = 100: displacement 26.250 m, distance 65.250 m`,
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('C++', 'C++'),
          code: `#include <cmath>
#include <cstdio>
using namespace std;

// the quarter of the unit circle
double f(double x) {
  return sqrt(1 - x * x);
}

int main() {
  int sizes[4] = {4, 10, 100, 1000};
  for (int i = 0; i < 4; i++) {
    int n = sizes[i];
    double upper = 0;
    double lower = 0;
    for (int k = 0; k < n; k++) {
      upper += f(1.0 * k / n);
      lower += f(1.0 * (k + 1) / n);
    }
    printf("n = %d: %.5f < pi < %.5f\\n",n,4 * lower / n,4 * upper / n);
  }
  return 0;
}

/* output:
n = 4: 2.49571 < pi < 3.49571
n = 10: 2.90452 < pi < 3.30452
n = 100: 3.12042 < pi < 3.16042
n = 1000: 3.13956 < pi < 3.14356
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('Who first measured areas with thin slices?', 'Siapa yang dahulu mengukur luas dengan irisan tipis?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Greek mathematicians did, more than two thousand years ago, by squeezing a curved figure between simpler figures whose areas they could compute.** The technique is called the method of exhaustion and is usually credited to Eudoxus of Cnidus, in the fourth century BCE.

Archimedes of Syracuse used it with great skill. In Measurement of a Circle he trapped the circle between polygons of $96$ sides and showed that $\frac{223}{71}<\pi<\frac{22}{7}$. In Quadrature of the Parabola he proved the $\frac43$ rule used above, by filling the segment with ever smaller triangles.

In China, Liu Hui in the third century approximated the circle by polygons whose number of sides he kept doubling.

Calculus in the seventeenth century, with Newton and Leibniz, connected these sums to rates of change. In 1854 Bernhard Riemann gave a definition of the integral through sums with freely chosen points; it was published in 1868, and the sums carry his name.`,
            T`**Para matematikawan Yunani melakukannya lebih dari dua ribu tahun lalu, dengan menjepit bangun lengkung di antara bangun sederhana yang luasnya bisa mereka hitung.** Tekniknya disebut metode penghabisan dan biasanya dikaitkan dengan Eudoksos dari Knidos, pada abad keempat SM.

Archimedes dari Sirakusa memakainya dengan sangat mahir. Dalam Pengukuran Lingkaran ia menjepit lingkaran di antara segi banyak bersisi $96$ dan menunjukkan bahwa $\frac{223}{71}<\pi<\frac{22}{7}$. Dalam Kuadratur Parabola ia membuktikan aturan $\frac43$ yang dipakai di atas, dengan mengisi tembereng memakai segitiga yang makin kecil.

Di Tiongkok, Liu Hui pada abad ketiga menghampiri lingkaran dengan segi banyak yang banyak sisinya terus digandakan.

Kalkulus pada abad ketujuh belas, bersama Newton dan Leibniz, menghubungkan jumlah-jumlah ini dengan laju perubahan. Pada 1854 Bernhard Riemann memberi definisi integral lewat jumlah dengan titik yang dipilih bebas; karya itu terbit pada 1868, dan jumlahnya memakai namanya.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What are the common mistakes with finite sums?', 'Apa kesalahan umum dalam jumlah hingga?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The mistakes that appear most often in rectangle estimates are these seven, each with the correct version.**

| Mistake | Correct |
|---|---|
| ❌ $\Delta x=\frac{b}{n}$ | $\Delta x=\frac{b-a}{n}$, the length of the interval divided by $n$. |
| ❌ A left sum uses all $n+1$ points | It uses exactly $n$ values and leaves out the last end. |
| ❌ The left sum is always the lower sum | Only for a graph that rises; for a falling graph it is the upper sum. |
| ❌ The upper height is always at an end of the piece | It may be at a turning point inside the piece. |
| ❌ Adding the speed readings gives the distance | Each reading must be multiplied by the length of its time step. |
| ❌ Adding signed velocities gives the distance traveled | It gives displacement; use the speed for distance. |
| ❌ The average value is halfway between maximum and minimum | It is the area divided by the length of the interval. |`,
            T`**Kesalahan yang paling sering muncul dalam taksiran persegi panjang adalah tujuh hal berikut, masing-masing dengan yang benar.**

| Kesalahan | Yang benar |
|---|---|
| ❌ $\Delta x=\frac{b}{n}$ | $\Delta x=\frac{b-a}{n}$, panjang selang dibagi $n$. |
| ❌ Jumlah kiri memakai semua $n+1$ titik | Ia memakai tepat $n$ nilai dan tidak memakai ujung terakhir. |
| ❌ Jumlah kiri selalu jumlah bawah | Hanya untuk grafik naik; untuk grafik turun ia jumlah atas. |
| ❌ Tinggi atas selalu di ujung bagian | Bisa berada di titik balik di dalam bagian. |
| ❌ Menjumlahkan data kecepatan memberi jarak | Tiap data harus dikalikan lama selang waktunya. |
| ❌ Menjumlahkan kecepatan bertanda memberi jarak tempuh | Itu memberi perpindahan; pakai kelajuan untuk jarak. |
| ❌ Nilai rata-rata ada di tengah nilai maksimum dan minimum | Nilai rata-rata adalah luas dibagi panjang selang. |`,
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
            'Work these out on paper first. If an answer is not right yet, use the hint and try once more.',
            'Kerjakan dahulu di kertas. Jika jawabanmu belum tepat, pakai petunjuknya lalu coba sekali lagi.',
          ),
        },
        {
          kind: 'activity',
          title: L('Left and right', 'Kiri dan kanan'),
          step: {
            kind: 'math',
            id: 'p1',
            hints: [L(T`$\Delta x=0.5$ and the points are $0,\ 0.5,\ 1,\ 1.5,\ 2$.`, T`$\Delta x=0{,}5$ dan titiknya $0;\ 0{,}5;\ 1;\ 1{,}5;\ 2$.`), L(T`The left sum skips the value at $2$; the right sum skips the value at $0$.`, T`Jumlah kiri melewati nilai di $2$; jumlah kanan melewati nilai di $0$.`)],
            explain: L(T`Left: $0.5\,(0+0.25+1+2.25)=1.75$. Right: $0.5\,(0.25+1+2.25+4)=3.75$. The area $\frac83$ lies between them.`, T`Kiri: $0{,}5\,(0+0{,}25+1+2{,}25)=1{,}75$. Kanan: $0{,}5\,(0{,}25+1+2{,}25+4)=3{,}75$. Luas $\frac83$ berada di antara keduanya.`),
            prompt: L(T`For $f(x)=x^2$ on $[0,2]$ with $n=4$, find the left sum and the right sum.`, T`Untuk $f(x)=x^2$ pada $[0,2]$ dengan $n=4$, carilah jumlah kiri dan jumlah kanan.`),
            given: String.raw`\Delta x=\frac{b-a}{n}`,
            blanks: [
              { label: 'L =', answer: 1.75, tol: 0.001 },
              { label: 'R =', answer: 3.75, tol: 0.001 },
            ],
          },
        },
        {
          kind: 'activity',
          title: L('The midpoint sum', 'Jumlah titik tengah'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`The midpoints are $0.25,\ 0.75,\ 1.25,\ 1.75$.`, T`Titik tengahnya $0{,}25;\ 0{,}75;\ 1{,}25;\ 1{,}75$.`), L(T`Add their squares, then multiply by $0.5$.`, T`Jumlahkan kuadratnya, lalu kalikan dengan $0{,}5$.`)],
            explain: L(T`$0.5\,(0.0625+0.5625+1.5625+3.0625)=2.625$, close to $\frac83\approx 2.667$.`, T`$0{,}5\,(0{,}0625+0{,}5625+1{,}5625+3{,}0625)=2{,}625$, dekat dengan $\frac83\approx 2{,}667$.`),
            prompt: L(T`For $f(x)=x^2$ on $[0,2]$ with $n=4$, find the midpoint sum.`, T`Untuk $f(x)=x^2$ pada $[0,2]$ dengan $n=4$, carilah jumlah titik tengahnya.`),
            given: String.raw`c_k=\frac{x_{k-1}+x_k}{2}`,
            blanks: [{ label: 'M =', answer: 2.625, tol: 0.001 }],
          },
        },
        {
          kind: 'activity',
          title: L('How many rectangles?', 'Berapa persegi panjang?'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`The graph rises, so the gap is $|f(5)-f(0)|\,\Delta x$.`, T`Grafiknya naik, jadi selisihnya $|f(5)-f(0)|\,\Delta x$.`), L(T`$f(5)-f(0)=10$ and $\Delta x=\frac5n$.`, T`$f(5)-f(0)=10$ dan $\Delta x=\frac5n$.`)],
            explain: L(T`$\frac{50}{n}\le 0.1$ gives $n\ge 500$.`, T`$\frac{50}{n}\le 0{,}1$ memberi $n\ge 500$.`),
            prompt: L(T`For $f(x)=2x+1$ on $[0,5]$, what is the smallest $n$ for which upper sum minus lower sum is at most $0.1$?`, T`Untuk $f(x)=2x+1$ pada $[0,5]$, berapa $n$ terkecil agar jumlah atas dikurangi jumlah bawah paling besar $0{,}1$?`),
            given: String.raw`U_n-L_n=|f(b)-f(a)|\,\Delta x`,
            blanks: [{ label: 'n =', answer: 500, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('There and back', 'Pergi dan kembali'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`The midpoints are $0.5,\ 1.5,\ \dots,\ 5.5$ and each step lasts $1$ s.`, T`Titik tengahnya $0{,}5;\ 1{,}5;\ \dots;\ 5{,}5$ dan tiap selang $1$ s.`), L(T`The values are $7,5,3,1,-1,-3$.`, T`Nilainya $7, 5, 3, 1, -1, -3$.`)],
            explain: L(T`Displacement: $7+5+3+1-1-3=12$ m. Distance: $7+5+3+1+1+3=20$ m.`, T`Perpindahan: $7+5+3+1-1-3=12$ m. Jarak tempuh: $7+5+3+1+1+3=20$ m.`),
            prompt: L(T`A cart has velocity $v(t)=8-2t$ m/s. Using six midpoint steps on $[0,6]$, find its displacement and its distance traveled in meters.`, T`Sebuah troli berkecepatan $v(t)=8-2t$ m/s. Dengan enam selang titik tengah pada $[0,6]$, carilah perpindahan dan jarak tempuhnya dalam meter.`),
            given: String.raw`\sum v\,\Delta t,\qquad \sum |v|\,\Delta t`,
            blanks: [
              { label: 's =', answer: 12, tol: 0.001 },
              { label: 'd =', answer: 20, tol: 0.001 },
            ],
          },
        },
        {
          kind: 'activity',
          title: L('True or false?', 'Benar atau salah?'),
          step: {
            kind: 'judge',
            id: 'p5',
            prompt: L('Decide whether each statement is True or False.', 'Tentukan tiap pernyataan Benar atau Salah.'),
            statements: [
              L(T`A lower sum is never larger than an upper sum for the same pieces.`, T`Jumlah bawah tidak pernah lebih besar daripada jumlah atas untuk bagian yang sama.`),
              L(T`For a rising graph, the right sum is the lower sum.`, T`Untuk grafik naik, jumlah kanan adalah jumlah bawah.`),
              L(T`For a falling graph, doubling $n$ halves the gap between upper and lower sum.`, T`Untuk grafik turun, menggandakan $n$ memotong selisih jumlah atas dan bawah menjadi separuh.`),
              L(T`Distance traveled can be smaller than the size of the displacement.`, T`Jarak tempuh bisa lebih kecil daripada besar perpindahan.`),
              L(T`The average value of $\sin x$ on $[0,\pi]$ is larger than $0.5$.`, T`Nilai rata-rata $\sin x$ pada $[0,\pi]$ lebih besar daripada $0{,}5$.`),
            ],
            answer: [true, false, true, false, true],
            explain: L(
              T`The smallest value on a piece cannot exceed the largest. A rising graph is highest at the right end, so the right sum is the upper sum. The gap is proportional to $\Delta x$. Going back and forth only adds distance. The average is $\frac2\pi\approx 0.637$.`,
              T`Nilai terkecil pada satu bagian tidak bisa melebihi nilai terbesar. Grafik naik paling tinggi di ujung kanan, jadi jumlah kanan adalah jumlah atas. Selisihnya sebanding dengan $\Delta x$. Bolak-balik hanya menambah jarak. Rata-ratanya $\frac2\pi\approx 0{,}637$.`,
            ),
            hint: L(T`Draw one rising graph and one rectangle at each of its ends. Which one sticks out?`, T`Gambar satu grafik naik dan satu persegi panjang dari tiap ujungnya. Mana yang menonjol?`),
          },
        },
        {
          kind: 'activity',
          title: L('Which can you trust?', 'Mana yang bisa dipercaya?'),
          step: {
            kind: 'quiz',
            id: 'p6',
            prompt: L(T`The widths of a pond rise and fall, and were measured only every $4$ m. What can you say about the left sum of these widths?`, T`Lebar sebuah kolam naik lalu turun, dan hanya diukur tiap $4$ m. Apa yang bisa dikatakan tentang jumlah kiri lebar-lebar itu?`),
            options: [
              L('It is a lower bound for the area', 'Itu batas bawah luasnya'),
              L('It is an upper bound for the area', 'Itu batas atas luasnya'),
              L('It is an estimate with no guaranteed side', 'Itu taksiran tanpa jaminan kurang atau lebih'),
              L('It is the exact area', 'Itu luas eksaknya'),
            ],
            answer: 2,
            explain: L(T`A bound needs the smallest or largest width on every strip, and the readings do not show what happens between them.`, T`Batas memerlukan lebar terkecil atau terbesar pada tiap jalur, dan data tidak menunjukkan apa yang terjadi di antaranya.`),
            hint: L(T`What would you need to know about each strip before calling a sum a lower sum?`, T`Apa yang harus diketahui tentang tiap jalur sebelum suatu jumlah boleh disebut jumlah bawah?`),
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
            T`**A finite sum turns a curved or measured quantity into rectangles: cut the interval, pick a value on each piece, multiply by the width and add.**

| Question | Tool | Remember |
|---|---|---|
| area under a curve | $\sum f(c_k)\,\Delta x$ | $\Delta x=\frac{b-a}{n}$ |
| guaranteed range | lower and upper sums | largest and smallest value on each piece |
| error bound, rising or falling graph | $\vert f(b)-f(a)\vert\,\Delta x$ | halves when $n$ doubles |
| better estimate | midpoint sum | for smooth graphs the error shrinks much faster |
| displacement | $\sum v\,\Delta t$ | signs cancel |
| distance traveled | $\sum \vert v\vert\,\Delta t$ | every step counts as positive |
| average value | area divided by $b-a$ | the leveled height |

The next step in calculus is to let $n$ grow without bound. The number the sums approach is the definite integral.`,
            T`**Jumlah hingga mengubah besaran yang melengkung atau berupa data ukur menjadi persegi panjang: potong selangnya, pilih nilai pada tiap bagian, kalikan dengan lebarnya, lalu jumlahkan.**

| Pertanyaan | Alat | Ingat |
|---|---|---|
| luas di bawah kurva | $\sum f(c_k)\,\Delta x$ | $\Delta x=\frac{b-a}{n}$ |
| rentang yang pasti | jumlah bawah dan atas | nilai terbesar dan terkecil pada tiap bagian |
| batas galat, grafik naik atau turun | $\vert f(b)-f(a)\vert\,\Delta x$ | separuh ketika $n$ digandakan |
| taksiran lebih baik | jumlah titik tengah | pada grafik mulus galatnya menyusut jauh lebih cepat |
| perpindahan | $\sum v\,\Delta t$ | tanda saling menghapus |
| jarak tempuh | $\sum \vert v\vert\,\Delta t$ | tiap selang dihitung positif |
| nilai rata-rata | luas dibagi $b-a$ | tinggi setelah diratakan |

Langkah berikutnya dalam kalkulus adalah membiarkan $n$ membesar tanpa batas. Bilangan yang didekati jumlah itu adalah integral tentu.`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Finite sum', 'Jumlah hingga'), definition: L('A total of a fixed number of terms, used here to approximate an area or another quantity.', 'Total dari sejumlah suku yang banyaknya tertentu, di sini dipakai untuk menghampiri luas atau besaran lain.') },
    { term: L('Subinterval', 'Subselang'), definition: L('One of the shorter pieces obtained when an interval is cut into parts.', 'Salah satu potongan pendek yang diperoleh ketika sebuah selang dipotong menjadi beberapa bagian.') },
    { term: L('Upper sum', 'Jumlah atas'), definition: L('The rectangle total in which every height is the largest value of the function on its piece.', 'Total persegi panjang yang tiap tingginya adalah nilai terbesar fungsi pada bagiannya.') },
    { term: L('Lower sum', 'Jumlah bawah'), definition: L('The rectangle total in which every height is the smallest value of the function on its piece.', 'Total persegi panjang yang tiap tingginya adalah nilai terkecil fungsi pada bagiannya.') },
    { term: L('Midpoint rule', 'Aturan titik tengah'), definition: L('An estimate that reads the height of each rectangle at the middle of its base.', 'Taksiran yang membaca tinggi tiap persegi panjang di tengah alasnya.') },
    { term: L('Riemann sum', 'Jumlah Riemann'), definition: L('A sum of function values at chosen points, each multiplied by the width of its piece.', 'Jumlah nilai fungsi pada titik pilihan, masing-masing dikalikan lebar bagiannya.') },
    { term: L('Error bound', 'Batas galat'), definition: L('A number that the difference between an estimate and the true value cannot exceed.', 'Bilangan yang tidak mungkin dilampaui oleh selisih antara taksiran dan nilai sebenarnya.') },
    { term: L('Displacement', 'Perpindahan'), definition: L('The change of position from start to finish, counted with its direction.', 'Perubahan posisi dari awal sampai akhir, dihitung beserta arahnya.') },
    { term: L('Average value', 'Nilai rata-rata'), definition: L('The constant height that would give the same area over the same interval.', 'Tinggi tetap yang akan menghasilkan luas yang sama pada selang yang sama.') },
  ],

  howTo: [
    {
      name: L('How to estimate the area under a curve with rectangles', 'Cara menaksir luas di bawah kurva dengan persegi panjang'),
      description: L('Five steps give an estimate of the area and tell how far it can be off.', 'Lima langkah memberi taksiran luas sekaligus memberi tahu seberapa jauh ia bisa meleset.'),
      steps: [
        { name: L('Cut the interval', 'Potong selangnya'), text: L('Choose the number of pieces and divide the length of the interval by it to get the width.', 'Pilih banyak bagian lalu bagi panjang selang dengan banyak itu untuk memperoleh lebarnya.') },
        { name: L('Choose the points', 'Pilih titiknya'), text: L('Decide on left ends, right ends or midpoints, and list one point for every piece.', 'Tentukan ujung kiri, ujung kanan, atau titik tengah, dan tulis satu titik untuk tiap bagian.') },
        { name: L('Evaluate the function', 'Hitung nilai fungsinya'), text: L('Compute the height of each rectangle from the function at its chosen point.', 'Hitung tinggi tiap persegi panjang dari nilai fungsi pada titik pilihannya.') },
        { name: L('Add and multiply', 'Jumlahkan dan kalikan'), text: L('Add all the heights and multiply the total by the common width.', 'Jumlahkan semua tinggi lalu kalikan hasilnya dengan lebar yang sama itu.') },
        { name: L('Bound the error', 'Batasi galatnya'), text: L('Compute the lower and upper sums as well; the area lies between those two numbers.', 'Hitung juga jumlah bawah dan jumlah atas; luasnya berada di antara dua bilangan itu.') },
      ],
    },
  ],

  faq: [
    {
      q: L('What does it mean to estimate with finite sums?', 'Apa maksud menaksir dengan jumlah hingga?'),
      a: L(
        'It means replacing a quantity that changes continuously, such as the area under a curve or a distance, by a sum of a fixed number of simple pieces. Each piece treats the function as constant over a short stretch.',
        'Artinya mengganti besaran yang berubah terus-menerus, seperti luas di bawah kurva atau jarak, dengan jumlah sejumlah tertentu potongan sederhana. Tiap potongan menganggap fungsinya tetap pada bentang yang pendek.',
      ),
    },
    {
      q: L('Which is more accurate: the left, right or midpoint sum?', 'Mana yang lebih teliti: jumlah kiri, kanan, atau titik tengah?'),
      a: L(
        'For a smooth graph the midpoint sum is usually much closer than the other two. Doubling the number of rectangles roughly halves a left or right error, while a midpoint error typically falls to about a quarter.',
        'Untuk grafik yang mulus, jumlah titik tengah biasanya jauh lebih dekat daripada dua yang lain. Menggandakan banyak persegi panjang kira-kira memotong galat kiri atau kanan menjadi separuh, sedangkan galat titik tengah lazimnya tinggal sekitar seperempat.',
      ),
    },
    {
      q: L('How can I tell whether my estimate is too high or too low?', 'Bagaimana tahu taksiran saya kelebihan atau kekurangan?'),
      a: L(
        'For left and right sums look at whether the graph rises or falls: on a rising graph the left sum is too low and the right sum too high, and on a falling graph it is the other way round.',
        'Untuk jumlah kiri dan kanan, lihat apakah grafiknya naik atau turun: pada grafik naik jumlah kiri kekurangan dan jumlah kanan kelebihan, dan pada grafik turun sebaliknya.',
      ),
    },
    {
      q: L('Is a Riemann sum the same as a definite integral?', 'Apakah jumlah Riemann sama dengan integral tentu?'),
      a: L(
        'No. A Riemann sum uses a finite number of pieces and is an estimate. The definite integral is the single number that such sums approach when the widths of all pieces shrink toward zero.',
        'Tidak. Jumlah Riemann memakai bagian yang banyaknya berhingga dan merupakan taksiran. Integral tentu adalah satu bilangan yang didekati jumlah itu ketika lebar semua bagian mengecil menuju nol.',
      ),
    },
    {
      q: L('Do I need a formula for the function?', 'Apakah saya memerlukan rumus fungsinya?'),
      a: L(
        'No. A table of measurements is enough, for example speeds read every two seconds or widths of a pond every four meters. Without a formula you get an estimate, and a guaranteed range only if you know how the quantity behaves between readings.',
        'Tidak. Tabel hasil ukur sudah cukup, misalnya kecepatan yang dibaca tiap dua detik atau lebar kolam tiap empat meter. Tanpa rumus kamu memperoleh taksiran, dan rentang yang pasti hanya jika perilaku besarannya di antara data diketahui.',
      ),
    },
    {
      q: L('Do the rectangles have to be of equal width?', 'Apakah lebar persegi panjang harus sama?'),
      a: L(
        'No. Equal widths keep the arithmetic short, but a sum with unequal pieces is just as valid. Using narrower pieces where the graph changes quickly often gives a better estimate for the same amount of work.',
        'Tidak. Lebar yang sama membuat hitungan ringkas, tetapi jumlah dengan bagian tak sama juga sah. Memakai bagian yang lebih sempit di tempat grafik berubah cepat sering memberi taksiran lebih baik dengan kerja yang sama.',
      ),
    },
  ],

  references: [
    { title: "Thomas' Calculus: Early Transcendentals in SI Units (15th ed.), Section 5.1: Area and Estimating with Finite Sums", author: 'Joel Hass, Christopher Heil, Maurice D. Weir et al.', year: 2023, source: 'Pearson' },
    { title: 'Calculus Volume 1, Section 5.1: Approximating Areas', author: 'Gilbert Strang, Edwin Herman et al.', year: 2016, source: 'openstax.org' },
    { title: 'The Works of Archimedes', author: 'Thomas L. Heath', year: 1897, source: 'Cambridge University Press' },
    { title: 'Über die Darstellbarkeit einer Function durch eine trigonometrische Reihe', author: 'Bernhard Riemann', year: 1868, source: 'Abhandlungen der Königlichen Gesellschaft der Wissenschaften zu Göttingen' },
  ],

  related: ['sigma-notation-and-limits-of-finite-sums', 'definite-integral', 'antiderivatives', 'circles'],
}
