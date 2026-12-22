import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './area-between-curves.meta'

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
    T`**The area between two curves is the integral of the top curve minus the bottom curve: $A=\int_a^b\bigl(f(x)-g(x)\bigr)\,dx$ when $f\ge g$ on $[a,b]$.** Find the limits by solving $f(x)=g(x)$, and test a point to see which curve is on top. If the curves cross, split the interval at every crossing, or integrate $\vert f-g\vert$. If the region is easier to describe from left to right, integrate right minus left in $y$.`,
    T`**Luas di antara dua kurva adalah integral kurva atas dikurangi kurva bawah: $A=\int_a^b\bigl(f(x)-g(x)\bigr)\,dx$ bila $f\ge g$ pada $[a,b]$.** Cari batasnya dengan menyelesaikan $f(x)=g(x)$, dan uji satu titik untuk melihat kurva mana yang di atas. Jika kurva berpotongan, bagi selang di setiap titik potong, atau integralkan $\vert f-g\vert$. Jika daerahnya lebih mudah dijelaskan dari kiri ke kanan, integralkan kanan dikurangi kiri dalam $y$.`,
  ),

  keyPoints: [
    L(
      T`Cut the region into thin strips: a vertical strip at $x$ is $f(x)-g(x)$ tall, so $A=\int_a^b\bigl(f(x)-g(x)\bigr)\,dx$ with $f$ on top.`,
      T`Potong daerah menjadi irisan tipis: irisan tegak di $x$ setinggi $f(x)-g(x)$, jadi $A=\int_a^b\bigl(f(x)-g(x)\bigr)\,dx$ dengan $f$ di atas.`,
    ),
    L(
      T`The limits are where the curves meet: solve $f(x)=g(x)$, then test one point between the solutions to see which curve is on top.`,
      T`Batasnya adalah tempat kedua kurva bertemu: selesaikan $f(x)=g(x)$, lalu uji satu titik di antara penyelesaian untuk melihat kurva mana yang di atas.`,
    ),
    L(
      T`When the curves cross, $\int(f-g)\,dx$ lets the parts cancel; the area is $\int\vert f-g\vert\,dx$, found by splitting at the crossings.`,
      T`Saat kurva berpotongan, $\int(f-g)\,dx$ membiarkan bagian-bagiannya saling meniadakan; luasnya adalah $\int\vert f-g\vert\,dx$, yang dicari dengan membagi di titik potong.`,
    ),
    L(
      T`With flat strips the strip length is right minus left, and the integral runs over $y$: sometimes one integral instead of two.`,
      T`Dengan irisan datar panjang irisan adalah kanan dikurangi kiri, dan integralnya berjalan atas $y$: kadang satu integral, bukan dua.`,
    ),
    L(
      T`On $[-a,a]$ an even function gives $2\int_0^af\,dx$ and an odd function gives $0$, but the area under an odd function is still twice the right half.`,
      T`Pada $[-a,a]$ fungsi genap memberi $2\int_0^af\,dx$ dan fungsi ganjil memberi $0$, tetapi luas di bawah fungsi ganjil tetap dua kali setengah kanannya.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- the formula */
    {
      id: 'the-formula',
      heading: L('How do you find the area between two curves?', 'Bagaimana cara mencari luas di antara dua kurva?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**If $f(x)\ge g(x)$ on $[a,b]$, the area between the graphs is $A=\int_a^b\bigl(f(x)-g(x)\bigr)\,dx$: the integral of the top curve minus the bottom curve.** Cut the region into thin vertical strips of width $\Delta x$. The strip at $x$ is as tall as the gap between the curves, $f(x)-g(x)$, so its area is about $\bigl(f(x)-g(x)\bigr)\Delta x$. Adding the strips and letting them get thinner gives the integral, in the same way as for the [definite integral](article:definite-integral) of a single function.

The difference is the right thing to integrate even when the curves go below the $x$ axis. Lifting both curves by the same amount changes neither the gap between them nor the area of the region, so only the gap matters. By linearity, the formula is also $A=\int_a^b f(x)\,dx-\int_a^b g(x)\,dx$: the area under the top curve minus the area under the bottom curve.

**Example 1: a lens.** The line $y=x$ and the parabola $y=x^2$ meet at $x=0$ and $x=1$, and the line is on top between them:
$$A=\int_0^1\left(x-x^2\right)dx=\left[\frac{x^2}{2}-\frac{x^3}{3}\right]_0^1=\frac12-\frac13=\frac16.$$

**Example 2: a root and a parabola.** Between the same limits $\sqrt x$ is above $x^2$:
$$A=\int_0^1\left(\sqrt x-x^2\right)dx=\frac23-\frac13=\frac13.$$

In the widget, choose a region and cut it into strips. Each strip is drawn with the height of the gap at its middle, and the sum of their areas is compared with the exact area.`,
            T`**Jika $f(x)\ge g(x)$ pada $[a,b]$, luas di antara kedua grafik adalah $A=\int_a^b\bigl(f(x)-g(x)\bigr)\,dx$: integral kurva atas dikurangi kurva bawah.** Potong daerah menjadi irisan tegak yang tipis selebar $\Delta x$. Irisan di $x$ setinggi jarak antara kedua kurva, $f(x)-g(x)$, sehingga luasnya sekitar $\bigl(f(x)-g(x)\bigr)\Delta x$. Menjumlahkan irisan dan membiarkannya makin tipis menghasilkan integral, sama seperti pada [integral tentu](article:definite-integral) sebuah fungsi.

Selisihnya adalah hal yang tepat untuk diintegralkan bahkan ketika kurva turun di bawah sumbu $x$. Mengangkat kedua kurva dengan jumlah yang sama tidak mengubah jarak di antara keduanya maupun luas daerahnya, sehingga hanya jaraknya yang penting. Karena sifat linear, rumusnya juga $A=\int_a^b f(x)\,dx-\int_a^b g(x)\,dx$: luas di bawah kurva atas dikurangi luas di bawah kurva bawah.

**Contoh 1: sebuah lensa.** Garis $y=x$ dan parabola $y=x^2$ bertemu di $x=0$ dan $x=1$, dan garis berada di atas di antara keduanya:
$$A=\int_0^1\left(x-x^2\right)dx=\left[\frac{x^2}{2}-\frac{x^3}{3}\right]_0^1=\frac12-\frac13=\frac16.$$

**Contoh 2: akar dan parabola.** Di antara batas yang sama $\sqrt x$ berada di atas $x^2$:
$$A=\int_0^1\left(\sqrt x-x^2\right)dx=\frac23-\frac13=\frac13.$$

Pada widget, pilih sebuah daerah dan potong menjadi irisan. Tiap irisan digambar setinggi jarak di tengahnya, dan jumlah luasnya dibandingkan dengan luas eksak.`,
          ),
        },
        { kind: 'widget', name: 'abslice' },
        {
          kind: 'text',
          text: L(
            T`Start with one strip and add more: the sum jumps toward the exact area and settles within a few thousandths by forty strips. The error shrinks like the square of the strip width for these smooth regions, which is why a modest number of strips is enough in the code later in this article.`,
            T`Mulailah dengan satu irisan dan tambahkan lagi: jumlahnya melompat mendekati luas eksak dan menetap dalam beberapa per seribu pada empat puluh irisan. Galatnya mengecil seperti kuadrat lebar irisan untuk daerah mulus ini, itulah sebabnya jumlah irisan yang tidak banyak sudah cukup pada kode di bagian akhir artikel ini.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- setting up */
    {
      id: 'setting-up',
      heading: L('How do you find the limits and decide which curve is on top?', 'Bagaimana mencari batas dan menentukan kurva mana yang di atas?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Set the two formulas equal to find where the curves meet: those solutions are the limits. Then test one point between them to see which curve is on top.** A region that a problem calls enclosed by two curves is the part between consecutive meeting points, so the crossings supply the limits. Take **Example 3**, the region between the line $y=x+2$ and the parabola $y=x^2$:

| Step | What to do | In Example 3 |
|---|---|---|
| 1 | Sketch or picture both graphs | a line cutting a parabola at two points |
| 2 | Solve $f(x)=g(x)$ | $x^2=x+2$ gives $(x-2)(x+1)=0$, so $x=-1$ and $x=2$ |
| 3 | Test a point between the crossings | at $x=0$ the line gives $2$ and the parabola $0$: the line is on top |
| 4 | Integrate top minus bottom | $\int_{-1}^{2}\left(x+2-x^2\right)dx$ |
| 5 | Evaluate | $\left[\frac{x^2}{2}+2x-\frac{x^3}{3}\right]_{-1}^{2}=\frac{10}{3}+\frac76=\frac92$ |

The test in step 3 matters: it settles the order without a good picture. If the problem gives vertical lines $x=a$ and $x=b$ as the limits, use those instead, but still check whether the curves cross between them, which the next section explains.

The same limits appear in the exact-area line of the widget above: choose "$y=x+2$, $y=x^2$" and you get $\frac92=4.5$.`,
            T`**Samakan kedua rumus untuk menemukan tempat kurva bertemu: penyelesaian itu adalah batasnya. Lalu uji satu titik di antaranya untuk melihat kurva mana yang di atas.** Daerah yang disebut soal dibatasi oleh dua kurva adalah bagian di antara titik-titik temu yang berurutan, sehingga titik potong menyediakan batasnya. Ambil **Contoh 3**, daerah di antara garis $y=x+2$ dan parabola $y=x^2$:

| Langkah | Yang dilakukan | Pada Contoh 3 |
|---|---|---|
| 1 | Gambar atau bayangkan kedua grafik | sebuah garis memotong parabola di dua titik |
| 2 | Selesaikan $f(x)=g(x)$ | $x^2=x+2$ memberi $(x-2)(x+1)=0$, jadi $x=-1$ dan $x=2$ |
| 3 | Uji satu titik di antara titik potong | di $x=0$ garis bernilai $2$ dan parabola $0$: garis di atas |
| 4 | Integralkan atas dikurangi bawah | $\int_{-1}^{2}\left(x+2-x^2\right)dx$ |
| 5 | Hitung | $\left[\frac{x^2}{2}+2x-\frac{x^3}{3}\right]_{-1}^{2}=\frac{10}{3}+\frac76=\frac92$ |

Uji pada langkah 3 itu penting: ia menentukan urutannya tanpa gambar yang bagus. Jika soal memberi garis tegak $x=a$ dan $x=b$ sebagai batas, pakai itu, tetapi tetap periksa apakah kurva berpotongan di antaranya, yang dijelaskan pada bagian berikutnya.

Batas yang sama muncul pada baris luas eksak di widget di atas: pilih "$y=x+2$, $y=x^2$" dan hasilnya $\frac92=4{,}5$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- crossing */
    {
      id: 'crossing',
      heading: L('What if the curves cross inside the interval?', 'Bagaimana jika kurva berpotongan di dalam selang?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Then top and bottom swap, and the plain integral of $f-g$ no longer gives the area: split the interval at every crossing, or integrate $\vert f-g\vert$, which counts every stretch as positive.** Where $g$ is above $f$ the difference $f-g$ is negative, so that stretch is subtracted, and parts cancel that should have been added.

**Example 4: a cubic and a line.** The curves $y=x^3$ and $y=x$ meet where $x^3=x$, that is at $x=-1$, $x=0$ and $x=1$, not only at the two ends. From $-1$ to $1$:
$$\int_{-1}^{1}\left(x^3-x\right)dx=\left[\frac{x^4}{4}-\frac{x^2}{2}\right]_{-1}^{1}=0,$$
because the two stretches are mirror images, one counted $-\frac14$ and the other $+\frac14$. The area is the sum of their sizes:
$$A=\int_{-1}^{0}\left(x^3-x\right)dx-\int_{0}^{1}\left(x^3-x\right)dx=\frac14+\frac14=\frac12.$$

**Example 5: sine and cosine.** On $[0,2\pi]$ the graphs of $\sin x$ and $\cos x$ cross at $x=\frac\pi4$ and $x=\frac{5\pi}4$. An antiderivative of $\sin x-\cos x$ is $D(x)=-\cos x-\sin x$, and each stretch is the size of the change of $D$:

| Stretch | Which is on top | Size of the stretch |
|---|---|---|
| $0$ to $\frac\pi4$ | $\cos x$ | $\sqrt2-1\approx0.4142$ |
| $\frac\pi4$ to $\frac{5\pi}4$ | $\sin x$ | $2\sqrt2\approx2.8284$ |
| $\frac{5\pi}4$ to $2\pi$ | $\cos x$ | $\sqrt2+1\approx2.4142$ |

The sizes add up to $4\sqrt2\approx5.6569$, while the signed integral $\int_0^{2\pi}(\sin x-\cos x)\,dx$ is $0$. Move the right end in the widget past the crossing points and watch the two numbers part ways: gold marks the stretches where the second curve is on top.`,
            T`**Maka atas dan bawah bertukar, dan integral biasa $f-g$ tidak lagi memberi luas: bagi selang di setiap titik potong, atau integralkan $\vert f-g\vert$, yang menghitung setiap bagian sebagai positif.** Di tempat $g$ berada di atas $f$ selisih $f-g$ negatif, sehingga bagian itu dikurangkan, dan bagian yang seharusnya ditambahkan saling meniadakan.

**Contoh 4: kubik dan garis.** Kurva $y=x^3$ dan $y=x$ bertemu di tempat $x^3=x$, yaitu di $x=-1$, $x=0$, dan $x=1$, bukan hanya di kedua ujung. Dari $-1$ sampai $1$:
$$\int_{-1}^{1}\left(x^3-x\right)dx=\left[\frac{x^4}{4}-\frac{x^2}{2}\right]_{-1}^{1}=0,$$
karena kedua bagiannya bayangan cermin, yang satu terhitung $-\frac14$ dan yang lain $+\frac14$. Luasnya adalah jumlah ukuran keduanya:
$$A=\int_{-1}^{0}\left(x^3-x\right)dx-\int_{0}^{1}\left(x^3-x\right)dx=\frac14+\frac14=\frac12.$$

**Contoh 5: sinus dan kosinus.** Pada $[0,2\pi]$ grafik $\sin x$ dan $\cos x$ berpotongan di $x=\frac\pi4$ dan $x=\frac{5\pi}4$. Antiturunan $\sin x-\cos x$ adalah $D(x)=-\cos x-\sin x$, dan tiap bagian berukuran perubahan $D$:

| Bagian | Yang di atas | Ukuran bagian |
|---|---|---|
| $0$ sampai $\frac\pi4$ | $\cos x$ | $\sqrt2-1\approx0{,}4142$ |
| $\frac\pi4$ sampai $\frac{5\pi}4$ | $\sin x$ | $2\sqrt2\approx2{,}8284$ |
| $\frac{5\pi}4$ sampai $2\pi$ | $\cos x$ | $\sqrt2+1\approx2{,}4142$ |

Ukuran-ukuran itu berjumlah $4\sqrt2\approx5{,}6569$, sedangkan integral bertanda $\int_0^{2\pi}(\sin x-\cos x)\,dx$ bernilai $0$. Geser ujung kanan pada widget melewati titik potong dan lihat kedua bilangan berpisah: warna emas menandai bagian tempat kurva kedua di atas.`,
          ),
        },
        { kind: 'widget', name: 'abcross' },
      ],
    },

    /* ----------------------------------------------------------------------------- along y */
    {
      id: 'along-y',
      heading: L('When should you integrate with respect to y?', 'Kapan sebaiknya mengintegralkan terhadap y?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**When the region is easier to describe by a right curve and a left curve than by a top and a bottom, cut it into flat strips of thickness $dy$ and integrate right minus left: $A=\int_c^d\bigl(x_{\text{right}}(y)-x_{\text{left}}(y)\bigr)\,dy$.** Nothing else changes. The strip is now horizontal, its length is the gap from the left curve to the right curve, and the limits are $y$ values.

**Example 6: a parabola and a line.** The region between $x=y^2$ and $y=x-2$, which is the line $x=y+2$, is the same region as in Example 3 turned on its side. The curves meet where $y^2=y+2$, at $y=-1$ and $y=2$. With flat strips one integral is enough:
$$A=\int_{-1}^{2}\left(y+2-y^2\right)dy=\frac92.$$
With upright strips the lower boundary changes formula at $x=1$, where the parabola's lower branch $-\sqrt x$ meets the line, so two integrals are needed:
$$A=\int_0^1 2\sqrt x\,dx+\int_1^4\left(\sqrt x-(x-2)\right)dx=\frac43+\frac{19}6=\frac92.$$
Both ways give the same area, and the choice only decides the amount of work.

| Region | Upright strips ($dx$) | Flat strips ($dy$) |
|---|---|---|
| $x=y^2$ and $y=x-2$ | $2$ integrals | $1$ integral |
| $x=y^2$ and $x=2-y^2$ | $2$ integrals | $1$ integral, $\int_{-1}^{1}\left(2-2y^2\right)dy=\frac83$ |
| $x=0$, $y=0$, $y=1$ and $y=\ln x$ | $2$ integrals | $1$ integral, $\int_0^1e^y\,dy=e-1$ |

A quick rule: count how many different formulas bound the region from above and below, and from the right and the left, and choose the direction that has fewer. Slide the strip across each region in the widget and watch where its formulas change.`,
            T`**Bila daerah lebih mudah dijelaskan dengan kurva kanan dan kurva kiri daripada atas dan bawah, potong menjadi irisan datar setebal $dy$ dan integralkan kanan dikurangi kiri: $A=\int_c^d\bigl(x_{\text{kanan}}(y)-x_{\text{kiri}}(y)\bigr)\,dy$.** Tidak ada yang lain berubah. Irisannya kini mendatar, panjangnya adalah jarak dari kurva kiri ke kurva kanan, dan batasnya adalah nilai $y$.

**Contoh 6: parabola dan garis.** Daerah di antara $x=y^2$ dan $y=x-2$, yaitu garis $x=y+2$, adalah daerah yang sama dengan Contoh 3 yang direbahkan. Kedua kurva bertemu di $y^2=y+2$, yaitu $y=-1$ dan $y=2$. Dengan irisan datar satu integral sudah cukup:
$$A=\int_{-1}^{2}\left(y+2-y^2\right)dy=\frac92.$$
Dengan irisan tegak batas bawahnya berganti rumus di $x=1$, tempat cabang bawah parabola $-\sqrt x$ bertemu garis, sehingga dibutuhkan dua integral:
$$A=\int_0^1 2\sqrt x\,dx+\int_1^4\left(\sqrt x-(x-2)\right)dx=\frac43+\frac{19}6=\frac92.$$
Kedua cara memberi luas yang sama, dan pilihannya hanya menentukan banyaknya pekerjaan.

| Daerah | Irisan tegak ($dx$) | Irisan datar ($dy$) |
|---|---|---|
| $x=y^2$ dan $y=x-2$ | $2$ integral | $1$ integral |
| $x=y^2$ dan $x=2-y^2$ | $2$ integral | $1$ integral, $\int_{-1}^{1}\left(2-2y^2\right)dy=\frac83$ |
| $x=0$, $y=0$, $y=1$, dan $y=\ln x$ | $2$ integral | $1$ integral, $\int_0^1e^y\,dy=e-1$ |

Aturan cepat: hitung berapa rumus berbeda yang membatasi daerah dari atas dan bawah, dan dari kanan dan kiri, lalu pilih arah yang rumusnya lebih sedikit. Geser irisan melintasi tiap daerah pada widget dan lihat di mana rumusnya berganti.`,
          ),
        },
        { kind: 'widget', name: 'abxy' },
      ],
    },

    /* ----------------------------------------------------------------------------- symmetry */
    {
      id: 'symmetry',
      heading: L('How does symmetry shorten an area problem?', 'Bagaimana simetri mempersingkat soal luas?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**An even function, with $f(-x)=f(x)$, has $\int_{-a}^{a}f(x)\,dx=2\int_0^af(x)\,dx$, and an odd function, with $f(-x)=-f(x)$, has $\int_{-a}^{a}f(x)\,dx=0$.** The graph of an even function is a mirror image across the $y$ axis, and the graph of an odd function turns into itself when rotated half a turn about the origin.

The reason is a [substitution](article:integration-by-substitution). Split the integral at $0$, and in the left half put $u=-x$, so $du=-dx$ and the limits $-a$ and $0$ become $a$ and $0$:
$$\int_{-a}^{0}f(x)\,dx=\int_0^{a}f(-u)\,du.$$
For an even function this is $\int_0^af$ and the two halves are equal. For an odd function it is $-\int_0^af$ and the halves cancel.

**Examples.** $\int_{-2}^{2}x^2\,dx=2\cdot\frac83=\frac{16}3$ because $x^2$ is even, and $\int_{-\pi}^{\pi}\sin x\,dx=0$ because $\sin x$ is odd. A function that is neither can still be split into an even part and an odd part: in $x^2+x$ the odd part $x$ cancels and the even part $x^2$ remains, so $\int_{-1}^{1}\left(x^2+x\right)dx=2\int_0^1x^2\,dx=\frac23$.

**Symmetry for areas.** The area between $y=1-x^2$ and $y=x^2-1$ on $[-1,1]$ has an even integrand $2-2x^2$, so $A=2\int_0^1\left(2-2x^2\right)dx=\frac83$. But take care: the integral of an odd function is $0$, while the area it bounds is not. The area between $y=x^3$ and the $x$ axis on $[-1,1]$ is $2\int_0^1x^3\,dx=\frac12$, because the area uses $\vert x^3\vert$, and $\vert x^3\vert$ is even.`,
            T`**Fungsi genap, dengan $f(-x)=f(x)$, memiliki $\int_{-a}^{a}f(x)\,dx=2\int_0^af(x)\,dx$, dan fungsi ganjil, dengan $f(-x)=-f(x)$, memiliki $\int_{-a}^{a}f(x)\,dx=0$.** Grafik fungsi genap adalah bayangan cermin terhadap sumbu $y$, dan grafik fungsi ganjil menjadi dirinya sendiri bila diputar setengah putaran terhadap titik asal.

Alasannya adalah sebuah [substitusi](article:integration-by-substitution). Bagi integral di $0$, dan pada setengah kiri ambil $u=-x$, sehingga $du=-dx$ dan batas $-a$ dan $0$ menjadi $a$ dan $0$:
$$\int_{-a}^{0}f(x)\,dx=\int_0^{a}f(-u)\,du.$$
Untuk fungsi genap ini sama dengan $\int_0^af$ dan kedua setengahnya sama besar. Untuk fungsi ganjil ini $-\int_0^af$ dan kedua setengahnya saling meniadakan.

**Contoh.** $\int_{-2}^{2}x^2\,dx=2\cdot\frac83=\frac{16}3$ karena $x^2$ genap, dan $\int_{-\pi}^{\pi}\sin x\,dx=0$ karena $\sin x$ ganjil. Fungsi yang bukan keduanya tetap dapat dipisah menjadi bagian genap dan bagian ganjil: pada $x^2+x$ bagian ganjil $x$ saling meniadakan dan bagian genap $x^2$ tersisa, sehingga $\int_{-1}^{1}\left(x^2+x\right)dx=2\int_0^1x^2\,dx=\frac23$.

**Simetri untuk luas.** Luas di antara $y=1-x^2$ dan $y=x^2-1$ pada $[-1,1]$ memiliki integran genap $2-2x^2$, jadi $A=2\int_0^1\left(2-2x^2\right)dx=\frac83$. Namun hati-hati: integral fungsi ganjil bernilai $0$, sedangkan luas yang dibatasinya tidak. Luas di antara $y=x^3$ dan sumbu $x$ pada $[-1,1]$ adalah $2\int_0^1x^3\,dx=\frac12$, karena luas memakai $\vert x^3\vert$, dan $\vert x^3\vert$ genap.`,
          ),
        },
        { kind: 'widget', name: 'absym' },
      ],
    },

    /* ----------------------------------------------------------------------------- archimedes */
    {
      id: 'archimedes',
      heading: L('What did Archimedes prove about the area of a parabola?', 'Apa yang dibuktikan Archimedes tentang luas parabola?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Archimedes proved that the region between a parabola and a chord has area $\frac43$ of the triangle inscribed in it. The integral gives the same number: for $y=x^2$ and the chord through $x=p$ and $x=q$ the area is $\frac{(q-p)^3}{6}$.** In his Quadrature of the Parabola, Archimedes squared a segment of a parabola by the method of exhaustion. Boyer places the result in its Proposition 17, and notes that Archimedes argued by a double reductio ad absurdum that the segment can be neither larger nor smaller than $\frac43$ of the triangle. The triangle in the proof has the chord as its base and, as its third vertex, the point of the parabola where the tangent is parallel to the chord. Each further round of triangles added a quarter of the previous round, so the areas formed the series $T\left(1+\frac14+\frac1{16}+\cdots\right)=\frac43T$, though Archimedes did not speak of an infinite sum.

In his Method, Katz reports, he first found the same result by balancing strips of the segment against strips of a triangle on a lever, and knew that this was a guide to the result and not a proof.

**The integral agrees.** Take the parabola $y=x^2$ and the chord through the points with $x=p$ and $x=q$. The chord is the line $y=(p+q)x-pq$, and
$$(p+q)x-pq-x^2=(x-p)(q-x),$$
so the area is
$$\int_p^q(x-p)(q-x)\,dx=\frac{(q-p)^3}{6}.$$
With $p=-1$ and $q=2$ this is $\frac{27}{6}=\frac92$, the area of Example 3. The tangent to $y=x^2$ at $x=\frac12$ has slope $1$, the same as the chord $y=x+2$, so the third vertex of Archimedes' triangle is $\left(\frac12,\frac14\right)$. The triangle with vertices $(-1,1)$, $(2,4)$ and $\left(\frac12,\frac14\right)$ has area $\frac{27}8$, and $\frac43\cdot\frac{27}{8}=\frac92$. In general the triangle has area $\frac{(q-p)^3}{8}$, and $\frac43\cdot\frac{(q-p)^3}{8}=\frac{(q-p)^3}{6}$.

**What came later.** Evangelista Torricelli published De Dimensione Parabolae in 1644, with twenty-one proofs of the quadrature of the parabola, about half by indivisibles and half by exhaustion, according to Boyer. The step from such special results to a general rule came with the integral: once an antiderivative could be found, the area between two curves was the integral of their difference, as in the sections above.`,
            T`**Archimedes membuktikan bahwa daerah di antara parabola dan sebuah tali busur berluas $\frac43$ dari segitiga yang terlukis di dalamnya. Integral memberi bilangan yang sama: untuk $y=x^2$ dan tali busur melalui $x=p$ dan $x=q$ luasnya $\frac{(q-p)^3}{6}$.** Dalam Quadrature of the Parabola, Archimedes mengkuadratkan sebuah segmen parabola dengan metode penghabisan. Boyer menempatkan hasil itu pada Proposisi 17-nya, dan mencatat bahwa Archimedes berargumen dengan reductio ad absurdum ganda bahwa segmen itu tidak dapat lebih besar maupun lebih kecil dari $\frac43$ segitiga tersebut. Segitiga dalam buktinya beralas tali busur dan, sebagai titik sudut ketiga, titik parabola tempat garis singgung sejajar tali busur. Setiap putaran segitiga berikutnya menambah seperempat dari putaran sebelumnya, sehingga luasnya membentuk deret $T\left(1+\frac14+\frac1{16}+\cdots\right)=\frac43T$, meskipun Archimedes tidak berbicara tentang jumlah tak hingga.

Dalam Method-nya, lapor Katz, ia pertama-tama menemukan hasil yang sama dengan menyeimbangkan irisan segmen terhadap irisan sebuah segitiga pada tuas, dan tahu bahwa itu penuntun menuju hasil dan bukan bukti.

**Integral sepakat.** Ambil parabola $y=x^2$ dan tali busur melalui titik-titik dengan $x=p$ dan $x=q$. Tali busurnya adalah garis $y=(p+q)x-pq$, dan
$$(p+q)x-pq-x^2=(x-p)(q-x),$$
sehingga luasnya
$$\int_p^q(x-p)(q-x)\,dx=\frac{(q-p)^3}{6}.$$
Dengan $p=-1$ dan $q=2$ ini $\frac{27}{6}=\frac92$, luas Contoh 3. Garis singgung $y=x^2$ di $x=\frac12$ berkemiringan $1$, sama dengan tali busur $y=x+2$, sehingga titik sudut ketiga segitiga Archimedes adalah $\left(\frac12,\frac14\right)$. Segitiga dengan titik sudut $(-1,1)$, $(2,4)$, dan $\left(\frac12,\frac14\right)$ berluas $\frac{27}8$, dan $\frac43\cdot\frac{27}{8}=\frac92$. Secara umum segitiga itu berluas $\frac{(q-p)^3}{8}$, dan $\frac43\cdot\frac{(q-p)^3}{8}=\frac{(q-p)^3}{6}$.

**Yang datang kemudian.** Evangelista Torricelli menerbitkan De Dimensione Parabolae pada 1644, dengan dua puluh satu bukti kuadratur parabola, kira-kira setengahnya dengan indivisibel dan setengahnya dengan penghabisan, menurut Boyer. Langkah dari hasil khusus seperti itu menuju aturan umum datang bersama integral: begitu sebuah antiturunan dapat ditemukan, luas di antara dua kurva adalah integral selisihnya, seperti pada bagian-bagian di atas.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- in code */
    {
      id: 'area-in-code',
      heading: L('How do you compute an area between curves with code?', 'Bagaimana menghitung luas di antara kurva dengan kode?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Find the crossings, split the interval there, and integrate $\vert f-g\vert$ on each stretch.** The Python program finds the crossings of $\sin x$ and $\cos x$ on $[0,2\pi]$ by scanning for a change of sign and then bisecting, applies Simpson's rule to $\vert f-g\vert$ on each stretch, and compares with the signed integral.`,
            T`**Cari titik potongnya, bagi selang di sana, dan integralkan $\vert f-g\vert$ pada tiap bagian.** Program Python mencari titik potong $\sin x$ dan $\cos x$ pada $[0,2\pi]$ dengan memindai perubahan tanda lalu membagi dua, menerapkan kaidah Simpson pada $\vert f-g\vert$ di tiap bagian, dan membandingkannya dengan integral bertanda.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('Area between sin x and cos x', 'Luas di antara sin x dan cos x'),
          code: `import math

def f(x): return math.sin(x)
def g(x): return math.cos(x)
def h(x): return f(x) - g(x)

def simpson(fn, a, b, n=200):
    step = (b - a) / n
    total = fn(a) + fn(b)
    for i in range(1, n):
        total += (4 if i % 2 else 2) * fn(a + i * step)
    return total * step / 3

def bisect(lo, hi):
    for _ in range(60):
        mid = (lo + hi) / 2
        if h(lo) * h(mid) <= 0:
            hi = mid
        else:
            lo = mid
    return (lo + hi) / 2

a, b = 0.0, 2 * math.pi
cuts = [a]
for i in range(628):                      # scan for a change of sign
    x0, x1 = i * 0.01, (i + 1) * 0.01
    if h(x0) * h(x1) < 0:
        cuts.append(bisect(x0, x1))
cuts.append(b)

signed = round(simpson(h, a, b, 2000), 9) + 0.0   # drops rounding noise and a negative zero
area = sum(simpson(lambda x: abs(h(x)), cuts[i], cuts[i + 1]) for i in range(len(cuts) - 1))

print("crossings:", " ".join(f"{c:.6f}" for c in cuts[1:-1]))
print(f"signed: {signed:.6f}")
print(f"area: {area:.6f}")
print(f"exact: {4 * math.sqrt(2):.6f}")
# crossings: 0.785398 3.926991
# signed: 0.000000
# area: 5.656854
# exact: 5.656854`,
        },
        {
          kind: 'text',
          text: L(
            T`The JavaScript program cuts the lens between $y=x$ and $y=x^2$ into $n$ strips with the height taken at the middle of each, and prints the sum. The exact area is $\frac16\approx0.166667$.`,
            T`Program JavaScript memotong lensa di antara $y=x$ dan $y=x^2$ menjadi $n$ irisan dengan tinggi diambil di tengah tiap irisan, dan mencetak jumlahnya. Luas eksaknya $\frac16\approx0{,}166667$.`,
          ),
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('Strips of a lens', 'Irisan sebuah lensa'),
          code: `const top = (x) => x
const bottom = (x) => x * x

function strips(n) {
  const width = 1 / n
  let sum = 0
  for (let i = 0; i < n; i++) {
    const mid = (i + 0.5) * width
    sum += (top(mid) - bottom(mid)) * width
  }
  return sum
}

for (const n of [1, 10, 100]) console.log('n = ' + n + ': ' + strips(n).toFixed(6))
console.log('exact: ' + (1 / 6).toFixed(6))
// n = 1: 0.250000
// n = 10: 0.167500
// n = 100: 0.166675
// exact: 0.166667`,
        },
        {
          kind: 'text',
          text: L(
            T`The C++ program does the same for the region between $y=x+2$ and $y=x^2$ on $[-1,2]$, then evaluates Archimedes' formula $\frac{(q-p)^3}{6}$ for the same chord. Three strips already give $4.75$, and the error shrinks by a factor of $4$ every time the number of strips doubles.`,
            T`Program C++ melakukan hal yang sama untuk daerah di antara $y=x+2$ dan $y=x^2$ pada $[-1,2]$, lalu menghitung rumus Archimedes $\frac{(q-p)^3}{6}$ untuk tali busur yang sama. Tiga irisan sudah memberi $4{,}75$, dan galatnya mengecil dengan faktor $4$ setiap kali banyak irisan digandakan.`,
          ),
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('Strips against Archimedes', 'Irisan melawan Archimedes'),
          code: `#include <cstdio>
using namespace std;

double top(double x) { return x + 2; }
double bottom(double x) { return x * x; }

double strips(double a, double b, int n) {
    double w = (b - a) / n;
    double sum = 0;
    for (int i = 0; i < n; i++) {
        double mid = a + (i + 0.5) * w;
        sum += (top(mid) - bottom(mid)) * w;
    }
    return sum;
}

int main() {
    printf("3 strips: %.5f\\n", strips(-1, 2, 3));
    printf("6 strips: %.5f\\n", strips(-1, 2, 6));
    printf("30 strips: %.5f\\n", strips(-1, 2, 30));
    double p = -1, q = 2;
    printf("Archimedes: %.5f\\n", (q - p) * (q - p) * (q - p) / 6);
    return 0;
}
/* output:
3 strips: 4.75000
6 strips: 4.56250
30 strips: 4.50250
Archimedes: 4.50000
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What mistakes do people make with areas between curves?', 'Kesalahan apa yang sering terjadi pada luas di antara kurva?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**These nine slips cause most wrong answers, each shown with the correct statement.**

| Mistake | Correct |
|---|---|
| ❌ Integrating bottom minus top and reporting a negative area | An area is never negative: take top minus bottom, found by testing a point, or take the absolute value of the result. |
| ❌ $\int_{-1}^{1}\left(x^3-x\right)dx=0$, so there is no area between the curves | The curves cross at $0$; split there: the area is $\frac12$. |
| ❌ Solving $x^3=x$ and keeping only $x=1$ | A cubic can meet a line three times: $x=-1$, $0$ and $1$. Find every solution. |
| ❌ Putting the limits into $f-g$ instead of into an antiderivative | Evaluate an antiderivative of $f-g$ at $b$ and at $a$ and subtract. |
| ❌ Using the $y$ values of the meeting points as limits of a $dx$ integral | The limits of a $dx$ integral are $x$ values; of a $dy$ integral, $y$ values. |
| ❌ Using top minus bottom in a $dy$ integral | Flat strips run from the left curve to the right curve: right minus left. |
| ❌ Integrating only $f$, the top curve | That is the area under $f$ down to the axis, not the region between the curves. Subtract $g$. |
| ❌ $\int_{-a}^{a}f\,dx=0$ for every $f$ | That holds for odd functions only; an even function gives $2\int_0^af\,dx$. |
| ❌ The area between $y=x^3$ and the $x$ axis on $[-1,1]$ is $0$ by symmetry | The integral is $0$, the area is $2\int_0^1x^3\,dx=\frac12$. |`,
            T`**Sembilan kekeliruan ini penyebab sebagian besar jawaban salah, masing-masing dengan pernyataan yang benar.**

| Kesalahan | Yang benar |
|---|---|
| ❌ Mengintegralkan bawah dikurangi atas dan melaporkan luas negatif | Luas tidak pernah negatif: ambil atas dikurangi bawah, yang dicari dengan menguji satu titik, atau ambil nilai mutlak hasilnya. |
| ❌ $\int_{-1}^{1}\left(x^3-x\right)dx=0$, jadi tidak ada luas di antara kurva | Kedua kurva berpotongan di $0$; bagi di sana: luasnya $\frac12$. |
| ❌ Menyelesaikan $x^3=x$ dan hanya mengambil $x=1$ | Kubik dapat bertemu garis tiga kali: $x=-1$, $0$, dan $1$. Cari setiap penyelesaian. |
| ❌ Memasukkan batas ke $f-g$ dan bukan ke antiturunan | Hitung antiturunan $f-g$ di $b$ dan di $a$ lalu kurangkan. |
| ❌ Memakai nilai $y$ titik temu sebagai batas integral $dx$ | Batas integral $dx$ adalah nilai $x$; integral $dy$, nilai $y$. |
| ❌ Memakai atas dikurangi bawah pada integral $dy$ | Irisan datar berjalan dari kurva kiri ke kurva kanan: kanan dikurangi kiri. |
| ❌ Hanya mengintegralkan $f$, kurva atas | Itu luas di bawah $f$ sampai sumbu, bukan daerah di antara kurva. Kurangkan $g$. |
| ❌ $\int_{-a}^{a}f\,dx=0$ untuk setiap $f$ | Itu hanya berlaku untuk fungsi ganjil; fungsi genap memberi $2\int_0^af\,dx$. |
| ❌ Luas di antara $y=x^3$ dan sumbu $x$ pada $[-1,1]$ adalah $0$ karena simetri | Integralnya $0$, luasnya $2\int_0^1x^3\,dx=\frac12$. |`,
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
          title: L('A line and a parabola', 'Sebuah garis dan parabola'),
          step: {
            kind: 'math',
            id: 'p1',
            hints: [L(T`Solve $x^2=2x$ for the limits, then test a point such as $x=1$ to see which curve is on top.`, T`Selesaikan $x^2=2x$ untuk batasnya, lalu uji titik seperti $x=1$ untuk melihat kurva mana yang di atas.`), L(T`The integral is $\int_0^2\left(2x-x^2\right)dx$.`, T`Integralnya $\int_0^2\left(2x-x^2\right)dx$.`)],
            explain: L(T`The curves meet at $x=0$ and $x=2$, and at $x=1$ the line gives $2$ and the parabola $1$. So $A=\int_0^2\left(2x-x^2\right)dx=\left[x^2-\frac{x^3}{3}\right]_0^2=4-\frac83=\frac43\approx1.3333$.`, T`Kedua kurva bertemu di $x=0$ dan $x=2$, dan di $x=1$ garis bernilai $2$ dan parabola $1$. Jadi $A=\int_0^2\left(2x-x^2\right)dx=\left[x^2-\frac{x^3}{3}\right]_0^2=4-\frac83=\frac43\approx1{,}3333$.`),
            prompt: L(T`Find the area between $y=2x$ and $y=x^2$. Give the larger meeting point and the area.`, T`Carilah luas di antara $y=2x$ dan $y=x^2$. Berikan titik temu yang lebih besar dan luasnya.`),
            given: String.raw`y=2x,\quad y=x^2`,
            blanks: [
              { label: 'x =', answer: 2, tol: 0.001 },
              { label: 'A =', answer: 1.3333, tol: 0.001 },
            ],
          },
        },
        {
          kind: 'activity',
          title: L('Two exponentials', 'Dua eksponensial'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`On $[0,1]$ the curve $e^x$ is on top, since $e^x\ge1\ge e^{-x}$ there.`, T`Pada $[0,1]$ kurva $e^x$ di atas, karena $e^x\ge1\ge e^{-x}$ di sana.`), L(T`An antiderivative of $e^x-e^{-x}$ is $e^x+e^{-x}$.`, T`Antiturunan $e^x-e^{-x}$ adalah $e^x+e^{-x}$.`)],
            explain: L(T`$A=\int_0^1\left(e^x-e^{-x}\right)dx=\left[e^x+e^{-x}\right]_0^1=e+e^{-1}-2\approx1.0862$.`, T`$A=\int_0^1\left(e^x-e^{-x}\right)dx=\left[e^x+e^{-x}\right]_0^1=e+e^{-1}-2\approx1{,}0862$.`),
            prompt: L(T`Find the area between $y=e^x$ and $y=e^{-x}$ from $x=0$ to $x=1$.`, T`Carilah luas di antara $y=e^x$ dan $y=e^{-x}$ dari $x=0$ sampai $x=1$.`),
            given: String.raw`y=e^x,\quad y=e^{-x},\quad 0\le x\le1`,
            blanks: [{ label: 'A =', answer: 1.0862, tol: 0.001 }],
          },
        },
        {
          kind: 'activity',
          title: L('Curves that cross', 'Kurva yang berpotongan'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`Solve $\sin x=\cos x$ on $[0,\pi]$: it happens at $x=\frac\pi4$. Split the integral there.`, T`Selesaikan $\sin x=\cos x$ pada $[0,\pi]$: terjadi di $x=\frac\pi4$. Bagi integralnya di sana.`), L(T`On $\left[0,\frac\pi4\right]$ the cosine is on top, on $\left[\frac\pi4,\pi\right]$ the sine is.`, T`Pada $\left[0,\frac\pi4\right]$ kosinus di atas, pada $\left[\frac\pi4,\pi\right]$ sinus di atas.`)],
            explain: L(T`The first stretch is $\int_0^{\pi/4}(\cos x-\sin x)\,dx=\sqrt2-1\approx0.4142$. The second is $\int_{\pi/4}^{\pi}(\sin x-\cos x)\,dx=1+\sqrt2$. Together $A=2\sqrt2\approx2.8284$.`, T`Bagian pertama $\int_0^{\pi/4}(\cos x-\sin x)\,dx=\sqrt2-1\approx0{,}4142$. Bagian kedua $\int_{\pi/4}^{\pi}(\sin x-\cos x)\,dx=1+\sqrt2$. Bersama-sama $A=2\sqrt2\approx2{,}8284$.`),
            prompt: L(T`Find the area between $y=\sin x$ and $y=\cos x$ from $x=0$ to $x=\pi$. Give the first stretch and the total.`, T`Carilah luas di antara $y=\sin x$ dan $y=\cos x$ dari $x=0$ sampai $x=\pi$. Berikan bagian pertama dan totalnya.`),
            given: String.raw`y=\sin x,\quad y=\cos x,\quad 0\le x\le\pi`,
            blanks: [
              { label: { en: '\\text{first stretch} =', id: '\\text{bagian pertama} =' }, answer: 0.4142, tol: 0.001 },
              { label: 'A =', answer: 2.8284, tol: 0.001 },
            ],
          },
        },
        {
          kind: 'activity',
          title: L('Flat strips', 'Irisan datar'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`Solve $y^2=3-2y$ for the lowest $y$ at which the curves meet. The right curve is $x=3-2y$.`, T`Selesaikan $y^2=3-2y$ untuk $y$ terendah tempat kurva bertemu. Kurva kanannya $x=3-2y$.`), L(T`The integral is $\int_{-3}^{1}\left(3-2y-y^2\right)dy$.`, T`Integralnya $\int_{-3}^{1}\left(3-2y-y^2\right)dy$.`)],
            explain: L(T`$y^2+2y-3=0$ gives $y=-3$ and $y=1$, and the line $x=3-2y$ is to the right of $x=y^2$ between them. $A=\left[3y-y^2-\frac{y^3}{3}\right]_{-3}^{1}=\frac53+9=\frac{32}3\approx10.6667$.`, T`$y^2+2y-3=0$ memberi $y=-3$ dan $y=1$, dan garis $x=3-2y$ berada di kanan $x=y^2$ di antara keduanya. $A=\left[3y-y^2-\frac{y^3}{3}\right]_{-3}^{1}=\frac53+9=\frac{32}3\approx10{,}6667$.`),
            prompt: L(T`Integrate with respect to $y$ to find the area between $x=y^2$ and $x=3-2y$. Give the lower limit and the area.`, T`Integralkan terhadap $y$ untuk mencari luas di antara $x=y^2$ dan $x=3-2y$. Berikan batas bawah dan luasnya.`),
            given: String.raw`x=y^2,\quad x=3-2y`,
            blanks: [
              { label: { en: 'y_{\\text{low}} =', id: 'y_{\\text{bawah}} =' }, answer: -3, tol: 0.001 },
              { label: 'A =', answer: 10.6667, tol: 0.001 },
            ],
          },
        },
        {
          kind: 'activity',
          title: L('Using symmetry', 'Memakai simetri'),
          step: {
            kind: 'math',
            id: 'p5',
            hints: [L(T`Split the integrand: $x^3$ is odd and $3x^2+1$ is even.`, T`Pisahkan integrannya: $x^3$ ganjil dan $3x^2+1$ genap.`), L(T`The odd part gives $0$, and the even part gives $2\int_0^2\left(3x^2+1\right)dx$.`, T`Bagian ganjil memberi $0$, dan bagian genap memberi $2\int_0^2\left(3x^2+1\right)dx$.`)],
            explain: L(T`The odd part $x^3$ cancels. The even part gives $2\left[x^3+x\right]_0^2=2\cdot10=20$.`, T`Bagian ganjil $x^3$ saling meniadakan. Bagian genap memberi $2\left[x^3+x\right]_0^2=2\cdot10=20$.`),
            prompt: L(T`Evaluate $\int_{-2}^{2}\left(x^3+3x^2+1\right)dx$ with symmetry.`, T`Hitung $\int_{-2}^{2}\left(x^3+3x^2+1\right)dx$ dengan simetri.`),
            given: String.raw`\int_{-2}^{2}\left(x^3+3x^2+1\right)dx`,
            blanks: [{ label: 'I =', answer: 20, tol: 0.001 }],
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
              L(T`If $f\ge g$ on $[a,b]$, the area between the graphs is $\int_a^b(f-g)\,dx$.`, T`Jika $f\ge g$ pada $[a,b]$, luas di antara kedua grafik adalah $\int_a^b(f-g)\,dx$.`),
              L(T`If the curves cross inside $[a,b]$, then $\int_a^b(f-g)\,dx$ is still the area.`, T`Jika kurva berpotongan di dalam $[a,b]$, maka $\int_a^b(f-g)\,dx$ tetap luasnya.`),
              L(T`$\int_{-1}^{1}x^3\,dx=0$, so the area between $y=x^3$ and the $x$ axis on $[-1,1]$ is $0$.`, T`$\int_{-1}^{1}x^3\,dx=0$, jadi luas di antara $y=x^3$ dan sumbu $x$ pada $[-1,1]$ adalah $0$.`),
              L(T`For an even function, $\int_{-a}^{a}f\,dx=2\int_0^af\,dx$.`, T`Untuk fungsi genap, $\int_{-a}^{a}f\,dx=2\int_0^af\,dx$.`),
              L(T`With flat strips the strip length is right minus left.`, T`Dengan irisan datar panjang irisan adalah kanan dikurangi kiri.`),
            ],
            answer: [true, false, false, true, true],
            explain: L(
              T`The top-minus-bottom formula needs $f\ge g$. Crossing curves make parts cancel. The integral of the odd $x^3$ is $0$, but the area is $\frac12$. The even-function rule is right, and flat strips run from the left curve to the right one.`,
              T`Rumus atas dikurangi bawah memerlukan $f\ge g$. Kurva yang berpotongan membuat bagian saling meniadakan. Integral $x^3$ yang ganjil adalah $0$, tetapi luasnya $\frac12$. Aturan fungsi genap benar, dan irisan datar berjalan dari kurva kiri ke kurva kanan.`,
            ),
            hint: L(T`Ask for each one whether a sign could make parts cancel, and whether the formula needs one curve to stay above the other.`, T`Tanyakan untuk tiap pernyataan apakah tanda dapat membuat bagian saling meniadakan, dan apakah rumusnya memerlukan satu kurva tetap di atas yang lain.`),
          },
        },
        {
          kind: 'activity',
          title: L('Which integral?', 'Integral yang mana?'),
          step: {
            kind: 'quiz',
            id: 'p7',
            prompt: L(T`Which integral gives the area enclosed by $y=x^2$ and $y=4$?`, T`Integral mana yang memberi luas yang dilingkupi $y=x^2$ dan $y=4$?`),
            options: [
              L(T`$\int_{-2}^{2}\left(4-x^2\right)dx$`, T`$\int_{-2}^{2}\left(4-x^2\right)dx$`),
              L(T`$\int_{-2}^{2}\left(x^2-4\right)dx$`, T`$\int_{-2}^{2}\left(x^2-4\right)dx$`),
              L(T`$\int_{0}^{4}\left(4-x^2\right)dx$`, T`$\int_{0}^{4}\left(4-x^2\right)dx$`),
              L(T`$\int_{-2}^{2}\left(4+x^2\right)dx$`, T`$\int_{-2}^{2}\left(4+x^2\right)dx$`),
            ],
            answer: 0,
            explain: L(T`The curves meet where $x^2=4$, at $x=-2$ and $x=2$, and the line $y=4$ is on top, so the integral is $\int_{-2}^{2}\left(4-x^2\right)dx=\frac{32}3$.`, T`Kedua kurva bertemu di $x^2=4$, yaitu $x=-2$ dan $x=2$, dan garis $y=4$ di atas, jadi integralnya $\int_{-2}^{2}\left(4-x^2\right)dx=\frac{32}3$.`),
            hint: L(T`Find where the curves meet for the limits, then decide which one is on top.`, T`Cari tempat kedua kurva bertemu untuk batasnya, lalu tentukan yang mana di atas.`),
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
            T`**The area between curves is a difference of heights integrated across the region: top minus bottom with upright strips, right minus left with flat strips, split wherever the curves cross.**

| Idea | Formula | Remember |
|---|---|---|
| upright strips | $A=\int_a^b(f-g)\,dx$ | $f$ on top |
| limits | solve $f(x)=g(x)$ | test a point for the order |
| crossing curves | $A=\int_a^b\vert f-g\vert\,dx$ | split at every crossing |
| flat strips | $A=\int_c^d(x_{\text{right}}-x_{\text{left}})\,dy$ | limits are $y$ values |
| even function | $\int_{-a}^{a}f=2\int_0^af$ | mirror image |
| odd function | $\int_{-a}^{a}f=0$ | the area is still positive |
| parabolic segment | $\frac{(q-p)^3}{6}=\frac43$ of the triangle | Archimedes |

The area under a curve also feeds the next step in integral calculus: the same strips, turned about an axis, build solids, whose [volumes come from their cross-sections](article:volumes-using-cross-sections).`,
            T`**Luas di antara kurva adalah selisih tinggi yang diintegralkan sepanjang daerah: atas dikurangi bawah dengan irisan tegak, kanan dikurangi kiri dengan irisan datar, dibagi di setiap titik potong kurva.**

| Gagasan | Rumus | Ingat |
|---|---|---|
| irisan tegak | $A=\int_a^b(f-g)\,dx$ | $f$ di atas |
| batas | selesaikan $f(x)=g(x)$ | uji satu titik untuk urutannya |
| kurva berpotongan | $A=\int_a^b\vert f-g\vert\,dx$ | bagi di setiap titik potong |
| irisan datar | $A=\int_c^d(x_{\text{kanan}}-x_{\text{kiri}})\,dy$ | batasnya nilai $y$ |
| fungsi genap | $\int_{-a}^{a}f=2\int_0^af$ | bayangan cermin |
| fungsi ganjil | $\int_{-a}^{a}f=0$ | luasnya tetap positif |
| segmen parabola | $\frac{(q-p)^3}{6}=\frac43$ segitiga | Archimedes |

Luas di bawah kurva juga mengisi langkah berikutnya dalam kalkulus integral: irisan yang sama, diputar mengelilingi sumbu, membentuk benda ruang yang [volumenya dihitung dari penampangnya](article:volumes-using-cross-sections).`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Area between curves', 'Luas di antara kurva'), definition: L('The area of the region bounded above by one graph and below by another, found by integrating their difference.', 'Luas daerah yang dibatasi di atas oleh satu grafik dan di bawah oleh grafik lain, yang dicari dengan mengintegralkan selisihnya.') },
    { term: L('Strip', 'Irisan'), definition: L('A thin piece of the region, as tall as the gap between the curves and as wide as dx, whose area is added up by the integral.', 'Potongan tipis daerah, setinggi jarak antara kedua kurva dan selebar dx, yang luasnya dijumlahkan oleh integral.') },
    { term: L('Point of intersection', 'Titik potong'), definition: L('A point where two graphs meet; its coordinate solves f(x) = g(x) and gives a limit of integration.', 'Titik tempat dua grafik bertemu; koordinatnya menyelesaikan f(x) = g(x) dan memberi batas integrasi.') },
    { term: L('Signed integral', 'Integral bertanda'), definition: L('An integral in which regions below the axis, or where the second function is on top, count negative.', 'Integral yang daerah di bawah sumbu, atau tempat fungsi kedua di atas, dihitung negatif.') },
    { term: L('Even function', 'Fungsi genap'), definition: L('A function with f(-x) = f(x), whose graph is a mirror image across the y axis.', 'Fungsi dengan f(-x) = f(x), yang grafiknya bayangan cermin terhadap sumbu y.') },
    { term: L('Odd function', 'Fungsi ganjil'), definition: L('A function with f(-x) = -f(x), whose graph is unchanged by a half turn about the origin.', 'Fungsi dengan f(-x) = -f(x), yang grafiknya tidak berubah oleh setengah putaran terhadap titik asal.') },
    { term: L('Parabolic segment', 'Segmen parabola'), definition: L('The region between a parabola and a chord, whose area Archimedes showed to be four thirds of the triangle inscribed in it.', 'Daerah di antara parabola dan sebuah tali busur, yang luasnya ditunjukkan Archimedes sebesar empat pertiga segitiga yang terlukis di dalamnya.') },
    { term: L('Method of exhaustion', 'Metode penghabisan'), definition: L('An ancient way to find an area by filling a region with simpler figures until the difference is smaller than any given amount.', 'Cara kuno mencari luas dengan mengisi sebuah daerah dengan bangun yang lebih sederhana sampai selisihnya lebih kecil dari besaran mana pun.') },
  ],

  howTo: [
    {
      name: L('How to find the area between two curves', 'Cara mencari luas di antara dua kurva'),
      description: L('Five steps from two formulas to one number.', 'Lima langkah dari dua rumus menjadi satu bilangan.'),
      steps: [
        { name: L('Sketch the graphs', 'Gambar grafiknya'), text: L('Draw or picture both curves so you can see the region and where the graphs meet.', 'Gambar atau bayangkan kedua kurva agar terlihat daerahnya dan tempat grafik bertemu.') },
        { name: L('Find the points of intersection', 'Cari titik potongnya'), text: L('Solve f(x) = g(x) for every solution; these give the limits and show where the curves cross.', 'Selesaikan f(x) = g(x) untuk setiap penyelesaian; ini memberi batas dan menunjukkan tempat kurva berpotongan.') },
        { name: L('Decide which curve is on top', 'Tentukan kurva mana yang di atas'), text: L('Test a point between each pair of neighboring solutions and compare the two values.', 'Uji satu titik di antara tiap pasang penyelesaian yang bertetangga dan bandingkan kedua nilainya.') },
        { name: L('Write the integral', 'Tulis integralnya'), text: L('Integrate top minus bottom on each stretch, or right minus left in y if flat strips are simpler.', 'Integralkan atas dikurangi bawah pada tiap bagian, atau kanan dikurangi kiri dalam y bila irisan datar lebih sederhana.') },
        { name: L('Evaluate and check', 'Hitung dan periksa'), text: L('Use an antiderivative, add the stretches, and check that the area is positive and about the size of the picture.', 'Pakai antiturunan, jumlahkan bagian-bagiannya, dan periksa bahwa luasnya positif dan seukuran gambarnya.') },
      ],
    },
  ],

  faq: [
    {
      q: L('Can an area between curves be negative?', 'Dapatkah luas di antara kurva bernilai negatif?'),
      a: L(
        'No. A negative result means the curves were subtracted in the wrong order, or that they cross and the stretches canceled. Subtract the lower curve from the upper one on each stretch, or integrate the absolute value of the difference.',
        'Tidak. Hasil negatif berarti kedua kurva dikurangkan dalam urutan yang salah, atau berpotongan dan bagian-bagiannya saling meniadakan. Kurangkan kurva bawah dari kurva atas pada tiap bagian, atau integralkan nilai mutlak selisihnya.',
      ),
    },
    {
      q: L('How do I know which function is on top?', 'Bagaimana tahu fungsi mana yang di atas?'),
      a: L(
        'Pick any x between two neighboring crossings and compare f and g there. The larger value is on top for that whole stretch, because the curves cannot swap without meeting. Repeat for each stretch between crossings.',
        'Pilih sembarang x di antara dua titik potong yang bertetangga dan bandingkan f dan g di sana. Nilai yang lebih besar berada di atas sepanjang bagian itu, karena kurva tidak dapat bertukar tanpa bertemu. Ulangi untuk tiap bagian di antara titik potong.',
      ),
    },
    {
      q: L('What if the problem gives no limits?', 'Bagaimana jika soal tidak memberi batas?'),
      a: L(
        'Then the region is the one enclosed by the curves, and the limits are their points of intersection. Solve f(x) = g(x). If there are more than two solutions, the enclosed region is made of several pieces, each between neighboring solutions.',
        'Maka daerahnya adalah yang dilingkupi kedua kurva, dan batasnya adalah titik potongnya. Selesaikan f(x) = g(x). Bila ada lebih dari dua penyelesaian, daerah yang dilingkupi terdiri dari beberapa keping, masing-masing di antara penyelesaian yang bertetangga.',
      ),
    },
    {
      q: L('Why does the odd function integral vanish but not its area?', 'Mengapa integral fungsi ganjil lenyap tetapi luasnya tidak?'),
      a: L(
        'An odd function is negative on one side of the origin exactly where it is positive on the other, so the signed halves cancel. Area counts both halves as positive, so it equals twice the area of the right half.',
        'Fungsi ganjil bernilai negatif di satu sisi titik asal tepat di tempat ia positif di sisi lain, sehingga setengah bertandanya saling meniadakan. Luas menghitung kedua setengah sebagai positif, sehingga sama dengan dua kali luas setengah kanan.',
      ),
    },
    {
      q: L('Is integrating with respect to y a different formula?', 'Apakah mengintegralkan terhadap y rumus yang berbeda?'),
      a: L(
        'No, it is the same idea with the roles of the axes swapped. The strip is horizontal, its length is the right curve minus the left curve written as functions of y, and the limits are y values. The area is unchanged.',
        'Bukan, itu gagasan yang sama dengan peran sumbu yang ditukar. Irisannya mendatar, panjangnya adalah kurva kanan dikurangi kurva kiri yang ditulis sebagai fungsi y, dan batasnya nilai y. Luasnya tidak berubah.',
      ),
    },
    {
      q: L('How do I check my answer?', 'Bagaimana memeriksa jawaban saya?'),
      a: L(
        'Compare it with a rough count of squares on a sketch, and make sure it is positive. A code check works too: cut the region into a few dozen strips with the height at the middle, and the sum should land within a hundredth of your answer.',
        'Bandingkan dengan hitungan kasar kotak pada sketsa, dan pastikan positif. Pemeriksaan dengan kode juga bisa: potong daerah menjadi beberapa puluh irisan dengan tinggi di tengah, dan jumlahnya akan jatuh dalam seperseratus dari jawabanmu.',
      ),
    },
  ],

  references: [
    { title: "Thomas' Calculus: Early Transcendentals in SI Units (15th ed.), Section 5.6: Definite Integral Substitutions and the Area Between Curves", author: 'Joel Hass, Christopher Heil, Maurice D. Weir et al.', year: 2023, source: 'Pearson' },
    { title: 'Calculus Volume 1, Section 6.1: Areas between curves', author: 'Gilbert Strang, Edwin Herman et al.', year: 2016, source: 'openstax.org' },
    { title: 'A History of Mathematics: An Introduction (3rd ed.), Section 4.3: Archimedes and Geometry', author: 'Victor J. Katz', year: 2008, source: 'Pearson' },
    { title: 'A History of Mathematics (3rd ed.), chapters on Archimedes of Syracuse and on the precursors of the calculus', author: 'Carl B. Boyer, Uta C. Merzbach', year: 2011, source: 'Wiley' },
  ],

  related: ['definite-integral', 'integration-by-substitution', 'fundamental-theorem-of-calculus', 'area-and-estimating-with-finite-sums'],
}
