import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './quadratic-equations.meta'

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
    T`**A quadratic equation is an equation of the form $ax^2+bx+c=0$ with $a\ne0$. It has at most two solutions, called roots, found by factoring, by completing the square, or by the quadratic formula $x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}$.** The discriminant $D=b^2-4ac$ tells in advance whether there are two real roots, one double root or none, and the graph of $y=ax^2+bx+c$ is a parabola that crosses the $x$-axis at the roots.`,
    T`**Persamaan kuadrat adalah persamaan berbentuk $ax^2+bx+c=0$ dengan $a\ne0$. Persamaan ini memiliki paling banyak dua penyelesaian, yang disebut akar, dan dapat dicari dengan pemfaktoran, dengan melengkapkan kuadrat, atau dengan rumus abc $x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}$.** Diskriminan $D=b^2-4ac$ memberi tahu lebih dulu apakah ada dua akar real, satu akar kembar, atau tidak ada, dan grafik $y=ax^2+bx+c$ adalah parabola yang memotong sumbu $x$ di akar-akarnya.`,
  ),

  keyPoints: [
    L(
      T`Bring every term to one side first: $ax^2+bx+c=0$, with $a\ne0$, is the standard form.`,
      T`Pindahkan semua suku ke satu ruas lebih dulu: $ax^2+bx+c=0$, dengan $a\ne0$, adalah bentuk baku.`,
    ),
    L(
      T`Factoring uses the zero product property: if $(x-2)(x-3)=0$, then $x=2$ or $x=3$.`,
      T`Pemfaktoran memakai sifat hasil kali nol: jika $(x-2)(x-3)=0$, maka $x=2$ atau $x=3$.`,
    ),
    L(
      T`Completing the square turns any quadratic into $(x+p)^2=q$, and doing it once with letters gives the quadratic formula.`,
      T`Melengkapkan kuadrat mengubah persamaan kuadrat apa pun menjadi $(x+p)^2=q$, dan melakukannya sekali dengan huruf menghasilkan rumus abc.`,
    ),
    L(
      T`The discriminant $D=b^2-4ac$ decides: two real roots when $D>0$, one double root when $D=0$, no real root when $D<0$.`,
      T`Diskriminan $D=b^2-4ac$ menentukan: dua akar real bila $D>0$, satu akar kembar bila $D=0$, tidak ada akar real bila $D<0$.`,
    ),
    L(
      T`The parabola $y=ax^2+bx+c$ has its vertex at $\left(-\frac{b}{2a},\ -\frac{D}{4a}\right)$ and crosses the $x$-axis at the roots.`,
      T`Parabola $y=ax^2+bx+c$ memiliki titik puncak di $\left(-\frac{b}{2a},\ -\frac{D}{4a}\right)$ dan memotong sumbu $x$ di akar-akarnya.`,
    ),
    L(
      T`The roots add up to $-\frac ba$ and multiply to $\frac ca$, which builds new equations without solving the old one.`,
      T`Jumlah akar-akarnya $-\frac ba$ dan hasil kalinya $\frac ca$, sehingga persamaan baru dapat disusun tanpa menyelesaikan persamaan lama.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- what */
    {
      id: 'what-is-a-quadratic-equation',
      heading: L('What is a quadratic equation?', 'Apa itu persamaan kuadrat?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A quadratic equation in $x$ is an equation that can be written as**
$$ax^2+bx+c=0,\quad a\ne0,$$
**where $a$, $b$ and $c$ are numbers, the coefficients. The highest power of $x$ is $2$; the word comes from the Latin quadratus, a square.** If $a=0$ the $x^2$ term disappears and what is left is a linear equation, with one solution at most.

A **root** (or solution) is a number that makes the equation true. For $x^2-5x+6=0$, try $x=2$: $4-10+6=0$, so $2$ is a root; so is $3$, and there are no others. A quadratic equation has at most two roots.

**The standard form first.** Move every term to one side and collect [like terms](article:algebraic-expressions#like-terms):

| Equation | Standard form | $a$ | $b$ | $c$ |
|---|---|---|---|---|
| $x^2=5x$ | $x^2-5x=0$ | $1$ | $-5$ | $0$ |
| $3x^2=12$ | $3x^2-12=0$ | $3$ | $0$ | $-12$ |
| $x(x+3)=40$ | $x^2+3x-40=0$ | $1$ | $3$ | $-40$ |
| $(x-1)^2=2x$ | $x^2-4x+1=0$ | $1$ | $-4$ | $1$ |
| $5-x^2=4x$ | $-x^2-4x+5=0$ | $-1$ | $-4$ | $5$ |

The last one can be multiplied by $-1$ to give $x^2+4x-5=0$, with the same roots; a positive $a$ is usually easier to work with.

**Three methods** solve quadratic equations: factoring, completing the square and the quadratic formula. The next three sections show them on the same kind of examples; the last two work for every quadratic equation. Pick an equation below and switch between the methods to see that they agree.`,
            T`**Persamaan kuadrat dalam $x$ adalah persamaan yang dapat ditulis sebagai**
$$ax^2+bx+c=0,\quad a\ne0,$$
**dengan $a$, $b$, dan $c$ bilangan, yaitu koefisien. Pangkat tertinggi $x$ adalah $2$; kata kuadrat berasal dari bahasa Latin quadratus, persegi.** Bila $a=0$, suku $x^2$ hilang dan yang tersisa adalah persamaan linear, yang penyelesaiannya paling banyak satu.

**Akar** (atau penyelesaian) adalah bilangan yang membuat persamaan itu benar. Untuk $x^2-5x+6=0$, coba $x=2$: $4-10+6=0$, jadi $2$ adalah akar; begitu juga $3$, dan tidak ada yang lain. Persamaan kuadrat memiliki paling banyak dua akar.

**Bentuk baku lebih dulu.** Pindahkan semua suku ke satu ruas dan kumpulkan [suku-suku sejenis](article:algebraic-expressions#like-terms):

| Persamaan | Bentuk baku | $a$ | $b$ | $c$ |
|---|---|---|---|---|
| $x^2=5x$ | $x^2-5x=0$ | $1$ | $-5$ | $0$ |
| $3x^2=12$ | $3x^2-12=0$ | $3$ | $0$ | $-12$ |
| $x(x+3)=40$ | $x^2+3x-40=0$ | $1$ | $3$ | $-40$ |
| $(x-1)^2=2x$ | $x^2-4x+1=0$ | $1$ | $-4$ | $1$ |
| $5-x^2=4x$ | $-x^2-4x+5=0$ | $-1$ | $-4$ | $5$ |

Persamaan terakhir dapat dikalikan $-1$ menjadi $x^2+4x-5=0$, dengan akar yang sama; $a$ yang positif biasanya lebih mudah dikerjakan.

**Tiga metode** menyelesaikan persamaan kuadrat: pemfaktoran, melengkapkan kuadrat, dan rumus abc. Tiga bagian berikutnya menunjukkannya pada contoh-contoh sejenis; dua yang terakhir berlaku untuk setiap persamaan kuadrat. Pilih sebuah persamaan di bawah dan berpindahlah antarmetode untuk melihat bahwa hasilnya sama.`,
          ),
        },
        { kind: 'widget', name: 'qdsolve' },
      ],
    },

    /* ----------------------------------------------------------------------------- factoring */
    {
      id: 'solve-by-factoring',
      heading: L('How do you solve a quadratic equation by factoring?', 'Bagaimana menyelesaikan persamaan kuadrat dengan pemfaktoran?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Write the equation as $ax^2+bx+c=0$, factor the left side into two brackets, and set each bracket equal to $0$. This works because of the zero product property: a product is $0$ only when one of its factors is $0$.**

**Example 1.** $x^2-5x+6=0$. Two numbers that multiply to $6$ and add up to $-5$ are $-2$ and $-3$, so
$$(x-2)(x-3)=0,$$
and $x-2=0$ or $x-3=0$: $x=2$ or $x=3$.

**Example 2, no constant term.** $x^2-5x=0$ gives $x(x-5)=0$, so $x=0$ or $x=5$. Dividing both sides by $x$ would lose the root $0$.

**Example 3, a difference of squares.** $x^2-9=0$ gives $(x+3)(x-3)=0$, so $x=-3$ or $x=3$. The same answer comes from $x^2=9$, as long as both square roots are kept.

**Example 4, $a\ne1$.** $2x^2-3x-2=0$. Look for two numbers that multiply to $a\cdot c=-4$ and add up to $-3$: $-4$ and $1$. Split the middle term and group:
$$2x^2-4x+x-2=2x(x-2)+(x-2)$$
$$=(2x+1)(x-2),$$
so $x=-\frac12$ or $x=2$.

The ways of finding the brackets, including the $a\cdot c$ method, are in [factoring an algebraic expression](article:algebraic-expressions#factor). **Factoring with whole numbers works only when $b^2-4ac$ is a perfect square**; $x^2-4x+1=0$, for example, has no such factors, and the next two methods handle it.

**Check a root by putting it back.** For $x=-\frac12$ in $2x^2-3x-2$: $\frac12+\frac32-2=0$.`,
            T`**Tulis persamaannya sebagai $ax^2+bx+c=0$, faktorkan ruas kiri menjadi dua kurung, lalu samakan setiap kurung dengan $0$. Cara ini berhasil karena sifat hasil kali nol: hasil kali bernilai $0$ hanya jika salah satu faktornya $0$.**

**Contoh 1.** $x^2-5x+6=0$. Dua bilangan yang hasil kalinya $6$ dan jumlahnya $-5$ adalah $-2$ dan $-3$, sehingga
$$(x-2)(x-3)=0,$$
dan $x-2=0$ atau $x-3=0$: $x=2$ atau $x=3$.

**Contoh 2, tanpa suku tetap.** $x^2-5x=0$ memberi $x(x-5)=0$, sehingga $x=0$ atau $x=5$. Membagi kedua ruas dengan $x$ akan menghilangkan akar $0$.

**Contoh 3, selisih dua kuadrat.** $x^2-9=0$ memberi $(x+3)(x-3)=0$, sehingga $x=-3$ atau $x=3$. Jawaban yang sama diperoleh dari $x^2=9$, asalkan kedua akar kuadratnya dipakai.

**Contoh 4, $a\ne1$.** $2x^2-3x-2=0$. Cari dua bilangan yang hasil kalinya $a\cdot c=-4$ dan jumlahnya $-3$: $-4$ dan $1$. Pecah suku tengahnya lalu kelompokkan:
$$2x^2-4x+x-2=2x(x-2)+(x-2)$$
$$=(2x+1)(x-2),$$
sehingga $x=-\frac12$ atau $x=2$.

Cara-cara mencari kurungnya, termasuk metode $a\cdot c$, ada di [memfaktorkan bentuk aljabar](article:algebraic-expressions#factor). **Pemfaktoran dengan bilangan bulat hanya berhasil bila $b^2-4ac$ kuadrat sempurna**; $x^2-4x+1=0$, misalnya, tidak memiliki faktor seperti itu, dan dua metode berikutnya menanganinya.

**Periksa akar dengan memasukkannya kembali.** Untuk $x=-\frac12$ pada $2x^2-3x-2$: $\frac12+\frac32-2=0$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- completing the square */
    {
      id: 'completing-the-square',
      heading: L('How does completing the square work?', 'Bagaimana cara kerja melengkapkan kuadrat?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Move the constant to the right, add the square of half the coefficient of $x$ to both sides, and the left side becomes a perfect square $(x+p)^2$. Then take the square root of both sides, keeping $\pm$.** It works for every quadratic, including those that do not factor.

**Example 1.** $x^2+6x+5=0$. Half of $6$ is $3$, and $3^2=9$:
$$x^2+6x=-5$$
$$x^2+6x+9=4$$
$$(x+3)^2=4$$
so $x+3=2$ or $x+3=-2$: $x=-1$ or $x=-5$.

**Example 2, $a\ne1$.** $2x^2-8x+3=0$. Divide by $2$ first, then complete the square with half of $-4$:
$$x^2-4x=-\frac32$$
$$(x-2)^2=-\frac32+4=\frac52$$
so $x=2\pm\sqrt{\frac52}=2\pm\frac{\sqrt{10}}{2}$, about $3.58$ and $0.42$. The square roots are simplified as in [simplifying radicals](article:exponents-and-radicals#simplify-radicals).

**Why it is called completing the square.** Draw $x^2+10x$ as a square of side $x$ and two strips of $x$ by $5$. The picture is a big square with one corner missing, a $5$ by $5$ square. Adding $25$ completes it into a square of side $x+5$. This is al-Khwarizmi’s own example, about the year $820$: $x^2+10x=39$ becomes $(x+5)^2=64$, so $x+5=8$ and $x=3$. A length cannot be negative, so he kept only $3$; the equation also has the root $-13$.

The same steps also rewrite the expression itself: $x^2+6x+5=(x+3)^2-4$. This vertex form shows the lowest point of the parabola, as the graph section below explains.`,
            T`**Pindahkan konstanta ke ruas kanan, tambahkan kuadrat dari setengah koefisien $x$ ke kedua ruas, maka ruas kiri menjadi kuadrat sempurna $(x+p)^2$. Lalu tarik akar kuadrat kedua ruas, dengan tetap memakai $\pm$.** Cara ini berhasil untuk setiap persamaan kuadrat, termasuk yang tidak dapat difaktorkan.

**Contoh 1.** $x^2+6x+5=0$. Setengah dari $6$ adalah $3$, dan $3^2=9$:
$$x^2+6x=-5$$
$$x^2+6x+9=4$$
$$(x+3)^2=4$$
sehingga $x+3=2$ atau $x+3=-2$: $x=-1$ atau $x=-5$.

**Contoh 2, $a\ne1$.** $2x^2-8x+3=0$. Bagi dengan $2$ lebih dulu, lalu lengkapkan kuadrat dengan setengah dari $-4$:
$$x^2-4x=-\frac32$$
$$(x-2)^2=-\frac32+4=\frac52$$
sehingga $x=2\pm\sqrt{\frac52}=2\pm\frac{\sqrt{10}}{2}$, kira-kira $3{,}58$ dan $0{,}42$. Akar kuadratnya disederhanakan seperti pada [menyederhanakan bentuk akar](article:exponents-and-radicals#simplify-radicals).

**Mengapa disebut melengkapkan kuadrat.** Gambarlah $x^2+10x$ sebagai persegi bersisi $x$ dan dua lajur berukuran $x$ kali $5$. Gambarnya adalah persegi besar yang kehilangan satu pojok, yaitu persegi $5$ kali $5$. Menambahkan $25$ melengkapinya menjadi persegi bersisi $x+5$. Inilah contoh al-Khwarizmi sendiri, sekitar tahun $820$: $x^2+10x=39$ menjadi $(x+5)^2=64$, sehingga $x+5=8$ dan $x=3$. Panjang tidak mungkin negatif, sehingga ia hanya menyimpan $3$; persamaannya juga memiliki akar $-13$.

Langkah yang sama juga menulis ulang bentuknya sendiri: $x^2+6x+5=(x+3)^2-4$. Bentuk puncak ini menunjukkan titik terendah parabola, seperti dijelaskan di bagian grafik di bawah.`,
          ),
        },
        { kind: 'widget', name: 'qdsquare' },
      ],
    },

    /* ----------------------------------------------------------------------------- formula */
    {
      id: 'quadratic-formula',
      heading: L('What is the quadratic formula and where does it come from?', 'Apa itu rumus abc dan dari mana asalnya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The roots of $ax^2+bx+c=0$ are**
$$x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}.$$
**The formula is completing the square done once, with letters instead of numbers, so it works for every quadratic equation.** In Indonesia it is called the rumus abc.

**The derivation.** Divide by $a$ and move the constant:
$$x^2+\frac bax=-\frac ca$$
Add the square of half of $\frac ba$, which is $\frac{b^2}{4a^2}$:
$$\left(x+\frac{b}{2a}\right)^2=\frac{b^2-4ac}{4a^2}$$
Take the square root of both sides; the root of $4a^2$ is $2a$ (the $\pm$ covers its sign):
$$x+\frac{b}{2a}=\pm\frac{\sqrt{b^2-4ac}}{2a}$$
and subtract $\frac{b}{2a}$.

**Example.** $2x^2+3x-1=0$, so $a=2$, $b=3$, $c=-1$:
$$b^2-4ac=9+8=17$$
$$x=\frac{-3\pm\sqrt{17}}{4}$$
about $0.28$ and $-1.78$. The left side does not factor with whole numbers, because $17$ is not a perfect square.

**Which method to use.**
| The equation | Fastest method |
|---|---|
| no $x$ term: $3x^2-12=0$ | isolate $x^2$, then $\pm$: $x=\pm2$ |
| no constant: $x^2-5x=0$ | take out $x$: $x(x-5)=0$ |
| small whole numbers that factor | factoring |
| $a=1$ and $b$ even | completing the square |
| anything else | the quadratic formula |

Watch the signs: $-b$ is the opposite of $b$, so for $b=-4$ the top starts with $+4$, and the whole top is divided by $2a$, not only the square root.`,
            T`**Akar-akar $ax^2+bx+c=0$ adalah**
$$x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}.$$
**Rumus ini adalah melengkapkan kuadrat yang dikerjakan sekali, dengan huruf sebagai ganti bilangan, sehingga berlaku untuk setiap persamaan kuadrat.** Di Indonesia rumus ini disebut rumus abc.

**Penurunan rumus abc.** Bagi dengan $a$ dan pindahkan konstantanya:
$$x^2+\frac bax=-\frac ca$$
Tambahkan kuadrat dari setengah $\frac ba$, yaitu $\frac{b^2}{4a^2}$:
$$\left(x+\frac{b}{2a}\right)^2=\frac{b^2-4ac}{4a^2}$$
Tarik akar kuadrat kedua ruas; akar dari $4a^2$ adalah $2a$ (tanda $\pm$ mencakup tandanya):
$$x+\frac{b}{2a}=\pm\frac{\sqrt{b^2-4ac}}{2a}$$
lalu kurangkan $\frac{b}{2a}$.

**Contoh.** $2x^2+3x-1=0$, jadi $a=2$, $b=3$, $c=-1$:
$$b^2-4ac=9+8=17$$
$$x=\frac{-3\pm\sqrt{17}}{4}$$
kira-kira $0{,}28$ dan $-1{,}78$. Ruas kirinya tidak dapat difaktorkan dengan bilangan bulat, karena $17$ bukan kuadrat sempurna.

**Metode mana yang dipakai.**
| Persamaannya | Metode tercepat |
|---|---|
| tanpa suku $x$: $3x^2-12=0$ | sendirikan $x^2$, lalu $\pm$: $x=\pm2$ |
| tanpa konstanta: $x^2-5x=0$ | keluarkan $x$: $x(x-5)=0$ |
| bilangan bulat kecil yang dapat difaktorkan | pemfaktoran |
| $a=1$ dan $b$ genap | melengkapkan kuadrat |
| selain itu | rumus abc |

Perhatikan tandanya: $-b$ adalah lawan dari $b$, sehingga untuk $b=-4$ pembilangnya diawali $+4$, dan seluruh pembilang dibagi $2a$, bukan hanya akar kuadratnya.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- discriminant */
    {
      id: 'discriminant',
      heading: L('What does the discriminant tell you about the roots?', 'Apa yang dikatakan diskriminan tentang akar-akarnya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The discriminant $D=b^2-4ac$ is the number under the square root in the formula. If $D>0$ there are two different real roots, if $D=0$ there is one double root $x=-\frac{b}{2a}$, and if $D<0$ there is no real root.** When the coefficients are whole numbers, $D$ also tells the nature of the roots:

| $D$ | Roots | Example |
|---|---|---|
| a positive perfect square | two rational | $x^2-5x+6$: $D=1$, roots $2$ and $3$ |
| positive, not a square | two irrational | $x^2-4x+1$: $D=12$, roots $2\pm\sqrt3$ |
| $0$ | one double root | $x^2+4x+4$: $D=0$, root $-2$ |
| negative | none real | $x^2+2x+5$: $D=-16$ |

**Complex roots.** With $D<0$ the formula needs the square root of a negative number. With the imaginary unit $i$, where $i^2=-1$, $\sqrt{-16}=4i$ and $x^2+2x+5=0$ has the roots $x=-1\pm2i$. They are not [real numbers](article:real-numbers#what-are-real-numbers), and the parabola does not reach the $x$-axis.

**Problems with a parameter.** The discriminant answers questions about roots without finding them.
- For which $k$ does $x^2+kx+9=0$ have a double root? $D=k^2-36=0$, so $k=6$ or $k=-6$; the equations are $(x+3)^2=0$ and $(x-3)^2=0$.
- For which $m$ does $x^2-4x+m=0$ have two different real roots? $D=16-4m>0$, so $m<4$.
- For which $m$ does $mx^2+4x+1=0$ have no real root? $D=16-4m<0$, so $m>4$.`,
            T`**Diskriminan $D=b^2-4ac$ adalah bilangan di bawah tanda akar pada rumus. Bila $D>0$ ada dua akar real yang berbeda, bila $D=0$ ada satu akar kembar $x=-\frac{b}{2a}$, dan bila $D<0$ tidak ada akar real.** Bila koefisiennya bilangan bulat, $D$ memberi tahu lebih banyak lagi:

| $D$ | Akar | Contoh |
|---|---|---|
| kuadrat sempurna positif | dua rasional | $x^2-5x+6$: $D=1$, akar $2$ dan $3$ |
| positif, bukan kuadrat | dua irasional | $x^2-4x+1$: $D=12$, akar $2\pm\sqrt3$ |
| $0$ | satu akar kembar | $x^2+4x+4$: $D=0$, akar $-2$ |
| negatif | tidak ada yang real | $x^2+2x+5$: $D=-16$ |

**Akar kompleks.** Dengan $D<0$, rumusnya memerlukan akar kuadrat bilangan negatif. Dengan satuan imajiner $i$, dengan $i^2=-1$, $\sqrt{-16}=4i$ dan $x^2+2x+5=0$ memiliki akar $x=-1\pm2i$. Akar-akar itu bukan [bilangan real](article:real-numbers#what-are-real-numbers), dan parabolanya tidak menyentuh sumbu $x$.

**Soal dengan parameter.** Diskriminan menjawab pertanyaan tentang akar tanpa mencarinya.
- Untuk $k$ berapa $x^2+kx+9=0$ memiliki akar kembar? $D=k^2-36=0$, sehingga $k=6$ atau $k=-6$; persamaannya $(x+3)^2=0$ dan $(x-3)^2=0$.
- Untuk $m$ berapa $x^2-4x+m=0$ memiliki dua akar real yang berbeda? $D=16-4m>0$, sehingga $m<4$.
- Untuk $m$ berapa $mx^2+4x+1=0$ tidak memiliki akar real? $D=16-4m<0$, sehingga $m>4$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- graph */
    {
      id: 'graph',
      heading: L('How is a quadratic equation related to its parabola?', 'Bagaimana hubungan persamaan kuadrat dengan parabolanya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The graph of $y=ax^2+bx+c$ is a parabola. The roots of $ax^2+bx+c=0$ are the $x$-coordinates of the points where it crosses the $x$-axis, because there $y=0$.**

- **Opening.** If $a>0$ the parabola opens upward and the vertex is its lowest point; if $a<0$ it opens downward and the vertex is its highest point.
- **Vertex and axis.** The vertex is at $\left(-\frac{b}{2a},\ -\frac{D}{4a}\right)$ and the parabola is symmetric about the line $x=-\frac{b}{2a}$, halfway between the roots.
- **The $y$-intercept** is $(0,\ c)$.
- **Crossings.** $D>0$: two; $D=0$: the vertex touches the axis; $D<0$: none.

**Example.** $y=x^2-2x-3$. Completing the square gives the vertex form
$$y=(x-1)^2-4,$$
so the vertex is $(1,\ -4)$, the axis is $x=1$, the $y$-intercept is $(0,\ -3)$, and the roots are $x=-1$ and $x=3$, each $2$ away from the axis.

**Always positive.** When $a>0$ and $D<0$, the whole parabola lies above the axis: $ax^2+bx+c>0$ for every $x$, and the expression is called positive definite. $x^2+2x+3=(x+1)^2+2$ is an example. When $a<0$ and $D<0$ it is negative for every $x$, negative definite.

The highest point of a downward parabola answers maximum problems without calculus: a fence of $40$ m around a rectangle with sides $x$ and $20-x$ encloses $x(20-x)$, largest at the vertex $x=10$. The same answer comes from the derivative in [extreme values](article:extreme-values-on-closed-intervals#closed-interval-method). The parabola itself is one of the [conic sections](article:cone#conic-sections), a cone cut parallel to its slant side.`,
            T`**Grafik $y=ax^2+bx+c$ adalah parabola. Akar-akar $ax^2+bx+c=0$ adalah koordinat $x$ titik-titik tempat parabola memotong sumbu $x$, karena di sana $y=0$.**

- **Arah terbuka.** Bila $a>0$ parabola terbuka ke atas dan titik puncaknya titik terendah; bila $a<0$ parabola terbuka ke bawah dan titik puncaknya titik tertinggi.
- **Titik puncak dan sumbu simetri.** Titik puncaknya di $\left(-\frac{b}{2a},\ -\frac{D}{4a}\right)$ dan parabola simetris terhadap garis $x=-\frac{b}{2a}$, tepat di tengah kedua akar.
- **Titik potong sumbu $y$** adalah $(0,\ c)$.
- **Titik potong sumbu $x$.** $D>0$: dua; $D=0$: titik puncaknya menyinggung sumbu; $D<0$: tidak ada.

**Contoh.** $y=x^2-2x-3$. Melengkapkan kuadrat memberi bentuk puncak
$$y=(x-1)^2-4,$$
sehingga titik puncaknya $(1,\ -4)$, sumbu simetrinya $x=1$, titik potong sumbu $y$ adalah $(0,\ -3)$, dan akar-akarnya $x=-1$ dan $x=3$, masing-masing berjarak $2$ dari sumbu simetri.

**Selalu positif.** Bila $a>0$ dan $D<0$, seluruh parabola berada di atas sumbu: $ax^2+bx+c>0$ untuk setiap $x$, dan bentuk itu disebut definit positif. $x^2+2x+3=(x+1)^2+2$ adalah contohnya. Bila $a<0$ dan $D<0$, bentuknya negatif untuk setiap $x$, yaitu definit negatif.

Titik tertinggi parabola yang terbuka ke bawah menjawab soal nilai maksimum tanpa kalkulus: pagar $40$ m di sekeliling persegi panjang bersisi $x$ dan $20-x$ melingkupi $x(20-x)$, terbesar di titik puncak $x=10$. Jawaban yang sama diperoleh dari turunan pada [nilai ekstrem](article:extreme-values-on-closed-intervals#closed-interval-method). Parabola sendiri adalah salah satu [irisan kerucut](article:cone#conic-sections), yaitu kerucut yang dipotong sejajar garis pelukisnya.`,
          ),
        },
        { kind: 'widget', name: 'qdgraph' },
      ],
    },

    /* ----------------------------------------------------------------------------- Vieta */
    {
      id: 'sum-and-product',
      heading: L('What are the sum and product of the roots?', 'Berapa jumlah dan hasil kali akar-akarnya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**If $\alpha$ and $\beta$ are the roots of $ax^2+bx+c=0$, then**
$$\alpha+\beta=-\frac ba,\quad \alpha\beta=\frac ca.$$
**These are Vieta’s formulas. They give the sum and the product of the roots without solving the equation.**

**Why.** An equation with roots $\alpha$ and $\beta$ is $a(x-\alpha)(x-\beta)=0$. Expanding gives $ax^2-a(\alpha+\beta)x+a\alpha\beta=0$; compare it with $ax^2+bx+c=0$. The formula gives the same: the two roots $\frac{-b\pm\sqrt D}{2a}$ add up to $\frac{-2b}{2a}$.

**Example.** For $x^2-5x+6=0$: $\alpha+\beta=5$ and $\alpha\beta=6$ (the roots are $2$ and $3$). Other expressions follow from these two:
$$\alpha^2+\beta^2=(\alpha+\beta)^2-2\alpha\beta=25-12=13$$
$$\frac1\alpha+\frac1\beta=\frac{\alpha+\beta}{\alpha\beta}=\frac56$$

**Building an equation from its roots.** A quadratic with sum $S$ and product $P$ is
$$x^2-Sx+P=0.$$
- The roots $4$ and $-1$: $S=3$, $P=-4$, so $x^2-3x-4=0$.
- The roots of $x^2-5x+6=0$ each increased by $2$: the new sum is $(\alpha+2)+(\beta+2)=5+4=9$ and the new product is $\alpha\beta+2(\alpha+\beta)+4=6+10+4=20$, so $x^2-9x+20=0$, with roots $4$ and $5$.
- The roots doubled: sum $10$, product $24$, so $x^2-10x+24=0$.

Move the two roots below and choose a change: the new equation is built from the sum and the product alone.`,
            T`**Jika $\alpha$ dan $\beta$ akar-akar $ax^2+bx+c=0$, maka**
$$\alpha+\beta=-\frac ba,\quad \alpha\beta=\frac ca.$$
**Inilah rumus Vieta. Rumus ini memberi jumlah dan hasil kali akar tanpa menyelesaikan persamaannya.**

**Mengapa.** Persamaan dengan akar $\alpha$ dan $\beta$ adalah $a(x-\alpha)(x-\beta)=0$. Menjabarkannya memberi $ax^2-a(\alpha+\beta)x+a\alpha\beta=0$; bandingkan dengan $ax^2+bx+c=0$. Rumus abc memberi hasil yang sama: kedua akar $\frac{-b\pm\sqrt D}{2a}$ berjumlah $\frac{-2b}{2a}$.

**Contoh.** Untuk $x^2-5x+6=0$: $\alpha+\beta=5$ dan $\alpha\beta=6$ (akar-akarnya $2$ dan $3$). Bentuk lain menyusul dari keduanya:
$$\alpha^2+\beta^2=(\alpha+\beta)^2-2\alpha\beta=25-12=13$$
$$\frac1\alpha+\frac1\beta=\frac{\alpha+\beta}{\alpha\beta}=\frac56$$

**Menyusun persamaan dari akar-akarnya.** Persamaan kuadrat dengan jumlah $S$ dan hasil kali $P$ adalah
$$x^2-Sx+P=0.$$
- Akar $4$ dan $-1$: $S=3$, $P=-4$, sehingga $x^2-3x-4=0$.
- Akar-akar $x^2-5x+6=0$ masing-masing ditambah $2$: jumlah barunya $(\alpha+2)+(\beta+2)=5+4=9$ dan hasil kali barunya $\alpha\beta+2(\alpha+\beta)+4=6+10+4=20$, sehingga $x^2-9x+20=0$, dengan akar $4$ dan $5$.
- Akar-akarnya dikali dua: jumlah $10$, hasil kali $24$, sehingga $x^2-10x+24=0$.

Geser kedua akar di bawah dan pilih perubahannya: persamaan baru disusun dari jumlah dan hasil kali saja.`,
          ),
        },
        { kind: 'widget', name: 'qdvieta' },
      ],
    },

    /* ----------------------------------------------------------------------------- word problems */
    {
      id: 'word-problems',
      heading: L('How do you solve quadratic word problems?', 'Bagaimana menyelesaikan soal cerita persamaan kuadrat?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Name the unknown, write the equation from the words, bring it to $ax^2+bx+c=0$, solve, and then check both roots against the situation: a length, a time or a count cannot be negative, so one root is often rejected.**

**A garden.** A rectangular garden is $3$ m longer than it is wide and has an area of $40$ m². With width $x$: $x(x+3)=40$, so $x^2+3x-40=0$ and $(x+8)(x-5)=0$. The root $-8$ is not a width, so the garden is $5$ m by $8$ m.

**A path around a pool.** A pool of $10$ m by $6$ m has a path of equal width $w$ around it, and pool and path together cover $96$ m²:
$$(10+2w)(6+2w)=96$$
$$4w^2+32w-36=0$$
Dividing by $4$ gives $w^2+8w-9=0$, so $(w+9)(w-1)=0$ and $w=1$ m.

**Consecutive odd numbers.** Two consecutive odd numbers have the product $143$: $n(n+2)=143$, so $n^2+2n-143=0$ and $(n+13)(n-11)=0$. Both roots make sense here: $11$ and $13$, or $-13$ and $-11$.

**A ball thrown upward.** A ball leaves the hand $2$ m above the ground at $15$ m/s. Its height after $t$ seconds is about
$$h=2+15t-4.9t^2,$$
where $4.9$ is half of $g=9.8$ m/s² (the [motion section of antiderivatives](article:antiderivatives#motion) shows where the formula comes from). When is it $10$ m high? $4.9t^2-15t+8=0$, with $D=225-156.8=68.2$:
$$t=\frac{15\pm\sqrt{68.2}}{9.8}$$
so $t\approx0.69$ s on the way up and $t\approx2.37$ s on the way down. Both answers are real. The top, at the vertex, is $13.48$ m at $t\approx1.53$ s; it lands when $h=0$, after about $3.19$ s, and the other root of that equation, about $-0.13$, is a time before the throw. Change the speed and the heights below; a target above the top gives $D<0$.`,
            T`**Namai yang belum diketahui, tulis persamaannya dari kalimat soal, ubah ke $ax^2+bx+c=0$, selesaikan, lalu periksa kedua akarnya terhadap situasinya: panjang, waktu, atau banyak benda tidak mungkin negatif, sehingga sering ada satu akar yang ditolak.**

**Sebuah kebun.** Kebun berbentuk persegi panjang yang panjangnya $3$ m lebih dari lebarnya memiliki luas $40$ m². Dengan lebar $x$: $x(x+3)=40$, sehingga $x^2+3x-40=0$ dan $(x+8)(x-5)=0$. Akar $-8$ bukan lebar, jadi kebun itu berukuran $5$ m kali $8$ m.

**Jalan setapak di sekeliling kolam.** Kolam berukuran $10$ m kali $6$ m dikelilingi jalan setapak yang lebarnya sama, $w$, dan kolam beserta jalannya seluas $96$ m²:
$$(10+2w)(6+2w)=96$$
$$4w^2+32w-36=0$$
Membagi dengan $4$ memberi $w^2+8w-9=0$, sehingga $(w+9)(w-1)=0$ dan $w=1$ m.

**Bilangan ganjil berurutan.** Dua bilangan ganjil berurutan hasil kalinya $143$: $n(n+2)=143$, sehingga $n^2+2n-143=0$ dan $(n+13)(n-11)=0$. Di sini kedua akar masuk akal: $11$ dan $13$, atau $-13$ dan $-11$.

**Bola yang dilempar ke atas.** Sebuah bola lepas dari tangan $2$ m di atas tanah dengan kecepatan $15$ m/s. Tingginya setelah $t$ detik kira-kira
$$h=2+15t-4{,}9t^2,$$
dengan $4{,}9$ setengah dari $g=9{,}8$ m/s² ([bagian gerak pada antiturunan](article:antiderivatives#motion) menunjukkan asal rumus ini). Kapan tingginya $10$ m? $4{,}9t^2-15t+8=0$, dengan $D=225-156{,}8=68{,}2$:
$$t=\frac{15\pm\sqrt{68{,}2}}{9{,}8}$$
sehingga $t\approx0{,}69$ s saat naik dan $t\approx2{,}37$ s saat turun. Kedua jawaban itu nyata. Puncaknya, di titik puncak parabola, $13{,}48$ m pada $t\approx1{,}53$ s; bola mendarat saat $h=0$, setelah kira-kira $3{,}19$ s, dan akar lain persamaan itu, kira-kira $-0{,}13$, adalah waktu sebelum lemparan. Ubah kecepatan dan tinggi-tinggi di bawah; sasaran di atas puncak memberi $D<0$.`,
          ),
        },
        { kind: 'widget', name: 'qdthrow' },
      ],
    },

    /* ----------------------------------------------------------------------------- code */
    {
      id: 'quadratics-in-code',
      heading: L('How do you solve quadratic equations in code?', 'Bagaimana menyelesaikan persamaan kuadrat dalam kode?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Compute the discriminant, take its square root, and apply the formula; use complex numbers when $D<0$. For real roots of very different sizes, use the stable form, which avoids subtracting two nearly equal numbers.**

**The trap.** In $x^2+10^8x+1=0$ the small root is almost exactly $-10^{-8}$. The formula computes $-b+\sqrt{D}$, two numbers that agree in almost all their digits, and [catastrophic cancellation](article:floating-point-numbers#cancellation) leaves $-7.45\times10^{-9}$, wrong in the first digit. The cure is to compute the large root first, with $s=1$ when $b\ge0$ and $s=-1$ when $b<0$, so that the two terms add:
$$q=-\frac{b+s\sqrt D}{2},$$
and get the roots as $\frac qa$ and $\frac cq$; the second comes from the product of the roots, $\frac ca$, with no subtraction at all.`,
            T`**Hitung diskriminannya, tarik akar kuadratnya, lalu terapkan rumusnya; pakai bilangan kompleks bila $D<0$. Untuk akar real yang ukurannya sangat berbeda, pakai bentuk stabil, yang menghindari pengurangan dua bilangan yang hampir sama.**

**Jebakannya.** Pada $x^2+10^8x+1=0$, akar kecilnya hampir tepat $-10^{-8}$. Rumusnya menghitung $-b+\sqrt{D}$, dua bilangan yang hampir semua angkanya sama, dan [pembatalan katastrofik](article:floating-point-numbers#cancellation) menyisakan $-7{,}45\times10^{-9}$, salah sejak angka pertama. Obatnya adalah menghitung akar besar lebih dulu, dengan $s=1$ bila $b\ge0$ dan $s=-1$ bila $b<0$, sehingga kedua suku dijumlahkan:
$$q=-\frac{b+s\sqrt D}{2},$$
lalu mendapatkan akar-akarnya sebagai $\frac qa$ dan $\frac cq$; yang kedua berasal dari hasil kali akar, $\frac ca$, tanpa pengurangan sama sekali.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('Python: the formula, complex roots, and the stable form', 'Python: rumus abc, akar kompleks, dan bentuk stabil'),
          code: `import cmath
import math


def solve(a, b, c):
    """The roots of ax^2 + bx + c = 0 by the quadratic formula, complex when D < 0."""
    D = b * b - 4 * a * c
    r = math.sqrt(D) if D >= 0 else cmath.sqrt(D)
    return D, (-b + r) / (2 * a), (-b - r) / (2 * a)


for a, b, c in [(1, -5, 6), (2, 3, -1), (1, 4, 4), (1, 2, 5)]:
    print((a, b, c), solve(a, b, c))


def stable(a, b, c):
    """The same real roots without subtracting two nearly equal numbers."""
    D = b * b - 4 * a * c
    q = -(b + math.copysign(math.sqrt(D), b)) / 2
    return q / a, c / q


# the small root of x^2 + 100000000x + 1 = 0 is very close to -0.00000001
print(solve(1, 1e8, 1)[1], stable(1, 1e8, 1)[1])

# (1, -5, 6) (1, 3.0, 2.0)
# (2, 3, -1) (17, 0.28077640640441515, -1.7807764064044151)
# (1, 4, 4) (0, -2.0, -2.0)
# (1, 2, 5) (-16, (-1+2j), (-1-2j))
# -7.450580596923828e-09 -1e-08`,
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('JavaScript: the vertex, and a new equation from the sum and product', 'JavaScript: titik puncak, dan persamaan baru dari jumlah dan hasil kali'),
          code: `// the vertex of y = ax^2 + bx + c, and which way the parabola opens
function parabola(a, b, c) {
  const D = b * b - 4 * a * c
  return { D, vertex: [-b / (2 * a), -D / (4 * a)], opens: a > 0 ? 'up' : 'down' }
}
console.log(parabola(1, -2, -3))
console.log(parabola(-1, 2, 3))

// the sum and product of the roots of x^2 - 5x + 6 = 0, without solving it
const [a, b, c] = [1, -5, 6]
const S = -b / a
const P = c / a
console.log('sum', S, 'product', P, 'sum of squares', S * S - 2 * P)

// the equation whose roots are each 2 more: their sum is S + 4, their product P + 2S + 4
console.log('x^2 - ' + (S + 4) + 'x + ' + (P + 2 * S + 4) + ' = 0')

// { D: 16, vertex: [ 1, -4 ], opens: 'up' }
// { D: 16, vertex: [ 1, 4 ], opens: 'down' }
// sum 5 product 6 sum of squares 13
// x^2 - 9x + 20 = 0`,
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('C++', 'C++'),
          code: `#include <cmath>
#include <cstdio>
using namespace std;

int main() {
  // a ball thrown up at 15 m/s from 2 m high: h(t) = 2 + 15t - 4.9t^2
  double a = -4.9, b = 15, c = 2;
  printf("top %.2f m at t = %.2f s\\n", c - b * b / (4 * a), -b / (2 * a));
  // when is it 10 m high, and when does it land (h = 0)?
  double heights[2] = {10, 0};
  for (int i = 0; i < 2; i++) {
    double H = heights[i];
    double D = b * b - 4 * a * (c - H);
    double t1 = (-b + sqrt(D)) / (2 * a);
    double t2 = (-b - sqrt(D)) / (2 * a);
    printf("h = %.0f: D = %.1f and t = %.2f s or %.2f s\\n", H, D, t1, t2);
  }
  return 0;
}

/* output:
top 13.48 m at t = 1.53 s
h = 10: D = 68.2 and t = 0.69 s or 2.37 s
h = 0: D = 264.2 and t = -0.13 s or 3.19 s
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('Who discovered how to solve quadratic equations?', 'Siapa yang menemukan cara menyelesaikan persamaan kuadrat?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Babylonian scribes solved quadratic problems almost four thousand years ago with a recipe that is completing the square; al-Khwarizmi explained it with squares about $820$, and the formula in letters came only with Viète and Descartes.**
- **Babylon, about 1800 BCE.** Clay tablets such as BM 13901 ask for the side of a square when its area plus its side is given, and solve it step by step by halving, squaring and taking a square root.
- **Euclid, about 300 BCE.** Book II of the Elements states identities such as $(a+b)^2=a^2+2ab+b^2$ as facts about rectangles and squares, and Book VI solves quadratic problems as constructions.
- **Brahmagupta, 628.** The Brahmasphutasiddhanta gives a rule in words that is the quadratic formula for the positive root, and works with negative numbers and zero.
- **Al-Khwarizmi, about 820.** His book on al-jabr, the origin of the word algebra, sorts quadratic equations into six types and proves each rule with a completed square; $x^2+10x=39$ is his example.
- **Cardano, 1545.** Asked to split $10$ into two parts with product $40$, he met the roots $5\pm\sqrt{-15}$, the first appearance of complex numbers, and called them useless.
- **Viète, 1591.** François Viète wrote known numbers as letters too, so one formula covers every equation; his work also links the roots to the coefficients, the formulas named after him.
- **Descartes, 1637.** La Géométrie fixed the notation still used: $x$ for the unknown, $a$, $b$, $c$ for the known numbers, and raised exponents for powers (though he often wrote $xx$ for a square).`,
            T`**Para juru tulis Babilonia menyelesaikan soal kuadrat hampir empat ribu tahun lalu dengan resep yang sebenarnya melengkapkan kuadrat; al-Khwarizmi menjelaskannya dengan persegi sekitar tahun $820$, dan rumus dalam huruf baru muncul bersama Viète dan Descartes.**
- **Babilonia, sekitar 1800 SM.** Lempeng tanah liat seperti BM 13901 menanyakan sisi sebuah persegi bila luas ditambah sisinya diketahui, dan menyelesaikannya langkah demi langkah dengan membagi dua, mengkuadratkan, dan menarik akar kuadrat.
- **Euclid, sekitar 300 SM.** Buku II Elements menyatakan identitas seperti $(a+b)^2=a^2+2ab+b^2$ sebagai fakta tentang persegi panjang dan persegi, dan Buku VI menyelesaikan soal kuadrat sebagai lukisan.
- **Brahmagupta, 628.** Brahmasphutasiddhanta memberi aturan dalam kata-kata yang tidak lain rumus abc untuk akar positif, dan bekerja dengan bilangan negatif dan nol.
- **Al-Khwarizmi, sekitar 820.** Bukunya tentang al-jabr, asal kata aljabar, memilah persamaan kuadrat menjadi enam jenis dan membuktikan setiap aturannya dengan persegi yang dilengkapkan; $x^2+10x=39$ adalah contohnya.
- **Cardano, 1545.** Ketika diminta membagi $10$ menjadi dua bagian yang hasil kalinya $40$, ia bertemu akar $5\pm\sqrt{-15}$, kemunculan pertama bilangan kompleks, dan menyebutnya tidak berguna.
- **Viète, 1591.** François Viète menulis bilangan yang diketahui dengan huruf juga, sehingga satu rumus mencakup setiap persamaan; karyanya juga menghubungkan akar dengan koefisien, rumus yang kini memakai namanya.
- **Descartes, 1637.** La Géométrie menetapkan notasi yang masih dipakai: $x$ untuk yang belum diketahui, $a$, $b$, $c$ untuk bilangan yang diketahui, dan eksponen di atas untuk pangkat (walaupun ia sering menulis $xx$ untuk kuadrat).`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What are the common mistakes with quadratic equations?', 'Apa kesalahan umum pada persamaan kuadrat?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The most common mistakes with quadratic equations are the eight below, each with the correct way.**

| Mistake | Correct |
|---|---|
| ❌ $x^2=9$, so $x=3$ | Both square roots: $x=3$ or $x=-3$. |
| ❌ $x^2=5x$, divide by $x$: $x=5$ | Factor: $x(x-5)=0$, so $x=0$ or $x=5$. |
| ❌ $(x-2)(x-3)=6$, so $x=8$ or $x=9$ | The zero product rule needs $0$ on the right: $x^2-5x=0$. |
| ❌ $x=\frac{b\pm\sqrt D}{2a}$ | The top starts with $-b$. |
| ❌ $x=-b\pm\frac{\sqrt D}{2a}$ | The whole top is divided by $2a$. |
| ❌ $D=b^2-4ac$ with $c$ taken without its sign | For $x^2+x-6$, $c=-6$ and $D=1+24=25$. |
| ❌ $D<0$ means the working is wrong | It means no real root; the roots are complex. |
| ❌ $\alpha+\beta=\frac ba$ | The sum is $-\frac ba$; the product is $\frac ca$. |`,
            T`**Kesalahan paling umum pada persamaan kuadrat adalah delapan hal berikut, masing-masing dengan cara yang benar.**

| Kesalahan | Yang benar |
|---|---|
| ❌ $x^2=9$, jadi $x=3$ | Kedua akar kuadrat: $x=3$ atau $x=-3$. |
| ❌ $x^2=5x$, bagi dengan $x$: $x=5$ | Faktorkan: $x(x-5)=0$, jadi $x=0$ atau $x=5$. |
| ❌ $(x-2)(x-3)=6$, jadi $x=8$ atau $x=9$ | Sifat hasil kali nol memerlukan $0$ di ruas kanan: $x^2-5x=0$. |
| ❌ $x=\frac{b\pm\sqrt D}{2a}$ | Pembilangnya diawali $-b$. |
| ❌ $x=-b\pm\frac{\sqrt D}{2a}$ | Seluruh pembilang dibagi $2a$. |
| ❌ $D=b^2-4ac$ dengan $c$ tanpa tandanya | Untuk $x^2+x-6$, $c=-6$ dan $D=1+24=25$. |
| ❌ $D<0$ berarti pengerjaannya salah | Artinya tidak ada akar real; akarnya kompleks. |
| ❌ $\alpha+\beta=\frac ba$ | Jumlahnya $-\frac ba$; hasil kalinya $\frac ca$. |`,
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
              L(T`$3x^2-x=0$ is a quadratic equation.`, T`$3x^2-x=0$ adalah persamaan kuadrat.`),
              L(T`A quadratic equation can have three different roots.`, T`Persamaan kuadrat dapat memiliki tiga akar yang berbeda.`),
              L(T`If $D=0$, the parabola touches the $x$-axis at one point.`, T`Jika $D=0$, parabola menyinggung sumbu $x$ di satu titik.`),
              L(T`$x^2+1=0$ has two real roots.`, T`$x^2+1=0$ memiliki dua akar real.`),
              L(T`The roots of $x^2-7x+10=0$ add up to $7$.`, T`Jumlah akar-akar $x^2-7x+10=0$ adalah $7$.`),
              L(T`Every quadratic equation can be solved by completing the square.`, T`Setiap persamaan kuadrat dapat diselesaikan dengan melengkapkan kuadrat.`),
            ],
            answer: [true, false, true, false, true, true],
            explain: L(
              T`A quadratic has at most two roots, and $x^2+1=0$ has $D=-4<0$, so no real root. The sum $-\frac ba$ of the roots of $x^2-7x+10$ is $7$. The rest is true.`,
              T`Persamaan kuadrat memiliki paling banyak dua akar, dan $x^2+1=0$ memiliki $D=-4<0$, sehingga tidak ada akar real. Jumlah akar $-\frac ba$ dari $x^2-7x+10$ adalah $7$. Sisanya benar.`,
            ),
            hint: L(T`Count the possible roots, and compute $D$ for $x^2+1$.`, T`Hitung banyak akar yang mungkin, dan hitung $D$ untuk $x^2+1$.`),
          },
        },
        {
          kind: 'activity',
          title: L('Factor and solve', 'Faktorkan dan selesaikan'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`Two numbers that multiply to $12$ and add up to $-7$.`, T`Dua bilangan yang hasil kalinya $12$ dan jumlahnya $-7$.`), L(T`$(x-3)(x-4)=0$.`, T`$(x-3)(x-4)=0$.`)],
            explain: L(T`$(x-3)(x-4)=0$, so $x=3$ or $x=4$; the larger is $4$.`, T`$(x-3)(x-4)=0$, sehingga $x=3$ atau $x=4$; yang lebih besar $4$.`),
            prompt: L(T`Solve $x^2-7x+12=0$. What is the larger root?`, T`Selesaikan $x^2-7x+12=0$. Berapa akar yang lebih besar?`),
            given: String.raw`x^2-7x+12=0`,
            blanks: [{ label: 'x =', answer: 4 }],
          },
        },
        {
          kind: 'activity',
          title: L('The discriminant', 'Diskriminan'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`$a=2$, $b=-5$, $c=3$.`, T`$a=2$, $b=-5$, $c=3$.`), L(T`$D=25-24$.`, T`$D=25-24$.`)],
            explain: L(T`$D=(-5)^2-4\cdot2\cdot3=1$: two rational roots, $1$ and $\frac32$.`, T`$D=(-5)^2-4\cdot2\cdot3=1$: dua akar rasional, $1$ dan $\frac32$.`),
            prompt: L(T`Find the discriminant of $2x^2-5x+3=0$.`, T`Tentukan diskriminan $2x^2-5x+3=0$.`),
            given: String.raw`D=b^2-4ac`,
            blanks: [{ label: 'D =', answer: 1 }],
          },
        },
        {
          kind: 'activity',
          title: L('Completing the square', 'Melengkapkan kuadrat'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`Half of $8$ is $4$; add $16$ to both sides.`, T`Setengah dari $8$ adalah $4$; tambahkan $16$ ke kedua ruas.`), L(T`$(x+4)^2=16+20$.`, T`$(x+4)^2=16+20$.`)],
            explain: L(T`$(x+4)^2=36$, so $x+4=\pm6$: $x=2$ or $x=-10$.`, T`$(x+4)^2=36$, sehingga $x+4=\pm6$: $x=2$ atau $x=-10$.`),
            prompt: L(T`Write $x^2+8x=20$ as $(x+4)^2=q$. What is $q$?`, T`Tulis $x^2+8x=20$ sebagai $(x+4)^2=q$. Berapa $q$?`),
            given: String.raw`(x+4)^2=q`,
            blanks: [{ label: 'q =', answer: 36 }],
          },
        },
        {
          kind: 'activity',
          title: L('The quadratic formula', 'Rumus abc'),
          step: {
            kind: 'math',
            id: 'p5',
            hints: [L(T`$D=16-4=12$, and $\sqrt{12}=2\sqrt3$.`, T`$D=16-4=12$, dan $\sqrt{12}=2\sqrt3$.`), L(T`$x=\frac{4\pm2\sqrt3}{2}=2\pm\sqrt3$.`, T`$x=\frac{4\pm2\sqrt3}{2}=2\pm\sqrt3$.`)],
            explain: L(T`$x=2\pm\sqrt3$; the larger root is $2+\sqrt3\approx3.73$.`, T`$x=2\pm\sqrt3$; akar yang lebih besar $2+\sqrt3\approx3{,}73$.`),
            prompt: L(T`Solve $x^2-4x+1=0$. What is the larger root? (Type sqrt(3) or a decimal.)`, T`Selesaikan $x^2-4x+1=0$. Berapa akar yang lebih besar? (Ketik sqrt(3) atau desimal.)`),
            given: String.raw`x^2-4x+1=0`,
            blanks: [{ label: 'x =', answer: 3.7320508075688772, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('A double root', 'Akar kembar'),
          step: {
            kind: 'math',
            id: 'p6',
            hints: [L(T`A double root needs $D=0$.`, T`Akar kembar memerlukan $D=0$.`), L(T`$D=k^2-4\cdot1\cdot16$.`, T`$D=k^2-4\cdot1\cdot16$.`)],
            explain: L(T`$k^2-64=0$, so $k=8$ or $k=-8$; the positive value is $8$, with $(x+4)^2=0$.`, T`$k^2-64=0$, sehingga $k=8$ atau $k=-8$; nilai positifnya $8$, dengan $(x+4)^2=0$.`),
            prompt: L(T`For which positive $k$ does $x^2+kx+16=0$ have a double root?`, T`Untuk $k$ positif berapa $x^2+kx+16=0$ memiliki akar kembar?`),
            given: String.raw`x^2+kx+16=0`,
            blanks: [{ label: 'k =', answer: 8 }],
          },
        },
        {
          kind: 'activity',
          title: L('The vertex', 'Titik puncak'),
          step: {
            kind: 'math',
            id: 'p7',
            hints: [L(T`The vertex is at $x=-\frac{b}{2a}=3$.`, T`Titik puncak di $x=-\frac{b}{2a}=3$.`), L(T`$y=9-18+5$.`, T`$y=9-18+5$.`)],
            explain: L(T`$y=(x-3)^2-4$, so the vertex is $(3,\ -4)$ and the lowest value is $-4$.`, T`$y=(x-3)^2-4$, sehingga titik puncaknya $(3,\ -4)$ dan nilai terendahnya $-4$.`),
            prompt: L(T`What is the lowest value of $y=x^2-6x+5$?`, T`Berapa nilai terendah $y=x^2-6x+5$?`),
            given: String.raw`y=x^2-6x+5`,
            blanks: [{ label: 'y =', answer: -4 }],
          },
        },
        {
          kind: 'activity',
          title: L('Sum of squares', 'Jumlah kuadrat'),
          step: {
            kind: 'math',
            id: 'p8',
            hints: [L(T`$\alpha+\beta=3$ and $\alpha\beta=-5$.`, T`$\alpha+\beta=3$ dan $\alpha\beta=-5$.`), L(T`$\alpha^2+\beta^2=(\alpha+\beta)^2-2\alpha\beta$.`, T`$\alpha^2+\beta^2=(\alpha+\beta)^2-2\alpha\beta$.`)],
            explain: L(T`$9-2\cdot(-5)=19$.`, T`$9-2\cdot(-5)=19$.`),
            prompt: L(T`$\alpha$ and $\beta$ are the roots of $x^2-3x-5=0$. Find $\alpha^2+\beta^2$ without solving.`, T`$\alpha$ dan $\beta$ akar-akar $x^2-3x-5=0$. Tentukan $\alpha^2+\beta^2$ tanpa menyelesaikannya.`),
            given: String.raw`\alpha^2+\beta^2=v`,
            blanks: [{ label: String.raw`\alpha^2+\beta^2 =`, answer: 19 }],
          },
        },
        {
          kind: 'activity',
          title: L('A new equation', 'Persamaan baru'),
          step: {
            kind: 'quiz',
            id: 'p9',
            prompt: L(T`Which equation has the roots $3$ and $-5$?`, T`Persamaan mana yang akar-akarnya $3$ dan $-5$?`),
            options: [L(T`$x^2+2x-15=0$`, T`$x^2+2x-15=0$`), L(T`$x^2-2x-15=0$`, T`$x^2-2x-15=0$`), L(T`$x^2+2x+15=0$`, T`$x^2+2x+15=0$`), L(T`$x^2-8x-15=0$`, T`$x^2-8x-15=0$`)],
            answer: 0,
            explain: L(T`$S=-2$ and $P=-15$, so $x^2-(-2)x-15=x^2+2x-15$.`, T`$S=-2$ dan $P=-15$, sehingga $x^2-(-2)x-15=x^2+2x-15$.`),
            hint: L(T`Use $x^2-Sx+P=0$, and watch the sign of $S$.`, T`Pakai $x^2-Sx+P=0$, dan perhatikan tanda $S$.`),
          },
        },
        {
          kind: 'activity',
          title: L('A rectangle', 'Persegi panjang'),
          step: {
            kind: 'math',
            id: 'p10',
            hints: [L(T`With width $x$: $x(x+4)=60$.`, T`Dengan lebar $x$: $x(x+4)=60$.`), L(T`$x^2+4x-60=(x+10)(x-6)$.`, T`$x^2+4x-60=(x+10)(x-6)$.`)],
            explain: L(T`$x=6$ (the root $-10$ is not a width), so the rectangle is $6$ by $10$.`, T`$x=6$ (akar $-10$ bukan lebar), sehingga persegi panjangnya $6$ kali $10$.`),
            prompt: L(T`A rectangle is $4$ cm longer than it is wide and has an area of $60$ cm². How wide is it?`, T`Sebuah persegi panjang $4$ cm lebih panjang daripada lebarnya dan luasnya $60$ cm². Berapa lebarnya?`),
            given: String.raw`x(x+4)=60`,
            blanks: [{ label: 'x =', answer: 6 }],
          },
        },
      ],
    },

    /* ----------------------------------------------------------------------------- summary */
    {
      id: 'summary',
      heading: L('Summary: quadratic equations at a glance', 'Ringkasan: persamaan kuadrat sekilas'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`- **Standard form:** $ax^2+bx+c=0$ with $a\ne0$; at most two roots.
- **Factoring:** $(x-p)(x-q)=0$ gives $x=p$ or $x=q$; whole-number factors exist when $D$ is a perfect square.
- **Completing the square:** add the square of half the coefficient of $x$ to get $(x+p)^2=q$.
- **Quadratic formula:** $x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}$, completing the square done with letters.
- **Discriminant:** $D>0$ two real roots, $D=0$ one double root, $D<0$ none real.
- **Parabola:** vertex $\left(-\frac{b}{2a},\ -\frac{D}{4a}\right)$, axis $x=-\frac{b}{2a}$, $y$-intercept $c$; positive definite when $a>0$ and $D<0$.
- **Vieta:** $\alpha+\beta=-\frac ba$, $\alpha\beta=\frac ca$; the equation with sum $S$ and product $P$ is $x^2-Sx+P=0$.
- **Word problems:** check each root against the situation; in code, use the stable form for roots of very different sizes.`,
            T`- **Bentuk baku:** $ax^2+bx+c=0$ dengan $a\ne0$; paling banyak dua akar.
- **Pemfaktoran:** $(x-p)(x-q)=0$ memberi $x=p$ atau $x=q$; faktor bilangan bulat ada bila $D$ kuadrat sempurna.
- **Melengkapkan kuadrat:** tambahkan kuadrat dari setengah koefisien $x$ untuk mendapatkan $(x+p)^2=q$.
- **Rumus abc:** $x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}$, yaitu melengkapkan kuadrat yang dikerjakan dengan huruf.
- **Diskriminan:** $D>0$ dua akar real, $D=0$ satu akar kembar, $D<0$ tidak ada akar real.
- **Parabola:** titik puncak $\left(-\frac{b}{2a},\ -\frac{D}{4a}\right)$, sumbu simetri $x=-\frac{b}{2a}$, titik potong sumbu $y$ di $c$; definit positif bila $a>0$ dan $D<0$.
- **Vieta:** $\alpha+\beta=-\frac ba$, $\alpha\beta=\frac ca$; persamaan dengan jumlah $S$ dan hasil kali $P$ adalah $x^2-Sx+P=0$.
- **Soal cerita:** periksa setiap akar terhadap situasinya; dalam kode, pakai bentuk stabil untuk akar yang ukurannya sangat berbeda.`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Quadratic equation', 'Persamaan kuadrat'), definition: L('An equation that can be written as a x squared plus b x plus c equals 0, with a not 0.', 'Persamaan yang dapat ditulis sebagai a x kuadrat ditambah b x ditambah c sama dengan 0, dengan a bukan 0.') },
    { term: L('Root', 'Akar'), definition: L('A number that makes the equation true when it is put in place of x; a quadratic has at most two.', 'Bilangan yang membuat persamaan benar bila dimasukkan sebagai x; persamaan kuadrat memiliki paling banyak dua.') },
    { term: L('Zero product property', 'Sifat hasil kali nol'), definition: L('If a product of numbers is 0, at least one of the numbers is 0.', 'Jika hasil kali beberapa bilangan sama dengan 0, sedikitnya satu bilangan itu adalah 0.') },
    { term: L('Completing the square', 'Melengkapkan kuadrat'), definition: L('Adding the square of half the coefficient of x so that x squared plus b x becomes a perfect square.', 'Menambahkan kuadrat dari setengah koefisien x sehingga x kuadrat ditambah b x menjadi kuadrat sempurna.') },
    { term: L('Quadratic formula', 'Rumus abc'), definition: L('x equals minus b plus or minus the square root of b squared minus 4ac, all over 2a; it gives the roots of every quadratic equation.', 'x sama dengan minus b plus minus akar dari b kuadrat dikurangi 4ac, semuanya dibagi 2a; rumus ini memberi akar setiap persamaan kuadrat.') },
    { term: L('Discriminant', 'Diskriminan'), definition: L('The number b squared minus 4ac; its sign tells whether there are two real roots, one double root or none.', 'Bilangan b kuadrat dikurangi 4ac; tandanya menunjukkan apakah ada dua akar real, satu akar kembar, atau tidak ada.') },
    { term: L('Vertex', 'Titik puncak'), definition: L('The lowest or highest point of a parabola, on its axis of symmetry x equals minus b over 2a.', 'Titik terendah atau tertinggi parabola, pada sumbu simetrinya x sama dengan minus b per 2a.') },
    { term: L('Double root', 'Akar kembar'), definition: L('A root that appears twice, when the discriminant is 0; the parabola only touches the x-axis there.', 'Akar yang muncul dua kali, saat diskriminannya 0; parabola hanya menyinggung sumbu x di sana.') },
  ],

  howTo: [
    {
      name: L('How to solve a quadratic equation with the quadratic formula', 'Cara menyelesaikan persamaan kuadrat dengan rumus abc'),
      description: L('Bring the equation to standard form, read a, b and c, compute the discriminant, and apply the formula.', 'Ubah persamaan ke bentuk baku, baca a, b, dan c, hitung diskriminannya, lalu terapkan rumusnya.'),
      steps: [
        { name: L('Write the standard form', 'Tulis bentuk bakunya'), text: L('Move every term to one side so the equation reads a x squared plus b x plus c equals 0.', 'Pindahkan semua suku ke satu ruas sehingga persamaannya berbentuk a x kuadrat ditambah b x ditambah c sama dengan 0.') },
        { name: L('Read the coefficients', 'Baca koefisiennya'), text: L('Note a, b and c with their signs; a missing term has the coefficient 0.', 'Catat a, b, dan c beserta tandanya; suku yang tidak ada memiliki koefisien 0.') },
        { name: L('Compute the discriminant', 'Hitung diskriminannya'), text: L('Work out b squared minus 4ac. If it is negative, there is no real root.', 'Hitung b kuadrat dikurangi 4ac. Bila negatif, tidak ada akar real.') },
        { name: L('Apply the formula', 'Terapkan rumusnya'), text: L('x is minus b plus or minus the square root of the discriminant, all divided by 2a; simplify the root.', 'x adalah minus b plus minus akar diskriminan, semuanya dibagi 2a; sederhanakan akarnya.') },
        { name: L('Check the roots', 'Periksa akar-akarnya'), text: L('Put each root back into the equation, or check that the roots add up to minus b over a.', 'Masukkan setiap akar ke persamaan, atau periksa bahwa jumlah akarnya minus b per a.') },
      ],
    },
  ],

  faq: [
    {
      q: L('What is the quadratic formula?', 'Apa itu rumus abc?'),
      a: L(
        'For a x squared plus b x plus c equals 0, the roots are minus b plus or minus the square root of b squared minus 4ac, divided by 2a. It works for every quadratic equation, including those that do not factor.',
        'Untuk a x kuadrat ditambah b x ditambah c sama dengan 0, akar-akarnya adalah minus b plus minus akar dari b kuadrat dikurangi 4ac, dibagi 2a. Rumus ini berlaku untuk setiap persamaan kuadrat, termasuk yang tidak dapat difaktorkan.',
      ),
    },
    {
      q: L('What does the discriminant tell you?', 'Apa yang ditunjukkan diskriminan?'),
      a: L(
        'The discriminant b squared minus 4ac tells how many real roots there are. Positive means two different real roots, zero means one double root, and negative means no real root, only two complex ones.',
        'Diskriminan b kuadrat dikurangi 4ac menunjukkan banyaknya akar real. Positif berarti dua akar real yang berbeda, nol berarti satu akar kembar, dan negatif berarti tidak ada akar real, hanya dua akar kompleks.',
      ),
    },
    {
      q: L('Which method is best for solving a quadratic equation?', 'Metode mana yang terbaik untuk menyelesaikan persamaan kuadrat?'),
      a: L(
        'Factor when the numbers are small and the discriminant is a perfect square. Complete the square when a is 1 and b is even. Otherwise use the quadratic formula, which always works.',
        'Faktorkan bila bilangannya kecil dan diskriminannya kuadrat sempurna. Lengkapkan kuadrat bila a sama dengan 1 dan b genap. Selain itu pakai rumus abc, yang selalu berhasil.',
      ),
    },
    {
      q: L('Can a quadratic equation have no solution?', 'Dapatkah persamaan kuadrat tidak memiliki penyelesaian?'),
      a: L(
        'It has no real solution when the discriminant is negative, for example x squared plus 1 equals 0. Its parabola never meets the x-axis. With complex numbers it still has two roots, here i and minus i.',
        'Persamaan kuadrat tidak memiliki penyelesaian real bila diskriminannya negatif, misalnya x kuadrat ditambah 1 sama dengan 0. Parabolanya tidak pernah bertemu sumbu x. Dengan bilangan kompleks ia tetap memiliki dua akar, di sini i dan minus i.',
      ),
    },
    {
      q: L('How do you find the sum and product of the roots without solving?', 'Bagaimana mencari jumlah dan hasil kali akar tanpa menyelesaikan persamaannya?'),
      a: L(
        'The sum of the roots is minus b over a and the product is c over a. For x squared minus 5x plus 6 equals 0 the sum is 5 and the product is 6, which fits the roots 2 and 3.',
        'Jumlah akarnya minus b per a dan hasil kalinya c per a. Untuk x kuadrat dikurangi 5x ditambah 6 sama dengan 0, jumlahnya 5 dan hasil kalinya 6, sesuai dengan akar 2 dan 3.',
      ),
    },
    {
      q: L('How do you find the vertex of a parabola?', 'Bagaimana mencari titik puncak parabola?'),
      a: L(
        'For y equals a x squared plus b x plus c, the vertex has x equal to minus b over 2a; put that x into the equation to get y. Completing the square shows the same point in the vertex form.',
        'Untuk y sama dengan a x kuadrat ditambah b x ditambah c, titik puncaknya memiliki x sama dengan minus b per 2a; masukkan x itu ke persamaan untuk mendapatkan y. Melengkapkan kuadrat menunjukkan titik yang sama dalam bentuk puncak.',
      ),
    },
  ],

  references: [
    { title: 'The Compendious Book on Calculation by Completion and Balancing', author: 'Muhammad ibn Musa al-Khwarizmi', year: 820, source: 'translated by Frederic Rosen, 1831' },
    { title: 'A History of Algebra: From al-Khwarizmi to Emmy Noether', author: 'B. L. van der Waerden', year: 1985, source: 'Springer' },
    { title: 'Numerical Recipes: The Art of Scientific Computing, 3rd edition', author: 'William H. Press, Saul A. Teukolsky, William T. Vetterling, Brian P. Flannery', year: 2007, source: 'Cambridge University Press, section 5.6' },
  ],

  related: ['algebraic-expressions', 'exponents-and-radicals', 'linear-systems-two-variables', 'floating-point-numbers'],
}
