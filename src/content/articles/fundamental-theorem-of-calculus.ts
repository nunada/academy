import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './fundamental-theorem-of-calculus.meta'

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
    T`**The Fundamental Theorem of Calculus says that integration and differentiation undo each other.** Part 1: if $f$ is continuous, the area function $F(x)=\int_a^x f(t)\,dt$ has the derivative $F'(x)=f(x)$. Part 2: if $F'=f$, then $\int_a^b f(x)\,dx=F(b)-F(a)$, so any antiderivative evaluates an integral without limits of sums.`,
    T`**Teorema Dasar Kalkulus menyatakan bahwa integral dan turunan saling meniadakan.** Bagian 1: jika $f$ kontinu, fungsi luas $F(x)=\int_a^x f(t)\,dt$ mempunyai turunan $F'(x)=f(x)$. Bagian 2: jika $F'=f$, maka $\int_a^b f(x)\,dx=F(b)-F(a)$, sehingga antiturunan mana pun dapat menghitung integral tanpa limit jumlah.`,
  ),

  keyPoints: [
    L(
      T`$\frac{d}{dx}\int_a^x f(t)\,dt=f(x)$ when $f$ is continuous: integrate and then differentiate, and $f$ comes back.`,
      T`$\frac{d}{dx}\int_a^x f(t)\,dt=f(x)$ bila $f$ kontinu: integralkan lalu turunkan, dan $f$ kembali.`,
    ),
    L(
      T`$\int_a^b f(x)\,dx=F(b)-F(a)$ for any antiderivative $F$ of $f$, and the constant $C$ cancels.`,
      T`$\int_a^b f(x)\,dx=F(b)-F(a)$ untuk antiturunan $F$ mana pun dari $f$, dan konstanta $C$ saling meniadakan.`,
    ),
    L(
      T`With a limit that depends on $x$ the chain rule adds a factor: $\frac{d}{dx}\int_a^{u(x)} f(t)\,dt=f(u(x))\,u'(x)$.`,
      T`Bila batasnya bergantung pada $x$, aturan rantai menambah satu faktor: $\frac{d}{dx}\int_a^{u(x)} f(t)\,dt=f(u(x))\,u'(x)$.`,
    ),
    L(
      T`The integral of a rate is a net change, $\int_a^b F'(x)\,dx=F(b)-F(a)$, so a final amount is the starting amount plus that integral.`,
      T`Integral suatu laju adalah perubahan bersih, $\int_a^b F'(x)\,dx=F(b)-F(a)$, sehingga jumlah akhir adalah jumlah awal ditambah integral itu.`,
    ),
    L(
      T`Every continuous function has an antiderivative, even when no formula for it exists, as with $\int_0^x e^{-t^2}\,dt$.`,
      T`Setiap fungsi kontinu punya antiturunan, bahkan ketika tidak ada rumus untuknya, seperti $\int_0^x e^{-t^2}\,dt$.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- the statement */
    {
      id: 'what-does-the-theorem-say',
      heading: L('What does the Fundamental Theorem of Calculus say?', 'Apa isi Teorema Dasar Kalkulus?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**It says that the two big ideas of calculus, slope and area, are opposite operations: differentiating the area under a graph gives the graph back, and the area between two limits is the change in any antiderivative.** Before it, a [definite integral](article:definite-integral#what-is-a-definite-integral) had to be found as a limit of sums and a derivative as a limit of quotients, and nothing suggested that the two were connected.

The theorem comes in two parts, and each answers a different question.

| Aspect | Part 1 | Part 2 |
|---|---|---|
| Statement | $\frac{d}{dx}\int_a^x f(t)\,dt=f(x)$ | $\int_a^b f(x)\,dx=F(b)-F(a)$ |
| Starts from | an integral whose upper limit moves | an [antiderivative](article:antiderivatives#what-is-an-antiderivative) $F$ with $F'=f$ |
| Gives | a derivative, with no integration at all | a number, with no sums at all |
| Main use | every continuous $f$ has an antiderivative | computing definite integrals |
| Needs | $f$ continuous on an interval | $f$ continuous on $[a,b]$ |

That is what it means to say that integration and differentiation are inverses of each other, up to a constant. This article takes the parts in order, because Part 2 is a short consequence of Part 1.`,
            T`**Teorema ini menyatakan bahwa dua gagasan besar kalkulus, kemiringan dan luas, adalah operasi yang berkebalikan: menurunkan luas di bawah grafik menghasilkan kembali grafiknya, dan luas di antara dua batas adalah perubahan nilai antiturunan mana pun.** Sebelumnya, [integral tentu](article:definite-integral#what-is-a-definite-integral) harus dicari sebagai limit jumlah dan turunan sebagai limit hasil bagi, dan tidak ada petunjuk bahwa keduanya berhubungan.

Teorema ini terdiri atas dua bagian, dan masing-masing menjawab pertanyaan yang berbeda.

| Segi | Bagian 1 | Bagian 2 |
|---|---|---|
| Pernyataan | $\frac{d}{dx}\int_a^x f(t)\,dt=f(x)$ | $\int_a^b f(x)\,dx=F(b)-F(a)$ |
| Berangkat dari | integral dengan batas atas yang bergerak | [antiturunan](article:antiderivatives#what-is-an-antiderivative) $F$ dengan $F'=f$ |
| Menghasilkan | turunan, tanpa integrasi sama sekali | bilangan, tanpa jumlah sama sekali |
| Kegunaan utama | setiap $f$ kontinu punya antiturunan | menghitung integral tentu |
| Syarat | $f$ kontinu pada suatu selang | $f$ kontinu pada $[a,b]$ |

Itulah arti pernyataan bahwa integral dan turunan saling berkebalikan, sampai pada sebuah konstanta. Artikel ini membahas kedua bagian secara berurutan, karena Bagian 2 adalah akibat singkat dari Bagian 1.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- the area function */
    {
      id: 'area-so-far',
      heading: L('What is the area-so-far function?', 'Apa itu fungsi luas sampai titik ini?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**It is the function $F(x)=\int_a^x f(t)\,dt$ that gives the signed area collected from a fixed starting point $a$ up to a moving point $x$.** The letter $t$ is a dummy variable, as explained in [reading the integral sign](article:definite-integral#reading-the-integral-sign). What matters is $x$, the upper limit: every $x$ produces one number, so $F$ is an ordinary function of $x$.

Take $f(t)=t^2-4t+3$ and start at $a=0$. Then $F(x)=\frac{x^3}{3}-2x^2+3x$, and a few values are enough to see its shape.

| $x$ | $0$ | $1$ | $2$ | $3$ | $4$ |
|---|---|---|---|---|---|
| $F(x)$ | $0$ | $\frac43$ | $\frac23$ | $0$ | $\frac43$ |

$F$ climbs until $x=1$, where $f$ crosses zero going down, falls until $x=3$, where $f$ crosses zero going up, and then climbs again. Where $f$ is positive area is being added and $F$ rises; where $f$ is negative area is being taken away and $F$ falls; and the highs and lows of $F$ sit exactly at the zeros of $f$.`,
            T`**Itu adalah fungsi $F(x)=\int_a^x f(t)\,dt$ yang memberi luas bertanda yang terkumpul dari titik awal tetap $a$ sampai titik bergerak $x$.** Huruf $t$ adalah peubah boneka, seperti dijelaskan pada [membaca tanda integral](article:definite-integral#reading-the-integral-sign). Yang penting adalah $x$, batas atasnya: setiap $x$ menghasilkan satu bilangan, sehingga $F$ adalah fungsi biasa dari $x$.

Ambil $f(t)=t^2-4t+3$ dan mulai di $a=0$. Maka $F(x)=\frac{x^3}{3}-2x^2+3x$, dan beberapa nilai cukup untuk melihat bentuknya.

| $x$ | $0$ | $1$ | $2$ | $3$ | $4$ |
|---|---|---|---|---|---|
| $F(x)$ | $0$ | $\frac43$ | $\frac23$ | $0$ | $\frac43$ |

$F$ naik sampai $x=1$, tempat $f$ memotong nol menuju negatif, turun sampai $x=3$, tempat $f$ memotong nol menuju positif, lalu naik lagi. Selama $f$ positif luas bertambah dan $F$ naik; selama $f$ negatif luas berkurang dan $F$ turun; dan puncak serta lembah $F$ tepat berada di nol-nol $f$.`,
          ),
        },
        { kind: 'widget', name: 'ftaccum' },
        {
          kind: 'text',
          text: L(
            T`Change the lower limit in the widget and the whole curve slides up or down without changing its shape. That is because $\int_a^x f=\int_0^x f-\int_0^a f$, and the second part does not depend on $x$. Move $x$ to the left of $a$ and $F$ turns negative: the integral from $a$ to a smaller number is minus the integral taken the other way, the rule for [reversed limits](article:definite-integral#properties).

The slope of the lower curve is the number to watch. At every $x$ the widget draws a tangent line, and its slope is the height of the upper graph at that same $x$. That is Part 1, seen before it is proved.`,
            T`Ubah batas bawah pada widget dan seluruh kurva bergeser naik atau turun tanpa berubah bentuk. Itu karena $\int_a^x f=\int_0^x f-\int_0^a f$, dan bagian kedua tidak bergantung pada $x$. Pindahkan $x$ ke kiri $a$ dan $F$ menjadi negatif: integral dari $a$ ke bilangan yang lebih kecil adalah negatif integral yang diambil sebaliknya, aturan untuk [batas yang dibalik](article:definite-integral#properties).

Kemiringan kurva bawah adalah bilangan yang perlu diperhatikan. Di setiap $x$ widget menggambar garis singgung, dan kemiringannya adalah tinggi grafik atas di $x$ yang sama. Itulah Bagian 1, terlihat sebelum dibuktikan.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- part 1 */
    {
      id: 'part-1',
      heading: L('Why is the derivative of the area function the original function?', 'Mengapa turunan fungsi luas adalah fungsi aslinya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Because the area gained over a very short stretch is almost a thin rectangle whose height is $f(x)$, and dividing by its width leaves just that height.** The steps below turn that picture into a proof.

**Theorem, Part 1.** If $f$ is continuous on an interval and $a$ lies in it, then $F(x)=\int_a^x f(t)\,dt$ is differentiable and

$$F'(x)=\frac{d}{dx}\int_a^x f(t)\,dt=f(x).$$

**Proof.**

1. Additivity of integrals gives $F(x+h)-F(x)=\int_x^{x+h}f(t)\,dt$: only the strip between $x$ and $x+h$ is new.
2. Divide by $h$: $\frac{F(x+h)-F(x)}{h}=\frac1h\int_x^{x+h}f(t)\,dt$, the [average value](article:definite-integral#integral-and-average) of $f$ on that strip.
3. A continuous function takes its average value somewhere, so there is a point $c_h$ in $[x,x+h]$ with $f(c_h)$ equal to that average.
4. As $h\to0$ the point $c_h$ is trapped between $x$ and $x+h$, so $c_h\to x$, and continuity gives $f(c_h)\to f(x)$. The same argument works for $h<0$.

The difference quotient therefore tends to $f(x)$, which is the definition of $F'(x)=f(x)$.`,
            T`**Karena luas yang bertambah pada selang yang sangat pendek hampir berupa persegi panjang tipis setinggi $f(x)$, dan membaginya dengan lebarnya menyisakan tinggi itu saja.** Langkah-langkah di bawah mengubah gambaran itu menjadi bukti.

**Teorema, Bagian 1.** Jika $f$ kontinu pada suatu selang dan $a$ berada di dalamnya, maka $F(x)=\int_a^x f(t)\,dt$ terdiferensialkan dan

$$F'(x)=\frac{d}{dx}\int_a^x f(t)\,dt=f(x).$$

**Bukti.**

1. Keaditifan integral memberi $F(x+h)-F(x)=\int_x^{x+h}f(t)\,dt$: hanya jalur antara $x$ dan $x+h$ yang baru.
2. Bagi dengan $h$: $\frac{F(x+h)-F(x)}{h}=\frac1h\int_x^{x+h}f(t)\,dt$, yaitu [nilai rata-rata](article:definite-integral#integral-and-average) $f$ pada jalur itu.
3. Fungsi kontinu mencapai nilai rata-ratanya di suatu tempat, jadi ada titik $c_h$ di $[x,x+h]$ dengan $f(c_h)$ sama dengan rata-rata itu.
4. Ketika $h\to0$ titik $c_h$ terjepit di antara $x$ dan $x+h$, sehingga $c_h\to x$, dan kekontinuan memberi $f(c_h)\to f(x)$. Argumen yang sama berlaku untuk $h<0$.

Jadi hasil bagi selisih menuju $f(x)$, yang merupakan definisi $F'(x)=f(x)$.`,
          ),
        },
        { kind: 'widget', name: 'ftdiff' },
        {
          kind: 'text',
          text: L(
            T`Shrink $h$ in the widget. The quotient is always an average of $f$ on the strip, so it stays between the smallest and the largest value of $f$ there, and that window narrows to the single number $f(x)$. This is the squeeze behind step 4.

Part 1 answers questions that need no integration. To find $\frac{d}{dx}\int_2^x\cos\left(t^2\right)dt$, note that $\cos\left(t^2\right)$ has no antiderivative that can be written with the usual functions, yet the theorem gives the derivative at once: $\cos\left(x^2\right)$.

**Continuity matters.** Switch the first widget to the function with a jump. The area function has a corner there, with slope $2.5$ on the left and $0.5$ on the right, and no derivative at that point. Where $f$ is continuous, $F'=f$; where $f$ jumps, $F$ bends.`,
            T`Kecilkan $h$ pada widget. Hasil bagi itu selalu rata-rata $f$ pada jalurnya, sehingga tetap berada di antara nilai terkecil dan terbesar $f$ di sana, dan jendela itu menyempit menjadi satu bilangan $f(x)$. Inilah penjepitan di balik langkah 4.

Bagian 1 menjawab pertanyaan yang tidak memerlukan integrasi. Untuk mencari $\frac{d}{dx}\int_2^x\cos\left(t^2\right)dt$, perhatikan bahwa $\cos\left(t^2\right)$ tidak punya antiturunan yang dapat ditulis dengan fungsi-fungsi biasa, namun teorema ini memberi turunannya seketika: $\cos\left(x^2\right)$.

**Kekontinuan itu penting.** Pada widget pertama, pilih fungsi dengan lompatan. Fungsi luasnya punya sudut di sana, dengan kemiringan $2{,}5$ di kiri dan $0{,}5$ di kanan, dan tidak punya turunan di titik itu. Di tempat $f$ kontinu, $F'=f$; di tempat $f$ melompat, $F$ menekuk.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- variable limits */
    {
      id: 'variable-limits',
      heading: L('How do you differentiate an integral with variable limits?', 'Bagaimana menurunkan integral dengan batas yang bergantung pada x?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Apply Part 1 and then the [chain rule](article:the-chain-rule#chain-rule): put each limit into the integrand, multiply by the derivative of that limit, and subtract the contribution of the lower limit.** In symbols,

$$\frac{d}{dx}\int_{v(x)}^{u(x)}g(t)\,dt=g(u(x))\,u'(x)-g(v(x))\,v'(x).$$

To see why, pick a constant $c$ and write the integral as $\int_c^{u(x)}g-\int_c^{v(x)}g$. With $H(s)=\int_c^s g(t)\,dt$ Part 1 gives $H'(s)=g(s)$, and the chain rule gives $\frac{d}{dx}H(u(x))=g(u(x))\,u'(x)$. The second term works the same way and carries a minus sign.

Three quick cases:

- $\frac{d}{dx}\int_0^{x^2}\sin t\,dt=\sin\left(x^2\right)\cdot2x$. A check with Part 2 later in this article: the integral equals $1-\cos\left(x^2\right)$, whose derivative is the same $2x\sin\left(x^2\right)$.
- $\frac{d}{dx}\int_x^{5}\left(t^2+1\right)dt=-\left(x^2+1\right)$, since $x$ sits in the lower limit.
- $\frac{d}{dx}\int_{-x}^{x}\cos t\,dt=\cos x\cdot1-\cos(-x)\cdot(-1)=2\cos x$, since both limits move.`,
            T`**Terapkan Bagian 1 lalu [aturan rantai](article:the-chain-rule#chain-rule): masukkan tiap batas ke integran, kalikan dengan turunan batas itu, dan kurangkan sumbangan batas bawah.** Dalam lambang,

$$\frac{d}{dx}\int_{v(x)}^{u(x)}g(t)\,dt=g(u(x))\,u'(x)-g(v(x))\,v'(x).$$

Untuk melihat alasannya, pilih konstanta $c$ dan tulis integralnya sebagai $\int_c^{u(x)}g-\int_c^{v(x)}g$. Dengan $H(s)=\int_c^s g(t)\,dt$ Bagian 1 memberi $H'(s)=g(s)$, dan aturan rantai memberi $\frac{d}{dx}H(u(x))=g(u(x))\,u'(x)$. Suku kedua bekerja dengan cara yang sama dan membawa tanda minus.

Tiga kasus singkat:

- $\frac{d}{dx}\int_0^{x^2}\sin t\,dt=\sin\left(x^2\right)\cdot2x$. Pemeriksaan dengan Bagian 2 di bagian lain artikel ini: integralnya sama dengan $1-\cos\left(x^2\right)$, yang turunannya tetap $2x\sin\left(x^2\right)$.
- $\frac{d}{dx}\int_x^{5}\left(t^2+1\right)dt=-\left(x^2+1\right)$, karena $x$ berada di batas bawah.
- $\frac{d}{dx}\int_{-x}^{x}\cos t\,dt=\cos x\cdot1-\cos(-x)\cdot(-1)=2\cos x$, karena kedua batasnya bergerak.`,
          ),
        },
        { kind: 'widget', name: 'ftchain' },
        {
          kind: 'text',
          text: L(
            T`The widget computes the two terms of the rule for five integrals and then measures the slope of the curve from its own values. The two answers agree to five decimals, and the last integral shows that the rule never needed a formula for the area.

| Integral | Derivative |
|---|---|
| $\int_0^{x^2}\sin t\,dt$ | $2x\sin\left(x^2\right)$ |
| $\int_x^{5}\left(t^2+1\right)dt$ | $-\left(x^2+1\right)$ |
| $\int_{-x}^{x}\cos t\,dt$ | $2\cos x$ |
| $\int_1^{\sqrt{x}}\frac{dt}{t}$ | $\dfrac{1}{2x}$ |
| $\int_x^{x^2}e^{-t^2}\,dt$ | $2x\,e^{-x^4}-e^{-x^2}$ |`,
            T`Widget menghitung dua suku aturan itu untuk lima integral lalu mengukur kemiringan kurva dari nilainya sendiri. Kedua jawaban sama sampai lima desimal, dan integral terakhir menunjukkan bahwa aturan ini tidak pernah memerlukan rumus untuk luasnya.

| Integral | Turunan |
|---|---|
| $\int_0^{x^2}\sin t\,dt$ | $2x\sin\left(x^2\right)$ |
| $\int_x^{5}\left(t^2+1\right)dt$ | $-\left(x^2+1\right)$ |
| $\int_{-x}^{x}\cos t\,dt$ | $2\cos x$ |
| $\int_1^{\sqrt{x}}\frac{dt}{t}$ | $\dfrac{1}{2x}$ |
| $\int_x^{x^2}e^{-t^2}\,dt$ | $2x\,e^{-x^4}-e^{-x^2}$ |`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- part 2 */
    {
      id: 'part-2',
      heading: L('How does an antiderivative evaluate a definite integral?', 'Bagaimana antiturunan menghitung integral tentu?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Find any antiderivative $F$ of the integrand, then subtract its value at the lower limit from its value at the upper limit.**

$$\int_a^b f(x)\,dx=F(b)-F(a)=\left[F(x)\right]_a^b$$

**Theorem, Part 2.** If $f$ is continuous on $[a,b]$ and $F'=f$ on $[a,b]$, the equation above holds.

**Proof.** By Part 1, $G(x)=\int_a^x f(t)\,dt$ is one antiderivative of $f$. Any other antiderivative $F$ has the same derivative, so $F-G$ has derivative $0$ and is a constant $C$, a consequence of the [Mean Value Theorem](article:the-mean-value-theorem#corollaries). Hence $F(x)=G(x)+C$ and

$$F(b)-F(a)=\left(G(b)+C\right)-\left(G(a)+C\right)=G(b)-G(a)=\int_a^b f(t)\,dt-0.$$

Here $G(a)=0$, because no area has been collected yet at the starting point, and the constant $C$ cancels because it appears in both terms.`,
            T`**Cari sebarang antiturunan $F$ dari integran, lalu kurangkan nilainya di batas bawah dari nilainya di batas atas.**

$$\int_a^b f(x)\,dx=F(b)-F(a)=\left[F(x)\right]_a^b$$

**Teorema, Bagian 2.** Jika $f$ kontinu pada $[a,b]$ dan $F'=f$ pada $[a,b]$, persamaan di atas berlaku.

**Bukti.** Menurut Bagian 1, $G(x)=\int_a^x f(t)\,dt$ adalah satu antiturunan $f$. Antiturunan lain $F$ punya turunan yang sama, sehingga $F-G$ berturunan $0$ dan merupakan konstanta $C$, akibat dari [Teorema Nilai Rata-rata](article:the-mean-value-theorem#corollaries). Jadi $F(x)=G(x)+C$ dan

$$F(b)-F(a)=\left(G(b)+C\right)-\left(G(a)+C\right)=G(b)-G(a)=\int_a^b f(t)\,dt-0.$$

Di sini $G(a)=0$ karena di titik awal belum ada luas yang terkumpul, dan konstanta $C$ saling meniadakan karena muncul pada kedua suku.`,
          ),
        },
        {
          kind: 'text',
          text: L(
            T`The first examples cost a limit of sums before. Now each is two lines.

$$\int_1^3 x^2\,dx=\left[\frac{x^3}{3}\right]_1^3=9-\frac13=\frac{26}{3}$$

That is the number found the long way in [evaluating from the definition](article:definite-integral#evaluating-from-the-definition). Two more:

$$\int_0^\pi\sin x\,dx=\left[-\cos x\right]_0^\pi=1-(-1)=2,\qquad\int_1^4\frac{dx}{x}=\left[\ln x\right]_1^4=\ln4.$$

The widget gives five integrals. Choose a constant $C$ and see it cancel, then raise the number of pieces and watch the Riemann sums creep to the same value.`,
            T`Contoh pertama dulu memerlukan limit jumlah. Kini masing-masing hanya dua baris.

$$\int_1^3 x^2\,dx=\left[\frac{x^3}{3}\right]_1^3=9-\frac13=\frac{26}{3}$$

Itulah bilangan yang dulu dicari dengan cara panjang pada [menghitung dari definisi](article:definite-integral#evaluating-from-the-definition). Dua lagi:

$$\int_0^\pi\sin x\,dx=\left[-\cos x\right]_0^\pi=1-(-1)=2,\qquad\int_1^4\frac{dx}{x}=\left[\ln x\right]_1^4=\ln4.$$

Widget memberi lima integral. Pilih konstanta $C$ dan lihat ia saling meniadakan, lalu perbanyak bagian dan lihat jumlah Riemann merayap ke nilai yang sama.`,
          ),
        },
        { kind: 'widget', name: 'fteval' },
        {
          kind: 'text',
          text: L(
            T`Two cautions. The theorem needs a continuous integrand on the whole interval: $\int_{-1}^{1}\frac{dx}{x^2}$ is not $\left[-\frac1x\right]_{-1}^{1}=-2$, because $\frac{1}{x^2}$ blows up at $0$ and the integral is not an ordinary one. And the antiderivative may be any one: choose the simplest, with $C=0$.

To evaluate a definite integral with Part 2, then, find an antiderivative, evaluate it at the upper limit, evaluate it at the lower limit, and subtract. Everything that was hard about sums has moved into one question: can you find an antiderivative?`,
            T`Dua peringatan. Teorema ini memerlukan integran yang kontinu pada seluruh selang: $\int_{-1}^{1}\frac{dx}{x^2}$ bukan $\left[-\frac1x\right]_{-1}^{1}=-2$, karena $\frac{1}{x^2}$ membesar tanpa batas di $0$ dan integralnya bukan integral biasa. Dan antiturunan boleh yang mana saja: pilih yang paling sederhana, dengan $C=0$.

Jadi untuk menghitung integral tentu dengan Bagian 2, cari antiturunan, hitung nilainya di batas atas, hitung nilainya di batas bawah, lalu kurangkan. Semua yang sulit pada jumlah telah berpindah ke satu pertanyaan: dapatkah antiturunan ditemukan?`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- net change */
    {
      id: 'net-change',
      heading: L('What is the net change theorem?', 'Apa itu teorema perubahan bersih?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**It is Part 2 read backward: the integral of a rate of change is the net change of the quantity, $\int_a^b F'(x)\,dx=F(b)-F(a)$, so a final amount equals the starting amount plus the integral of the rate.** Whenever a rate is known and a total is wanted, an integral is the tool.

For a moving object, velocity $v$ is the rate of change of position $s$. The integral $\int_a^b v\,dt=s(b)-s(a)$ is the displacement. The distance traveled is $\int_a^b\vert v\vert\,dt$, which is found by cutting where $v$ changes sign, as in [displacement and distance](article:area-and-estimating-with-finite-sums#displacement-and-distance), where the same question was answered with sums.

Take $v(t)=3t^2-18t+24=3(t-2)(t-4)$ meters per second for $0\le t\le5$, with the antiderivative $s(t)=t^3-9t^2+24t$.

| Interval | Change in position | Direction |
|---|---|---|
| $[0,2]$ | $s(2)-s(0)=20$ | forward |
| $[2,4]$ | $s(4)-s(2)=-4$ | backward |
| $[4,5]$ | $s(5)-s(4)=4$ | forward |

The displacement is $20-4+4=20$ m and the distance traveled is $20+4+4=28$ m. If the object starts at position $3$ m, it ends at $3+20=23$ m.

The same pattern fits other rates. A tank that gets $r(t)=6-2t$ cubic meters per hour for $5$ hours takes in $9$ m³ during the first three hours and loses $4$ m³ during the last two, a net gain of $5$ m³. A factory whose [marginal cost](article:the-derivative-as-a-rate-of-change#marginal-analysis) is $c'(x)=12+0.02x$ dollars per unit adds $\int_{100}^{300}c'(x)\,dx=3200$ dollars when it raises output from $100$ to $300$ units. The widget lets you slide both ends of the interval for all three.`,
            T`**Itu adalah Bagian 2 yang dibaca terbalik: integral suatu laju perubahan adalah perubahan bersih besaran itu, $\int_a^b F'(x)\,dx=F(b)-F(a)$, sehingga jumlah akhir sama dengan jumlah awal ditambah integral lajunya.** Setiap kali lajunya diketahui dan totalnya yang dicari, integral adalah alatnya.

Untuk benda bergerak, kecepatan $v$ adalah laju perubahan posisi $s$. Integral $\int_a^b v\,dt=s(b)-s(a)$ adalah perpindahan. Jarak tempuh adalah $\int_a^b\vert v\vert\,dt$, yang dicari dengan memotong di tempat $v$ berganti tanda, seperti pada [perpindahan dan jarak tempuh](article:area-and-estimating-with-finite-sums#displacement-and-distance), tempat pertanyaan yang sama dijawab dengan jumlah.

Ambil $v(t)=3t^2-18t+24=3(t-2)(t-4)$ meter per detik untuk $0\le t\le5$, dengan antiturunan $s(t)=t^3-9t^2+24t$.

| Selang | Perubahan posisi | Arah |
|---|---|---|
| $[0,2]$ | $s(2)-s(0)=20$ | maju |
| $[2,4]$ | $s(4)-s(2)=-4$ | mundur |
| $[4,5]$ | $s(5)-s(4)=4$ | maju |

Perpindahannya $20-4+4=20$ m dan jarak tempuhnya $20+4+4=28$ m. Jika benda mulai di posisi $3$ m, ia berakhir di $3+20=23$ m.

Pola yang sama cocok untuk laju lain. Tangki yang mendapat air $r(t)=6-2t$ meter kubik per jam selama $5$ jam menerima $9$ m³ pada tiga jam pertama dan kehilangan $4$ m³ pada dua jam terakhir, sehingga bertambah bersih $5$ m³. Pabrik dengan [biaya marjinal](article:the-derivative-as-a-rate-of-change#marginal-analysis) $c'(x)=12.000+20x$ rupiah per unit menambah $\int_{100}^{300}c'(x)\,dx=3.200.000$ rupiah ketika produksinya dinaikkan dari $100$ menjadi $300$ unit. Widget memungkinkan kedua ujung selang digeser untuk ketiganya.`,
          ),
        },
        { kind: 'widget', name: 'ftnet' },
      ],
    },

    /* ----------------------------------------------------------------------------- total area */
    {
      id: 'total-area-with-the-theorem',
      heading: L('How do you find the total area between a graph and the axis with the theorem?', 'Bagaimana mencari luas total antara grafik dan sumbu dengan teorema ini?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Find where the graph crosses the axis, apply Part 2 on each piece between crossings, and add the absolute values of the results.** An integral across a crossing mixes positive and negative [signed area](article:definite-integral#signed-area), so it can understate the area.

For $f(x)=x^3-4x$ on $[-2,3]$, an antiderivative is $F(x)=\frac{x^4}{4}-2x^2$, and $f(x)=x(x-2)(x+2)$ is zero at $-2$, $0$ and $2$.

| Piece | $F(\text{right})-F(\text{left})$ | Integral | Area |
|---|---|---|---|
| $[-2,0]$ | $0-(-4)$ | $4$ | $4$ |
| $[0,2]$ | $-4-0$ | $-4$ | $4$ |
| $[2,3]$ | $\frac94-(-4)$ | $\frac{25}{4}$ | $\frac{25}{4}$ |

The total area is $4+4+\frac{25}{4}=\frac{57}{4}=14.25$, while the integral over the whole interval is only $\frac{25}{4}$, because the first two pieces cancel.`,
            T`**Cari tempat grafik memotong sumbu, terapkan Bagian 2 pada tiap potongan di antara titik potong, lalu jumlahkan nilai mutlak hasilnya.** Integral yang melewati titik potong mencampur [luas bertanda](article:definite-integral#signed-area) positif dan negatif, sehingga dapat meremehkan luasnya.

Untuk $f(x)=x^3-4x$ pada $[-2,3]$, sebuah antiturunan adalah $F(x)=\frac{x^4}{4}-2x^2$, dan $f(x)=x(x-2)(x+2)$ bernilai nol di $-2$, $0$, dan $2$.

| Potongan | $F(\text{kanan})-F(\text{kiri})$ | Integral | Luas |
|---|---|---|---|
| $[-2,0]$ | $0-(-4)$ | $4$ | $4$ |
| $[0,2]$ | $-4-0$ | $-4$ | $4$ |
| $[2,3]$ | $\frac94-(-4)$ | $\frac{25}{4}$ | $\frac{25}{4}$ |

Luas totalnya $4+4+\frac{25}{4}=\frac{57}{4}=14{,}25$, sedangkan integral pada seluruh selang hanya $\frac{25}{4}$, karena dua potongan pertama saling meniadakan.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- no formula */
    {
      id: 'no-formula',
      heading: L('Does every integral have a formula?', 'Apakah setiap integral punya rumus?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**No: Part 1 guarantees an antiderivative for every continuous function, but it does not promise a formula built from the usual functions.** The standard example is $F(x)=\int_0^x e^{-t^2}\,dt$, the area under the bell curve. It has no elementary antiderivative, meaning none made from powers, roots, exponentials, logarithms and trigonometric functions, and yet Part 1 says, without computing anything, that $F'(x)=e^{-x^2}$.

Its values come from sums or from a power series, and they level off as $x$ grows:

| $x$ | $0.5$ | $1$ | $2$ | $3$ |
|---|---|---|---|---|
| $F(x)$ | $0.461281$ | $0.746824$ | $0.882081$ | $0.886207$ |

The limit is $\frac{\sqrt\pi}{2}\approx0.886227$. This function is the error function in disguise, $\operatorname{erf}(x)=\frac{2}{\sqrt\pi}F(x)$, which statisticians use for the normal distribution. Pick the bell curve in the first widget to watch it being built.

The same idea defines functions that have no other definition at hand. Part 1 shows that $\int_1^x\frac{dt}{t}$ has derivative $\frac1x$, which is the natural logarithm's derivative, so this integral can serve as the definition of $\ln x$.`,
            T`**Tidak: Bagian 1 menjamin adanya antiturunan untuk setiap fungsi kontinu, tetapi tidak menjanjikan rumus yang tersusun dari fungsi-fungsi biasa.** Contoh bakunya adalah $F(x)=\int_0^x e^{-t^2}\,dt$, luas di bawah kurva lonceng. Ia tidak punya antiturunan elementer, artinya tidak ada yang tersusun dari pangkat, akar, eksponen, logaritma, dan fungsi trigonometri, namun Bagian 1 menyatakan, tanpa menghitung apa pun, bahwa $F'(x)=e^{-x^2}$.

Nilainya diperoleh dari jumlah atau dari deret pangkat, dan mendatar ketika $x$ membesar:

| $x$ | $0{,}5$ | $1$ | $2$ | $3$ |
|---|---|---|---|---|
| $F(x)$ | $0{,}461281$ | $0{,}746824$ | $0{,}882081$ | $0{,}886207$ |

Limitnya $\frac{\sqrt\pi}{2}\approx0{,}886227$. Fungsi ini adalah fungsi galat (error function) dalam penyamaran, $\operatorname{erf}(x)=\frac{2}{\sqrt\pi}F(x)$, yang dipakai ahli statistik untuk distribusi normal. Pilih kurva lonceng pada widget pertama untuk melihatnya terbentuk.

Gagasan yang sama mendefinisikan fungsi yang tidak punya definisi lain. Bagian 1 menunjukkan bahwa $\int_1^x\frac{dt}{t}$ berturunan $\frac1x$, yaitu turunan logaritma natural, sehingga integral ini dapat dipakai sebagai definisi $\ln x$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- code */
    {
      id: 'ftc-in-code',
      heading: L('How can you check the theorem with code?', 'Bagaimana memeriksa teorema ini dengan kode?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Build the area function from sums, measure its slope with a small step, and compare with the integrand, then do the same for $F(b)-F(a)$ against a sum.** Nothing in the program knows the theorem, yet the numbers obey it. The Python program builds $F(x)=\int_0^x\cos t\,dt$ by midpoint sums and finds slopes equal to $\cos x$, checks $F(3)-F(1)$ for $x^2$ against a sum, and prints the error-function values from the table above.`,
            T`**Bangun fungsi luas dari jumlah, ukur kemiringannya dengan langkah kecil, dan bandingkan dengan integrannya, lalu lakukan hal yang sama untuk $F(b)-F(a)$ terhadap sebuah jumlah.** Tidak ada bagian program yang mengenal teorema ini, namun angka-angkanya menaatinya. Program Python membangun $F(x)=\int_0^x\cos t\,dt$ dengan jumlah titik tengah dan mendapati kemiringan yang sama dengan $\cos x$, memeriksa $F(3)-F(1)$ untuk $x^2$ terhadap sebuah jumlah, dan mencetak nilai fungsi galat dari tabel di atas.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('The area function and its slope', 'Fungsi luas dan kemiringannya'),
          code: `import math

def area(f, a, b, n=20000):
    """Midpoint sum of f on [a, b]."""
    h = (b - a) / n
    return sum(f(a + (k + 0.5) * h) for k in range(n)) * h

# Part 1: build the area function of cos by summing, then measure its slope
F = lambda x: area(math.cos, 0, x)
h = 1e-4
for x in (0.5, 1.0, 2.0):
    slope = (F(x + h) - F(x - h)) / (2 * h)
    print(f"x={x}: F={F(x):.6f} sin={math.sin(x):.6f} slope={slope:.6f} cos={math.cos(x):.6f}")

# Part 2: F(b) - F(a) against a sum, for the integral of x^2 from 1 to 3
print(f"{3**3 / 3 - 1**3 / 3:.6f} {area(lambda x: x * x, 1, 3):.6f}")

# no formula needed: the area function of exp(-t^2)
G = lambda x: area(lambda t: math.exp(-t * t), 0, x)
print(f"{G(1):.6f} {G(3):.6f} {math.sqrt(math.pi) / 2:.6f}")
# x=0.5: F=0.479426 sin=0.479426 slope=0.877583 cos=0.877583
# x=1.0: F=0.841471 sin=0.841471 slope=0.540302 cos=0.540302
# x=2.0: F=0.909297 sin=0.909297 slope=-0.416147 cos=-0.416147
# 8.666667 8.666667
# 0.746824 0.886207 0.886227`,
        },
        {
          kind: 'text',
          text: L(
            T`The JavaScript program applies the net change theorem to $v(t)=3t^2-18t+24$: sums of $v$ and of $\vert v\vert$ give the displacement and the distance, and the antiderivative gives the same numbers from three subtractions.`,
            T`Program JavaScript menerapkan teorema perubahan bersih pada $v(t)=3t^2-18t+24$: jumlah $v$ dan $\vert v\vert$ memberi perpindahan dan jarak tempuh, dan antiturunannya memberi angka yang sama dari tiga pengurangan.`,
          ),
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('Displacement and distance traveled', 'Perpindahan dan jarak tempuh'),
          code: `const v = (t) => 3 * t * t - 18 * t + 24
const s = (t) => t ** 3 - 9 * t ** 2 + 24 * t // an antiderivative of v

// midpoint sums of f on [a, b] with n pieces
function sum(f, a, b, n) {
  const h = (b - a) / n
  let total = 0
  for (let k = 0; k < n; k++) total += f(a + (k + 0.5) * h)
  return total * h
}

const n = 200000
console.log(\`displacement: sum \${sum(v, 0, 5, n).toFixed(4)}, s(5) - s(0) = \${(s(5) - s(0)).toFixed(4)}\`)
console.log(\`distance: sum \${sum((t) => Math.abs(v(t)), 0, 5, n).toFixed(4)}\`)
const cuts = [0, 2, 4, 5]
let distance = 0
for (let i = 1; i < cuts.length; i++) {
  const part = s(cuts[i]) - s(cuts[i - 1])
  console.log(\`  from \${cuts[i - 1]} to \${cuts[i]}: \${part}\`)
  distance += Math.abs(part)
}
console.log(\`distance from the pieces: \${distance}\`)
console.log(\`final position: \${3 + s(5) - s(0)}\`)
// displacement: sum 20.0000, s(5) - s(0) = 20.0000
// distance: sum 28.0000
//   from 0 to 2: 20
//   from 2 to 4: -4
//   from 4 to 5: 4
// distance from the pieces: 28
// final position: 23`,
        },
        {
          kind: 'text',
          text: L(
            T`The C++ program tests the rule for a variable limit: it builds the area under $\sin t$ from $0$ to $x^2$ by midpoint sums, measures the slope of that area as $x$ changes, and compares it with $g(u)\,u'=\sin\left(x^2\right)\cdot2x$.`,
            T`Program C++ menguji aturan untuk batas yang berubah: ia membangun luas di bawah $\sin t$ dari $0$ sampai $x^2$ dengan jumlah titik tengah, mengukur kemiringan luas itu ketika $x$ berubah, dan membandingkannya dengan $g(u)\,u'=\sin\left(x^2\right)\cdot2x$.`,
          ),
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('A variable upper limit', 'Batas atas yang berubah'),
          code: `#include <cstdio>
#include <cmath>
using namespace std;

// the area under sin from 0 to b, by 20000 midpoint pieces
double area(double b) {
    int n = 20000;
    double h = b / n;
    double s = 0;
    for (int k = 0; k < n; k++) s += sin((k + 0.5) * h);
    return s * h;
}

int main() {
    double e = 0.0001;
    for (int i = 2; i <= 4; i++) {
        double x = i * 0.5;
        // the integral from 0 to x*x of sin t dt: its slope against the rule g(u) u'
        double measured = (area((x + e) * (x + e)) - area((x - e) * (x - e))) / (2 * e);
        double rule = sin(x * x) * 2 * x;
        printf("x = %.1f; rule %.5f; measured %.5f\\n", x, rule, measured);
    }
    return 0;
}
/* output:
x = 1.0; rule 1.68294; measured 1.68294
x = 1.5; rule 2.33422; measured 2.33422
x = 2.0; rule -3.02721; measured -3.02721
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('Who discovered the Fundamental Theorem of Calculus?', 'Siapa yang menemukan Teorema Dasar Kalkulus?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**No single person did: James Gregory and Isaac Barrow proved geometric versions in books of 1668 and 1670, Newton and Leibniz turned the link into a method, and Cauchy gave in 1823 the proof used today.**

Gregory's Geometriae pars universalis (1668) made the key step of treating the area under a curve, from a fixed point up to a variable $x$, as a new curve, and showed that the slope of its tangent at $x$ equals the height of the original curve there. Barrow's Lectiones geometricae (1670) states Part 1 in geometric language in its tenth lecture and a form of Part 2 in the eleventh, still without algebra or limits.

The formative years of Newton's work were 1665 to 1670 and Leibniz's came in the 1670s. Their contribution was to use algebra to turn the link into algorithms that apply to a wide class of problems, and in a paper of 1686 Leibniz stressed the inverse relationship between differentiation and integration.

Augustin-Louis Cauchy, in the Résumé of 1823, defined the integral as a limit of sums and proved Part 1 with the mean value theorem and additivity, the same steps as above. His version is regarded as the first to meet modern standards of rigor, because the function $F(x)$ is defined through a proof that the definite integral exists.`,
            T`**Tidak ada satu orang saja: James Gregory dan Isaac Barrow membuktikan versi geometris dalam buku tahun 1668 dan 1670, Newton dan Leibniz mengubah hubungan itu menjadi metode, dan Cauchy pada 1823 memberi bukti yang dipakai sekarang.**

Geometriae pars universalis karya Gregory (1668) mengambil langkah kunci dengan memperlakukan luas di bawah kurva, dari titik tetap sampai $x$ yang berubah, sebagai kurva baru, dan menunjukkan bahwa kemiringan garis singgungnya di $x$ sama dengan tinggi kurva asli di sana. Lectiones geometricae karya Barrow (1670) menyatakan Bagian 1 dalam bahasa geometri pada kuliah kesepuluh dan suatu bentuk Bagian 2 pada kuliah kesebelas, masih tanpa aljabar atau limit.

Tahun-tahun pembentukan karya Newton adalah 1665 sampai 1670 dan karya Leibniz muncul pada 1670-an. Sumbangan mereka adalah memakai aljabar untuk mengubah hubungan itu menjadi algoritme yang berlaku untuk banyak jenis masalah, dan dalam makalah 1686 Leibniz menekankan hubungan kebalikan antara penurunan dan integrasi.

Augustin-Louis Cauchy, dalam Résumé 1823, mendefinisikan integral sebagai limit jumlah dan membuktikan Bagian 1 dengan teorema nilai rata-rata dan keaditifan, langkah yang sama seperti di atas. Versinya dianggap yang pertama memenuhi standar kecermatan modern, karena fungsi $F(x)$ didefinisikan lewat bukti bahwa integral tentunya ada.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What mistakes do people make with the Fundamental Theorem?', 'Kesalahan apa yang sering terjadi pada Teorema Dasar?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**These eight slips cause most wrong answers with the theorem, each shown with the correct statement.**

| Mistake | Correct |
|---|---|
| ❌ $\frac{d}{dx}\int_a^x f(t)\,dt=f(t)$ | The result is a function of $x$: $f(x)$. |
| ❌ $\frac{d}{dx}\int_0^{x^2}\sin t\,dt=\sin\left(x^2\right)$ | The chain rule adds a factor: $2x\sin\left(x^2\right)$. |
| ❌ $\frac{d}{dx}\int_x^{5}f(t)\,dt=f(x)$ | A moving lower limit gives a minus sign: $-f(x)$. |
| ❌ $\int_1^3x^2\,dx=\frac{3^3}{3}=9$ | Subtract the value at the lower limit too: $9-\frac13=\frac{26}{3}$. |
| ❌ $\int_a^b f=F(a)-F(b)$ | Upper minus lower: $F(b)-F(a)$. |
| ❌ Adding $+C$ to $F$ changes $F(b)-F(a)$ | The constants cancel: $(F(b)+C)-(F(a)+C)=F(b)-F(a)$. |
| ❌ $\int_{-1}^{1}\frac{dx}{x^2}=\left[-\frac1x\right]_{-1}^{1}=-2$ | The integrand is not continuous at $0$, so the theorem does not apply; the area is unbounded, not negative. |
| ❌ Distance traveled is $\int_a^b v\,dt$ | That is the displacement. Distance is $\int_a^b\vert v\vert\,dt$. |`,
            T`**Delapan kekeliruan ini penyebab sebagian besar jawaban salah pada teorema ini, masing-masing dengan pernyataan yang benar.**

| Kesalahan | Yang benar |
|---|---|
| ❌ $\frac{d}{dx}\int_a^x f(t)\,dt=f(t)$ | Hasilnya fungsi dari $x$: $f(x)$. |
| ❌ $\frac{d}{dx}\int_0^{x^2}\sin t\,dt=\sin\left(x^2\right)$ | Aturan rantai menambah satu faktor: $2x\sin\left(x^2\right)$. |
| ❌ $\frac{d}{dx}\int_x^{5}f(t)\,dt=f(x)$ | Batas bawah yang bergerak memberi tanda minus: $-f(x)$. |
| ❌ $\int_1^3x^2\,dx=\frac{3^3}{3}=9$ | Kurangkan juga nilai di batas bawah: $9-\frac13=\frac{26}{3}$. |
| ❌ $\int_a^b f=F(a)-F(b)$ | Atas dikurangi bawah: $F(b)-F(a)$. |
| ❌ Menambah $+C$ pada $F$ mengubah $F(b)-F(a)$ | Konstantanya saling meniadakan: $(F(b)+C)-(F(a)+C)=F(b)-F(a)$. |
| ❌ $\int_{-1}^{1}\frac{dx}{x^2}=\left[-\frac1x\right]_{-1}^{1}=-2$ | Integrannya tidak kontinu di $0$, jadi teorema tidak berlaku; luasnya tak terbatas, bukan negatif. |
| ❌ Jarak tempuh adalah $\int_a^b v\,dt$ | Itu perpindahan. Jarak adalah $\int_a^b\vert v\vert\,dt$. |`,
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
          title: L('Part 1 and its derivative', 'Bagian 1 dan turunannya'),
          step: {
            kind: 'math',
            id: 'p1',
            hints: [L(T`Part 1 gives $y'(x)$ at once. For the second number, differentiate that result.`, T`Bagian 1 memberi $y'(x)$ seketika. Untuk bilangan kedua, turunkan hasil itu.`), L(T`$y'(x)=x^2+x$, so $y''(x)=2x+1$.`, T`$y'(x)=x^2+x$, jadi $y''(x)=2x+1$.`)],
            explain: L(T`$y'(x)=x^2+x$, so $y'(3)=12$. Then $y''(x)=2x+1$ and $y''(3)=7$.`, T`$y'(x)=x^2+x$, jadi $y'(3)=12$. Lalu $y''(x)=2x+1$ dan $y''(3)=7$.`),
            prompt: L(T`Let $y(x)=\int_4^x\left(t^2+t\right)dt$. Find $y'(3)$ and $y''(3)$.`, T`Misalkan $y(x)=\int_4^x\left(t^2+t\right)dt$. Cari $y'(3)$ dan $y''(3)$.`),
            given: String.raw`y(x)=\int_4^x\left(t^2+t\right)dt`,
            blanks: [
              { label: "y'(3) =", answer: 12, tol: 0.001 },
              { label: "y''(3) =", answer: 7, tol: 0.001 },
            ],
          },
        },
        {
          kind: 'activity',
          title: L('Limits that move', 'Batas yang bergerak'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`Use $g(u)\,u'-g(v)\,v'$. In the first the lower limit is a constant, in the second both limits move.`, T`Pakai $g(u)\,u'-g(v)\,v'$. Pada yang pertama batas bawah konstanta, pada yang kedua kedua batasnya bergerak.`), L(T`First: $\frac{1}{1+\left(x^3\right)^2}\cdot3x^2$. Second: $(2x)^2\cdot2-x^2\cdot1$.`, T`Pertama: $\frac{1}{1+\left(x^3\right)^2}\cdot3x^2$. Kedua: $(2x)^2\cdot2-x^2\cdot1$.`)],
            explain: L(T`$\frac{3x^2}{1+x^6}$ at $x=1$ is $\frac32$. The second is $8x^2-x^2=7x^2$, which is $7$ at $x=1$.`, T`$\frac{3x^2}{1+x^6}$ di $x=1$ adalah $\frac32$. Yang kedua $8x^2-x^2=7x^2$, yaitu $7$ di $x=1$.`),
            prompt: L(T`Find $A=\frac{d}{dx}\int_0^{x^3}\frac{dt}{1+t^2}$ and $B=\frac{d}{dx}\int_x^{2x}t^2\,dt$, both at $x=1$.`, T`Cari $A=\frac{d}{dx}\int_0^{x^3}\frac{dt}{1+t^2}$ dan $B=\frac{d}{dx}\int_x^{2x}t^2\,dt$, keduanya di $x=1$.`),
            given: String.raw`A=\frac{d}{dx}\int_0^{x^3}\frac{dt}{1+t^2},\quad B=\frac{d}{dx}\int_x^{2x}t^2\,dt`,
            blanks: [
              { label: 'A =', answer: 1.5, tol: 0.001 },
              { label: 'B =', answer: 7, tol: 0.001 },
            ],
          },
        },
        {
          kind: 'activity',
          title: L('Evaluate with an antiderivative', 'Hitung dengan antiturunan'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`Write the powers: $3\sqrt x=3x^{1/2}$ and $\frac{2}{x^2}=2x^{-2}$, then find an antiderivative of each.`, T`Tulis pangkatnya: $3\sqrt x=3x^{1/2}$ dan $\frac{2}{x^2}=2x^{-2}$, lalu cari antiturunan masing-masing.`), L(T`$2x^{3/2}$ and $-\frac2x$.`, T`$2x^{3/2}$ dan $-\frac2x$.`)],
            explain: L(T`$\left[2x^{3/2}\right]_1^4=16-2=14$ and $\left[-\frac2x\right]_1^4=-\frac12+2=\frac32$, so $B=14-\frac32=12.5$.`, T`$\left[2x^{3/2}\right]_1^4=16-2=14$ dan $\left[-\frac2x\right]_1^4=-\frac12+2=\frac32$, jadi $B=14-\frac32=12{,}5$.`),
            prompt: L(T`Find $A=\int_1^4 3\sqrt x\,dx$ and $B=\int_1^4\left(3\sqrt x-\frac{2}{x^2}\right)dx$.`, T`Cari $A=\int_1^4 3\sqrt x\,dx$ dan $B=\int_1^4\left(3\sqrt x-\frac{2}{x^2}\right)dx$.`),
            given: String.raw`A=\int_1^4 3\sqrt x\,dx,\quad B=\int_1^4\left(3\sqrt x-\frac{2}{x^2}\right)dx`,
            blanks: [
              { label: 'A =', answer: 14, tol: 0.001 },
              { label: 'B =', answer: 12.5, tol: 0.001 },
            ],
          },
        },
        {
          kind: 'activity',
          title: L('Displacement and distance', 'Perpindahan dan jarak'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`An antiderivative of $v$ is $s(t)=\frac{t^3}{3}-3t^2+5t$. The velocity is zero at $t=1$ and $t=5$.`, T`Antiturunan $v$ adalah $s(t)=\frac{t^3}{3}-3t^2+5t$. Kecepatannya nol di $t=1$ dan $t=5$.`), L(T`Distance: add the absolute values of the changes on $[0,1]$, $[1,5]$ and $[5,6]$.`, T`Jarak: jumlahkan nilai mutlak perubahan pada $[0,1]$, $[1,5]$, dan $[5,6]$.`)],
            explain: L(T`$s(0)=0$, $s(1)=\frac73$, $s(5)=-\frac{25}{3}$, $s(6)=-6$. The displacement is $-6$. The distance is $\frac73+\frac{32}{3}+\frac73=\frac{46}{3}\approx15.33$.`, T`$s(0)=0$, $s(1)=\frac73$, $s(5)=-\frac{25}{3}$, $s(6)=-6$. Perpindahannya $-6$. Jaraknya $\frac73+\frac{32}{3}+\frac73=\frac{46}{3}\approx15{,}33$.`),
            prompt: L(T`A particle moves with $v(t)=t^2-6t+5$ meters per second for $0\le t\le6$. Find its displacement $A$ and the distance $B$ it travels, to two decimals.`, T`Sebuah partikel bergerak dengan $v(t)=t^2-6t+5$ meter per detik untuk $0\le t\le6$. Cari perpindahannya $A$ dan jarak $B$ yang ditempuhnya, sampai dua desimal.`),
            given: String.raw`v(t)=t^2-6t+5,\quad 0\le t\le6`,
            blanks: [
              { label: 'A =', answer: -6, tol: 0.01 },
              { label: 'B =', answer: 15.33, tol: 0.01 },
            ],
          },
        },
        {
          kind: 'activity',
          title: L('Cost from marginal cost', 'Biaya dari biaya marjinal'),
          step: {
            kind: 'math',
            id: 'p5',
            hints: [L(T`The extra cost is the integral of the marginal cost from $20$ to $40$ units.`, T`Tambahan biaya adalah integral biaya marjinal dari $20$ sampai $40$ unit.`), L(T`An antiderivative of $2x+10$ is $x^2+10x$.`, T`Antiturunan $2x+10$ adalah $x^2+10x$.`)],
            explain: L(T`$\left[x^2+10x\right]_{20}^{40}=2000-600=1400$ dollars.`, T`$\left[x^2+10x\right]_{20}^{40}=2000-600=1400$ ribu rupiah.`),
            prompt: L(T`The marginal cost of printing a book is $2x+10$ dollars per copy when $x$ copies have been printed. How many dollars does it cost to print copies $21$ to $40$, that is, to go from $20$ to $40$ copies?`, T`Biaya marjinal mencetak sebuah buku adalah $2x+10$ ribu rupiah per eksemplar ketika $x$ eksemplar sudah tercetak. Berapa ribu rupiah biaya mencetak eksemplar ke-$21$ sampai ke-$40$, yaitu dari $20$ menjadi $40$ eksemplar?`),
            given: String.raw`c'(x)=2x+10`,
            blanks: [{ label: 'c =', answer: 1400, tol: 0.001 }],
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
              L(T`If $f$ is continuous, then $\frac{d}{dx}\int_a^x f(t)\,dt=f(x)$.`, T`Jika $f$ kontinu, maka $\frac{d}{dx}\int_a^x f(t)\,dt=f(x)$.`),
              L(T`Changing the lower limit $a$ changes the derivative of $F(x)=\int_a^x f(t)\,dt$.`, T`Mengganti batas bawah $a$ mengubah turunan $F(x)=\int_a^x f(t)\,dt$.`),
              L(T`If $F'$ is continuous, then $\int_a^b F'(x)\,dx=F(b)-F(a)$.`, T`Jika $F'$ kontinu, maka $\int_a^b F'(x)\,dx=F(b)-F(a)$.`),
              L(T`$\frac{d}{dx}\int_0^{x^2}f(t)\,dt=f\left(x^2\right)$.`, T`$\frac{d}{dx}\int_0^{x^2}f(t)\,dt=f\left(x^2\right)$.`),
              L(T`The function $\int_0^x e^{-t^2}\,dt$ cannot be differentiated because it has no formula.`, T`Fungsi $\int_0^x e^{-t^2}\,dt$ tidak dapat diturunkan karena tidak punya rumus.`),
            ],
            answer: [true, false, true, false, false],
            explain: L(
              T`Part 1 says so for continuous $f$. The lower limit only shifts $F$ by a constant, so $F'$ is unchanged. This is the net change theorem. The chain rule adds the factor $2x$. A function can have a derivative without a formula: here it is $e^{-x^2}$.`,
              T`Bagian 1 menyatakannya untuk $f$ kontinu. Batas bawah hanya menggeser $F$ dengan konstanta, sehingga $F'$ tidak berubah. Ini teorema perubahan bersih. Aturan rantai menambah faktor $2x$. Sebuah fungsi dapat berturunan tanpa rumus: di sini turunannya $e^{-x^2}$.`,
            ),
            hint: L(T`For each one, ask what happens to the quantity as a function of $x$, and whether the chain rule or a constant is involved.`, T`Untuk tiap pernyataan, tanyakan apa yang terjadi pada besaran itu sebagai fungsi $x$, dan apakah aturan rantai atau konstanta terlibat.`),
          },
        },
        {
          kind: 'activity',
          title: L('A lower limit that moves', 'Batas bawah yang bergerak'),
          step: {
            kind: 'quiz',
            id: 'p7',
            prompt: L(T`What is $\frac{d}{dx}\int_x^{3}\sqrt{1+t^4}\,dt$?`, T`Berapa $\frac{d}{dx}\int_x^{3}\sqrt{1+t^4}\,dt$?`),
            options: [
              L(T`$-\sqrt{1+x^4}$`, T`$-\sqrt{1+x^4}$`),
              L(T`$\sqrt{1+x^4}$`, T`$\sqrt{1+x^4}$`),
              L(T`$\sqrt{82}$`, T`$\sqrt{82}$`),
              L(T`$-\sqrt{82}$`, T`$-\sqrt{82}$`),
            ],
            answer: 0,
            explain: L(T`Swap the limits first: $\int_x^3=-\int_3^x$, and Part 1 gives $-\sqrt{1+x^4}$.`, T`Tukar batas dulu: $\int_x^3=-\int_3^x$, dan Bagian 1 memberi $-\sqrt{1+x^4}$.`),
            hint: L(T`The variable is in the lower limit, and the answer must still be a function of $x$.`, T`Peubahnya ada di batas bawah, dan jawabannya tetap harus fungsi dari $x$.`),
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
            T`**The Fundamental Theorem links the integral and the derivative: Part 1 differentiates an area function back to the integrand, and Part 2 evaluates a definite integral from the values of an antiderivative.**

| Idea | Formula | Remember |
|---|---|---|
| area function | $F(x)=\int_a^x f(t)\,dt$ | the lower limit only shifts it |
| Part 1 | $F'(x)=f(x)$ | $f$ continuous |
| variable limits | $g(u)\,u'-g(v)\,v'$ | a moving lower limit gives a minus |
| Part 2 | $\int_a^b f=F(b)-F(a)$ | upper minus lower, $C$ cancels |
| net change | $\int_a^b F'=F(b)-F(a)$ | final = start + integral of the rate |
| total change | $\int_a^b\vert F'\vert$ | cut where the rate changes sign |
| no formula | $\int_0^x e^{-t^2}\,dt$ | still has derivative $e^{-x^2}$ |

What is still missing is a way to find antiderivatives that are not in the basic table. The next technique, [integration by substitution](article:integration-by-substitution), turns the chain rule around to supply them.`,
            T`**Teorema Dasar menghubungkan integral dan turunan: Bagian 1 menurunkan fungsi luas kembali ke integrannya, dan Bagian 2 menghitung integral tentu dari nilai-nilai antiturunan.**

| Gagasan | Rumus | Ingat |
|---|---|---|
| fungsi luas | $F(x)=\int_a^x f(t)\,dt$ | batas bawah hanya menggesernya |
| Bagian 1 | $F'(x)=f(x)$ | $f$ kontinu |
| batas yang bergerak | $g(u)\,u'-g(v)\,v'$ | batas bawah yang bergerak memberi minus |
| Bagian 2 | $\int_a^b f=F(b)-F(a)$ | atas dikurangi bawah, $C$ saling meniadakan |
| perubahan bersih | $\int_a^b F'=F(b)-F(a)$ | akhir = awal + integral laju |
| perubahan total | $\int_a^b\vert F'\vert$ | potong di tempat laju berganti tanda |
| tanpa rumus | $\int_0^x e^{-t^2}\,dt$ | tetap berturunan $e^{-x^2}$ |

Yang masih kurang adalah cara mencari antiturunan yang tidak ada di tabel dasar. Teknik berikutnya, [integrasi dengan substitusi](article:integration-by-substitution), membalik aturan rantai untuk menyediakannya.`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Fundamental Theorem of Calculus', 'Teorema Dasar Kalkulus'), definition: L('The pair of statements that integration and differentiation undo each other: the derivative of an area function is the integrand, and a definite integral is the change in an antiderivative.', 'Dua pernyataan bahwa integral dan turunan saling meniadakan: turunan fungsi luas adalah integrannya, dan integral tentu adalah perubahan nilai antiturunan.') },
    { term: L('Accumulation function', 'Fungsi akumulasi'), definition: L('A function of the form F(x) = the integral of f from a to x, which collects signed area as x moves.', 'Fungsi berbentuk F(x) = integral f dari a sampai x, yang mengumpulkan luas bertanda ketika x bergerak.') },
    { term: L('Evaluation theorem', 'Teorema evaluasi'), definition: L('Part 2 of the theorem: the integral from a to b equals F(b) minus F(a) for any antiderivative F of the integrand.', 'Bagian 2 teorema: integral dari a sampai b sama dengan F(b) dikurangi F(a) untuk antiturunan F mana pun dari integran.') },
    { term: L('Evaluation bracket', 'Tanda kurung evaluasi'), definition: L('The notation with the antiderivative between square brackets and the limits at the right, which means the value at the top minus the value at the bottom.', 'Notasi dengan antiturunan di dalam kurung siku dan batas di sebelah kanan, yang berarti nilai di atas dikurangi nilai di bawah.') },
    { term: L('Net change', 'Perubahan bersih'), definition: L('The change of a quantity from start to end, equal to the integral of its rate of change.', 'Perubahan suatu besaran dari awal sampai akhir, sama dengan integral laju perubahannya.') },
    { term: L('Displacement', 'Perpindahan'), definition: L('The net change in position, equal to the integral of the velocity, which counts backward motion as negative.', 'Perubahan bersih posisi, sama dengan integral kecepatan, yang menghitung gerak mundur sebagai negatif.') },
    { term: L('Distance traveled', 'Jarak tempuh'), definition: L('The total length of the path, equal to the integral of the absolute value of the velocity.', 'Panjang total lintasan, sama dengan integral nilai mutlak kecepatan.') },
    { term: L('Elementary function', 'Fungsi elementer'), definition: L('A function built from powers, roots, exponentials, logarithms and trigonometric functions by arithmetic and composition.', 'Fungsi yang disusun dari pangkat, akar, eksponen, logaritma, dan fungsi trigonometri dengan aritmetika dan komposisi.') },
    { term: L('Error function', 'Fungsi galat'), definition: L('The function erf(x), a constant multiple of the integral of e to the power minus t squared from 0 to x, with no elementary formula.', 'Fungsi erf(x), kelipatan konstan dari integral e pangkat minus t kuadrat dari 0 sampai x, tanpa rumus elementer.') },
  ],

  howTo: [
    {
      name: L('How to evaluate a definite integral with the Fundamental Theorem', 'Cara menghitung integral tentu dengan Teorema Dasar'),
      description: L('Five steps turn a definite integral into the difference of two values of an antiderivative.', 'Lima langkah mengubah integral tentu menjadi selisih dua nilai antiturunan.'),
      steps: [
        { name: L('Check continuity', 'Periksa kekontinuan'), text: L('Make sure the integrand has no jump or blow-up between the two limits; if it has, split the interval or the theorem does not apply.', 'Pastikan integran tidak melompat atau membesar tanpa batas di antara kedua batas; jika ya, pecah selangnya atau teorema tidak berlaku.') },
        { name: L('Find an antiderivative', 'Cari antiturunan'), text: L('Use the basic formulas and the sum and constant multiple rules, and take the constant C to be zero.', 'Pakai rumus dasar dan aturan jumlah serta kelipatan konstan, dan ambil konstanta C sama dengan nol.') },
        { name: L('Evaluate at the upper limit', 'Hitung di batas atas'), text: L('Substitute the upper limit into the antiderivative and keep the number.', 'Substitusikan batas atas ke antiturunan dan simpan bilangannya.') },
        { name: L('Evaluate at the lower limit', 'Hitung di batas bawah'), text: L('Substitute the lower limit the same way, taking care with negative numbers.', 'Substitusikan batas bawah dengan cara yang sama, dengan hati-hati pada bilangan negatif.') },
        { name: L('Subtract and judge the sign', 'Kurangkan dan nilai tandanya'), text: L('Take the upper value minus the lower value, then see whether the sign agrees with where the integrand is positive or negative.', 'Ambil nilai atas dikurangi nilai bawah, lalu lihat apakah tandanya sesuai dengan tempat integran positif atau negatif.') },
      ],
    },
  ],

  faq: [
    {
      q: L('Which part of the theorem is used to compute integrals?', 'Bagian teorema mana yang dipakai untuk menghitung integral?'),
      a: L(
        'Part 2, the evaluation theorem, computes definite integrals: find an antiderivative and subtract its values at the two limits. Part 1 is the reason an antiderivative exists at all, and it is the one to use when the question asks for a derivative of an integral.',
        'Bagian 2, teorema evaluasi, yang menghitung integral tentu: cari antiturunan lalu kurangkan nilainya di kedua batas. Bagian 1 adalah alasan antiturunan itu ada, dan dipakai ketika soal meminta turunan dari sebuah integral.',
      ),
    },
    {
      q: L('Why does the constant C not matter in a definite integral?', 'Mengapa konstanta C tidak berpengaruh pada integral tentu?'),
      a: L(
        'The antiderivative is used twice, at the upper and the lower limit, and the same constant appears in both values. When they are subtracted it cancels, so every antiderivative gives the same number, and the simplest one with C equal to zero is enough.',
        'Antiturunan dipakai dua kali, di batas atas dan batas bawah, dan konstanta yang sama muncul pada kedua nilai. Ketika dikurangkan, ia saling meniadakan, sehingga setiap antiturunan memberi bilangan yang sama, dan yang paling sederhana dengan C sama dengan nol sudah cukup.',
      ),
    },
    {
      q: L('Does the theorem work if the function has a jump?', 'Apakah teorema ini berlaku jika fungsinya melompat?'),
      a: L(
        'Not directly. Part 1 needs continuity at the point where you differentiate, and Part 2 needs an antiderivative on the whole interval. With a jump, split the interval at the jump and apply Part 2 on each piece, and expect the area function to have a corner at the jump.',
        'Tidak secara langsung. Bagian 1 memerlukan kekontinuan di titik tempat kamu menurunkan, dan Bagian 2 memerlukan antiturunan pada seluruh selang. Jika ada lompatan, pecah selang di lompatan itu dan terapkan Bagian 2 pada tiap potongan, dan harapkan fungsi luas punya sudut di lompatan.',
      ),
    },
    {
      q: L('Why is it called fundamental?', 'Mengapa disebut dasar?'),
      a: L(
        'It joins the two branches of calculus, differential and integral, which were developed separately. It turns integration from a limit of sums into the reverse of differentiation, and almost every technique for exact areas, work, probability and motion depends on it.',
        'Teorema ini menyatukan dua cabang kalkulus, diferensial dan integral, yang semula dikembangkan terpisah. Ia mengubah integrasi dari limit jumlah menjadi kebalikan penurunan, dan hampir setiap teknik untuk luas tepat, usaha, peluang, dan gerak bergantung padanya.',
      ),
    },
    {
      q: L('How do I differentiate an integral when the limit is a function of x?', 'Bagaimana menurunkan integral bila batasnya fungsi dari x?'),
      a: L(
        'Substitute the limit into the integrand and multiply by the derivative of the limit, which is the chain rule. For an upper limit u(x) the answer is f(u(x)) times u prime of x. For a variable lower limit, do the same and put a minus sign in front.',
        'Substitusikan batas itu ke integran dan kalikan dengan turunan batas tersebut, yaitu aturan rantai. Untuk batas atas u(x) jawabannya f(u(x)) kali u aksen x. Untuk batas bawah yang berubah, lakukan hal yang sama dan beri tanda minus di depannya.',
      ),
    },
    {
      q: L('How is the net change theorem related to the Fundamental Theorem?', 'Bagaimana hubungan teorema perubahan bersih dengan Teorema Dasar?'),
      a: L(
        'It is Part 2 with the antiderivative named F and the integrand written as its derivative: the integral of F prime from a to b equals F of b minus F of a. It says that adding up a rate over time gives the total change of the quantity.',
        'Ia adalah Bagian 2 dengan antiturunan bernama F dan integran ditulis sebagai turunannya: integral F aksen dari a sampai b sama dengan F(b) dikurangi F(a). Teorema ini menyatakan bahwa menjumlahkan suatu laju sepanjang waktu memberi perubahan total besaran itu.',
      ),
    },
  ],

  references: [
    { title: "Thomas' Calculus: Early Transcendentals in SI Units (15th ed.), Section 5.4: The Fundamental Theorem of Calculus", author: 'Joel Hass, Christopher Heil, Maurice D. Weir et al.', year: 2023, source: 'Pearson' },
    { title: 'Calculus Volume 1, Section 5.3: The Fundamental Theorem of Calculus', author: 'Gilbert Strang, Edwin Herman et al.', year: 2016, source: 'openstax.org' },
    { title: 'A History of Mathematics: An Introduction (3rd ed.), Sections 15.3 and 22.1', author: 'Victor J. Katz', year: 2008, source: 'Pearson' },
    { title: 'The Britannica Guide to the History of Mathematics', author: 'Erik Gregersen (ed.)', year: 2010, source: 'Britannica Educational Publishing' },
  ],

  related: ['definite-integral', 'antiderivatives', 'the-mean-value-theorem', 'area-and-estimating-with-finite-sums'],
}
