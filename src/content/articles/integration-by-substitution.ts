import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './integration-by-substitution.meta'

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
    T`**Integration by substitution is the chain rule run backward: when an integrand has the form $f(g(x))\,g'(x)$, the substitution $u=g(x)$, $du=g'(x)\,dx$ turns $\int f(g(x))\,g'(x)\,dx$ into the simpler $\int f(u)\,du$.** After integrating in $u$, replace $u$ by $g(x)$. For a definite integral the limits change too, from $a,b$ to $g(a),g(b)$.`,
    T`**Integrasi dengan substitusi adalah aturan rantai yang dijalankan terbalik: bila integran berbentuk $f(g(x))\,g'(x)$, substitusi $u=g(x)$, $du=g'(x)\,dx$ mengubah $\int f(g(x))\,g'(x)\,dx$ menjadi $\int f(u)\,du$ yang lebih sederhana.** Setelah mengintegralkan dalam $u$, gantikan $u$ dengan $g(x)$. Untuk integral tentu, batasnya ikut berubah, dari $a,b$ menjadi $g(a),g(b)$.`,
  ),

  keyPoints: [
    L(
      T`Look for a function and its derivative in the same integrand: $\int 2x\cos\left(x^2\right)dx$ has $x^2$ inside and $2x$ beside it.`,
      T`Cari sebuah fungsi dan turunannya dalam integran yang sama: $\int 2x\cos\left(x^2\right)dx$ punya $x^2$ di dalam dan $2x$ di sampingnya.`,
    ),
    L(
      T`Set $u=g(x)$, write $du=g'(x)\,dx$, and rewrite the whole integral in $u$ with no $x$ left.`,
      T`Tetapkan $u=g(x)$, tulis $du=g'(x)\,dx$, dan tulis ulang seluruh integral dalam $u$ tanpa sisa $x$.`,
    ),
    L(
      T`A missing constant factor is harmless, since it moves outside the integral; a missing $x$ is not.`,
      T`Faktor konstan yang kurang tidak masalah, karena ia pindah ke luar integral; $x$ yang kurang tidak demikian.`,
    ),
    L(
      T`In a definite integral, change the limits with $u$: $\int_a^b f(g(x))\,g'(x)\,dx=\int_{g(a)}^{g(b)}f(u)\,du$.`,
      T`Pada integral tentu, ubah batasnya bersama $u$: $\int_a^b f(g(x))\,g'(x)\,dx=\int_{g(a)}^{g(b)}f(u)\,du$.`,
    ),
    L(
      T`Check any answer by differentiating it, and expect two different substitutions to differ by at most a constant.`,
      T`Periksa setiap jawaban dengan menurunkannya, dan harapkan dua substitusi yang berbeda hanya selisih sebuah konstanta.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- the idea */
    {
      id: 'what-is-substitution',
      heading: L('What is integration by substitution?', 'Apa itu integrasi dengan substitusi?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**It is the reverse of the [chain rule](article:the-chain-rule#chain-rule): a way to find an antiderivative of a composite function when the derivative of the inside function stands next to it.** The table lines the two rules up.

| | Chain rule | Substitution |
|---|---|---|
| Direction | differentiate a composite | integrate a composite times the derivative of its inside |
| Formula | $\frac{d}{dx}F(g(x))=F'(g(x))\,g'(x)$ | $\int f(g(x))\,g'(x)\,dx=F(g(x))+C$ |
| Example | $\frac{d}{dx}\sin\left(x^2\right)=\cos\left(x^2\right)\cdot2x$ | $\int2x\cos\left(x^2\right)dx=\sin\left(x^2\right)+C$ |

**Substitution rule.** If $u=g(x)$ has a continuous derivative on an interval and $f$ is continuous on the values of $g$, then

$$\int f(g(x))\,g'(x)\,dx=\int f(u)\,du\quad\text{with}\quad u=g(x).$$

**Proof.** Let $F$ be an antiderivative of $f$, so $F'=f$. By the chain rule $\frac{d}{dx}F(g(x))=f(g(x))\,g'(x)$. So $F(g(x))$ is an antiderivative of $f(g(x))\,g'(x)$, which is exactly what the rule says.

The notation does the bookkeeping. Writing $du=g'(x)\,dx$ lets you treat $du$ and $dx$ like the differentials of [linearization](article:linearization-and-differentials#differentials): the factor $g'(x)\,dx$ in the integrand is swallowed by $du$.`,
            T`**Ia adalah kebalikan dari [aturan rantai](article:the-chain-rule#chain-rule): cara mencari antiturunan fungsi komposit ketika turunan fungsi dalamnya berdiri di sampingnya.** Tabel berikut menjajarkan kedua aturan.

| | Aturan rantai | Substitusi |
|---|---|---|
| Arah | menurunkan fungsi komposit | mengintegralkan fungsi komposit kali turunan fungsi dalamnya |
| Rumus | $\frac{d}{dx}F(g(x))=F'(g(x))\,g'(x)$ | $\int f(g(x))\,g'(x)\,dx=F(g(x))+C$ |
| Contoh | $\frac{d}{dx}\sin\left(x^2\right)=\cos\left(x^2\right)\cdot2x$ | $\int2x\cos\left(x^2\right)dx=\sin\left(x^2\right)+C$ |

**Aturan substitusi.** Jika $u=g(x)$ punya turunan kontinu pada suatu selang dan $f$ kontinu pada nilai-nilai $g$, maka

$$\int f(g(x))\,g'(x)\,dx=\int f(u)\,du\quad\text{dengan}\quad u=g(x).$$

**Bukti.** Misalkan $F$ antiturunan $f$, jadi $F'=f$. Menurut aturan rantai $\frac{d}{dx}F(g(x))=f(g(x))\,g'(x)$. Jadi $F(g(x))$ adalah antiturunan $f(g(x))\,g'(x)$, tepat seperti pernyataan aturan itu.

Notasinya membantu pembukuan. Menulis $du=g'(x)\,dx$ memungkinkan kamu memperlakukan $du$ dan $dx$ seperti diferensial pada [linearisasi](article:linearization-and-differentials#differentials): faktor $g'(x)\,dx$ dalam integran ditelan oleh $du$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- the steps */
    {
      id: 'steps',
      heading: L('How do you integrate by substitution step by step?', 'Bagaimana langkah demi langkah mengintegralkan dengan substitusi?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Name the inside function $u$, compute $du$, rewrite the integral entirely in $u$, integrate, and put $x$ back.** Here is $\int2x\cos\left(x^2\right)dx$:

1. The inside of the cosine is $x^2$, and its derivative $2x$ is the other factor, so take $u=x^2$.
2. Differentiate: $du=2x\,dx$.
3. Replace $2x\,dx$ by $du$ and $x^2$ by $u$: the integral becomes $\int\cos u\,du$.
4. Integrate: $\sin u+C$.
5. Put $x$ back: $\sin\left(x^2\right)+C$.

A second example shows what to do when $du$ is not quite the factor present. For $\int\sqrt{2x+1}\,dx$ take $u=2x+1$. Then $du=2\,dx$, so $dx=\frac12\,du$:

$$\int\sqrt{2x+1}\,dx=\frac12\int\sqrt u\,du=\frac12\cdot\frac23u^{3/2}+C=\frac13(2x+1)^{3/2}+C.$$

The test for a good choice is simple: after the replacement, no $x$ may remain.`,
            T`**Namai fungsi dalamnya $u$, hitung $du$, tulis ulang seluruh integral dalam $u$, integralkan, lalu kembalikan $x$.** Berikut $\int2x\cos\left(x^2\right)dx$:

1. Bagian dalam kosinus adalah $x^2$, dan turunannya $2x$ adalah faktor yang lain, jadi ambil $u=x^2$.
2. Turunkan: $du=2x\,dx$.
3. Ganti $2x\,dx$ dengan $du$ dan $x^2$ dengan $u$: integralnya menjadi $\int\cos u\,du$.
4. Integralkan: $\sin u+C$.
5. Kembalikan $x$: $\sin\left(x^2\right)+C$.

Contoh kedua menunjukkan apa yang dilakukan bila $du$ bukan persis faktor yang ada. Untuk $\int\sqrt{2x+1}\,dx$ ambil $u=2x+1$. Maka $du=2\,dx$, jadi $dx=\frac12\,du$:

$$\int\sqrt{2x+1}\,dx=\frac12\int\sqrt u\,du=\frac12\cdot\frac23u^{3/2}+C=\frac13(2x+1)^{3/2}+C.$$

Ujian untuk pilihan yang baik sederhana: setelah penggantian, tidak boleh ada $x$ tersisa.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- choosing u */
    {
      id: 'choosing-u',
      heading: L('How do you choose u?', 'Bagaimana memilih u?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Choose $u$ to be the inside of a composite, then check that its derivative, up to a constant, is the rest of the integrand.** The table lists the usual places to look.

| Look for | Try $u$ equal to | Example |
|---|---|---|
| a power of an expression | the expression | $x^2\left(x^3+5\right)^4$: $u=x^3+5$ |
| a root | what is under it | $\sqrt{2x+1}$: $u=2x+1$ |
| $e$ to an exponent | the exponent | $x\,e^{-x^2}$: $u=-x^2$ |
| $\ln x$ beside $\frac1x$ | $\ln x$ | $\frac{\ln x}{x}$: $u=\ln x$ |
| a denominator whose derivative is in the numerator | the denominator | $\frac{x}{x^2+1}$: $u=x^2+1$ |
| a quotient with $\sin x$ over $\cos x$ | the one whose derivative is the other, up to sign | $\tan x$: $u=\cos x$ |

Several choices can work, and some do not. The widget tries each choice of $u$ on seven integrals. When a choice fails, it is for one of two reasons: $x$ stays in the integral, or the new integral is no easier than the old one.`,
            T`**Pilih $u$ sebagai bagian dalam sebuah fungsi komposit, lalu periksa bahwa turunannya, sampai pada sebuah konstanta, adalah sisa integran.** Tabel berikut mendaftar tempat-tempat yang biasa dilihat.

| Cari | Coba $u$ sama dengan | Contoh |
|---|---|---|
| pangkat dari suatu ungkapan | ungkapan itu | $x^2\left(x^3+5\right)^4$: $u=x^3+5$ |
| sebuah akar | yang ada di bawahnya | $\sqrt{2x+1}$: $u=2x+1$ |
| $e$ pangkat suatu eksponen | eksponennya | $x\,e^{-x^2}$: $u=-x^2$ |
| $\ln x$ di samping $\frac1x$ | $\ln x$ | $\frac{\ln x}{x}$: $u=\ln x$ |
| penyebut yang turunannya ada di pembilang | penyebutnya | $\frac{x}{x^2+1}$: $u=x^2+1$ |
| hasil bagi $\sin x$ per $\cos x$ | yang turunannya adalah yang lain, sampai tanda | $\tan x$: $u=\cos x$ |

Beberapa pilihan dapat berhasil, dan sebagian tidak. Widget mencoba setiap pilihan $u$ pada tujuh integral. Bila suatu pilihan gagal, sebabnya salah satu dari dua: $x$ masih tersisa dalam integral, atau integral barunya tidak lebih mudah dari yang lama.`,
          ),
        },
        { kind: 'widget', name: 'sbpick' },
        {
          kind: 'text',
          text: L(
            T`Notice the integrals with more than one working choice. For $\int x\,e^{-x^2}dx$ the three choices $u=-x^2$, $u=x^2$ and $u=e^{-x^2}$ all give $-\frac12e^{-x^2}+C$. Nothing makes one of them the single correct choice: a good $u$ is one that removes $x$ and leaves an integral from the [table of antiderivatives](article:antiderivatives#formulas).`,
            T`Perhatikan integral yang punya lebih dari satu pilihan berhasil. Untuk $\int x\,e^{-x^2}dx$ ketiga pilihan $u=-x^2$, $u=x^2$, dan $u=e^{-x^2}$ semuanya memberi $-\frac12e^{-x^2}+C$. Tidak ada yang menjadikan salah satunya satu-satunya pilihan benar: $u$ yang baik adalah yang menghilangkan $x$ dan menyisakan integral dari [tabel antiturunan](article:antiderivatives#formulas).`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- constants and leftover x */
    {
      id: 'missing-constant',
      heading: L('What if a constant, or a leftover x, spoils the match?', 'Bagaimana jika sebuah konstanta, atau sisa x, merusak kecocokannya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A missing constant factor is fixed by dividing it out, but a leftover $x$ must be removed by solving $u=g(x)$ for $x$, or the substitution fails.** Three cases cover it.

- **A constant is missing.** For $\int x^2\left(x^3+5\right)^4dx$ take $u=x^3+5$. Then $du=3x^2\,dx$, so $x^2\,dx=\frac13\,du$ and the integral is $\frac13\int u^4\,du=\frac{u^5}{15}+C=\frac{\left(x^3+5\right)^5}{15}+C$.
- **A constant is inside.** For $\int\cos(3x+1)\,dx$ take $u=3x+1$, $du=3\,dx$, and the answer is $\frac13\sin(3x+1)+C$.
- **A leftover $x$ can be solved for.** For $\int x\sqrt{x+1}\,dx$ take $u=x+1$, so $du=dx$ and $x=u-1$. Then $\int(u-1)\sqrt u\,du=\frac25u^{5/2}-\frac23u^{3/2}+C$, which is $\frac25(x+1)^{5/2}-\frac23(x+1)^{3/2}+C$.

Only a constant may leave the integral. If $\int\cos\left(x^2\right)dx$ is tried with $u=x^2$, then $du=2x\,dx$ asks for an $x$ that is not there, and $x$ cannot be pulled outside the integral. Substitution does not work on that integral.`,
            T`**Faktor konstan yang kurang diatasi dengan membaginya, tetapi sisa $x$ harus dihilangkan dengan menyelesaikan $u=g(x)$ untuk $x$, atau substitusinya gagal.** Tiga kasus mencakupnya.

- **Konstanta kurang.** Untuk $\int x^2\left(x^3+5\right)^4dx$ ambil $u=x^3+5$. Maka $du=3x^2\,dx$, jadi $x^2\,dx=\frac13\,du$ dan integralnya $\frac13\int u^4\,du=\frac{u^5}{15}+C=\frac{\left(x^3+5\right)^5}{15}+C$.
- **Konstanta di dalam.** Untuk $\int\cos(3x+1)\,dx$ ambil $u=3x+1$, $du=3\,dx$, dan jawabannya $\frac13\sin(3x+1)+C$.
- **Sisa $x$ dapat diselesaikan.** Untuk $\int x\sqrt{x+1}\,dx$ ambil $u=x+1$, jadi $du=dx$ dan $x=u-1$. Maka $\int(u-1)\sqrt u\,du=\frac25u^{5/2}-\frac23u^{3/2}+C$, yaitu $\frac25(x+1)^{5/2}-\frac23(x+1)^{3/2}+C$.

Hanya konstanta yang boleh keluar dari integral. Bila $\int\cos\left(x^2\right)dx$ dicoba dengan $u=x^2$, maka $du=2x\,dx$ meminta $x$ yang tidak ada, dan $x$ tidak boleh ditarik keluar integral. Substitusi tidak berhasil pada integral itu.`,
          ),
        },
      ],
    },
    /* ----------------------------------------------------------------------------- trig */
    {
      id: 'trig-and-substitution',
      heading: L('How do you integrate trigonometric functions by substitution?', 'Bagaimana mengintegralkan fungsi trigonometri dengan substitusi?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Write the integrand so that one trigonometric function and its derivative both appear, and let $u$ be that function.** Often an identity gets it there first. The [derivatives of trigonometric functions](article:derivatives-of-trigonometric-functions#sine-and-cosine) supply the du.

| Integral | Idea | Answer |
|---|---|---|
| $\int\tan x\,dx$ | $\frac{\sin x}{\cos x}$, then $u=\cos x$, $du=-\sin x\,dx$ | $-\ln\vert\cos x\vert+C$ |
| $\int\cot x\,dx$ | $\frac{\cos x}{\sin x}$, then $u=\sin x$, $du=\cos x\,dx$ | $\ln\vert\sin x\vert+C$ |
| $\int\sin^3x\,dx$ | $\left(1-\cos^2x\right)\sin x$, then $u=\cos x$ | $-\cos x+\frac{\cos^3x}{3}+C$ |
| $\int\sin^2x\,dx$ | half-angle identity $\frac{1-\cos2x}{2}$, then $u=2x$ for the cosine | $\frac x2-\frac{\sin2x}{4}+C$ |

The first row works out in three lines. With $u=\cos x$:

$$\int\frac{\sin x}{\cos x}\,dx=-\int\frac{du}{u}=-\ln\vert u\vert+C=-\ln\vert\cos x\vert+C.$$

The last row shows the limits of the method. $\sin^2x$ has no derivative of an inside function next to it, so substitution alone does nothing; the [half-angle identity](article:trigonometric-identities#double-and-half) rewrites it as a sum, and only the cosine part then needs $u=2x$.`,
            T`**Tulis integran sehingga satu fungsi trigonometri dan turunannya sama-sama muncul, lalu jadikan fungsi itu $u$.** Sering sebuah identitas membawanya ke sana lebih dulu. [Turunan fungsi trigonometri](article:derivatives-of-trigonometric-functions#sine-and-cosine) menyediakan du-nya.

| Integral | Gagasan | Jawaban |
|---|---|---|
| $\int\tan x\,dx$ | $\frac{\sin x}{\cos x}$, lalu $u=\cos x$, $du=-\sin x\,dx$ | $-\ln\vert\cos x\vert+C$ |
| $\int\cot x\,dx$ | $\frac{\cos x}{\sin x}$, lalu $u=\sin x$, $du=\cos x\,dx$ | $\ln\vert\sin x\vert+C$ |
| $\int\sin^3x\,dx$ | $\left(1-\cos^2x\right)\sin x$, lalu $u=\cos x$ | $-\cos x+\frac{\cos^3x}{3}+C$ |
| $\int\sin^2x\,dx$ | identitas sudut paruh $\frac{1-\cos2x}{2}$, lalu $u=2x$ untuk kosinusnya | $\frac x2-\frac{\sin2x}{4}+C$ |

Baris pertama selesai dalam tiga baris. Dengan $u=\cos x$:

$$\int\frac{\sin x}{\cos x}\,dx=-\int\frac{du}{u}=-\ln\vert u\vert+C=-\ln\vert\cos x\vert+C.$$

Baris terakhir menunjukkan batas metode ini. $\sin^2x$ tidak punya turunan fungsi dalam di sampingnya, sehingga substitusi saja tidak berbuat apa-apa; [identitas sudut paruh](article:trigonometric-identities#double-and-half) menuliskannya sebagai jumlah, dan hanya bagian kosinus yang kemudian memerlukan $u=2x$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- same answer */
    {
      id: 'different-substitutions',
      heading: L('Can two different substitutions both be right?', 'Bisakah dua substitusi yang berbeda sama-sama benar?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Yes, and their answers differ only by a constant, which the $+C$ already allows for.** Take $\int\sin x\cos x\,dx$. With $u=\sin x$ the answer is $\frac12\sin^2x+C$. With $u=\cos x$, $du=-\sin x\,dx$ and the answer is $-\frac12\cos^2x+C$. These look different, but

$$\frac12\sin^2x-\left(-\frac12\cos^2x\right)=\frac12\left(\sin^2x+\cos^2x\right)=\frac12.$$

The two functions are copies of each other, one lifted by $\frac12$. Both have the derivative $\sin x\cos x$, which is all an antiderivative must do. The widget shows the graphs and the constant difference for three integrals, and the third is a case where the two substitutions give the very same function.`,
            T`**Bisa, dan jawabannya hanya selisih sebuah konstanta, yang sudah diizinkan oleh $+C$.** Ambil $\int\sin x\cos x\,dx$. Dengan $u=\sin x$ jawabannya $\frac12\sin^2x+C$. Dengan $u=\cos x$, $du=-\sin x\,dx$ dan jawabannya $-\frac12\cos^2x+C$. Keduanya tampak berbeda, tetapi

$$\frac12\sin^2x-\left(-\frac12\cos^2x\right)=\frac12\left(\sin^2x+\cos^2x\right)=\frac12.$$

Kedua fungsi itu salinan satu sama lain, yang satu terangkat $\frac12$. Keduanya berturunan $\sin x\cos x$, dan hanya itu yang harus dipenuhi sebuah antiturunan. Widget menunjukkan grafik dan selisih konstan untuk tiga integral, dan yang ketiga adalah kasus ketika kedua substitusi memberi fungsi yang persis sama.`,
          ),
        },
        { kind: 'widget', name: 'sbtwo' },
      ],
    },

    /* ----------------------------------------------------------------------------- checking */
    {
      id: 'checking-the-answer',
      heading: L('How do you check an answer to a substitution problem?', 'Bagaimana memeriksa jawaban soal substitusi?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Differentiate the answer: the result must be the original integrand.** This is the same test as in [checking an antiderivative](article:antiderivatives#checking), and substitution gives it a use of its own: the way an answer misses tells you which step slipped.

- If the derivative of your answer is the integrand times a constant $k$, a constant was lost or added. For $\int x\cos\left(x^2\right)dx$ the answer $\sin\left(x^2\right)$ has derivative $2x\cos\left(x^2\right)$, so $k=2$: the factor $\frac12$ was forgotten.
- If $k=-1$, a sign was lost, as when $\int e^{-2x}dx$ is answered $+\frac12e^{-2x}$.
- If the ratio is not constant at all, the answer is not an antiderivative, as with $\frac12\arctan x$ for $\int\frac{x}{x^2+1}\,dx$.

The widget measures the slope of each proposed answer numerically and divides it by the integrand at the $x$ you choose.`,
            T`**Turunkan jawabannya: hasilnya harus sama dengan integran semula.** Ini ujian yang sama seperti pada [memeriksa antiturunan](article:antiderivatives#checking), dan substitusi memberinya kegunaan tersendiri: cara jawaban meleset memberi tahu langkah mana yang terpeleset.

- Jika turunan jawabanmu adalah integran kali konstanta $k$, sebuah konstanta hilang atau tertambah. Untuk $\int x\cos\left(x^2\right)dx$ jawaban $\sin\left(x^2\right)$ berturunan $2x\cos\left(x^2\right)$, jadi $k=2$: faktor $\frac12$ terlupa.
- Jika $k=-1$, sebuah tanda hilang, seperti ketika $\int e^{-2x}dx$ dijawab $+\frac12e^{-2x}$.
- Jika rasionya sama sekali tidak konstan, jawabannya bukan antiturunan, seperti $\frac12\arctan x$ untuk $\int\frac{x}{x^2+1}\,dx$.

Widget mengukur kemiringan setiap jawaban yang diajukan secara numerik dan membaginya dengan integran di $x$ yang kamu pilih.`,
          ),
        },
        { kind: 'widget', name: 'sbcheck' },
      ],
    },

    /* ----------------------------------------------------------------------------- definite */
    {
      id: 'definite-integrals',
      heading: L('How does substitution work for a definite integral?', 'Bagaimana substitusi bekerja pada integral tentu?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Change the limits along with the variable: when $x$ runs from $a$ to $b$, $u=g(x)$ runs from $g(a)$ to $g(b)$.**

$$\int_a^b f(g(x))\,g'(x)\,dx=\int_{g(a)}^{g(b)}f(u)\,du$$

The proof is one line from the [Fundamental Theorem of Calculus](article:fundamental-theorem-of-calculus#part-2): both sides equal $F(g(b))-F(g(a))$ for an antiderivative $F$ of $f$. The benefit is that you never return to $x$.

For $\int_{-1}^{1}3x^2\sqrt{x^3+1}\,dx$ take $u=x^3+1$, $du=3x^2\,dx$. At $x=-1$ it is $u=0$ and at $x=1$ it is $u=2$:

$$\int_0^2\sqrt u\,du=\left[\frac23u^{3/2}\right]_0^2=\frac23\cdot2\sqrt2=\frac{4\sqrt2}{3}\approx1.8856.$$

| Integral | $u$ | New limits | Value |
|---|---|---|---|
| $\int_{-1}^{1}3x^2\sqrt{x^3+1}\,dx$ | $x^3+1$ | $0$ to $2$ | $\frac{4\sqrt2}{3}\approx1.8856$ |
| $\int_0^{\pi/4}\tan x\sec^2x\,dx$ | $\tan x$ | $0$ to $1$ | $\frac12$ |
| $\int_1^{e}\frac{\ln x}{x}\,dx$ | $\ln x$ | $0$ to $1$ | $\frac12$ |
| $\int_0^{2}x\,e^{-x^2}dx$ | $x^2$ | $0$ to $4$ | $\frac{1-e^{-4}}{2}\approx0.4908$ |

The widget shows the area under $f(x)$ and the area under the new integrand growing together as $x$ slides. Switch it to the old limits to see the standard mistake: keeping $a$ and $b$ in the $u$ integral gives $\frac{1-e^{-2}}{2}\approx0.4323$ in the last row, not $0.4908$, and in the first row it asks for $\sqrt u$ at negative $u$, which does not exist.

The limits may come out in either order. For $\int_0^{\pi/2}\sin x\cos^2x\,dx$ take $u=\cos x$: the limits are $1$ and $0$, and $\int_1^0\left(-u^2\right)du=\int_0^1u^2\,du=\frac13$. The limits may even coincide: $\int_{-1}^{1}x\,e^{-x^2}dx$ becomes $\frac12\int_1^1e^{-u}\,du=0$, the right answer for an odd function.`,
            T`**Ubah batasnya bersama peubahnya: ketika $x$ berjalan dari $a$ ke $b$, $u=g(x)$ berjalan dari $g(a)$ ke $g(b)$.**

$$\int_a^b f(g(x))\,g'(x)\,dx=\int_{g(a)}^{g(b)}f(u)\,du$$

Buktinya satu baris dari [Teorema Dasar Kalkulus](article:fundamental-theorem-of-calculus#part-2): kedua ruas sama dengan $F(g(b))-F(g(a))$ untuk antiturunan $F$ dari $f$. Keuntungannya, kamu tidak pernah kembali ke $x$.

Untuk $\int_{-1}^{1}3x^2\sqrt{x^3+1}\,dx$ ambil $u=x^3+1$, $du=3x^2\,dx$. Di $x=-1$ nilainya $u=0$ dan di $x=1$ nilainya $u=2$:

$$\int_0^2\sqrt u\,du=\left[\frac23u^{3/2}\right]_0^2=\frac23\cdot2\sqrt2=\frac{4\sqrt2}{3}\approx1{,}8856.$$

| Integral | $u$ | Batas baru | Nilai |
|---|---|---|---|
| $\int_{-1}^{1}3x^2\sqrt{x^3+1}\,dx$ | $x^3+1$ | $0$ sampai $2$ | $\frac{4\sqrt2}{3}\approx1{,}8856$ |
| $\int_0^{\pi/4}\tan x\sec^2x\,dx$ | $\tan x$ | $0$ sampai $1$ | $\frac12$ |
| $\int_1^{e}\frac{\ln x}{x}\,dx$ | $\ln x$ | $0$ sampai $1$ | $\frac12$ |
| $\int_0^{2}x\,e^{-x^2}dx$ | $x^2$ | $0$ sampai $4$ | $\frac{1-e^{-4}}{2}\approx0{,}4908$ |

Widget menunjukkan luas di bawah $f(x)$ dan luas di bawah integran baru bertambah bersama ketika $x$ bergeser. Ganti ke batas lama untuk melihat kesalahan yang baku: mempertahankan $a$ dan $b$ pada integral dalam $u$ memberi $\frac{1-e^{-2}}{2}\approx0{,}4323$ pada baris terakhir, bukan $0{,}4908$, dan pada baris pertama ia meminta $\sqrt u$ di $u$ negatif, yang tidak ada.

Batasnya boleh keluar dalam urutan mana pun. Untuk $\int_0^{\pi/2}\sin x\cos^2x\,dx$ ambil $u=\cos x$: batasnya $1$ dan $0$, dan $\int_1^0\left(-u^2\right)du=\int_0^1u^2\,du=\frac13$. Batasnya bahkan boleh sama: $\int_{-1}^{1}x\,e^{-x^2}dx$ menjadi $\frac12\int_1^1e^{-u}\,du=0$, jawaban yang benar untuk fungsi ganjil.`,
          ),
        },
        { kind: 'widget', name: 'sbarea' },
      ],
    },

    /* ----------------------------------------------------------------------------- failure */
    {
      id: 'when-it-fails',
      heading: L('When does substitution not work?', 'Kapan substitusi tidak berhasil?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**It fails when the integrand does not contain the derivative of an inside function, even up to a constant, and no rewriting supplies it.**

| Integral | Why substitution fails |
|---|---|
| $\int\cos\left(x^2\right)dx$ | $u=x^2$ needs a factor $2x$ that is not there |
| $\int x\sin x\,dx$ | this is a product of $x$ and $\sin x$, not a composite function |
| $\int\frac{dx}{x^2+1}$ with $u=x^2+1$ | $du=2x\,dx$ and no $x$ is available |

A failure of substitution does not mean there is no antiderivative: $\int\frac{dx}{x^2+1}=\arctan x+C$ is a table formula, and $\int x\sin x\,dx=\sin x-x\cos x+C$ has an antiderivative that other techniques find. Some integrals, such as $\int\cos\left(x^2\right)dx$, have an antiderivative that no formula built from the usual functions can express, as with the bell curve in [the Fundamental Theorem article](article:fundamental-theorem-of-calculus#no-formula). The skill is to try $u$, see within a minute whether $x$ disappears, and move to another method if not.`,
            T`**Ia gagal bila integran tidak memuat turunan sebuah fungsi dalam, bahkan sampai sebuah konstanta, dan tidak ada penulisan ulang yang menyediakannya.**

| Integral | Mengapa substitusi gagal |
|---|---|
| $\int\cos\left(x^2\right)dx$ | $u=x^2$ memerlukan faktor $2x$ yang tidak ada |
| $\int x\sin x\,dx$ | ini perkalian $x$ dan $\sin x$, bukan fungsi komposit |
| $\int\frac{dx}{x^2+1}$ dengan $u=x^2+1$ | $du=2x\,dx$ dan tidak ada $x$ yang tersedia |

Gagalnya substitusi tidak berarti antiturunannya tidak ada: $\int\frac{dx}{x^2+1}=\arctan x+C$ adalah rumus tabel, dan $\int x\sin x\,dx=\sin x-x\cos x+C$ punya antiturunan yang ditemukan teknik lain. Sebagian integral, seperti $\int\cos\left(x^2\right)dx$, punya antiturunan yang tidak dapat dinyatakan dengan rumus dari fungsi-fungsi biasa, seperti kurva lonceng pada [artikel Teorema Dasar](article:fundamental-theorem-of-calculus#no-formula). Kemahirannya adalah mencoba $u$, melihat dalam satu menit apakah $x$ hilang, dan beralih ke metode lain bila tidak.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- code */
    {
      id: 'substitution-in-code',
      heading: L('How can you test a substitution with code?', 'Bagaimana menguji sebuah substitusi dengan kode?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Compute the integral directly with sums, then again in $u$ with the new limits and with the old ones, and compare.** The Python program does that for $\int_0^2x\,e^{-x^2}dx$ with $u=x^2$: the direct sum and the new limits agree, and the old limits do not.`,
            T`**Hitung integral secara langsung dengan jumlah, lalu lagi dalam $u$ dengan batas baru dan dengan batas lama, dan bandingkan.** Program Python melakukannya untuk $\int_0^2x\,e^{-x^2}dx$ dengan $u=x^2$: jumlah langsung dan batas baru cocok, dan batas lama tidak.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('New limits against old limits', 'Batas baru melawan batas lama'),
          code: `import math

def area(f, a, b, n=20000):
    """Midpoint sum of f on [a, b]."""
    h = (b - a) / n
    return sum(f(a + (k + 0.5) * h) for k in range(n)) * h

# the integral of x e^(-x^2) from 0 to 2, with u = x^2 and du = 2x dx
in_x = area(lambda x: x * math.exp(-x * x), 0, 2)    # directly, in x
in_u = 0.5 * area(lambda u: math.exp(-u), 0, 4)      # new limits g(0) = 0 and g(2) = 4
wrong = 0.5 * area(lambda u: math.exp(-u), 0, 2)     # old limits kept: a mistake
print(f"{in_x:.6f} {in_u:.6f} {wrong:.6f}")
print(f"{(1 - math.exp(-4)) / 2:.6f} {(1 - math.exp(-2)) / 2:.6f}")
# 0.490842 0.490842 0.432332
# 0.490842 0.432332`,
        },
        {
          kind: 'text',
          text: L(
            T`The JavaScript program tests three answers to $\int\cos(3x+1)\,dx$ by dividing their numerical slope by the integrand at three places. A constant ratio other than $1$ names the missing factor.`,
            T`Program JavaScript menguji tiga jawaban untuk $\int\cos(3x+1)\,dx$ dengan membagi kemiringan numeriknya dengan integran di tiga tempat. Rasio konstan selain $1$ menyebutkan faktor yang hilang.`,
          ),
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('Which answer is an antiderivative?', 'Jawaban mana yang antiturunan?'),
          code: `const f = (x) => Math.cos(3 * x + 1)
const answers = {
  'sin(3x+1)': (x) => Math.sin(3 * x + 1),
  '3 sin(3x+1)': (x) => 3 * Math.sin(3 * x + 1),
  'sin(3x+1)/3': (x) => Math.sin(3 * x + 1) / 3,
}
const slope = (F, x, e = 1e-6) => (F(x + e) - F(x - e)) / (2 * e)

for (const [name, F] of Object.entries(answers)) {
  const ratios = [0.3, 0.8, 1.4].map((x) => (slope(F, x) / f(x)).toFixed(3))
  console.log(\`\${name}: \${ratios.join(' ')}\`)
}
// sin(3x+1): 3.000 3.000 3.000
// 3 sin(3x+1): 9.000 9.000 9.000
// sin(3x+1)/3: 1.000 1.000 1.000`,
        },
        {
          kind: 'text',
          text: L(
            T`The C++ program evaluates the two answers of $\int\sin x\cos x\,dx$ from the earlier section and prints their difference, which stays at $0.5$.`,
            T`Program C++ menghitung kedua jawaban $\int\sin x\cos x\,dx$ dari bagian sebelumnya dan mencetak selisihnya, yang tetap $0{,}5$.`,
          ),
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('Two substitutions, one constant', 'Dua substitusi, satu konstanta'),
          code: `#include <cstdio>
#include <cmath>
using namespace std;

int main() {
    for (int i = 1; i <= 3; i++) {
        double x = i * 0.5;
        double a = sin(x) * sin(x) / 2;     // u = sin x
        double b = -cos(x) * cos(x) / 2;    // u = cos x
        printf("x = %.1f; sin2/2 %.5f; -cos2/2 %.5f; difference %.5f\\n", x, a, b, a - b);
    }
    return 0;
}
/* output:
x = 0.5; sin2/2 0.11492; -cos2/2 -0.38508; difference 0.50000
x = 1.0; sin2/2 0.35404; -cos2/2 -0.14596; difference 0.50000
x = 1.5; sin2/2 0.49750; -cos2/2 -0.00250; difference 0.50000
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('Who invented integration by substitution?', 'Siapa yang menemukan integrasi dengan substitusi?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**No single person did: the method grew with the integral calculus, as Leibniz and Euler used changes of variable as a routine tool.** In 1691 Leibniz solved the differential equation $dy=f(y/x)\,dx$ by substituting $y=vx$ and then separating variables, a change of variable that makes the variables separate.

Leonhard Euler's three-volume Institutiones calculi integralis (1768 to 1770) made integration techniques the first part of a treatise on integral calculus. For Euler, as for Johann Bernoulli, integration was the inverse of differentiation rather than the finding of an area. To integrate expressions with square roots he used substitutions, though not the trigonometric substitutions of today's textbooks, and he often computed the same integral in more than one way, which is the situation of the section on different substitutions above.

The notation helped. Leibniz's differentials let $du=g'(x)\,dx$ be written down and moved as if $du$ and $dx$ were quantities, so that substitution became bookkeeping rather than argument.`,
            T`**Tidak ada satu orang saja: metode ini tumbuh bersama kalkulus integral, ketika Leibniz dan Euler memakai perubahan peubah sebagai alat rutin.** Pada 1691 Leibniz menyelesaikan persamaan diferensial $dy=f(y/x)\,dx$ dengan mensubstitusi $y=vx$ lalu memisahkan peubah, sebuah perubahan peubah yang membuat peubahnya terpisah.

Institutiones calculi integralis tiga jilid karya Leonhard Euler (1768 sampai 1770) menjadikan teknik integrasi bagian pertama sebuah risalah kalkulus integral. Bagi Euler, seperti bagi Johann Bernoulli, integrasi adalah kebalikan penurunan, bukan pencarian luas. Untuk mengintegralkan ungkapan dengan akar kuadrat ia memakai substitusi, meskipun bukan substitusi trigonometri seperti pada buku teks sekarang, dan ia sering menghitung integral yang sama dengan lebih dari satu cara, yang merupakan keadaan pada bagian tentang substitusi yang berbeda di atas.

Notasi membantu. Diferensial Leibniz memungkinkan $du=g'(x)\,dx$ dituliskan dan dipindahkan seakan $du$ dan $dx$ adalah besaran, sehingga substitusi menjadi pembukuan, bukan argumen.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What mistakes do people make with substitution?', 'Kesalahan apa yang sering terjadi pada substitusi?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**These nine slips cause most wrong answers, each shown with the correct statement.**

| Mistake | Correct |
|---|---|
| ❌ $\int2x\cos\left(x^2\right)dx=\int\cos u\,dx$ | Replace $dx$ too: $2x\,dx=du$, so the integral is $\int\cos u\,du$. |
| ❌ $\int x\cos\left(x^2\right)dx=\sin\left(x^2\right)+C$ | $du=2x\,dx$ leaves $x\,dx=\frac12\,du$: the answer is $\frac12\sin\left(x^2\right)+C$. |
| ❌ $\int\cos(3x+1)\,dx=\sin(3x+1)+C$ | $du=3\,dx$, so divide by $3$: $\frac13\sin(3x+1)+C$. |
| ❌ $\int\cos\left(x^2\right)dx=\frac{1}{2x}\sin\left(x^2\right)+C$ | Only a constant may leave the integral, never $x$; this integral has no such answer. |
| ❌ $\int_0^2x\,e^{-x^2}dx=\frac12\int_0^2e^{-u}\,du$ | The limits change with $u=x^2$: $\frac12\int_0^4e^{-u}\,du$. |
| ❌ Stopping at $\sin u+C$ | Put $x$ back, $\sin\left(x^2\right)+C$, or use the new limits and never return. |
| ❌ $\int x^2\sqrt{x^3+1}\,dx=\frac13\int x^2\sqrt u\,du$ | No $x$ may stay: $x^2\,dx=\frac13\,du$ removes it, giving $\frac13\int\sqrt u\,du$. |
| ❌ $\int\tan x\,dx=\ln\vert\cos x\vert+C$ | The sign comes from $du=-\sin x\,dx$: $-\ln\vert\cos x\vert+C$. |
| ❌ Two substitutions gave different answers, so one is wrong | They may differ by a constant, which $+C$ absorbs; differentiate both to check. |`,
            T`**Sembilan kekeliruan ini penyebab sebagian besar jawaban salah, masing-masing dengan pernyataan yang benar.**

| Kesalahan | Yang benar |
|---|---|
| ❌ $\int2x\cos\left(x^2\right)dx=\int\cos u\,dx$ | Ganti $dx$ juga: $2x\,dx=du$, jadi integralnya $\int\cos u\,du$. |
| ❌ $\int x\cos\left(x^2\right)dx=\sin\left(x^2\right)+C$ | $du=2x\,dx$ menyisakan $x\,dx=\frac12\,du$: jawabannya $\frac12\sin\left(x^2\right)+C$. |
| ❌ $\int\cos(3x+1)\,dx=\sin(3x+1)+C$ | $du=3\,dx$, jadi bagi dengan $3$: $\frac13\sin(3x+1)+C$. |
| ❌ $\int\cos\left(x^2\right)dx=\frac{1}{2x}\sin\left(x^2\right)+C$ | Hanya konstanta yang boleh keluar dari integral, tidak pernah $x$; integral ini tidak punya jawaban seperti itu. |
| ❌ $\int_0^2x\,e^{-x^2}dx=\frac12\int_0^2e^{-u}\,du$ | Batasnya berubah dengan $u=x^2$: $\frac12\int_0^4e^{-u}\,du$. |
| ❌ Berhenti di $\sin u+C$ | Kembalikan $x$, $\sin\left(x^2\right)+C$, atau pakai batas baru dan tidak usah kembali. |
| ❌ $\int x^2\sqrt{x^3+1}\,dx=\frac13\int x^2\sqrt u\,du$ | Tidak boleh ada $x$ tersisa: $x^2\,dx=\frac13\,du$ menghilangkannya, memberi $\frac13\int\sqrt u\,du$. |
| ❌ $\int\tan x\,dx=\ln\vert\cos x\vert+C$ | Tandanya berasal dari $du=-\sin x\,dx$: $-\ln\vert\cos x\vert+C$. |
| ❌ Dua substitusi memberi jawaban berbeda, jadi salah satunya keliru | Keduanya boleh berselisih sebuah konstanta, yang diserap $+C$; turunkan keduanya untuk memeriksa. |`,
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
          title: L('New limits', 'Batas baru'),
          step: {
            kind: 'math',
            id: 'p1',
            hints: [L(T`Take $u=x^2+1$, so $du=2x\,dx$. Put $x=0$ and $x=2$ into $u$.`, T`Ambil $u=x^2+1$, jadi $du=2x\,dx$. Masukkan $x=0$ dan $x=2$ ke $u$.`), L(T`The integral becomes $\frac12\int_1^5\frac{du}{u}=\frac12\ln5$.`, T`Integralnya menjadi $\frac12\int_1^5\frac{du}{u}=\frac12\ln5$.`)],
            explain: L(T`With $u=x^2+1$ the limits are $u=1$ and $u=5$, and $\frac12\int_1^5\frac{du}{u}=\frac12\ln5\approx0.8047$.`, T`Dengan $u=x^2+1$ batasnya $u=1$ dan $u=5$, dan $\frac12\int_1^5\frac{du}{u}=\frac12\ln5\approx0{,}8047$.`),
            prompt: L(T`Evaluate $\int_0^2\frac{x}{x^2+1}\,dx$ with $u=x^2+1$. Give the new limits and the value.`, T`Hitung $\int_0^2\frac{x}{x^2+1}\,dx$ dengan $u=x^2+1$. Berikan batas barunya dan nilainya.`),
            given: String.raw`\int_0^2\frac{x}{x^2+1}\,dx,\quad u=x^2+1`,
            blanks: [
              { label: 'u(0) =', answer: 1, tol: 0.001 },
              { label: 'u(2) =', answer: 5, tol: 0.001 },
              { label: 'I =', answer: 0.8047, tol: 0.001 },
            ],
          },
        },
        {
          kind: 'activity',
          title: L('Limits in reverse order', 'Batas dalam urutan terbalik'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`Take $u=\cos x$, so $du=-\sin x\,dx$ and $\sin x\,dx=-du$.`, T`Ambil $u=\cos x$, jadi $du=-\sin x\,dx$ dan $\sin x\,dx=-du$.`), L(T`The integral is $\int_1^0\left(-u^2\right)du=\int_0^1u^2\,du$.`, T`Integralnya $\int_1^0\left(-u^2\right)du=\int_0^1u^2\,du$.`)],
            explain: L(T`$u(0)=1$ and $u\left(\frac\pi2\right)=0$. Then $\int_1^0\left(-u^2\right)du=\left[\frac{u^3}{3}\right]_0^1=\frac13\approx0.3333$.`, T`$u(0)=1$ dan $u\left(\frac\pi2\right)=0$. Lalu $\int_1^0\left(-u^2\right)du=\left[\frac{u^3}{3}\right]_0^1=\frac13\approx0{,}3333$.`),
            prompt: L(T`Evaluate $\int_0^{\pi/2}\sin x\cos^2x\,dx$ with $u=\cos x$. Give $u$ at the two ends and the value.`, T`Hitung $\int_0^{\pi/2}\sin x\cos^2x\,dx$ dengan $u=\cos x$. Berikan $u$ di kedua ujung dan nilainya.`),
            given: String.raw`\int_0^{\pi/2}\sin x\cos^2x\,dx,\quad u=\cos x`,
            blanks: [
              { label: 'u(0) =', answer: 1, tol: 0.001 },
              { label: 'u(π/2) =', answer: 0, tol: 0.001 },
              { label: 'I =', answer: 0.3333, tol: 0.001 },
            ],
          },
        },
        {
          kind: 'activity',
          title: L('A leftover x', 'Sisa x'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`Take $u=x+1$, so $du=dx$ and $x=u-1$. The limits are $1$ and $4$.`, T`Ambil $u=x+1$, jadi $du=dx$ dan $x=u-1$. Batasnya $1$ dan $4$.`), L(T`$\int_1^4(u-1)\sqrt u\,du=\left[\frac25u^{5/2}-\frac23u^{3/2}\right]_1^4$.`, T`$\int_1^4(u-1)\sqrt u\,du=\left[\frac25u^{5/2}-\frac23u^{3/2}\right]_1^4$.`)],
            explain: L(T`At $u=4$ the bracket is $\frac{64}{5}-\frac{16}{3}=\frac{112}{15}$, and at $u=1$ it is $\frac25-\frac23=-\frac{4}{15}$. The difference is $\frac{116}{15}\approx7.7333$.`, T`Di $u=4$ kurung siku bernilai $\frac{64}{5}-\frac{16}{3}=\frac{112}{15}$, dan di $u=1$ bernilai $\frac25-\frac23=-\frac{4}{15}$. Selisihnya $\frac{116}{15}\approx7{,}7333$.`),
            prompt: L(T`Evaluate $\int_0^3x\sqrt{x+1}\,dx$ with $u=x+1$.`, T`Hitung $\int_0^3x\sqrt{x+1}\,dx$ dengan $u=x+1$.`),
            given: String.raw`\int_0^3x\sqrt{x+1}\,dx`,
            blanks: [{ label: 'I =', answer: 7.7333, tol: 0.001 }],
          },
        },
        {
          kind: 'activity',
          title: L('A trigonometric inside', 'Bagian dalam trigonometri'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`Take $u=\sin x$, so $du=\cos x\,dx$. Then $1+\sin^2x$ becomes $1+u^2$.`, T`Ambil $u=\sin x$, jadi $du=\cos x\,dx$. Maka $1+\sin^2x$ menjadi $1+u^2$.`), L(T`The integral is $\int_0^1\frac{du}{1+u^2}$, an arctangent.`, T`Integralnya $\int_0^1\frac{du}{1+u^2}$, sebuah arkus tangen.`)],
            explain: L(T`$u(0)=0$ and $u\left(\frac\pi2\right)=1$, and $\int_0^1\frac{du}{1+u^2}=\arctan1=\frac\pi4\approx0.7854$.`, T`$u(0)=0$ dan $u\left(\frac\pi2\right)=1$, dan $\int_0^1\frac{du}{1+u^2}=\arctan1=\frac\pi4\approx0{,}7854$.`),
            prompt: L(T`Evaluate $\int_0^{\pi/2}\frac{\cos x}{1+\sin^2x}\,dx$ with $u=\sin x$. Give the upper limit in $u$ and the value.`, T`Hitung $\int_0^{\pi/2}\frac{\cos x}{1+\sin^2x}\,dx$ dengan $u=\sin x$. Berikan batas atas dalam $u$ dan nilainya.`),
            given: String.raw`\int_0^{\pi/2}\frac{\cos x}{1+\sin^2x}\,dx`,
            blanks: [
              { label: 'u(π/2) =', answer: 1, tol: 0.001 },
              { label: 'I =', answer: 0.7854, tol: 0.001 },
            ],
          },
        },
        {
          kind: 'activity',
          title: L('Water from a pump', 'Air dari sebuah pompa'),
          step: {
            kind: 'math',
            id: 'p5',
            hints: [L(T`The total is the integral of the rate. Take $u=t^2+9$, so $du=2t\,dt$.`, T`Totalnya adalah integral lajunya. Ambil $u=t^2+9$, jadi $du=2t\,dt$.`), L(T`The limits are $9$ and $25$, and the integral is $\int_9^{25}\sqrt u\,du$.`, T`Batasnya $9$ dan $25$, dan integralnya $\int_9^{25}\sqrt u\,du$.`)],
            explain: L(T`$\int_9^{25}\sqrt u\,du=\frac23\left(25^{3/2}-9^{3/2}\right)=\frac23(125-27)=\frac{196}{3}\approx65.33$ liters.`, T`$\int_9^{25}\sqrt u\,du=\frac23\left(25^{3/2}-9^{3/2}\right)=\frac23(125-27)=\frac{196}{3}\approx65{,}33$ liter.`),
            prompt: L(T`A pump delivers water at the rate $r(t)=2t\sqrt{t^2+9}$ liters per minute. How many liters does it deliver during the first $4$ minutes?`, T`Sebuah pompa mengalirkan air dengan laju $r(t)=2t\sqrt{t^2+9}$ liter per menit. Berapa liter yang dialirkannya selama $4$ menit pertama?`),
            given: String.raw`r(t)=2t\sqrt{t^2+9}`,
            blanks: [{ label: 'V =', answer: 65.33, tol: 0.01 }],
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
              L(T`After the substitution, no $x$ may remain in the integrand.`, T`Setelah substitusi, tidak boleh ada $x$ tersisa dalam integran.`),
              L(T`In $\int_0^2x\,e^{-x^2}dx$ with $u=x^2$, the $u$ integral still runs from $0$ to $2$.`, T`Pada $\int_0^2x\,e^{-x^2}dx$ dengan $u=x^2$, integral dalam $u$ masih berjalan dari $0$ sampai $2$.`),
              L(T`Two correct substitutions can give answers that differ by a constant.`, T`Dua substitusi yang benar dapat memberi jawaban yang berselisih sebuah konstanta.`),
              L(T`$\int\cos\left(x^2\right)dx=\frac{1}{2x}\sin\left(x^2\right)+C$, because $du=2x\,dx$ lets you divide by $2x$.`, T`$\int\cos\left(x^2\right)dx=\frac{1}{2x}\sin\left(x^2\right)+C$, karena $du=2x\,dx$ memungkinkan membagi dengan $2x$.`),
              L(T`Substitution can produce new limits where the upper one is smaller than the lower one.`, T`Substitusi dapat menghasilkan batas baru yang batas atasnya lebih kecil dari batas bawahnya.`),
            ],
            answer: [true, false, true, false, true],
            explain: L(
              T`A leftover $x$ means the substitution has not finished. The limits become $g(0)=0$ and $g(2)=4$. The two answers differ by a constant that $+C$ absorbs. $x$ is not a constant, so it cannot be divided out of the integral. With $u=\cos x$ on $[0,\frac\pi2]$ the limits are $1$ and $0$.`,
              T`Sisa $x$ berarti substitusinya belum selesai. Batasnya menjadi $g(0)=0$ dan $g(2)=4$. Kedua jawaban berselisih konstanta yang diserap $+C$. $x$ bukan konstanta, sehingga tidak dapat dibagi keluar dari integral. Dengan $u=\cos x$ pada $[0,\frac\pi2]$ batasnya $1$ dan $0$.`,
            ),
            hint: L(T`Ask for each one what $u$ replaces and which quantities change with it: the integrand, $dx$ and the limits.`, T`Tanyakan untuk tiap pernyataan apa yang digantikan $u$ dan besaran mana yang ikut berubah: integran, $dx$, dan batas.`),
          },
        },
        {
          kind: 'activity',
          title: L('Which u?', 'Yang mana u?'),
          step: {
            kind: 'quiz',
            id: 'p7',
            prompt: L(T`Which substitution turns $\int\frac{e^{\sqrt x}}{\sqrt x}\,dx$ into a simple integral?`, T`Substitusi mana yang mengubah $\int\frac{e^{\sqrt x}}{\sqrt x}\,dx$ menjadi integral sederhana?`),
            options: [
              L(T`$u=\sqrt x$`, T`$u=\sqrt x$`),
              L(T`$u=x$`, T`$u=x$`),
              L(T`$u=\frac{1}{\sqrt x}$`, T`$u=\frac{1}{\sqrt x}$`),
              L(T`$u=e^{x}$`, T`$u=e^{x}$`),
            ],
            answer: 0,
            explain: L(T`With $u=\sqrt x$, $du=\frac{dx}{2\sqrt x}$, so the integral is $2\int e^u\,du=2e^{\sqrt x}+C$.`, T`Dengan $u=\sqrt x$, $du=\frac{dx}{2\sqrt x}$, sehingga integralnya $2\int e^u\,du=2e^{\sqrt x}+C$.`),
            hint: L(T`Look for an inside function whose derivative is the other factor, up to a constant.`, T`Cari fungsi dalam yang turunannya adalah faktor yang lain, sampai sebuah konstanta.`),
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
            T`**Substitution replaces a composite integral by a simpler one in a new variable: choose $u$, replace $du$, integrate, and return to $x$ or use the new limits.**

| Idea | Formula | Remember |
|---|---|---|
| substitution rule | $\int f(g(x))\,g'(x)\,dx=\int f(u)\,du$ | the chain rule backward |
| differential | $du=g'(x)\,dx$ | replace $dx$ as well |
| choosing $u$ | the inside of a composite | no $x$ may remain |
| a constant is missing | $x^2\,dx=\frac13\,du$ | constants leave, $x$ does not |
| definite integral | $\int_{g(a)}^{g(b)}f(u)\,du$ | change the limits |
| two substitutions | answers differ by a constant | $+C$ absorbs it |
| check | differentiate the answer | slope ÷ integrand shows the missing factor |

The next step with integrals is to use them for [areas between curves](article:area-between-curves), where a difference of two functions is integrated.`,
            T`**Substitusi mengganti integral komposit dengan yang lebih sederhana dalam peubah baru: pilih $u$, ganti $du$, integralkan, lalu kembali ke $x$ atau pakai batas baru.**

| Gagasan | Rumus | Ingat |
|---|---|---|
| aturan substitusi | $\int f(g(x))\,g'(x)\,dx=\int f(u)\,du$ | aturan rantai terbalik |
| diferensial | $du=g'(x)\,dx$ | ganti $dx$ juga |
| memilih $u$ | bagian dalam fungsi komposit | tidak boleh ada $x$ tersisa |
| konstanta kurang | $x^2\,dx=\frac13\,du$ | konstanta boleh keluar, $x$ tidak |
| integral tentu | $\int_{g(a)}^{g(b)}f(u)\,du$ | ubah batasnya |
| dua substitusi | jawaban berselisih konstanta | $+C$ menyerapnya |
| pemeriksaan | turunkan jawabannya | kemiringan ÷ integran menunjukkan faktor yang hilang |

Langkah berikutnya dengan integral adalah memakainya untuk [luas di antara kurva](article:area-between-curves), tempat selisih dua fungsi diintegralkan.`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Substitution', 'Substitusi'), definition: L('Replacing a function of x by a new variable u so that an integral becomes simpler.', 'Mengganti sebuah fungsi dari x dengan peubah baru u sehingga integral menjadi lebih sederhana.') },
    { term: L('Change of variable', 'Perubahan peubah'), definition: L('Another name for substitution: the integral is rewritten in terms of u, including dx and, for definite integrals, the limits.', 'Nama lain untuk substitusi: integral ditulis ulang dalam u, termasuk dx dan, untuk integral tentu, batasnya.') },
    { term: L('Inside function', 'Fungsi dalam'), definition: L('The function g(x) inside a composite f(g(x)), which is the usual choice for u.', 'Fungsi g(x) di dalam komposit f(g(x)), yang biasanya dipilih sebagai u.') },
    { term: L('Differential du', 'Diferensial du'), definition: L('The expression g prime of x times dx, which replaces that factor of the integrand when u = g(x).', 'Ungkapan g aksen x kali dx, yang menggantikan faktor itu dalam integran ketika u = g(x).') },
    { term: L('Back-substitution', 'Substitusi balik'), definition: L('Replacing u by g(x) in an antiderivative so that the answer is again in terms of x.', 'Mengganti u dengan g(x) pada antiturunan sehingga jawaban kembali dalam x.') },
    { term: L('New limits', 'Batas baru'), definition: L('For a definite integral, the values g(a) and g(b) of u at the original limits.', 'Pada integral tentu, nilai g(a) dan g(b) dari u di batas-batas semula.') },
    { term: L('Composite function', 'Fungsi komposit'), definition: L('A function made by applying one function to the result of another, such as the cosine of x squared.', 'Fungsi yang dibuat dengan menerapkan satu fungsi pada hasil fungsi lain, seperti kosinus dari x kuadrat.') },
    { term: L('Integrand', 'Integran'), definition: L('The expression being integrated, the function between the integral sign and dx.', 'Ungkapan yang diintegralkan, yaitu fungsi di antara tanda integral dan dx.') },
  ],

  howTo: [
    {
      name: L('How to integrate by substitution', 'Cara mengintegralkan dengan substitusi'),
      description: L('Five steps turn a composite integral into a simpler one in u and back.', 'Lima langkah mengubah integral komposit menjadi yang lebih sederhana dalam u lalu kembali.'),
      steps: [
        { name: L('Spot the inside function', 'Temukan fungsi dalam'), text: L('Look for a function inside another function, with its derivative, up to a constant, standing as another factor.', 'Cari sebuah fungsi di dalam fungsi lain, dengan turunannya, sampai sebuah konstanta, berdiri sebagai faktor lain.') },
        { name: L('Set u and find du', 'Tetapkan u dan cari du'), text: L('Write u equal to that inside function and differentiate it to get du in terms of dx.', 'Tulis u sama dengan fungsi dalam itu dan turunkan untuk mendapat du dalam dx.') },
        { name: L('Rewrite everything in u', 'Tulis ulang semuanya dalam u'), text: L('Replace the inside function and the factor that du covers; if any x remains, the choice has failed.', 'Ganti fungsi dalam dan faktor yang dicakup du; jika masih ada x, pilihannya gagal.') },
        { name: L('Integrate in u', 'Integralkan dalam u'), text: L('Use the table of antiderivatives, moving constant factors outside the integral; for a definite integral, change the limits.', 'Pakai tabel antiturunan, memindahkan faktor konstan ke luar integral; untuk integral tentu, ubah batasnya.') },
        { name: L('Return to x and check', 'Kembali ke x dan periksa'), text: L('Replace u by the inside function, then differentiate the answer to confirm that it gives the original integrand.', 'Ganti u dengan fungsi dalam, lalu turunkan jawabannya untuk memastikan hasilnya integran semula.') },
      ],
    },
  ],

  faq: [
    {
      q: L('Why must the derivative of the inside function be in the integrand?', 'Mengapa turunan fungsi dalam harus ada dalam integran?'),
      a: L(
        'Because substitution is the chain rule backward, and the chain rule always produces the derivative of the inside as a factor. Without that factor, replacing the inside by u leaves a stray x in the integral, and the integral is not simplified.',
        'Karena substitusi adalah aturan rantai terbalik, dan aturan rantai selalu menghasilkan turunan fungsi dalam sebagai faktor. Tanpa faktor itu, mengganti fungsi dalam dengan u menyisakan x yang tertinggal dalam integral, dan integralnya tidak menjadi sederhana.',
      ),
    },
    {
      q: L('Is du the same as dx?', 'Apakah du sama dengan dx?'),
      a: L(
        'No. They are related by du = g prime of x times dx, so du is dx scaled by the slope of the substitution. That is why a factor in the integrand can be traded for du, and why a constant factor can be moved out when it is missing.',
        'Tidak. Keduanya berhubungan lewat du = g aksen x kali dx, jadi du adalah dx yang diskalakan oleh kemiringan substitusi. Itu sebabnya sebuah faktor dalam integran dapat ditukar dengan du, dan faktor konstan yang kurang dapat dipindahkan keluar.',
      ),
    },
    {
      q: L('Do I have to change the limits of a definite integral?', 'Haruskah batas integral tentu diubah?'),
      a: L(
        'You have two choices. Change the limits to g of a and g of b and finish in u, or find the antiderivative in x, return to x, and use the old limits. Mixing them, with u in the integrand and the old limits, is the mistake.',
        'Kamu punya dua pilihan. Ubah batas menjadi g(a) dan g(b) lalu selesaikan dalam u, atau cari antiturunan dalam x, kembali ke x, dan pakai batas lama. Mencampurnya, dengan u dalam integran dan batas lama, adalah kekeliruannya.',
      ),
    },
    {
      q: L('What should I do if my first choice of u does not work?', 'Apa yang harus dilakukan jika pilihan u pertama tidak berhasil?'),
      a: L(
        'Try another inside function, such as the base of a power or the exponent of e. If a stray x remains, try to solve u = g(x) for x and replace it. If nothing removes x, the integral needs another technique.',
        'Coba fungsi dalam yang lain, seperti alas sebuah pangkat atau eksponen dari e. Bila masih ada x, coba selesaikan u = g(x) untuk x dan gantikan. Jika tidak ada yang menghilangkan x, integral itu memerlukan teknik lain.',
      ),
    },
    {
      q: L('How is substitution connected to the chain rule?', 'Bagaimana substitusi berhubungan dengan aturan rantai?'),
      a: L(
        'The derivative of a composite F of g of x is F prime of g of x times g prime of x. Substitution reads this formula from right to left: an integrand of that form has the antiderivative F of g of x.',
        'Turunan komposit F(g(x)) adalah F aksen (g(x)) kali g aksen x. Substitusi membaca rumus ini dari kanan ke kiri: integran berbentuk itu mempunyai antiturunan F(g(x)).',
      ),
    },
    {
      q: L('Can substitution be used on any integral with a composite function?', 'Bisakah substitusi dipakai pada setiap integral dengan fungsi komposit?'),
      a: L(
        'No. It also needs the matching derivative factor. The integral of cosine of x squared contains a composite function but no factor of 2x, so substitution does not apply, and the integral has no formula in the usual functions.',
        'Tidak. Ia juga memerlukan faktor turunan yang cocok. Integral kosinus dari x kuadrat memuat fungsi komposit tetapi tidak ada faktor 2x, sehingga substitusi tidak berlaku, dan integral itu tidak punya rumus dalam fungsi-fungsi biasa.',
      ),
    },
  ],

  references: [
    { title: "Thomas' Calculus: Early Transcendentals in SI Units (15th ed.), Section 5.5: Indefinite Integrals and the Substitution Method", author: 'Joel Hass, Christopher Heil, Maurice D. Weir et al.', year: 2023, source: 'Pearson' },
    { title: 'Calculus Volume 1, Section 5.5: Substitution', author: 'Gilbert Strang, Edwin Herman et al.', year: 2016, source: 'openstax.org' },
    { title: 'A History of Mathematics: An Introduction (3rd ed.), Sections 17.1 and 17.3', author: 'Victor J. Katz', year: 2008, source: 'Pearson' },
    { title: 'A History of Mathematics (3rd ed.), chapter on Euler and the calculus', author: 'Carl B. Boyer, Uta C. Merzbach', year: 2011, source: 'Wiley' },
  ],

  related: ['the-chain-rule', 'antiderivatives', 'fundamental-theorem-of-calculus', 'definite-integral'],
}
