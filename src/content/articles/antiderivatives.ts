import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './antiderivatives.meta'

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
    T`**An antiderivative of $f$ is a function $F$ whose derivative is $f$: $F'(x)=f(x)$. On an interval every antiderivative is $F(x)+C$ for a constant $C$, and that whole family is the indefinite integral $\int f(x)\,dx=F(x)+C$.** For example $\int 2x\,dx=x^2+C$. Antiderivatives are found by running the derivative rules backward, checked by differentiating, and fixed by one known value of $F$.`,
    T`**Antiturunan dari $f$ adalah fungsi $F$ yang turunannya $f$: $F'(x)=f(x)$. Pada suatu selang setiap antiturunan berbentuk $F(x)+C$ untuk suatu konstanta $C$, dan seluruh keluarga itu adalah integral tak tentu $\int f(x)\,dx=F(x)+C$.** Contohnya $\int 2x\,dx=x^2+C$. Antiturunan dicari dengan menjalankan aturan turunan secara terbalik, diperiksa dengan menurunkan, dan ditetapkan oleh satu nilai $F$ yang diketahui.`,
  ),

  keyPoints: [
    L(
      T`$F$ is an antiderivative of $f$ on an interval when $F'(x)=f(x)$ at every point of it; finding $F$ is called antidifferentiation.`,
      T`$F$ adalah antiturunan $f$ pada suatu selang jika $F'(x)=f(x)$ di setiap titiknya; mencari $F$ disebut antidiferensiasi.`,
    ),
    L(
      T`Two antiderivatives of the same function differ by a constant, so the most general antiderivative is $F(x)+C$, and one value such as $F(1)=-1$ picks a single one.`,
      T`Dua antiturunan dari fungsi yang sama berbeda sebuah konstanta, sehingga antiturunan paling umum adalah $F(x)+C$, dan satu nilai seperti $F(1)=-1$ memilih satu saja.`,
    ),
    L(
      T`The table: $\int x^n\,dx=\frac{x^{n+1}}{n+1}+C$ for $n\ne-1$, $\int\frac1x\,dx=\ln|x|+C$, $\int e^{kx}\,dx=\frac1ke^{kx}+C$, $\int\cos kx\,dx=\frac1k\sin kx+C$, and so on.`,
      T`Tabelnya: $\int x^n\,dx=\frac{x^{n+1}}{n+1}+C$ untuk $n\ne-1$, $\int\frac1x\,dx=\ln|x|+C$, $\int e^{kx}\,dx=\frac1ke^{kx}+C$, $\int\cos kx\,dx=\frac1k\sin kx+C$, dan seterusnya.`,
    ),
    L(
      T`Sums and constant multiples go term by term: $\int(3f+g)\,dx=3\int f\,dx+\int g\,dx$; there is no such rule for products or quotients.`,
      T`Jumlah dan kelipatan konstanta dikerjakan suku demi suku: $\int(3f+g)\,dx=3\int f\,dx+\int g\,dx$; aturan seperti itu tidak ada untuk hasil kali atau hasil bagi.`,
    ),
    L(
      T`An initial value problem $\frac{dy}{dx}=f(x)$, $y(x_0)=y_0$ is solved by the general antiderivative plus the value of $C$ that the initial condition forces.`,
      T`Masalah nilai awal $\frac{dy}{dx}=f(x)$, $y(x_0)=y_0$ diselesaikan dengan antiturunan umum ditambah nilai $C$ yang dipaksa oleh syarat awal.`,
    ),
    L(
      T`From acceleration, one antiderivative gives velocity and a second gives position: a package dropped from a balloon rising at $3.6$ m/s at $24.5$ m lands after about $2.63$ s.`,
      T`Dari percepatan, satu antiturunan memberi kecepatan dan antiturunan kedua memberi posisi: paket yang dijatuhkan dari balon yang naik $3{,}6$ m/detik pada ketinggian $24{,}5$ m mendarat setelah sekitar $2{,}63$ detik.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- definition */
    {
      id: 'what-is-an-antiderivative',
      heading: L('What is an antiderivative?', 'Apa itu antiturunan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A function $F$ is an antiderivative of $f$ on an interval $I$ if $F'(x)=f(x)$ for every $x$ in $I$.** Differentiation goes from $F$ to $f$; antidifferentiation goes back from $f$ to $F$. Capital letters are the custom: $F$ for an antiderivative of $f$, $G$ for one of $g$.

Many problems hand us a derivative and ask for the function. Physics gives the acceleration of a falling body and asks for its height; a rate of growth is measured and the amount is wanted. Recovering the function is the reverse problem, and because of its link with the definite integral (the subject that comes next in calculus) it is also called integration.

**Example 1.** Find an antiderivative of each function. The question to ask is: which function do I know whose derivative is this?
- $f(x)=2x$: $F(x)=x^2$, because $(x^2)'=2x$.
- $g(x)=\cos x$: $G(x)=\sin x$, because $(\sin x)'=\cos x$.
- $h(x)=\frac1x+2e^{2x}$: $H(x)=\ln|x|+e^{2x}$, because the derivative of $\ln|x|$ is $\frac1x$ and the derivative of $e^{2x}$ is $2e^{2x}$, by the [chain rule](article:the-chain-rule).

Every answer is checked the same way: differentiate it and see the function come back. That check is the most useful habit of the whole topic, because finding an antiderivative is guesswork guided by the rules, while checking one is a computation.`,
            T`**Fungsi $F$ adalah antiturunan dari $f$ pada selang $I$ jika $F'(x)=f(x)$ untuk setiap $x$ di $I$.** Diferensiasi berjalan dari $F$ ke $f$; antidiferensiasi berjalan kembali dari $f$ ke $F$. Huruf kapital sudah menjadi kebiasaan: $F$ untuk antiturunan $f$, $G$ untuk antiturunan $g$.

Banyak soal memberi kita turunan dan menanyakan fungsinya. Fisika memberi percepatan benda jatuh dan menanyakan ketinggiannya; laju pertumbuhan diukur dan jumlahnya yang dicari. Mendapatkan kembali fungsi itu adalah soal kebalikan, dan karena kaitannya dengan integral tentu (pokok bahasan berikutnya dalam kalkulus) proses ini juga disebut integrasi.

**Contoh 1.** Tentukan sebuah antiturunan dari setiap fungsi. Pertanyaan yang perlu diajukan: fungsi apa yang saya kenal yang turunannya ini?
- $f(x)=2x$: $F(x)=x^2$, karena $(x^2)'=2x$.
- $g(x)=\cos x$: $G(x)=\sin x$, karena $(\sin x)'=\cos x$.
- $h(x)=\frac1x+2e^{2x}$: $H(x)=\ln|x|+e^{2x}$, karena turunan $\ln|x|$ adalah $\frac1x$ dan turunan $e^{2x}$ adalah $2e^{2x}$, menurut [aturan rantai](article:the-chain-rule).

Setiap jawaban diperiksa dengan cara yang sama: turunkan dan lihat fungsinya kembali. Pemeriksaan itu kebiasaan paling berguna dalam seluruh topik ini, karena mencari antiturunan adalah tebakan yang dipandu aturan, sedangkan memeriksanya adalah hitungan.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- + C */
    {
      id: 'plus-c',
      heading: L('Why does an antiderivative come with + C?', 'Mengapa antiturunan disertai + C?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Because a constant has derivative zero, $x^2$, $x^2+1$ and $x^2-\pi$ all have the derivative $2x$, and on an interval these are the only kind: if $F$ is an antiderivative of $f$ on an interval, every antiderivative of $f$ there is $F(x)+C$.** That is the second corollary of the [Mean Value Theorem](article:the-mean-value-theorem#corollaries): two functions with the same derivative on an interval differ by a constant. So $x^2+C$, with $C$ any constant, is the whole family of antiderivatives of $2x$, the most general antiderivative.

Geometrically the graphs of $F(x)+C$ are copies of one graph slid up and down; they fill the plane without crossing, and exactly one passes through any chosen point.

**Example 2.** Find the antiderivative of $f(x)=3x^2$ that satisfies $F(1)=-1$. Since $(x^3)'=3x^2$, the general antiderivative is
$$F(x)=x^3+C.$$
The condition gives $F(1)=1+C=-1$, so $C=-2$ and $F(x)=x^3-2$. Of all the curves $y=x^3+C$, this is the one through the point $(1,-1)$.

**On an interval, not across a gap.** The word interval matters. The function $\frac1x$ is not defined at $0$, and $\ln|x|+C_1$ for $x<0$ together with $\ln|x|+C_2$ for $x>0$ has the derivative $\frac1x$ everywhere it is defined, for two different constants. One "+ C" is the custom, and it is right on each interval separately.`,
            T`**Karena konstanta berturunan nol, $x^2$, $x^2+1$, dan $x^2-\pi$ semuanya berturunan $2x$, dan pada suatu selang hanya itu jenisnya: jika $F$ antiturunan $f$ pada suatu selang, setiap antiturunan $f$ di sana adalah $F(x)+C$.** Itulah akibat kedua dari [Teorema Nilai Rata-rata](article:the-mean-value-theorem#corollaries): dua fungsi dengan turunan yang sama pada suatu selang berbeda sebuah konstanta. Jadi $x^2+C$, dengan $C$ konstanta sembarang, adalah seluruh keluarga antiturunan $2x$, antiturunan paling umum.

Secara geometri grafik $F(x)+C$ adalah salinan satu grafik yang digeser naik dan turun; grafik-grafik itu mengisi bidang tanpa berpotongan, dan tepat satu melalui titik mana pun yang dipilih.

**Contoh 2.** Tentukan antiturunan $f(x)=3x^2$ yang memenuhi $F(1)=-1$. Karena $(x^3)'=3x^2$, antiturunan umumnya
$$F(x)=x^3+C.$$
Syaratnya memberi $F(1)=1+C=-1$, sehingga $C=-2$ dan $F(x)=x^3-2$. Dari semua kurva $y=x^3+C$, inilah yang melalui titik $(1,-1)$.

**Pada satu selang, bukan melewati celah.** Kata selang itu penting. Fungsi $\frac1x$ tidak terdefinisi di $0$, dan $\ln|x|+C_1$ untuk $x<0$ bersama $\ln|x|+C_2$ untuk $x>0$ berturunan $\frac1x$ di mana pun terdefinisi, dengan dua konstanta berbeda. Satu "+ C" adalah kebiasaan, dan itu benar pada setiap selang secara terpisah.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- the table */
    {
      id: 'formulas',
      heading: L('What are the basic antiderivative formulas?', 'Apa saja rumus dasar antiturunan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Each derivative formula, read from right to left, is an antiderivative formula; with $k\ne0$ a constant, the basic ones are these.**
- $\int x^n\,dx=\frac{x^{n+1}}{n+1}+C$, for every $n\ne-1$ (the power rule backward: raise the power by one, divide by the new power)
- $\int\frac1x\,dx=\ln|x|+C$, for $x\ne0$ (the missing case $n=-1$)
- $\int e^{kx}\,dx=\frac1ke^{kx}+C$
- $\int a^{kx}\,dx=\frac{a^{kx}}{k\ln a}+C$, for $a>0$, $a\ne1$
- $\int\sin kx\,dx=-\frac1k\cos kx+C$
- $\int\cos kx\,dx=\frac1k\sin kx+C$
- $\int\sec^2kx\,dx=\frac1k\tan kx+C$
- $\int\csc^2kx\,dx=-\frac1k\cot kx+C$
- $\int\sec kx\tan kx\,dx=\frac1k\sec kx+C$
- $\int\csc kx\cot kx\,dx=-\frac1k\csc kx+C$
- $\int\frac{dx}{\sqrt{1-k^2x^2}}=\frac1k\arcsin kx+C$
- $\int\frac{dx}{1+k^2x^2}=\frac1k\arctan kx+C$
- $\int\frac{dx}{x\sqrt{k^2x^2-1}}=\arcsec kx+C$, for $kx>1$

Every line is proved by differentiating its right side. For instance the derivative of $\frac1k\tan kx$ is $\frac1k\cdot k\sec^2kx=\sec^2kx$: the factor $k$ that the chain rule brings out is canceled by the $\frac1k$ in front. That $\frac1k$ is why the formulas hold with $kx$ inside, and also with $kx+b$, but not with a curved inside such as $x^2$.

**Example 3.** Each line uses one formula.
- $\int x^5\,dx=\frac{x^6}{6}+C$, the power rule with $n=5$.
- $\int\frac{1}{\sqrt x}\,dx=\int x^{-1/2}\,dx=\frac{x^{1/2}}{1/2}+C=2\sqrt x+C$, the power rule with $n=-\frac12$.
- $\int\sin2x\,dx=-\frac12\cos2x+C$, with $k=2$.
- $\int\cos\frac x2\,dx=2\sin\frac x2+C$, with $k=\frac12$, so $\frac1k=2$.
- $\int e^{-3x}\,dx=-\frac13e^{-3x}+C$, with $k=-3$.
- $\int2^x\,dx=\frac{2^x}{\ln2}+C$, with $a=2$ and $k=1$.

The formulas for $\frac1x$, $e^x$ and $a^x$ come from the [derivatives of logarithms and exponentials](article:derivatives-of-inverse-functions-and-logarithms), and the ones with arcsine and arctangent from the derivatives of the inverse trigonometric functions.`,
            T`**Setiap rumus turunan, dibaca dari kanan ke kiri, adalah rumus antiturunan; dengan $k\ne0$ sebuah konstanta, rumus dasarnya adalah berikut.**
- $\int x^n\,dx=\frac{x^{n+1}}{n+1}+C$, untuk setiap $n\ne-1$ (aturan pangkat terbalik: naikkan pangkat satu, bagi dengan pangkat baru)
- $\int\frac1x\,dx=\ln|x|+C$, untuk $x\ne0$ (kasus $n=-1$ yang tertinggal)
- $\int e^{kx}\,dx=\frac1ke^{kx}+C$
- $\int a^{kx}\,dx=\frac{a^{kx}}{k\ln a}+C$, untuk $a>0$, $a\ne1$
- $\int\sin kx\,dx=-\frac1k\cos kx+C$
- $\int\cos kx\,dx=\frac1k\sin kx+C$
- $\int\sec^2kx\,dx=\frac1k\tan kx+C$
- $\int\csc^2kx\,dx=-\frac1k\cot kx+C$
- $\int\sec kx\tan kx\,dx=\frac1k\sec kx+C$
- $\int\csc kx\cot kx\,dx=-\frac1k\csc kx+C$
- $\int\frac{dx}{\sqrt{1-k^2x^2}}=\frac1k\arcsin kx+C$
- $\int\frac{dx}{1+k^2x^2}=\frac1k\arctan kx+C$
- $\int\frac{dx}{x\sqrt{k^2x^2-1}}=\arcsec kx+C$, untuk $kx>1$

Setiap baris dibuktikan dengan menurunkan ruas kanannya. Misalnya turunan $\frac1k\tan kx$ adalah $\frac1k\cdot k\sec^2kx=\sec^2kx$: faktor $k$ yang dikeluarkan aturan rantai dibatalkan oleh $\frac1k$ di depan. Karena $\frac1k$ itulah rumusnya berlaku dengan $kx$ di dalam, juga dengan $kx+b$, tetapi tidak dengan bagian dalam yang melengkung seperti $x^2$.

**Contoh 3.** Setiap baris memakai satu rumus.
- $\int x^5\,dx=\frac{x^6}{6}+C$, aturan pangkat dengan $n=5$.
- $\int\frac{1}{\sqrt x}\,dx=\int x^{-1/2}\,dx=\frac{x^{1/2}}{1/2}+C=2\sqrt x+C$, aturan pangkat dengan $n=-\frac12$.
- $\int\sin2x\,dx=-\frac12\cos2x+C$, dengan $k=2$.
- $\int\cos\frac x2\,dx=2\sin\frac x2+C$, dengan $k=\frac12$, sehingga $\frac1k=2$.
- $\int e^{-3x}\,dx=-\frac13e^{-3x}+C$, dengan $k=-3$.
- $\int2^x\,dx=\frac{2^x}{\ln2}+C$, dengan $a=2$ dan $k=1$.

Rumus untuk $\frac1x$, $e^x$, dan $a^x$ berasal dari [turunan logaritma dan eksponensial](article:derivatives-of-inverse-functions-and-logarithms), dan rumus dengan arcsinus dan arctangen dari turunan fungsi trigonometri invers.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- linearity */
    {
      id: 'sum-and-multiple',
      heading: L('How do the sum and constant multiple rules work for antiderivatives?', 'Bagaimana aturan jumlah dan kelipatan konstanta bekerja untuk antiturunan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**An antiderivative of $kf(x)$ is $kF(x)$, and an antiderivative of $f(x)\pm g(x)$ is $F(x)\pm G(x)$: constants come out, and sums and differences are done term by term.** Both rules are the [differentiation rules](article:differentiation-rules) for constant multiples and sums read backward, and both are proved by differentiating.

**Example 4.** Find the general antiderivative of $f(x)=\frac{3}{\sqrt x}+\sin2x$. From Example 3, $2\sqrt x$ is an antiderivative of $\frac1{\sqrt x}$, so $3\cdot2\sqrt x=6\sqrt x$ is one of $\frac3{\sqrt x}$; and $-\frac12\cos2x$ is one of $\sin2x$. Adding them,
$$F(x)=6\sqrt x-\frac12\cos2x+C.$$

**One constant at the end.** Each term could get its own constant, $C_1$, $C_2$, $C_3$, but a sum of arbitrary constants is one arbitrary constant. So
$$\int(x^2-2x+5)\,dx=\frac{x^3}{3}-x^2+5x+C,$$
with a single $C$ written once.

**No factor-by-factor rule for products.** The derivative of a product is not the product of the derivatives, and the antiderivative of a product is not the product of the antiderivatives: $\int x\cos x\,dx$ is not $\frac{x^2}{2}\sin x+C$. It is $x\sin x+\cos x+C$, as differentiating shows, and finding it needs integration by parts, a method beyond this article. A product of powers of $x$, though, can be multiplied out first: $\int\sqrt x(x+1)\,dx=\int(x^{3/2}+x^{1/2})\,dx$, which is $\frac25x^{5/2}+\frac23x^{3/2}+C$. In the same way a quotient by a single power of $x$ is split term by term: $\int\frac{x^2+1}{x}\,dx=\int\left(x+\frac1x\right)dx$, which is $\frac{x^2}{2}+\ln|x|+C$.

Type a function below. The widget splits it into terms, names the formula of each, and checks the result by differentiating it back; products and functions of functions that the table does not cover are refused with the reason.`,
            T`**Antiturunan $kf(x)$ adalah $kF(x)$, dan antiturunan $f(x)\pm g(x)$ adalah $F(x)\pm G(x)$: konstanta keluar, dan jumlah serta selisih dikerjakan suku demi suku.** Kedua aturan ini adalah [aturan turunan](article:differentiation-rules) untuk kelipatan konstanta dan jumlah yang dibaca terbalik, dan keduanya dibuktikan dengan menurunkan.

**Contoh 4.** Tentukan antiturunan umum $f(x)=\frac{3}{\sqrt x}+\sin2x$. Dari Contoh 3, $2\sqrt x$ adalah antiturunan $\frac1{\sqrt x}$, sehingga $3\cdot2\sqrt x=6\sqrt x$ adalah antiturunan $\frac3{\sqrt x}$; dan $-\frac12\cos2x$ adalah antiturunan $\sin2x$. Dengan menjumlahkannya,
$$F(x)=6\sqrt x-\frac12\cos2x+C.$$

**Satu konstanta di akhir.** Setiap suku bisa mendapat konstantanya sendiri, $C_1$, $C_2$, $C_3$, tetapi jumlah konstanta sembarang adalah satu konstanta sembarang. Jadi
$$\int(x^2-2x+5)\,dx=\frac{x^3}{3}-x^2+5x+C,$$
dengan satu $C$ yang ditulis sekali.

**Hasil kali tidak bisa diintegralkan faktor demi faktor.** Turunan hasil kali bukan hasil kali turunan, dan antiturunan hasil kali bukan hasil kali antiturunan: $\int x\cos x\,dx$ bukan $\frac{x^2}{2}\sin x+C$. Hasilnya $x\sin x+\cos x+C$, seperti ditunjukkan dengan menurunkan, dan mencarinya memerlukan integral parsial, metode di luar artikel ini. Namun hasil kali pangkat-pangkat $x$ dapat dijabarkan dulu: $\int\sqrt x(x+1)\,dx=\int(x^{3/2}+x^{1/2})\,dx$, yaitu $\frac25x^{5/2}+\frac23x^{3/2}+C$. Dengan cara yang sama hasil bagi oleh satu pangkat $x$ dipecah suku demi suku: $\int\frac{x^2+1}{x}\,dx=\int\left(x+\frac1x\right)dx$, yaitu $\frac{x^2}{2}+\ln|x|+C$.

Ketik sebuah fungsi di bawah. Widget memecahnya menjadi suku, menyebut rumus masing-masing, dan memeriksa hasilnya dengan menurunkannya kembali; hasil kali dan fungsi dari fungsi yang tidak dicakup tabel ditolak beserta alasannya.`,
          ),
        },
        { kind: 'widget', name: 'antisteps' },
      ],
    },

    /* ----------------------------------------------------------------------------- notation */
    {
      id: 'indefinite-integral',
      heading: L('What does the indefinite integral sign mean?', 'Apa arti tanda integral tak tentu?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The collection of all antiderivatives of $f$ is called the indefinite integral of $f$ with respect to $x$ and is written $\int f(x)\,dx$.** The symbol $\int$ is the integral sign, $f(x)$ is the integrand, and the $dx$ names the variable of integration. So
$$\int2x\,dx=x^2+C$$
means "the antiderivatives of $2x$ are $x^2+C$", and the equals sign is between two families of functions, not two numbers.

The $dx$ is not decoration. In $\int t\,dx$ the variable is $x$ and $t$ is a constant, so the answer is $tx+C$; in $\int t\,dt$ it is $\frac{t^2}{2}+C$. The reason for the long S and the $dx$ comes from the [definite integral](article:definite-integral), a limit of sums $\sum f(x)\,\Delta x$, and the [Fundamental Theorem of Calculus](article:fundamental-theorem-of-calculus) that connects those sums with antiderivatives. For now $\int f(x)\,dx$ is a name for the family $F(x)+C$.

Example 1 in this notation:
$$\int\cos x\,dx=\sin x+C$$
$$\int\left(\frac1x+2e^{2x}\right)dx=\ln|x|+e^{2x}+C.$$`,
            T`**Kumpulan semua antiturunan $f$ disebut integral tak tentu $f$ terhadap $x$ dan ditulis $\int f(x)\,dx$.** Simbol $\int$ adalah tanda integral, $f(x)$ adalah integran, dan $dx$ menyebut peubah integrasi. Jadi
$$\int2x\,dx=x^2+C$$
berarti "antiturunan $2x$ adalah $x^2+C$", dan tanda sama dengan berada di antara dua keluarga fungsi, bukan dua bilangan.

$dx$ bukan hiasan. Pada $\int t\,dx$ peubahnya $x$ dan $t$ sebuah konstanta, sehingga jawabannya $tx+C$; pada $\int t\,dt$ jawabannya $\frac{t^2}{2}+C$. Alasan huruf S panjang dan $dx$ berasal dari [integral tentu](article:definite-integral), limit jumlah $\sum f(x)\,\Delta x$, dan [Teorema Dasar Kalkulus](article:fundamental-theorem-of-calculus) yang menghubungkan jumlah itu dengan antiturunan. Untuk sekarang $\int f(x)\,dx$ adalah nama bagi keluarga $F(x)+C$.

Contoh 1 dalam notasi ini:
$$\int\cos x\,dx=\sin x+C$$
$$\int\left(\frac1x+2e^{2x}\right)dx=\ln|x|+e^{2x}+C.$$`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- checking */
    {
      id: 'checking',
      heading: L('How do you check an antiderivative?', 'Bagaimana cara memeriksa antiturunan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Differentiate the answer: if its derivative is the integrand, the answer is right, and if not, the difference usually shows what went wrong.** No other check is needed, and no table has to be trusted.

**Right or wrong?**
- $\int x\sin x\,dx=\frac{x^2}{2}\sin x+C$? The derivative of the right side is $x\sin x+\frac{x^2}{2}\cos x$, which has an extra term. Wrong: products do not work that way.
- $\int x\cos x\,dx=x\sin x+\cos x+C$? The derivative is $\sin x+x\cos x-\sin x=x\cos x$. Right.
- $\int\sin2x\,dx=\frac12\cos2x+C$? The derivative is $-\sin2x$. Wrong sign: the answer is $-\frac12\cos2x+C$.
- $\int e^{3x}\,dx=e^{3x}+C$? The derivative is $3e^{3x}$, three times too big. Divide by $3$: $\frac13e^{3x}+C$.
- $\int(2x+1)^2\,dx=\frac{(2x+1)^3}{3}+C$? The derivative is $2(2x+1)^2$ by the chain rule, twice too big. Divide by $2$: $\frac{(2x+1)^3}{6}+C$.

The last three show the most common slip: forgetting the $\frac1k$ of an inside $kx+b$. A derivative that comes out as a constant times the integrand means the guess has the right shape and the wrong constant. Type a function and a guess below; the widget differentiates the guess and says which of these cases it is.`,
            T`**Turunkan jawabannya: jika turunannya adalah integran, jawabannya benar, dan jika tidak, selisihnya biasanya menunjukkan letak kesalahan.** Tidak perlu pemeriksaan lain, dan tidak ada tabel yang harus dipercaya begitu saja.

**Benar atau salah?**
- $\int x\sin x\,dx=\frac{x^2}{2}\sin x+C$? Turunan ruas kanan adalah $x\sin x+\frac{x^2}{2}\cos x$, yang memiliki suku tambahan. Salah: hasil kali tidak bekerja seperti itu.
- $\int x\cos x\,dx=x\sin x+\cos x+C$? Turunannya $\sin x+x\cos x-\sin x=x\cos x$. Benar.
- $\int\sin2x\,dx=\frac12\cos2x+C$? Turunannya $-\sin2x$. Tandanya salah: jawabannya $-\frac12\cos2x+C$.
- $\int e^{3x}\,dx=e^{3x}+C$? Turunannya $3e^{3x}$, tiga kali terlalu besar. Bagi dengan $3$: $\frac13e^{3x}+C$.
- $\int(2x+1)^2\,dx=\frac{(2x+1)^3}{3}+C$? Turunannya $2(2x+1)^2$ menurut aturan rantai, dua kali terlalu besar. Bagi dengan $2$: $\frac{(2x+1)^3}{6}+C$.

Tiga yang terakhir menunjukkan kekeliruan paling umum: lupa $\frac1k$ dari bagian dalam $kx+b$. Turunan yang hasilnya konstanta kali integran berarti tebakannya berbentuk benar tetapi konstantanya salah. Ketik fungsi dan tebakan di bawah; widget menurunkan tebakan itu dan menyatakan kasus mana yang terjadi.`,
          ),
        },
        { kind: 'widget', name: 'antiguess' },
      ],
    },

    /* ----------------------------------------------------------------------------- initial value problems */
    {
      id: 'initial-value-problems',
      heading: L('What is an initial value problem?', 'Apa itu masalah nilai awal?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**An initial value problem is a differential equation $\frac{dy}{dx}=f(x)$ together with an initial condition $y(x_0)=y_0$; it is solved by the general antiderivative $y=F(x)+C$ and the value of $C$ that makes $y(x_0)=y_0$.** An equation that contains the derivative of an unknown function is a differential equation; $\frac{dy}{dx}=f(x)$ is the simplest kind, and solving it is exactly finding an antiderivative.

The general solution $y=F(x)+C$ gives all the solutions, one for each $C$. The initial condition, the value of $y$ at one point, then picks the particular solution. Example 2 was such a problem: $\frac{dy}{dx}=3x^2$ with $y(1)=-1$ has the general solution $y=x^3+C$ and the particular solution $y=x^3-2$.

**A slope field** shows the problem without solving it. At many points $(x,y)$ draw a short segment with slope $f(x)$, the slope any solution through that point must have there. The graphs of the solutions are the curves that follow the segments everywhere. For $\frac{dy}{dx}=f(x)$ the segments in a vertical column are all parallel, because the slope does not depend on $y$; that is why the solutions are vertical shifts of one another.

**Example 5.** Solve $\frac{dy}{dx}=\cos x$ with $y(0)=2$. The general solution is $y=\sin x+C$, and $y(0)=0+C=2$ gives $y=\sin x+2$.

Choose an equation below and move the starting point: the curve through it is the particular solution, and the widget computes its $C$. For $\frac{dy}{dx}=\frac1x$ the solution stays on the side of $0$ where it starts, as the remark about intervals in the section on the constant said.`,
            T`**Masalah nilai awal adalah persamaan diferensial $\frac{dy}{dx}=f(x)$ bersama syarat awal $y(x_0)=y_0$; masalah ini diselesaikan dengan antiturunan umum $y=F(x)+C$ dan nilai $C$ yang membuat $y(x_0)=y_0$.** Persamaan yang memuat turunan dari fungsi yang belum diketahui disebut persamaan diferensial; $\frac{dy}{dx}=f(x)$ adalah jenis paling sederhana, dan menyelesaikannya sama dengan mencari antiturunan.

Penyelesaian umum $y=F(x)+C$ memberi semua penyelesaian, satu untuk setiap $C$. Syarat awal, yaitu nilai $y$ di satu titik, lalu memilih penyelesaian khusus. Contoh 2 adalah soal seperti itu: $\frac{dy}{dx}=3x^2$ dengan $y(1)=-1$ memiliki penyelesaian umum $y=x^3+C$ dan penyelesaian khusus $y=x^3-2$.

**Medan arah** menunjukkan soalnya tanpa menyelesaikannya. Di banyak titik $(x,y)$ gambar ruas pendek dengan gradien $f(x)$, gradien yang harus dimiliki setiap penyelesaian yang melalui titik itu. Grafik penyelesaian adalah kurva yang mengikuti ruas-ruas itu di mana-mana. Untuk $\frac{dy}{dx}=f(x)$ ruas-ruas dalam satu kolom tegak semuanya sejajar, karena gradiennya tidak bergantung pada $y$; itulah sebabnya penyelesaian-penyelesaiannya adalah pergeseran tegak satu sama lain.

**Contoh 5.** Selesaikan $\frac{dy}{dx}=\cos x$ dengan $y(0)=2$. Penyelesaian umumnya $y=\sin x+C$, dan $y(0)=0+C=2$ memberi $y=\sin x+2$.

Pilih sebuah persamaan di bawah dan geser titik awalnya: kurva yang melaluinya adalah penyelesaian khusus, dan widget menghitung $C$-nya. Untuk $\frac{dy}{dx}=\frac1x$ penyelesaiannya tetap di sisi $0$ tempat ia bermula, seperti catatan tentang selang pada bagian tentang konstanta.`,
          ),
        },
        { kind: 'widget', name: 'antifield' },
      ],
    },

    /* ----------------------------------------------------------------------------- motion */
    {
      id: 'motion',
      heading: L('How do antiderivatives turn acceleration into position?', 'Bagaimana antiturunan mengubah percepatan menjadi posisi?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Velocity is an antiderivative of acceleration and position is an antiderivative of velocity, so a known acceleration and the starting velocity and position give the whole motion by two initial value problems.** This is the [motion along a line](article:the-derivative-as-a-rate-of-change#free-fall-and-throws) of the rates article, worked out backward.

**Example 6, a package from a balloon.** A hot-air balloon rising at $3.6$ m/s is $24.5$ m above the ground when a package is dropped. How long does it take the package to reach the ground? Measure the height $s$ upward and let $v$ be the velocity. Gravity pulls down with $9.8$ m/s², and no other force acts.

*Velocity.* The problem is $\frac{dv}{dt}=-9.8$ with $v(0)=3.6$, since the package starts with the balloon's upward speed. The general solution is $v=-9.8t+C$, and $v(0)=C=3.6$, so
$$v=-9.8t+3.6.$$
*Height.* Now $\frac{ds}{dt}=-9.8t+3.6$ with $s(0)=24.5$. The general solution is $s=-4.9t^2+3.6t+C$, and $s(0)=C=24.5$, so
$$s=-4.9t^2+3.6t+24.5.$$
*Landing.* Set $s=0$ and use the quadratic formula:
$$t=\frac{3.6\pm\sqrt{493.16}}{9.8},$$
which gives $t\approx-1.90$ and $t\approx2.63$. The negative root has no meaning here, so the package lands about $2.63$ s after it is dropped. On the way it first rises: $v=0$ at $t=\frac{3.6}{9.8}\approx0.367$ s, where it is $25.16$ m high, and it lands at about $22.2$ m/s.

**Example 7, braking.** A car moving at $30$ m/s brakes with a constant deceleration of $6$ m/s². Then $v=30-6t$, which is $0$ at $t=5$ s, and $s=30t-3t^2$ with $s(0)=0$, so it stops after $s(5)=150-75=75$ m.

When a speed is known only as a table of readings, there is nothing to antidifferentiate, and [finite sums](article:area-and-estimating-with-finite-sums#distance-from-speed-readings) estimate the distance instead.

Change the starting speed, the height and the gravity below. On the Moon, with $1.6$ m/s², the same package takes about $8.22$ s.`,
            T`**Kecepatan adalah antiturunan percepatan dan posisi adalah antiturunan kecepatan, sehingga percepatan yang diketahui beserta kecepatan dan posisi awal memberi seluruh gerak melalui dua masalah nilai awal.** Inilah [gerak sepanjang garis](article:the-derivative-as-a-rate-of-change#free-fall-and-throws) dari artikel laju perubahan, yang dikerjakan mundur.

**Contoh 6, paket dari balon.** Balon udara panas yang naik dengan kecepatan $3{,}6$ m/detik berada $24{,}5$ m di atas tanah ketika sebuah paket dijatuhkan. Berapa lama paket itu mencapai tanah? Ukur ketinggian $s$ ke atas dan misalkan $v$ kecepatannya. Gravitasi menarik ke bawah dengan $9{,}8$ m/detik², dan tidak ada gaya lain.

*Kecepatan.* Soalnya $\frac{dv}{dt}=-9{,}8$ dengan $v(0)=3{,}6$, karena paket bermula dengan kecepatan naik balon. Penyelesaian umumnya $v=-9{,}8t+C$, dan $v(0)=C=3{,}6$, sehingga
$$v=-9{,}8t+3{,}6.$$
*Ketinggian.* Sekarang $\frac{ds}{dt}=-9{,}8t+3{,}6$ dengan $s(0)=24{,}5$. Penyelesaian umumnya $s=-4{,}9t^2+3{,}6t+C$, dan $s(0)=C=24{,}5$, sehingga
$$s=-4{,}9t^2+3{,}6t+24{,}5.$$
*Mendarat.* Ambil $s=0$ dan pakai rumus kuadrat:
$$t=\frac{3{,}6\pm\sqrt{493{,}16}}{9{,}8},$$
yang memberi $t\approx-1{,}90$ dan $t\approx2{,}63$. Akar negatif tidak bermakna di sini, sehingga paket mendarat sekitar $2{,}63$ detik setelah dijatuhkan. Dalam perjalanannya paket naik dulu: $v=0$ pada $t=\frac{3{,}6}{9{,}8}\approx0{,}367$ detik, ketika tingginya $25{,}16$ m, dan paket mendarat dengan kecepatan sekitar $22{,}2$ m/detik.

**Contoh 7, mengerem.** Mobil yang melaju $30$ m/detik mengerem dengan perlambatan tetap $6$ m/detik². Maka $v=30-6t$, yang bernilai $0$ pada $t=5$ detik, dan $s=30t-3t^2$ dengan $s(0)=0$, sehingga mobil berhenti setelah $s(5)=150-75=75$ m.

Jika kelajuan hanya diketahui sebagai tabel pembacaan, tidak ada yang bisa diantiturunkan, dan [jumlah hingga](article:area-and-estimating-with-finite-sums#distance-from-speed-readings) menaksir jaraknya.

Ubah kecepatan awal, ketinggian, dan gravitasi di bawah. Di Bulan, dengan $1{,}6$ m/detik², paket yang sama membutuhkan sekitar $8{,}22$ detik.`,
          ),
        },
        { kind: 'widget', name: 'antifall' },
      ],
    },

    /* ----------------------------------------------------------------------------- beyond the table */
    {
      id: 'beyond-the-table',
      heading: L('Which functions does the table of antiderivatives not cover?', 'Fungsi apa yang tidak dicakup tabel antiturunan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The table covers sums of its own lines with a linear inside; products such as $x\sin x$, functions of a curved inside such as $\sin(x^2)$, and most quotients need other methods, and some functions have no antiderivative that can be written with the usual functions at all.**
- **Products** call for integration by parts, which runs the product rule backward: $\int x\cos x\,dx=x\sin x+\cos x+C$ and $\int\ln x\,dx=x\ln x-x+C$ are found that way.
- **A function of a function** calls for [substitution](article:integration-by-substitution), which runs the chain rule backward. It works when the derivative of the inside is present as a factor: $\int2x\cos(x^2)\,dx=\sin(x^2)+C$, since the derivative of $x^2$ is $2x$.
- **Quotients** such as $\int\frac{x}{x^2+1}\,dx=\frac12\ln(x^2+1)+C$ need substitution or partial fractions.
- **No formula at all.** The antiderivatives of $e^{-x^2}$, $\frac{\sin x}{x}$ and $\sin(x^2)$ exist, because the functions are continuous, but none of them can be written as a finite combination of powers, roots, exponentials, logarithms and trigonometric functions. Joseph Liouville proved such statements in the 1830s and 1840s. One antiderivative of $e^{-x^2}$, multiplied by $\frac{2}{\sqrt\pi}$, is so useful in statistics that it got its own name, the error function.

So a function that has an antiderivative and a function whose antiderivative has a formula are different things. A computer algebra system answers with a formula when there is one, and with a named special function or a refusal when there is not.`,
            T`**Tabel mencakup jumlah dari baris-barisnya sendiri dengan bagian dalam linear; hasil kali seperti $x\sin x$, fungsi dengan bagian dalam melengkung seperti $\sin(x^2)$, dan kebanyakan hasil bagi memerlukan metode lain, dan sebagian fungsi sama sekali tidak memiliki antiturunan yang dapat ditulis dengan fungsi-fungsi biasa.**
- **Hasil kali** memerlukan integral parsial, yang menjalankan aturan perkalian secara terbalik: $\int x\cos x\,dx=x\sin x+\cos x+C$ dan $\int\ln x\,dx=x\ln x-x+C$ ditemukan dengan cara itu.
- **Fungsi dari fungsi** memerlukan [substitusi](article:integration-by-substitution), yang menjalankan aturan rantai secara terbalik. Cara ini berhasil jika turunan bagian dalam hadir sebagai faktor: $\int2x\cos(x^2)\,dx=\sin(x^2)+C$, karena turunan $x^2$ adalah $2x$.
- **Hasil bagi** seperti $\int\frac{x}{x^2+1}\,dx=\frac12\ln(x^2+1)+C$ memerlukan substitusi atau pecahan parsial.
- **Tanpa rumus sama sekali.** Antiturunan $e^{-x^2}$, $\frac{\sin x}{x}$, dan $\sin(x^2)$ ada, karena fungsinya kontinu, tetapi tidak satu pun dapat ditulis sebagai kombinasi berhingga dari pangkat, akar, eksponensial, logaritma, dan fungsi trigonometri. Joseph Liouville membuktikan pernyataan seperti itu pada tahun 1830-an dan 1840-an. Satu antiturunan $e^{-x^2}$, dikalikan $\frac{2}{\sqrt\pi}$, begitu berguna dalam statistika sehingga mendapat nama sendiri, fungsi galat (error function).

Jadi fungsi yang memiliki antiturunan dan fungsi yang antiturunannya memiliki rumus adalah dua hal yang berbeda. Sistem aljabar komputer menjawab dengan rumus jika ada, dan dengan fungsi khusus yang diberi nama atau penolakan jika tidak ada.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- in code */
    {
      id: 'antiderivatives-in-code',
      heading: L('How do you find antiderivatives in code?', 'Bagaimana mencari antiturunan dalam kode?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**SymPy finds antiderivatives with ´sp.integrate(f, x)´ and solves initial value problems with ´sp.dsolve´; without a computer algebra system, an antiderivative can be built from numbers and a formula can be checked by differentiating it numerically.** Two warnings come with the output. SymPy leaves out the $+C$, and it writes ´log(x)´ for the antiderivative of $\frac1x$, which is right for $x>0$ only; the absolute value is the reader's job. A numeric antiderivative is an approximation, built step by step from a starting value, which is the slope field idea turned into arithmetic.`,
            T`**SymPy mencari antiturunan dengan ´sp.integrate(f, x)´ dan menyelesaikan masalah nilai awal dengan ´sp.dsolve´; tanpa sistem aljabar komputer, antiturunan dapat dibangun dari bilangan dan sebuah rumus dapat diperiksa dengan menurunkannya secara numerik.** Ada dua peringatan pada keluarannya. SymPy tidak menuliskan $+C$, dan menulis ´log(x)´ untuk antiturunan $\frac1x$, yang benar hanya untuk $x>0$; nilai mutlaknya tugas pembaca. Antiturunan numerik adalah hampiran, dibangun langkah demi langkah dari nilai awal, yaitu gagasan medan arah yang diubah menjadi aritmetika.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('Python and SymPy: antiderivatives, a check, and two initial value problems', 'Python dan SymPy: antiturunan, pemeriksaan, dan dua masalah nilai awal'),
          code: `import sympy as sp

x = sp.symbols('x')

for f in (x**5, 1 / sp.sqrt(x), sp.sin(2 * x), sp.exp(-3 * x), 2**x, x**2 - 2 * x + 5, 1 / x, x * sp.cos(x)):
    F = sp.integrate(f, x)                           # one antiderivative, without + C
    print(f, '->', F, '| check:', sp.simplify(sp.diff(F, x) - f) == 0)

# an initial value problem: dy/dx = 3x^2, y(1) = -1
y = sp.Function('y')
print(sp.dsolve(sp.Eq(y(x).diff(x), 3 * x**2), y(x), ics={y(1): -1}))

# the balloon: v' = -9.8, v(0) = 3.6; s' = v, s(0) = 24.5
t = sp.symbols('t', positive=True)
v = sp.integrate(-sp.Rational(49, 5), t) + sp.Rational(18, 5)
s = sp.integrate(v, t) + sp.Rational(49, 2)
print(v, '|', sp.expand(s), '|', [round(float(r), 4) for r in sp.solve(s, t)])

# x**5 -> x**6/6 | check: True
# 1/sqrt(x) -> 2*sqrt(x) | check: True
# sin(2*x) -> -cos(2*x)/2 | check: True
# exp(-3*x) -> -exp(-3*x)/3 | check: True
# 2**x -> 2**x/log(2) | check: True
# x**2 - 2*x + 5 -> x**3/3 - x**2 + 5*x | check: True
# 1/x -> log(x) | check: True
# x*cos(x) -> x*sin(x) + cos(x) | check: True
# Eq(y(x), x**3 - 2)
# 18/5 - 49*t/5 | -49*t**2/10 + 18*t/5 + 49/2 | [2.6334]`,
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('JavaScript: an antiderivative from numbers, and a numeric check', 'JavaScript: antiturunan dari bilangan, dan pemeriksaan numerik'),
          code: `// F(x) = y0 plus the small changes f(x) h added up from x0 to x (Simpson's rule), so that F' = f and F(x0) = y0
const antiderivative = (f, x0, y0) => (x, n = 200) => {
  const h = (x - x0) / n
  let s = f(x0) + f(x)
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(x0 + i * h)
  return y0 + (s * h) / 3
}
const F = antiderivative(Math.cos, 0, 0)        // dy/dx = cos x, y(0) = 0: the answer is sin x
for (const x of [1, 2, 3]) console.log(x, F(x).toFixed(8), Math.sin(x).toFixed(8))

// check an answer by differentiating it, numerically (a central difference)
const check = (f, F, xs) => xs.every((x) => Math.abs((F(x + 1e-5) - F(x - 1e-5)) / 2e-5 - f(x)) < 1e-6)
console.log(check((x) => x * Math.cos(x), (x) => x * Math.sin(x) + Math.cos(x), [0.5, 1, 2]))
console.log(check((x) => x * Math.sin(x), (x) => ((x * x) / 2) * Math.sin(x), [0.5, 1, 2]))

// 1 0.84147098 0.84147098
// 2 0.90929743 0.90929743
// 3 0.14112001 0.14112001
// true
// false`,
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('C++', 'C++'),
          code: `#include <cstdio>
#include <cmath>
using namespace std;

int main() {
  // the balloon of Example 6, step by step: v' = -g and s' = v
  double g = 9.8, v = 3.6, s = 24.5, t = 0, dt = 0.0001;
  double top = s;
  while (s > 0) {
    double vNext = v - g * dt;
    s += (v + vNext) / 2 * dt;              // the average speed of the step: exact for a constant acceleration
    v = vNext;
    t += dt;
    if (s > top) top = s;
  }
  printf("lands after %.3f s at %.2f m/s\\n", t, v);
  printf("highest %.3f m\\n", top);
  double exact = (3.6 + sqrt(3.6 * 3.6 + 2 * 9.8 * 24.5)) / 9.8;   // s(t) = 0 by the quadratic formula
  printf("exact %.4f s\\n", exact);
  return 0;
}

/* output:
lands after 2.633 s at -22.21 m/s
highest 25.161 m
exact 2.6334 s
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('Where do antiderivatives and the integral sign come from?', 'Dari mana asal antiturunan dan tanda integral?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The reverse problem, from a rate back to a quantity, is as old as calculus itself, and its notation comes from Leibniz.**
- **Newton, 1660s.** Isaac Newton called a changing quantity a fluent and its rate a fluxion. His inverse problem was to find the fluent from a given fluxion, and he solved it with tables of such pairs, read from the side of the rate. His method of fluxions was written in 1671 and printed only in 1736.
- **Leibniz, 1675.** Gottfried Wilhelm Leibniz first wrote the long S, $\int$, in a manuscript of 29 October 1675, as an elongated S for summa, a sum, together with the $d$ for a difference. He saw finding areas as summing and tangents as differencing, and the two as inverse operations.
- **Bernoulli, 1690.** The word integral is first found in print in a paper of Jacob Bernoulli of 1690, and the brothers Jacob and Johann Bernoulli spread Leibniz's calculus through Europe.
- **Liouville, 1830s and 1840s.** Joseph Liouville showed that some simple functions, such as $e^{-x^2}$, have no antiderivative that can be written with the elementary functions, which ended the hope that every integral has a formula.`,
            T`**Soal kebalikan, dari laju kembali ke besaran, sama tuanya dengan kalkulus itu sendiri, dan notasinya berasal dari Leibniz.**
- **Newton, tahun 1660-an.** Isaac Newton menyebut besaran yang berubah sebagai fluen dan lajunya sebagai fluksi. Soal kebalikannya adalah mencari fluen dari fluksi yang diberikan, dan ia menyelesaikannya dengan tabel pasangan seperti itu, dibaca dari sisi laju. Metode fluksinya ditulis tahun 1671 dan baru dicetak tahun 1736.
- **Leibniz, 1675.** Gottfried Wilhelm Leibniz pertama kali menulis S panjang, $\int$, dalam naskah tanggal 29 Oktober 1675, sebagai huruf S yang dipanjangkan untuk summa, jumlah, bersama $d$ untuk selisih. Ia memandang mencari luas sebagai menjumlah dan garis singgung sebagai menyelisihkan, dan keduanya sebagai operasi yang saling berkebalikan.
- **Bernoulli, 1690.** Kata integral pertama kali ditemukan dalam cetakan pada makalah Jacob Bernoulli tahun 1690, dan kakak beradik Jacob dan Johann Bernoulli menyebarkan kalkulus Leibniz ke seluruh Eropa.
- **Liouville, tahun 1830-an dan 1840-an.** Joseph Liouville menunjukkan bahwa sebagian fungsi sederhana, seperti $e^{-x^2}$, tidak memiliki antiturunan yang dapat ditulis dengan fungsi elementer, sehingga berakhirlah harapan bahwa setiap integral memiliki rumus.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What mistakes do people make with antiderivatives?', 'Kesalahan apa yang sering terjadi pada antiturunan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The most common mistakes with antiderivatives are the eight below, each with the correct statement.**

| Mistake | Correct |
|---|---|
| ❌ $\int2x\,dx=x^2$ | Add the constant: $x^2+C$; without it only one antiderivative is named, not all of them. |
| ❌ $\int\frac1x\,dx=\frac{x^0}{0}+C$ | The power rule excludes $n=-1$; the antiderivative is the natural logarithm of the absolute value of $x$, plus $C$. |
| ❌ $\int\sin x\,dx=\cos x+C$ | The derivative of $\cos x$ is $-\sin x$, so the answer is $-\cos x+C$. |
| ❌ $\int e^{3x}\,dx=e^{3x}+C$ | Divide by the $k$ of the inside: $\frac13e^{3x}+C$. |
| ❌ $\int x\cos x\,dx=\frac{x^2}{2}\sin x+C$ | The factors cannot be integrated one at a time; it is $x\sin x+\cos x+C$, by integration by parts. |
| ❌ $\int\sin(x^2)\,dx=-\frac{\cos(x^2)}{2x}+C$ | Dividing by the derivative of a curved inside does not work; this antiderivative has no elementary formula. |
| ❌ Every term gets its own constant | The constants add up to one constant; write a single $C$ at the end. |
| ❌ Forget the initial condition | A problem with $y(x_0)=y_0$ has one answer: solve for $C$ and put its value in. |`,
            T`**Kesalahan paling umum pada antiturunan adalah delapan hal berikut, masing-masing dengan pernyataan yang benar.**

| Kesalahan | Yang benar |
|---|---|
| ❌ $\int2x\,dx=x^2$ | Tambahkan konstanta: $x^2+C$; tanpa konstanta hanya satu antiturunan yang disebut, bukan semuanya. |
| ❌ $\int\frac1x\,dx=\frac{x^0}{0}+C$ | Aturan pangkat mengecualikan $n=-1$; antiturunannya adalah logaritma natural dari nilai mutlak $x$, ditambah $C$. |
| ❌ $\int\sin x\,dx=\cos x+C$ | Turunan $\cos x$ adalah $-\sin x$, sehingga jawabannya $-\cos x+C$. |
| ❌ $\int e^{3x}\,dx=e^{3x}+C$ | Bagi dengan $k$ dari bagian dalam: $\frac13e^{3x}+C$. |
| ❌ $\int x\cos x\,dx=\frac{x^2}{2}\sin x+C$ | Faktor-faktornya tidak boleh diintegralkan satu per satu; hasilnya $x\sin x+\cos x+C$, dengan integral parsial. |
| ❌ $\int\sin(x^2)\,dx=-\frac{\cos(x^2)}{2x}+C$ | Membagi dengan turunan bagian dalam yang melengkung tidak berlaku; antiturunan ini tidak punya rumus elementer. |
| ❌ Setiap suku mendapat konstanta sendiri | Konstanta-konstanta itu berjumlah satu konstanta; tulis satu $C$ di akhir. |
| ❌ Melupakan syarat awal | Soal dengan $y(x_0)=y_0$ hanya punya satu jawaban: cari $C$ dan masukkan nilainya. |`,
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
              L(T`$x^3+7$ is an antiderivative of $3x^2$.`, T`$x^3+7$ adalah antiturunan dari $3x^2$.`),
              L(T`Every function that has an antiderivative has exactly one.`, T`Setiap fungsi yang memiliki antiturunan memiliki tepat satu.`),
              L(T`$\int\frac1x\,dx=\ln|x|+C$ on each interval that does not contain $0$.`, T`$\int\frac1x\,dx=\ln|x|+C$ pada setiap selang yang tidak memuat $0$.`),
              L(T`$\int x\sin x\,dx=\frac{x^2}{2}\sin x+C$.`, T`$\int x\sin x\,dx=\frac{x^2}{2}\sin x+C$.`),
              L(T`$\int\sin2x\,dx=-\cos2x+C$.`, T`$\int\sin2x\,dx=-\cos2x+C$.`),
              L(T`If $F'=G'$ on an interval, then $F-G$ is constant there.`, T`Jika $F'=G'$ pada suatu selang, maka $F-G$ konstan di sana.`),
            ],
            answer: [true, false, true, false, false, true],
            explain: L(
              T`Antiderivatives come in families $F+C$. A product cannot be integrated factor by factor, and $\int\sin2x\,dx=-\frac12\cos2x+C$: differentiate $-\cos2x$ and you get $2\sin2x$.`,
              T`Antiturunan hadir dalam keluarga $F+C$. Hasil kali tidak bisa diintegralkan faktor demi faktor, dan $\int\sin2x\,dx=-\frac12\cos2x+C$: turunkan $-\cos2x$ dan hasilnya $2\sin2x$.`,
            ),
            hint: L(T`Differentiate each claimed antiderivative.`, T`Turunkan setiap antiturunan yang diakui.`),
          },
        },
        {
          kind: 'activity',
          title: L('Select all that apply', 'Pilih semua yang benar'),
          step: {
            kind: 'multi',
            id: 'p2',
            prompt: L(T`Choose **all** the functions that are antiderivatives of $2x$.`, T`Pilih **semua** fungsi yang merupakan antiturunan dari $2x$.`),
            options: [
              L(T`$x^2$`, T`$x^2$`),
              L(T`$x^2+5$`, T`$x^2+5$`),
              L(T`$2$`, T`$2$`),
              L(T`$x^2-\pi$`, T`$x^2-\pi$`),
              L(T`$\frac{x^2}{2}$`, T`$\frac{x^2}{2}$`),
              L(T`$(x+1)^2-2x$`, T`$(x+1)^2-2x$`),
            ],
            answer: [0, 1, 3, 5],
            explain: L(
              T`$(x+1)^2-2x=x^2+1$, so it is $x^2$ plus a constant, like $x^2+5$ and $x^2-\pi$. The function $2$ is the derivative of $2x$, not an antiderivative, and $\frac{x^2}{2}$ has derivative $x$.`,
              T`$(x+1)^2-2x=x^2+1$, jadi fungsi itu $x^2$ ditambah konstanta, seperti $x^2+5$ dan $x^2-\pi$. Fungsi $2$ adalah turunan dari $2x$, bukan antiturunannya, dan $\frac{x^2}{2}$ berturunan $x$.`,
            ),
            hint: L(T`Differentiate each option and compare with $2x$.`, T`Turunkan setiap pilihan dan bandingkan dengan $2x$.`),
          },
        },
        {
          kind: 'activity',
          title: L('A polynomial', 'Sebuah polinom'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`$F(x)=2x^3-2x^2+x+C$.`, T`$F(x)=2x^3-2x^2+x+C$.`), L(T`$F(0)=C=0$, so $F(2)=16-8+2$.`, T`$F(0)=C=0$, sehingga $F(2)=16-8+2$.`)],
            explain: L(T`$F(x)=2x^3-2x^2+x$, so $F(2)=16-8+2=10$.`, T`$F(x)=2x^3-2x^2+x$, sehingga $F(2)=16-8+2=10$.`),
            prompt: L(T`$F$ is the antiderivative of $6x^2-4x+1$ with $F(0)=0$. Find $F(2)$.`, T`$F$ adalah antiturunan $6x^2-4x+1$ dengan $F(0)=0$. Tentukan $F(2)$.`),
            given: String.raw`F(2)=v`,
            blanks: [{ label: 'F(2) =', answer: 10 }],
          },
        },
        {
          kind: 'activity',
          title: L('An initial value problem', 'Masalah nilai awal'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`The general solution is $y=x^2+3x+C$.`, T`Penyelesaian umumnya $y=x^2+3x+C$.`), L(T`$y(1)=4+C=6$ gives $C=2$.`, T`$y(1)=4+C=6$ memberi $C=2$.`)],
            explain: L(T`$y=x^2+3x+2$, so $y(2)=4+6+2=12$.`, T`$y=x^2+3x+2$, sehingga $y(2)=4+6+2=12$.`),
            prompt: L(T`Solve $\frac{dy}{dx}=2x+3$ with $y(1)=6$, and give $y(2)$.`, T`Selesaikan $\frac{dy}{dx}=2x+3$ dengan $y(1)=6$, dan tentukan $y(2)$.`),
            given: String.raw`y(2)=v`,
            blanks: [{ label: 'y(2) =', answer: 12 }],
          },
        },
        {
          kind: 'activity',
          title: L('An exponential', 'Sebuah eksponensial'),
          step: {
            kind: 'quiz',
            id: 'p5',
            prompt: L(T`Which is $\int e^{4x}\,dx$?`, T`Manakah $\int e^{4x}\,dx$?`),
            options: [L(T`$\frac14e^{4x}+C$`, T`$\frac14e^{4x}+C$`), L(T`$4e^{4x}+C$`, T`$4e^{4x}+C$`), L(T`$e^{4x}+C$`, T`$e^{4x}+C$`), L(T`$\frac{e^{4x+1}}{4x+1}+C$`, T`$\frac{e^{4x+1}}{4x+1}+C$`)],
            answer: 0,
            explain: L(T`The derivative of $\frac14e^{4x}$ is $\frac14\cdot4e^{4x}=e^{4x}$. The power rule does not apply to $e^{4x}$, whose exponent is the variable part.`, T`Turunan $\frac14e^{4x}$ adalah $\frac14\cdot4e^{4x}=e^{4x}$. Aturan pangkat tidak berlaku untuk $e^{4x}$, yang pangkatnya memuat peubah.`),
            hint: L(T`Differentiate each option.`, T`Turunkan setiap pilihan.`),
          },
        },
        {
          kind: 'activity',
          title: L('A dropped stone', 'Batu yang dijatuhkan'),
          step: {
            kind: 'math',
            id: 'p6',
            hints: [L(T`$v=-9.8t$ and $s=44.1-4.9t^2$.`, T`$v=-9{,}8t$ dan $s=44{,}1-4{,}9t^2$.`), L(T`$4.9t^2=44.1$ gives $t^2=9$.`, T`$4{,}9t^2=44{,}1$ memberi $t^2=9$.`)],
            explain: L(T`$s=44.1-4.9t^2=0$ gives $t^2=9$, so the stone lands after $3$ seconds.`, T`$s=44{,}1-4{,}9t^2=0$ memberi $t^2=9$, sehingga batu mendarat setelah $3$ detik.`),
            prompt: L(T`A stone is dropped from rest from a height of $44.1$ m, with $g=9.8$ m/s². After how many seconds does it land?`, T`Sebuah batu dijatuhkan dari diam dari ketinggian $44{,}1$ m, dengan $g=9{,}8$ m/detik². Setelah berapa detik batu itu mendarat?`),
            given: String.raw`t=v`,
            blanks: [{ label: 't =', answer: 3 }],
          },
        },
        {
          kind: 'activity',
          title: L('Beyond the table', 'Di luar tabel'),
          step: {
            kind: 'quiz',
            id: 'p7',
            prompt: L(T`Which antiderivative needs a method beyond the table and its two rules?`, T`Antiturunan mana yang memerlukan metode di luar tabel dan kedua aturannya?`),
            options: [L(T`$\int x\sin x\,dx$`, T`$\int x\sin x\,dx$`), L(T`$\int\sec^2x\,dx$`, T`$\int\sec^2x\,dx$`), L(T`$\int e^{-2x}\,dx$`, T`$\int e^{-2x}\,dx$`), L(T`$\int\frac{dx}{1+x^2}$`, T`$\int\frac{dx}{1+x^2}$`)],
            answer: 0,
            explain: L(T`$x\sin x$ is a product of two factors with $x$ in both, so it needs integration by parts; the answer is $\sin x-x\cos x+C$. The others are lines of the table: $\tan x$, $-\frac12e^{-2x}$ and $\arctan x$, each plus $C$.`, T`$x\sin x$ adalah hasil kali dua faktor yang sama-sama memuat $x$, sehingga memerlukan integral parsial; jawabannya $\sin x-x\cos x+C$. Yang lain adalah baris tabel: $\tan x$, $-\frac12e^{-2x}$, dan $\arctan x$, masing-masing ditambah $C$.`),
            hint: L(T`Look for a product of two functions of $x$.`, T`Cari hasil kali dua fungsi dari $x$.`),
          },
        },
        {
          kind: 'activity',
          title: L('Braking', 'Mengerem'),
          step: {
            kind: 'math',
            id: 'p8',
            hints: [L(T`$v=20-4t$, which is $0$ at $t=5$.`, T`$v=20-4t$, yang bernilai $0$ pada $t=5$.`), L(T`$s=20t-2t^2$, so compute $s(5)$.`, T`$s=20t-2t^2$, jadi hitung $s(5)$.`)],
            explain: L(T`$s(5)=100-50=50$ m.`, T`$s(5)=100-50=50$ m.`),
            prompt: L(T`A car at $20$ m/s brakes with a constant deceleration of $4$ m/s². How many meters does it travel before it stops?`, T`Mobil yang melaju $20$ m/detik mengerem dengan perlambatan tetap $4$ m/detik². Berapa meter jarak yang ditempuhnya sebelum berhenti?`),
            given: String.raw`s=v`,
            blanks: [{ label: 's =', answer: 50 }],
          },
        },
        {
          kind: 'activity',
          title: L('The factor 1/k', 'Faktor 1/k'),
          step: {
            kind: 'math',
            id: 'p9',
            hints: [L(T`Differentiate $a\sin\frac x2$: you get $\frac a2\cos\frac x2$.`, T`Turunkan $a\sin\frac x2$: hasilnya $\frac a2\cos\frac x2$.`), L(T`Set $\frac a2=1$.`, T`Ambil $\frac a2=1$.`)],
            explain: L(T`$k=\frac12$, so $\frac1k=2$ and $\int\cos\frac x2\,dx=2\sin\frac x2+C$.`, T`$k=\frac12$, sehingga $\frac1k=2$ dan $\int\cos\frac x2\,dx=2\sin\frac x2+C$.`),
            prompt: L(T`For which number $a$ is $a\sin\frac x2$ an antiderivative of $\cos\frac x2$?`, T`Untuk bilangan $a$ berapa $a\sin\frac x2$ merupakan antiturunan dari $\cos\frac x2$?`),
            given: String.raw`a=v`,
            blanks: [{ label: 'a =', answer: 2 }],
          },
        },
        {
          kind: 'activity',
          title: L('A negative power', 'Pangkat negatif'),
          step: {
            kind: 'math',
            id: 'p10',
            hints: [L(T`$\int x^{-3}\,dx=\frac{x^{-2}}{-2}+C$.`, T`$\int x^{-3}\,dx=\frac{x^{-2}}{-2}+C$.`), L(T`With $C=0$, put $x=1$.`, T`Dengan $C=0$, masukkan $x=1$.`)],
            explain: L(T`$F(x)=-\frac{1}{2x^2}$, so $F(1)=-0.5$.`, T`$F(x)=-\frac{1}{2x^2}$, sehingga $F(1)=-0{,}5$.`),
            prompt: L(T`$F$ is the antiderivative of $\frac1{x^3}$ with constant $C=0$. Find $F(1)$.`, T`$F$ adalah antiturunan $\frac1{x^3}$ dengan konstanta $C=0$. Tentukan $F(1)$.`),
            given: String.raw`F(1)=v`,
            blanks: [{ label: 'F(1) =', answer: -0.5 }],
          },
        },
      ],
    },

    /* ----------------------------------------------------------------------------- summary */
    {
      id: 'summary',
      heading: L('Summary: antiderivatives at a glance', 'Ringkasan: antiturunan sekilas'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`- **Definition:** $F$ is an antiderivative of $f$ on an interval if $F'=f$ there.
- **The family:** all antiderivatives are $F(x)+C$, written $\int f(x)\,dx=F(x)+C$.
- **Table:** $\int x^n\,dx=\frac{x^{n+1}}{n+1}+C$ for $n\ne-1$, $\int\frac1x\,dx=\ln|x|+C$, $\int e^{kx}\,dx=\frac1ke^{kx}+C$, sine and cosine with $\frac1k$.
- **Rules:** constants come out, sums go term by term; products and quotients have no such rule.
- **Check:** differentiate the answer and compare it with the integrand.
- **Initial value problem:** solve $\frac{dy}{dx}=f(x)$ by $y=F(x)+C$, then fix $C$ with $y(x_0)=y_0$.
- **Motion:** acceleration to velocity to position, one antiderivative and one starting value each.
- **Limits of the table:** products, curved insides and quotients need later methods; $e^{-x^2}$ has no elementary antiderivative.
- **Code:** ´sp.integrate(f, x)´ and ´sp.dsolve´, without the $+C$ and with ´log(x)´ for $\ln|x|$.`,
            T`- **Definisi:** $F$ adalah antiturunan $f$ pada suatu selang jika $F'=f$ di sana.
- **Keluarga:** semua antiturunan berbentuk $F(x)+C$, ditulis $\int f(x)\,dx=F(x)+C$.
- **Tabel:** $\int x^n\,dx=\frac{x^{n+1}}{n+1}+C$ untuk $n\ne-1$, $\int\frac1x\,dx=\ln|x|+C$, $\int e^{kx}\,dx=\frac1ke^{kx}+C$, sinus dan kosinus dengan $\frac1k$.
- **Aturan:** konstanta keluar, jumlah dikerjakan suku demi suku; hasil kali dan hasil bagi tidak punya aturan seperti itu.
- **Periksa:** turunkan jawabannya dan bandingkan dengan integran.
- **Masalah nilai awal:** selesaikan $\frac{dy}{dx}=f(x)$ dengan $y=F(x)+C$, lalu tetapkan $C$ dengan $y(x_0)=y_0$.
- **Gerak:** percepatan ke kecepatan ke posisi, masing-masing dengan satu antiturunan dan satu nilai awal.
- **Batas tabel:** hasil kali, bagian dalam yang melengkung, dan hasil bagi memerlukan metode selanjutnya; $e^{-x^2}$ tidak punya antiturunan elementer.
- **Kode:** ´sp.integrate(f, x)´ dan ´sp.dsolve´, tanpa $+C$ dan dengan ´log(x)´ untuk $\ln|x|$.`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Antiderivative', 'Antiturunan'), definition: L('A function F whose derivative is a given function f on an interval: F prime of x equals f of x there.', 'Fungsi F yang turunannya adalah fungsi f yang diberikan pada suatu selang: F aksen x sama dengan f x di sana.') },
    { term: L('Antidifferentiation', 'Antidiferensiasi'), definition: L('The process of finding an antiderivative, the reverse of differentiation; it is also called integration.', 'Proses mencari antiturunan, kebalikan dari diferensiasi; disebut juga integrasi.') },
    { term: L('Indefinite integral', 'Integral tak tentu'), definition: L('The family of all antiderivatives of f, written with the integral sign and dx, equal to one antiderivative plus C.', 'Keluarga semua antiturunan f, ditulis dengan tanda integral dan dx, sama dengan satu antiturunan ditambah C.') },
    { term: L('Integrand', 'Integran'), definition: L('The function written between the integral sign and the dx, whose antiderivatives are wanted.', 'Fungsi yang ditulis di antara tanda integral dan dx, yang antiturunannya dicari.') },
    { term: L('Constant of integration', 'Konstanta integrasi'), definition: L('The arbitrary constant C added to an antiderivative to describe all of them; one known value fixes it.', 'Konstanta sembarang C yang ditambahkan pada antiturunan untuk menggambarkan semuanya; satu nilai yang diketahui menetapkannya.') },
    { term: L('Differential equation', 'Persamaan diferensial'), definition: L('An equation that contains the derivative of an unknown function, such as dy/dx = f(x).', 'Persamaan yang memuat turunan dari fungsi yang belum diketahui, seperti dy/dx = f(x).') },
    { term: L('Initial value problem', 'Masalah nilai awal'), definition: L('A differential equation together with the value of the unknown function at one point, which picks one particular solution.', 'Persamaan diferensial bersama nilai fungsi yang dicari di satu titik, yang memilih satu penyelesaian khusus.') },
    { term: L('Slope field', 'Medan arah'), definition: L('A picture of short segments, each with the slope the differential equation gives at its point; solutions follow the segments.', 'Gambar ruas-ruas pendek, masing-masing dengan gradien yang diberikan persamaan diferensial di titiknya; penyelesaian mengikuti ruas-ruas itu.') },
  ],

  howTo: [
    {
      name: L('How to find the general antiderivative of a sum of terms', 'Cara mencari antiturunan umum dari jumlah suku-suku'),
      description: L('Split the function into terms, take the constants out, use the table on each term, add one constant and check by differentiating.', 'Pecah fungsi menjadi suku, keluarkan konstanta, pakai tabel pada setiap suku, tambahkan satu konstanta, dan periksa dengan menurunkan.'),
      steps: [
        { name: L('Split into terms', 'Pecah menjadi suku'), text: L('Write the function as a sum and difference of terms; multiply out products of powers of x and split quotients by a single power of x first.', 'Tulis fungsi sebagai jumlah dan selisih suku; jabarkan dulu hasil kali pangkat x dan pecah hasil bagi oleh satu pangkat x.') },
        { name: L('Take out the constants', 'Keluarkan konstantanya'), text: L('Each term is a constant times a function; the constant stays in front.', 'Setiap suku adalah konstanta kali sebuah fungsi; konstantanya tetap di depan.') },
        { name: L('Use the table on each term', 'Pakai tabel pada setiap suku'), text: L('Find the line of the table for each function, and divide by k when the inside is kx plus b.', 'Cari baris tabel untuk setiap fungsi, dan bagi dengan k jika bagian dalamnya kx ditambah b.') },
        { name: L('Add one constant and check', 'Tambahkan satu konstanta dan periksa'), text: L('Add the antiderivatives, write plus C once, and differentiate the result to see the function come back.', 'Jumlahkan antiturunannya, tulis ditambah C sekali, dan turunkan hasilnya untuk melihat fungsinya kembali.') },
      ],
    },
    {
      name: L('How to solve an initial value problem dy/dx = f(x), y(x0) = y0', 'Cara menyelesaikan masalah nilai awal dy/dx = f(x), y(x0) = y0'),
      description: L('Find the general solution by antidifferentiating, then use the initial condition to find the constant.', 'Cari penyelesaian umum dengan antidiferensiasi, lalu pakai syarat awal untuk mencari konstantanya.'),
      steps: [
        { name: L('Antidifferentiate', 'Lakukan antidiferensiasi'), text: L('Find an antiderivative F of f and write the general solution y = F(x) + C.', 'Cari antiturunan F dari f dan tulis penyelesaian umum y = F(x) + C.') },
        { name: L('Use the initial condition', 'Pakai syarat awal'), text: L('Put x0 and y0 into the general solution and solve for C, which gives C = y0 minus F(x0).', 'Masukkan x0 dan y0 ke penyelesaian umum dan selesaikan untuk C, sehingga C = y0 dikurangi F(x0).') },
        { name: L('Write the particular solution', 'Tulis penyelesaian khusus'), text: L('Replace C by its value; the result is the one solution through the point.', 'Ganti C dengan nilainya; hasilnya adalah satu-satunya penyelesaian yang melalui titik itu.') },
        { name: L('Check both conditions', 'Periksa kedua syarat'), text: L('Differentiate to see f again, and evaluate at x0 to see y0.', 'Turunkan untuk melihat f lagi, dan hitung di x0 untuk melihat y0.') },
      ],
    },
  ],

  faq: [
    {
      q: L('What is an antiderivative?', 'Apa itu antiturunan?'),
      a: L(
        'An antiderivative of a function f is a function F whose derivative is f. For example x squared is an antiderivative of 2x, because the derivative of x squared is 2x. Finding one is the reverse of differentiation.',
        'Antiturunan dari fungsi f adalah fungsi F yang turunannya f. Misalnya x kuadrat adalah antiturunan dari 2x, karena turunan x kuadrat adalah 2x. Mencarinya adalah kebalikan dari menurunkan.',
      ),
    },
    {
      q: L('Why do we add C to an antiderivative?', 'Mengapa kita menambahkan C pada antiturunan?'),
      a: L(
        'A constant has derivative zero, so adding any constant to an antiderivative gives another one. On an interval these are all of them, so F plus C with C arbitrary describes the whole family.',
        'Konstanta berturunan nol, sehingga menambahkan konstanta apa pun pada antiturunan memberi antiturunan lain. Pada suatu selang itulah semuanya, sehingga F ditambah C dengan C sembarang menggambarkan seluruh keluarganya.',
      ),
    },
    {
      q: L('What is the difference between an antiderivative and an indefinite integral?', 'Apa beda antiturunan dan integral tak tentu?'),
      a: L(
        'An antiderivative is one function whose derivative is f. The indefinite integral is the collection of all of them, written with the integral sign and equal to one antiderivative plus an arbitrary constant.',
        'Antiturunan adalah satu fungsi yang turunannya f. Integral tak tentu adalah kumpulan semuanya, ditulis dengan tanda integral dan sama dengan satu antiturunan ditambah konstanta sembarang.',
      ),
    },
    {
      q: L('How can I check whether an antiderivative is right?', 'Bagaimana memeriksa apakah sebuah antiturunan benar?'),
      a: L(
        'Differentiate it. If the derivative is the original function, it is right. If the derivative is the original function times a constant, the guess has the right shape and needs to be divided by that constant.',
        'Turunkan. Jika turunannya adalah fungsi semula, antiturunan itu benar. Jika turunannya adalah fungsi semula kali sebuah konstanta, tebakannya berbentuk benar dan perlu dibagi dengan konstanta itu.',
      ),
    },
    {
      q: L('What is the antiderivative of 1/x?', 'Apa antiturunan dari 1/x?'),
      a: L(
        'It is the natural logarithm of the absolute value of x, plus C, for x different from zero. The power rule cannot give it, because dividing by n plus 1 would divide by zero when n is minus 1.',
        'Antiturunannya adalah logaritma natural dari nilai mutlak x, ditambah C, untuk x tidak sama dengan nol. Aturan pangkat tidak dapat memberikannya, karena membagi dengan n ditambah 1 berarti membagi dengan nol ketika n sama dengan minus 1.',
      ),
    },
    {
      q: L('What is an initial value problem in calculus?', 'Apa itu masalah nilai awal dalam kalkulus?'),
      a: L(
        'It is a differential equation such as dy/dx = f(x) together with the value of y at one point. The general antiderivative gives all solutions, and the given value fixes the constant, leaving exactly one solution.',
        'Masalah ini adalah persamaan diferensial seperti dy/dx = f(x) bersama nilai y di satu titik. Antiturunan umum memberi semua penyelesaian, dan nilai yang diberikan menetapkan konstantanya, sehingga tersisa tepat satu penyelesaian.',
      ),
    },
    {
      q: L('Does every function have an antiderivative with a formula?', 'Apakah setiap fungsi punya antiturunan dengan rumus?'),
      a: L(
        'No. Every continuous function has an antiderivative, but some, such as the antiderivative of e to the minus x squared, cannot be written with powers, roots, exponentials, logarithms and trigonometric functions. They are given names of their own instead.',
        'Tidak. Setiap fungsi kontinu memiliki antiturunan, tetapi sebagian, seperti antiturunan e pangkat minus x kuadrat, tidak dapat ditulis dengan pangkat, akar, eksponensial, logaritma, dan fungsi trigonometri. Antiturunan seperti itu diberi nama tersendiri.',
      ),
    },
  ],

  references: [
    { title: "Thomas' Calculus: Early Transcendentals in SI Units (15th ed.), Section 4.8: Antiderivatives", author: 'Joel Hass, Christopher Heil, Maurice D. Weir et al.', year: 2023, source: 'Pearson' },
    { title: 'Calculus (8th ed.), section 4.9: Antiderivatives', author: 'James Stewart', year: 2015, source: 'Cengage Learning' },
    { title: 'Mémoire sur l’intégration d’une classe de fonctions transcendantes', author: 'Joseph Liouville', year: 1835, source: 'Journal für die reine und angewandte Mathematik' },
    { title: 'A History of Mathematical Notations, Volume II', author: 'Florian Cajori', year: 1929, source: 'Open Court' },
  ],

  related: ['definite-integral', 'area-and-estimating-with-finite-sums', 'the-derivative-as-a-rate-of-change', 'the-chain-rule'],
}
