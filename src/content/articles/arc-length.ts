import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './arc-length.meta'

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
    T`**The arc length of the graph $y=f(x)$ from $x=a$ to $x=b$ is $L=\int_a^b\sqrt{1+f'(x)^2}\,dx$, as long as $f'$ is continuous.** The formula comes from replacing the curve by short straight segments, adding their lengths with Pythagoras, and taking the limit.`,
    T`**Panjang busur grafik $y=f(x)$ dari $x=a$ sampai $x=b$ adalah $L=\int_a^b\sqrt{1+f'(x)^2}\,dx$, asalkan $f'$ kontinu.** Rumus ini diperoleh dengan mengganti kurva dengan ruas-ruas garis pendek, menjumlahkan panjangnya dengan Pythagoras, lalu mengambil limitnya.`,
  ),

  keyPoints: [
    L(
      T`The length of a curve is the limit of the lengths of polygonal paths whose corners lie on it.`,
      T`Panjang kurva adalah limit panjang lintasan patah-patah yang titik sudutnya terletak pada kurva.`,
    ),
    L(
      T`A tiny piece of a curve is a hypotenuse: $ds=\sqrt{dx^2+dy^2}$.`,
      T`Potongan sangat kecil dari kurva adalah sisi miring: $ds=\sqrt{dx^2+dy^2}$.`,
    ),
    L(
      T`Where the graph is vertical, write $x=g(y)$ and use $L=\int_c^d\sqrt{1+g'(y)^2}\,dy$.`,
      T`Di tempat grafiknya tegak, tulis $x=g(y)$ dan pakai $L=\int_c^d\sqrt{1+g'(y)^2}\,dy$.`,
    ),
    L(
      T`Only a few curves give an integral with a simple antiderivative; the rest are computed numerically.`,
      T`Hanya sedikit kurva yang integralnya mempunyai antiturunan sederhana; selebihnya dihitung secara numerik.`,
    ),
    L(
      T`A zigzag can stay as close to a curve as you like and still be much longer.`,
      T`Garis zigzag bisa sedekat apa pun dengan sebuah kurva tetapi tetap jauh lebih panjang.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- definition */
    {
      id: 'length-of-a-curve',
      heading: L('What is the length of a curve?', 'Apa itu panjang sebuah kurva?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**It is the number that the lengths of straight paths approach, when their corners sit on the curve and the pieces get shorter and shorter.** A ruler only measures straight things, so a curve needs a limit. Choose points $x_0<x_1<\dots<x_n$ from $a$ to $b$, join the points of the graph above them, and add the segments:
$$L_n=\sum_{k=1}^{n}\sqrt{\Delta x_k^2+\Delta y_k^2}.$$

Each segment is the straight way between two points of the curve, so $L_n$ is never longer than the curve, and adding points can only make it longer.

For $y=x^2$ from $0$ to $1$:

| Segments | Sum | Short by |
|---|---|---|
| $1$ | $1.41421$ | $0.06473$ |
| $2$ | $1.46040$ | $0.01854$ |
| $4$ | $1.47428$ | $0.00466$ |
| $8$ | $1.47778$ | $0.00116$ |

Doubling the number of segments divides the gap by about $4$. The sums approach $1.47894$. For the arc of a circle no limit is needed beyond the [circle's own formula](article:circles#arcs-and-sectors).`,
            T`**Panjang kurva adalah bilangan yang didekati panjang lintasan lurus, bila titik sudutnya berada pada kurva dan potongannya makin pendek.** Penggaris hanya mengukur benda lurus, sehingga kurva memerlukan limit. Pilih titik $x_0<x_1<\dots<x_n$ dari $a$ sampai $b$, hubungkan titik-titik grafik di atasnya, lalu jumlahkan ruasnya:
$$L_n=\sum_{k=1}^{n}\sqrt{\Delta x_k^2+\Delta y_k^2}.$$

Tiap ruas adalah jalan lurus antara dua titik kurva, sehingga $L_n$ tidak pernah lebih panjang dari kurvanya, dan menambah titik hanya bisa membuatnya lebih panjang.

Untuk $y=x^2$ dari $0$ sampai $1$:

| Ruas | Jumlah | Kurang |
|---|---|---|
| $1$ | $1{,}41421$ | $0{,}06473$ |
| $2$ | $1{,}46040$ | $0{,}01854$ |
| $4$ | $1{,}47428$ | $0{,}00466$ |
| $8$ | $1{,}47778$ | $0{,}00116$ |

Menggandakan banyak ruas membagi selisihnya kira-kira dengan $4$. Jumlahnya mendekati $1{,}47894$. Untuk busur lingkaran tidak diperlukan limit lain di luar [rumus lingkaran sendiri](article:circles#arcs-and-sectors).`,
          ),
        },
        { kind: 'widget', name: 'arpoly' },
      ],
    },

    /* ----------------------------------------------------------------------------- formula */
    {
      id: 'the-formula',
      heading: L('How do straight segments turn into an integral?', 'Bagaimana ruas garis berubah menjadi integral?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The mean value theorem turns each rise $\Delta y$ into a slope times $\Delta x$, and the sum becomes a Riemann sum.** One segment has run $\Delta x_k$ and rise $\Delta y_k$, so by the [Pythagorean theorem](article:pythagorean-theorem#distance-and-diagonals) its length is $\sqrt{\Delta x_k^2+\Delta y_k^2}$.

By the [mean value theorem](article:the-mean-value-theorem) there is a point $c_k$ in the step with $\Delta y_k=f'(c_k)\,\Delta x_k$. Then
$$L_n=\sum_{k=1}^{n}\sqrt{1+f'(c_k)^2}\,\Delta x_k.$$

This is a Riemann sum of the function $\sqrt{1+f'(x)^2}$. When $f'$ is continuous, its limit is the [definite integral](article:definite-integral)
$$L=\int_a^b\sqrt{1+f'(x)^2}\,dx.$$

A curve whose derivative is continuous is called **smooth**: it has no breaks, corners or sharp points. A short way to remember the formula is the little right triangle
$$ds^2=dx^2+dy^2,\qquad L=\int ds.$$`,
            T`**Teorema nilai rata-rata mengubah tiap kenaikan $\Delta y$ menjadi kemiringan kali $\Delta x$, sehingga jumlahnya menjadi jumlah Riemann.** Satu ruas mempunyai pergeseran mendatar $\Delta x_k$ dan kenaikan $\Delta y_k$, sehingga menurut [teorema Pythagoras](article:pythagorean-theorem#distance-and-diagonals) panjangnya $\sqrt{\Delta x_k^2+\Delta y_k^2}$.

Menurut [teorema nilai rata-rata](article:the-mean-value-theorem) ada titik $c_k$ di dalam langkah itu dengan $\Delta y_k=f'(c_k)\,\Delta x_k$. Maka
$$L_n=\sum_{k=1}^{n}\sqrt{1+f'(c_k)^2}\,\Delta x_k.$$

Ini jumlah Riemann dari fungsi $\sqrt{1+f'(x)^2}$. Bila $f'$ kontinu, limitnya adalah [integral tentu](article:definite-integral)
$$L=\int_a^b\sqrt{1+f'(x)^2}\,dx.$$

Kurva yang turunannya kontinu disebut **mulus**: tidak terputus, tidak bersudut, dan tidak lancip. Cara singkat mengingat rumusnya adalah segitiga siku-siku kecil
$$ds^2=dx^2+dy^2,\qquad L=\int ds.$$`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- examples */
    {
      id: 'exact-examples',
      heading: L('Which curves give a length you can compute exactly?', 'Kurva mana yang panjangnya dapat dihitung eksak?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The ones for which $1+f'(x)^2$ is something whose square root you can integrate, often a linear expression or a perfect square.**

**Example 1: a linear expression under the root.** For $y=\frac23x^{3/2}$ on $[0,3]$ the derivative is $\sqrt x$, so
$$L=\int_0^3\sqrt{1+x}\,dx$$
$$=\left[\frac23(1+x)^{3/2}\right]_0^3=\frac{14}{3}\approx4.667.$$

**Example 2: a perfect square under the root.** Take $y=\frac{x^3}{6}+\frac1{2x}$ on $[1,2]$. Its derivative is $\frac{x^2}{2}-\frac1{2x^2}$, and
$$1+f'(x)^2=\left(\frac{x^2}{2}+\frac1{2x^2}\right)^2.$$
The root disappears:
$$L=\int_1^2\left(\frac{x^2}{2}+\frac1{2x^2}\right)dx=\frac{17}{12}\approx1.417.$$

The trick works whenever the derivative has the shape $u-\frac1{4u}$, because then $1+\left(u-\frac1{4u}\right)^2=\left(u+\frac1{4u}\right)^2$. Textbook problems are usually built this way.

A quick check for any answer: the curve cannot be shorter than the straight segment between its ends. In Example 1 that segment is $\sqrt{9+12}\approx4.583$, just under $4.667$.`,
            T`**Kurva yang membuat $1+f'(x)^2$ menjadi sesuatu yang akarnya dapat diintegralkan, sering kali bentuk linear atau kuadrat sempurna.**

**Contoh 1: bentuk linear di bawah akar.** Untuk $y=\frac23x^{3/2}$ pada $[0,3]$ turunannya $\sqrt x$, sehingga
$$L=\int_0^3\sqrt{1+x}\,dx$$
$$=\left[\frac23(1+x)^{3/2}\right]_0^3=\frac{14}{3}\approx4{,}667.$$

**Contoh 2: kuadrat sempurna di bawah akar.** Ambil $y=\frac{x^3}{6}+\frac1{2x}$ pada $[1,2]$. Turunannya $\frac{x^2}{2}-\frac1{2x^2}$, dan
$$1+f'(x)^2=\left(\frac{x^2}{2}+\frac1{2x^2}\right)^2.$$
Akarnya hilang:
$$L=\int_1^2\left(\frac{x^2}{2}+\frac1{2x^2}\right)dx=\frac{17}{12}\approx1{,}417.$$

Trik ini berhasil setiap kali turunannya berbentuk $u-\frac1{4u}$, karena $1+\left(u-\frac1{4u}\right)^2=\left(u+\frac1{4u}\right)^2$. Soal buku pelajaran biasanya dibuat seperti ini.

Periksa cepat untuk jawaban apa pun: kurva tidak mungkin lebih pendek daripada ruas lurus antara kedua ujungnya. Pada Contoh 1 ruas itu $\sqrt{9+12}\approx4{,}583$, sedikit di bawah $4{,}667$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- catenary */
    {
      id: 'catenary',
      heading: L('How long is a hanging chain?', 'Berapa panjang rantai yang tergantung?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A chain hanging under its own weight takes the shape of a catenary, $y=a\cdot\frac{e^{x/a}+e^{-x/a}}{2}$, and its length again comes from a perfect square under the root.** Take $a=1$. The derivative is $\frac{e^x-e^{-x}}{2}$, and adding $1$ to its square gives the square of $\frac{e^x+e^{-x}}{2}$. So from $0$ to $2$
$$L=\int_0^2\frac{e^x+e^{-x}}{2}\,dx$$
$$=\frac{e^2-e^{-2}}{2}\approx3.627.$$

**Posts and slack.** Hang a chain between two posts $d$ apart at the same height. Its length from post to post is
$$L=a\left(e^{d/(2a)}-e^{-d/(2a)}\right).$$
The number $a$ is not known in advance: it is chosen so that $L$ equals the length of the chain, and that equation is solved numerically. With posts $10$ m apart and a $12$ m chain, $a\approx4.695$ and the middle sags about $2.92$ m.

A parabola with the same posts and the same sag is only about $11.95$ m long. The two curves are close, but they are not the same. In the widget, change the posts and the slack.`,
            T`**Rantai yang tergantung karena beratnya sendiri berbentuk katenari, $y=a\cdot\frac{e^{x/a}+e^{-x/a}}{2}$, dan panjangnya juga berasal dari kuadrat sempurna.** Ambil $a=1$. Turunannya $\frac{e^x-e^{-x}}{2}$, dan menambah $1$ pada kuadratnya memberi kuadrat dari $\frac{e^x+e^{-x}}{2}$. Jadi dari $0$ sampai $2$
$$L=\int_0^2\frac{e^x+e^{-x}}{2}\,dx$$
$$=\frac{e^2-e^{-2}}{2}\approx3{,}627.$$

**Tiang dan kelonggaran.** Gantungkan rantai di antara dua tiang berjarak $d$ yang sama tinggi. Panjangnya dari tiang ke tiang adalah
$$L=a\left(e^{d/(2a)}-e^{-d/(2a)}\right).$$
Bilangan $a$ tidak diketahui sejak awal: ia dipilih agar $L$ sama dengan panjang rantai, dan persamaan itu diselesaikan secara numerik. Dengan tiang berjarak $10$ m dan rantai $12$ m, $a\approx4{,}695$ dan bagian tengah melendut sekitar $2{,}92$ m.

Parabola dengan tiang dan lendutan yang sama panjangnya hanya sekitar $11{,}95$ m. Kedua kurva itu mirip, tetapi tidak sama. Pada widget, ubah jarak tiang dan kelonggarannya.`,
          ),
        },
        { kind: 'widget', name: 'archain' },
      ],
    },

    /* ----------------------------------------------------------------------------- vertical tangents */
    {
      id: 'vertical-tangents',
      heading: L('What do you do when the curve is vertical somewhere?', 'Bagaimana jika kurvanya tegak di suatu titik?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Turn the point of view: describe the curve as $x=g(y)$ and integrate $\sqrt{1+g'(y)^2}$ along $y$.** Where the graph is vertical, $f'(x)$ does not exist and the first formula cannot be used there. Reflecting a curve does not change its length, and the roles of $x$ and $y$ may be swapped.

**Example 3.** The curve $y=x^{2/3}$ on $[0,8]$ has derivative $\frac23x^{-1/3}$, which grows without bound at $0$. But the same points satisfy $x=y^{3/2}$ for $0\le y\le4$, and $g'(y)=\frac32\sqrt y$:
$$L=\int_0^4\sqrt{1+\frac{9y}{4}}\,dy$$
$$=\frac{8}{27}\left(10\sqrt{10}-1\right)\approx9.073.$$

**Example 4.** The star-shaped astroid $x^{2/3}+y^{2/3}=1$ is vertical at two of its tips. In the first quadrant $1+y'^2$ simplifies to $x^{-2/3}$, so a quarter has length
$$\int_0^1x^{-1/3}\,dx=\frac32,$$
and the whole astroid has length $6$. The integrand is unbounded at $0$, so this integral is understood as a limit.`,
            T`**Ganti sudut pandang: nyatakan kurvanya sebagai $x=g(y)$ lalu integralkan $\sqrt{1+g'(y)^2}$ sepanjang $y$.** Di tempat grafiknya tegak, $f'(x)$ tidak ada sehingga rumus pertama tidak dapat dipakai di sana. Mencerminkan kurva tidak mengubah panjangnya, dan peran $x$ dan $y$ boleh ditukar.

**Contoh 3.** Kurva $y=x^{2/3}$ pada $[0,8]$ mempunyai turunan $\frac23x^{-1/3}$, yang membesar tanpa batas di $0$. Tetapi titik-titik yang sama memenuhi $x=y^{3/2}$ untuk $0\le y\le4$, dengan $g'(y)=\frac32\sqrt y$:
$$L=\int_0^4\sqrt{1+\frac{9y}{4}}\,dy$$
$$=\frac{8}{27}\left(10\sqrt{10}-1\right)\approx9{,}073.$$

**Contoh 4.** Astroid yang berbentuk bintang, $x^{2/3}+y^{2/3}=1$, tegak di dua ujungnya. Di kuadran pertama $1+y'^2$ menyederhana menjadi $x^{-2/3}$, sehingga seperempatnya sepanjang
$$\int_0^1x^{-1/3}\,dx=\frac32,$$
dan panjang seluruh astroid adalah $6$. Integrannya tak terbatas di $0$, sehingga integral ini dipahami sebagai limit.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- arc length function */
    {
      id: 'arc-length-function',
      heading: L('What is the arc length function s(x)?', 'Apa itu fungsi panjang busur s(x)?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**It measures the distance along the curve from the starting point up to $x$:**
$$s(x)=\int_a^x\sqrt{1+f'(t)^2}\,dt.$$

By the [first part of the Fundamental Theorem](article:fundamental-theorem-of-calculus#part-1),
$$\frac{ds}{dx}=\sqrt{1+f'(x)^2}.$$

This derivative is never smaller than $1$: walking along a curve always covers at least as much ground as walking along the axis under it.

**Example 5.** For $y=\frac23x^{3/2}$ starting at $0$,
$$s(x)=\frac23\left((1+x)^{3/2}-1\right).$$
Where is a walker after covering a distance of $2$? Solve $s(x)=2$: $(1+x)^{3/2}=4$, so $x=4^{2/3}-1\approx1.520$.

Turning the function round in this way places points at equal distances along a curve, which computer graphics and robot motion need. In the widget the eight marks are equally far apart along the curve, but their shadows on the axis are not.`,
            T`**Fungsi ini mengukur jarak sepanjang kurva dari titik awal sampai $x$:**
$$s(x)=\int_a^x\sqrt{1+f'(t)^2}\,dt.$$

Menurut [bagian pertama Teorema Dasar Kalkulus](article:fundamental-theorem-of-calculus#part-1),
$$\frac{ds}{dx}=\sqrt{1+f'(x)^2}.$$

Turunan ini tidak pernah kurang dari $1$: berjalan di sepanjang kurva selalu menempuh jarak sedikitnya sama dengan berjalan di sumbu di bawahnya.

**Contoh 5.** Untuk $y=\frac23x^{3/2}$ yang dimulai di $0$,
$$s(x)=\frac23\left((1+x)^{3/2}-1\right).$$
Di mana pejalan setelah menempuh jarak $2$? Selesaikan $s(x)=2$: $(1+x)^{3/2}=4$, sehingga $x=4^{2/3}-1\approx1{,}520$.

Membalik fungsi ini menempatkan titik-titik pada jarak yang sama di sepanjang kurva, yang diperlukan dalam grafika komputer dan gerak robot. Pada widget, delapan tanda berjarak sama di sepanjang kurva, tetapi bayangannya pada sumbu tidak.`,
          ),
        },
        { kind: 'widget', name: 'arwalk' },
      ],
    },

    /* ----------------------------------------------------------------------------- no formula */
    {
      id: 'no-formula',
      heading: L('Why do most length integrals need a computer?', 'Mengapa sebagian besar integral panjang kurva memerlukan komputer?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Because the square root of $1+f'(x)^2$ usually has no antiderivative made of familiar functions.** Even simple curves behave differently:

| Curve | Length |
|---|---|
| $y=x^2$, $0$ to $1$ | $\frac{\sqrt5}{2}+\frac{\ln(2+\sqrt5)}{4}\approx1.479$ |
| $y=\sin x$, $0$ to $\pi$ | no elementary formula, about $3.820$ |

The parabola has a formula, but it needs a logarithm. One arch of the sine curve leads to an elliptic integral, the same kind that gives the [perimeter of an ellipse](article:ellipse#area-and-perimeter). No choice of [substitution](article:integration-by-substitution#when-it-fails) will produce an elementary answer.

The number is still easy to get: add chords, or apply Simpson's rule to $\sqrt{1+f'(x)^2}$, as the programs below do.`,
            T`**Karena akar dari $1+f'(x)^2$ biasanya tidak mempunyai antiturunan yang tersusun dari fungsi yang dikenal.** Kurva sederhana pun berperilaku berbeda:

| Kurva | Panjang |
|---|---|
| $y=x^2$, $0$ ke $1$ | $\frac{\sqrt5}{2}+\frac{\ln(2+\sqrt5)}{4}\approx1{,}479$ |
| $y=\sin x$, $0$ ke $\pi$ | tanpa rumus elementer, sekitar $3{,}820$ |

Parabola mempunyai rumus, tetapi memerlukan logaritma. Satu lengkung kurva sinus menghasilkan integral eliptik, sejenis dengan yang memberi [keliling elips](article:ellipse#area-and-perimeter). [Substitusi](article:integration-by-substitution#when-it-fails) apa pun tidak akan menghasilkan jawaban elementer.

Angkanya tetap mudah diperoleh: jumlahkan ruas-ruas garis, atau terapkan kaidah Simpson pada $\sqrt{1+f'(x)^2}$, seperti pada program di bawah.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- zigzags */
    {
      id: 'zigzags',
      heading: L('Why can a very close zigzag have a very different length?', 'Mengapa zigzag yang sangat dekat bisa jauh berbeda panjangnya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Length depends on direction as well as position, so being near a curve says nothing about being as long as it.**

**The staircase.** Go from one corner of a unit square to the opposite corner in $n$ small steps, each one right and then up. The steps hug the diagonal ever more closely, yet their total length is always $2$, while the diagonal is $\sqrt2\approx1.414$. This is why the definition uses segments whose ends lie on the curve: those also point in nearly the right direction.

**The Koch curve.** Replace the middle third of a segment by two sides of a small triangle, then do the same to every new segment, again and again. Each round multiplies the length by $\frac43$. After $10$ rounds it is already about $17.8$ times as long, and in the limit the curve has infinite length, although it stays in a small region.

**Coastlines.** Lewis Fry Richardson noticed that Portugal gave the length of its border with Spain as $987$ km and Spain gave $1214$ km: they had measured with different rulers. A coast has bays inside bays, so a shorter ruler finds more length. Britain's coast measures about $2800$ km with a $100$ km ruler and about $3400$ km with a $50$ km ruler. A smooth curve is different: its sums settle down.`,
            T`**Panjang bergantung pada arah dan bukan hanya letak, sehingga dekat dengan kurva tidak berarti sama panjang.**

**Tangga.** Pergilah dari satu sudut persegi satuan ke sudut di seberangnya dalam $n$ anak tangga kecil, masing-masing ke kanan lalu ke atas. Anak tangga makin menempel pada diagonal, tetapi panjang totalnya selalu $2$, sedangkan diagonalnya $\sqrt2\approx1{,}414$. Itulah sebabnya definisi memakai ruas yang ujungnya berada pada kurva: arahnya pun hampir benar.

**Kurva Koch.** Ganti sepertiga tengah sebuah ruas dengan dua sisi segitiga kecil, lalu lakukan hal yang sama pada setiap ruas baru, berulang-ulang. Tiap putaran mengalikan panjangnya dengan $\frac43$. Setelah $10$ putaran panjangnya sudah sekitar $17{,}8$ kali semula, dan pada limitnya kurva itu panjangnya tak hingga, walaupun tetap berada di daerah kecil.

**Garis pantai.** Lewis Fry Richardson memperhatikan bahwa Portugal menyebut panjang perbatasannya dengan Spanyol $987$ km, sedangkan Spanyol menyebut $1214$ km: keduanya mengukur dengan penggaris berbeda. Pantai mempunyai teluk di dalam teluk, sehingga penggaris lebih pendek menemukan panjang lebih besar. Pantai Britania berukuran sekitar $2800$ km dengan penggaris $100$ km dan sekitar $3400$ km dengan penggaris $50$ km. Kurva mulus berbeda: jumlahnya menuju satu nilai.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('Who first measured the length of a curve?', 'Siapa yang pertama mengukur panjang kurva?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**For a long time it was thought impossible to find the exact length of a curve; in the middle of the 17th century that belief fell within two decades.**

- **Archimedes, 3rd century BCE.** He trapped the circumference of a circle between polygons, the idea behind every sum of chords. See [the story of pi](article:circles#pi-circumference).
- **René Descartes, 1637.** He wrote that the ratio between straight and curved lines was not known and, he believed, could not be discovered by human minds.
- **Evangelista Torricelli, 1645.** He rectified the logarithmic spiral, that is, found a straight segment of the same length.
- **William Neile, 1657.** At about twenty he rectified the semicubical parabola $y^2=x^3$, the first algebraic curve done.
- **Christopher Wren, 1658.** The architect of St Paul's Cathedral showed that one arch of a cycloid is four times as long as the diameter of the rolling circle.
- **Hendrik van Heuraet, 1659.** He showed in general that finding a length is finding the area under another curve: the formula of this page in geometric dress.
- **1691.** Answering a challenge of Jakob Bernoulli, Leibniz, Huygens and Johann Bernoulli found the equation of the hanging chain. Galileo had called it only roughly a parabola.

For the curve $y=x^{3/2}$ from $0$ to $b$, van Heuraet's method gives $\left(b+\frac49\right)^{3/2}-\frac{8}{27}$, which for $b=4$ is again $9.073$.`,
            T`**Lama orang menganggap panjang eksak sebuah kurva mustahil dicari; pada pertengahan abad ke-17 anggapan itu runtuh dalam dua dasawarsa.**

- **Archimedes, abad ke-3 SM.** Ia mengurung keliling lingkaran di antara poligon, gagasan di balik setiap jumlah ruas garis. Lihat [kisah bilangan pi](article:circles#pi-circumference).
- **René Descartes, 1637.** Ia menulis bahwa perbandingan antara garis lurus dan garis lengkung tidak diketahui dan, menurutnya, tidak dapat ditemukan oleh akal manusia.
- **Evangelista Torricelli, 1645.** Ia merektifikasi spiral logaritma, yaitu mencari ruas garis yang sama panjang.
- **William Neile, 1657.** Pada usia sekitar dua puluh tahun ia merektifikasi parabola semikubik $y^2=x^3$, kurva aljabar pertama yang berhasil.
- **Christopher Wren, 1658.** Arsitek Katedral St Paul itu menunjukkan bahwa satu lengkung sikloid panjangnya empat kali diameter lingkaran yang menggelinding.
- **Hendrik van Heuraet, 1659.** Ia menunjukkan secara umum bahwa mencari panjang sama dengan mencari luas di bawah kurva lain: rumus di halaman ini dalam pakaian geometri.
- **1691.** Menjawab tantangan Jakob Bernoulli, Leibniz, Huygens, dan Johann Bernoulli menemukan persamaan rantai gantung. Galileo sebelumnya menyebutnya hanya kira-kira parabola.

Untuk kurva $y=x^{3/2}$ dari $0$ sampai $b$, cara van Heuraet memberi $\left(b+\frac49\right)^{3/2}-\frac{8}{27}$, yang untuk $b=4$ lagi-lagi $9{,}073$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- code */
    {
      id: 'length-in-code',
      heading: L('How do you compute the length of a curve with code?', 'Bagaimana menghitung panjang kurva dengan kode?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Walk along the curve in small steps and add the distances, or integrate $\sqrt{1+f'(x)^2}$ numerically.** The Python program adds chords on the parabola and shows how far each sum is from the exact value.`,
            T`**Telusuri kurva dengan langkah kecil dan jumlahkan jaraknya, atau integralkan $\sqrt{1+f'(x)^2}$ secara numerik.** Program Python menjumlahkan ruas garis pada parabola dan memperlihatkan selisih tiap jumlah dari nilai eksaknya.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('Chords on a parabola', 'Ruas garis pada parabola'),
          code: `import math

def chords(f, a, b, n):
    step = (b - a) / n
    total = 0.0
    for i in range(n):
        x0 = a + i * step
        x1 = x0 + step
        total += math.hypot(x1 - x0, f(x1) - f(x0))
    return total

exact = math.sqrt(5) / 2 + math.asinh(2) / 4
for n in (4, 16, 64):
    s = chords(lambda x: x * x, 0, 1, n)
    print(f"n = {n}: {s:.6f}, short by {exact - s:.6f}")
print(f"exact: {exact:.6f}")
# n = 4: 1.474280, short by 0.004662
# n = 16: 1.478652, short by 0.000291
# n = 64: 1.478925, short by 0.000018
# exact: 1.478943`,
        },
        {
          kind: 'text',
          text: L(
            T`The JavaScript program turns the arc length function of Example 5 round: it halves an interval until the walked distance matches.`,
            T`Program JavaScript membalik fungsi panjang busur Contoh 5: ia membagi dua sebuah selang sampai jarak tempuhnya cocok.`,
          ),
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('Where are you after distance s?', 'Di mana kamu setelah jarak s?'),
          code: `const walked = (x) => (2 / 3) * ((1 + x) ** 1.5 - 1)

function xAt(s) {
  let lo = 0
  let hi = 10
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2
    if (walked(mid) < s) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

for (const s of [1, 2, 4]) console.log('s = ' + s + ': x = ' + xAt(s).toFixed(4))
console.log('check: ' + (4 ** (2 / 3) - 1).toFixed(4))
// s = 1: x = 0.8420
// s = 2: x = 1.5198
// s = 4: x = 2.6593
// check: 1.5198`,
        },
        {
          kind: 'text',
          text: L(
            T`The C++ program applies Simpson's rule to the sine arch, which has no formula.`,
            T`Program C++ menerapkan kaidah Simpson pada lengkung sinus, yang tidak mempunyai rumus.`,
          ),
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('The length of a sine arch', 'Panjang lengkung sinus'),
          code: `#include <cstdio>
#include <cmath>
using namespace std;

// ds/dx for y = sin x
double speed(double x) {
    return sqrt(1 + cos(x) * cos(x));
}

double simpson(double a, double b, int n) {
    double h = (b - a) / n;
    double total = speed(a) + speed(b);
    for (int i = 1; i < n; i++) {
        int weight = 2;
        if (i % 2 == 1) weight = 4;
        total += weight * speed(a + i * h);
    }
    return total * h / 3;
}

int main() {
    double pi = acos(-1.0);
    printf("4 parts: %.6f\\n", simpson(0, pi, 4));
    printf("8 parts: %.6f\\n", simpson(0, pi, 8));
    printf("64 parts: %.6f\\n", simpson(0, pi, 64));
    return 0;
}
/* output:
4 parts: 3.829179
8 parts: 3.820282
64 parts: 3.820198
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What mistakes happen with arc length?', 'Kesalahan apa yang sering terjadi pada panjang busur?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The usual slips are in the square root and in the derivative under it.**

| Mistake | Correct |
|---|---|
| ❌ Integrating $\sqrt{1+f(x)^2}$ | Under the root stands the derivative, $f'(x)^2$. |
| ❌ Writing $\sqrt{1+f'^2}=1+f'$ | A root does not split over a sum. |
| ❌ Forgetting to square $f'$ | The formula comes from Pythagoras: $dx^2+dy^2$. |
| ❌ Using $dx$ where the graph is vertical | Write $x=g(y)$ and integrate along $y$. |
| ❌ Taking the limits in $y$ for a $dx$ integral | The limits belong to the variable of integration. |
| ❌ Writing $\sqrt{u^2}=u$ for negative $u$ | $\sqrt{u^2}=\left\lvert u\right\rvert$, so split where $u$ changes sign. |
| ❌ Using a staircase to approximate a length | The segments must have their ends on the curve. |
| ❌ An answer shorter than the segment joining the ends | The straight segment is the shortest way. |`,
            T`**Kekeliruan yang biasa ada pada akar dan pada turunan di bawahnya.**

| Kesalahan | Yang benar |
|---|---|
| ❌ Mengintegralkan $\sqrt{1+f(x)^2}$ | Di bawah akar berdiri turunannya, $f'(x)^2$. |
| ❌ Menulis $\sqrt{1+f'^2}=1+f'$ | Akar tidak dapat dipecah pada penjumlahan. |
| ❌ Lupa mengkuadratkan $f'$ | Rumusnya berasal dari Pythagoras: $dx^2+dy^2$. |
| ❌ Memakai $dx$ di tempat grafiknya tegak | Tulis $x=g(y)$ dan integralkan sepanjang $y$. |
| ❌ Mengambil batas dalam $y$ untuk integral $dx$ | Batas mengikuti peubah integrasi. |
| ❌ Menulis $\sqrt{u^2}=u$ untuk $u$ negatif | $\sqrt{u^2}=\left\lvert u\right\rvert$, jadi pecah di tempat $u$ berganti tanda. |
| ❌ Memakai tangga untuk menghampiri panjang | Ujung-ujung ruas harus berada pada kurva. |
| ❌ Jawaban lebih pendek daripada ruas penghubung ujung | Ruas lurus adalah jalan terpendek. |`,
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
          title: L('A straight check', 'Periksa dengan garis lurus'),
          step: {
            kind: 'math',
            id: 'p1',
            hints: [L(T`The derivative is the constant $\frac34$.`, T`Turunannya konstanta $\frac34$.`), L(T`Integrate $\sqrt{1+\frac9{16}}=\frac54$ from $0$ to $8$.`, T`Integralkan $\sqrt{1+\frac9{16}}=\frac54$ dari $0$ sampai $8$.`)],
            explain: L(T`$L=\frac54\cdot8=10$, the hypotenuse of a $6$, $8$, $10$ triangle.`, T`$L=\frac54\cdot8=10$, sisi miring segitiga $6$, $8$, $10$.`),
            prompt: L(T`Use the arc length formula to find the length of $y=\frac34x$ from $x=0$ to $x=8$.`, T`Pakai rumus panjang busur untuk mencari panjang $y=\frac34x$ dari $x=0$ sampai $x=8$.`),
            given: String.raw`y=\frac34x,\quad 0\le x\le8`,
            blanks: [{ label: 'L =', answer: 10, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('A power of 3/2', 'Pangkat 3/2'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`The derivative is $x\sqrt{x^2+2}$.`, T`Turunannya $x\sqrt{x^2+2}$.`), L(T`$1+x^2(x^2+2)$ is a perfect square.`, T`$1+x^2(x^2+2)$ adalah kuadrat sempurna.`)],
            explain: L(T`$1+y'^2=\left(x^2+1\right)^2$, so $L=\int_0^3\left(x^2+1\right)dx=12$.`, T`$1+y'^2=\left(x^2+1\right)^2$, sehingga $L=\int_0^3\left(x^2+1\right)dx=12$.`),
            prompt: L(T`Find the length of $y=\frac13\left(x^2+2\right)^{3/2}$ from $x=0$ to $x=3$.`, T`Carilah panjang $y=\frac13\left(x^2+2\right)^{3/2}$ dari $x=0$ sampai $x=3$.`),
            given: String.raw`y=\frac13\left(x^2+2\right)^{3/2},\quad 0\le x\le3`,
            blanks: [{ label: 'L =', answer: 12, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('With a logarithm', 'Dengan logaritma'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`The derivative is $\frac x4-\frac1x$.`, T`Turunannya $\frac x4-\frac1x$.`), L(T`The root of $1+y'^2$ is $\frac x4+\frac1x$.`, T`Akar dari $1+y'^2$ adalah $\frac x4+\frac1x$.`)],
            explain: L(T`$L=\left[\frac{x^2}{8}+\ln x\right]_1^2=\frac38+\ln2\approx1.068$.`, T`$L=\left[\frac{x^2}{8}+\ln x\right]_1^2=\frac38+\ln2\approx1{,}068$.`),
            prompt: L(T`Find the length of $y=\frac{x^2}{8}-\ln x$ from $x=1$ to $x=2$.`, T`Carilah panjang $y=\frac{x^2}{8}-\ln x$ dari $x=1$ sampai $x=2$.`),
            given: String.raw`y=\frac{x^2}{8}-\ln x,\quad 1\le x\le2`,
            blanks: [{ label: 'L =', answer: 1.0681, tol: 0.002 }],
          },
        },
        {
          kind: 'activity',
          title: L('A piece of chain', 'Sepotong rantai'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`The root of $1+y'^2$ is the function itself.`, T`Akar dari $1+y'^2$ adalah fungsinya sendiri.`), L(T`The curve is symmetric, so double the length from $0$ to $1$.`, T`Kurvanya simetris, jadi gandakan panjang dari $0$ sampai $1$.`)],
            explain: L(T`$L=2\cdot\frac{e-e^{-1}}{2}=e-e^{-1}\approx2.350$.`, T`$L=2\cdot\frac{e-e^{-1}}{2}=e-e^{-1}\approx2{,}350$.`),
            prompt: L(T`Find the length of $y=\frac{e^x+e^{-x}}{2}$ from $x=-1$ to $x=1$.`, T`Carilah panjang $y=\frac{e^x+e^{-x}}{2}$ dari $x=-1$ sampai $x=1$.`),
            given: String.raw`y=\frac{e^x+e^{-x}}{2},\quad -1\le x\le1`,
            blanks: [{ label: 'L =', answer: 2.3504, tol: 0.002 }],
          },
        },
        {
          kind: 'activity',
          title: L('The semicubical parabola', 'Parabola semikubik'),
          step: {
            kind: 'math',
            id: 'p5',
            hints: [L(T`Under the root stands $1+\frac{9x}{4}$.`, T`Di bawah akar berdiri $1+\frac{9x}{4}$.`), L(T`An antiderivative is $\frac{8}{27}\left(1+\frac{9x}{4}\right)^{3/2}$.`, T`Antiturunannya $\frac{8}{27}\left(1+\frac{9x}{4}\right)^{3/2}$.`)],
            explain: L(T`At $x=\frac43$ the bracket is $4$, so $L=\frac{8}{27}(8-1)=\frac{56}{27}\approx2.074$.`, T`Di $x=\frac43$ isi kurungnya $4$, sehingga $L=\frac{8}{27}(8-1)=\frac{56}{27}\approx2{,}074$.`),
            prompt: L(T`Find the length of $y=x^{3/2}$ from $x=0$ to $x=\frac43$.`, T`Carilah panjang $y=x^{3/2}$ dari $x=0$ sampai $x=\frac43$.`),
            given: String.raw`y=x^{3/2},\quad 0\le x\le\frac43`,
            blanks: [{ label: 'L =', answer: 2.0741, tol: 0.002 }],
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
              L(T`A polygonal path with its corners on a curve is never longer than the curve.`, T`Lintasan patah-patah yang sudutnya pada kurva tidak pernah lebih panjang dari kurvanya.`),
              L(T`The arc length of $y=f(x)$ is $\int_a^b\left(1+f'(x)^2\right)dx$.`, T`Panjang busur $y=f(x)$ adalah $\int_a^b\left(1+f'(x)^2\right)dx$.`),
              L(T`A staircase very close to a diagonal is almost as long as the diagonal.`, T`Tangga yang sangat dekat dengan diagonal hampir sama panjang dengan diagonal itu.`),
              L(T`Reflecting a curve in the line $y=x$ keeps its length.`, T`Mencerminkan kurva terhadap garis $y=x$ mempertahankan panjangnya.`),
              L(T`The graph of $\frac{e^x+e^{-x}}{2}$ from $0$ to $b$ has length $\frac{e^b-e^{-b}}{2}$.`, T`Grafik $\frac{e^x+e^{-x}}{2}$ dari $0$ sampai $b$ panjangnya $\frac{e^b-e^{-b}}{2}$.`),
            ],
            answer: [true, false, false, true, true],
            explain: L(
              T`Each straight segment is the shortest way between two points. The formula needs a square root. A staircase of a unit square always has length $2$. Reflection keeps every distance. For the chain curve the integrand is the function itself.`,
              T`Tiap ruas lurus adalah jalan terpendek antara dua titik. Rumusnya memerlukan akar kuadrat. Tangga pada persegi satuan selalu sepanjang $2$. Pencerminan mempertahankan semua jarak. Pada kurva rantai integrannya adalah fungsinya sendiri.`,
            ),
            hint: L(T`For each one, think of a small right triangle on the curve.`, T`Untuk tiap pernyataan, bayangkan segitiga siku-siku kecil pada kurva.`),
          },
        },
        {
          kind: 'activity',
          title: L('Pick the integral', 'Pilih integralnya'),
          step: {
            kind: 'quiz',
            id: 'p7',
            prompt: L(T`Which integral gives the length of $y=x^3$ from $x=0$ to $x=1$?`, T`Integral mana yang memberi panjang $y=x^3$ dari $x=0$ sampai $x=1$?`),
            options: [
              L(T`$\int_0^1\sqrt{1+x^6}\,dx$`, T`$\int_0^1\sqrt{1+x^6}\,dx$`),
              L(T`$\int_0^1\left(1+3x^2\right)dx$`, T`$\int_0^1\left(1+3x^2\right)dx$`),
              L(T`$\int_0^1\sqrt{1+9x^4}\,dx$`, T`$\int_0^1\sqrt{1+9x^4}\,dx$`),
              L(T`$\int_0^1\sqrt{1+3x^2}\,dx$`, T`$\int_0^1\sqrt{1+3x^2}\,dx$`),
            ],
            answer: 2,
            explain: L(T`The derivative is $3x^2$, and its square is $9x^4$.`, T`Turunannya $3x^2$, dan kuadratnya $9x^4$.`),
            hint: L(T`First write the derivative, then square it.`, T`Tulis dulu turunannya, lalu kuadratkan.`),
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
            T`**A length is the integral of tiny hypotenuses: $L=\int ds$ with $ds^2=dx^2+dy^2$.**

| Curve given as | Length |
|---|---|
| $y=f(x)$ | $\int_a^b\sqrt{1+f'(x)^2}\,dx$ |
| $x=g(y)$ | $\int_c^d\sqrt{1+g'(y)^2}\,dy$ |
| chords | $\sum\sqrt{\Delta x^2+\Delta y^2}$ |

Spinning a curve about an axis instead of measuring it sweeps out a surface, and the same small piece $ds$ gives its area. That is the next step of integral calculus.`,
            T`**Panjang adalah integral dari sisi-sisi miring kecil: $L=\int ds$ dengan $ds^2=dx^2+dy^2$.**

| Kurva dinyatakan sebagai | Panjang |
|---|---|
| $y=f(x)$ | $\int_a^b\sqrt{1+f'(x)^2}\,dx$ |
| $x=g(y)$ | $\int_c^d\sqrt{1+g'(y)^2}\,dy$ |
| ruas garis | $\sum\sqrt{\Delta x^2+\Delta y^2}$ |

Bila kurva itu diputar mengelilingi sumbu, bukan diukur panjangnya, ia menyapu sebuah permukaan, dan potongan kecil $ds$ yang sama memberi luasnya. Itulah langkah berikutnya dalam kalkulus integral.`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Arc length', 'Panjang busur'), definition: L('The length of a curve, the limit of the lengths of polygonal paths on it.', 'Panjang sebuah kurva, limit panjang lintasan patah-patah padanya.') },
    { term: L('Polygonal path', 'Lintasan patah-patah'), definition: L('A chain of straight segments joined end to end.', 'Rangkaian ruas garis yang bersambung ujung ke ujung.') },
    { term: L('Smooth curve', 'Kurva mulus'), definition: L('The graph of a function whose derivative is continuous.', 'Grafik fungsi yang turunannya kontinu.') },
    { term: L('Arc length function', 'Fungsi panjang busur'), definition: L('The distance along a curve from a fixed starting point, as a function of x.', 'Jarak sepanjang kurva dari titik awal tetap, sebagai fungsi x.') },
    { term: L('Differential of arc length', 'Diferensial panjang busur'), definition: L('The small piece ds, with ds squared equal to dx squared plus dy squared.', 'Potongan kecil ds, dengan ds kuadrat sama dengan dx kuadrat tambah dy kuadrat.') },
    { term: L('Rectification', 'Rektifikasi'), definition: L('Finding a straight segment, or a number, equal to the length of a curve.', 'Mencari ruas garis, atau bilangan, yang sama dengan panjang kurva.') },
    { term: L('Catenary', 'Katenari'), definition: L('The curve taken by a hanging chain supported at its ends.', 'Kurva yang dibentuk rantai gantung yang ditopang di ujungnya.') },
    { term: L('Semicubical parabola', 'Parabola semikubik'), definition: L('The curve y squared equals x cubed.', 'Kurva y kuadrat sama dengan x pangkat tiga.') },
  ],

  howTo: [
    {
      name: L('How to find the length of a curve', 'Cara mencari panjang sebuah kurva'),
      description: L('Five steps from a formula for the curve to its length.', 'Lima langkah dari rumus kurva sampai panjangnya.'),
      steps: [
        { name: L('Choose the variable', 'Pilih peubahnya'), text: L('Use x if y is a smooth function of x on the whole interval, otherwise write x as a function of y.', 'Pakai x bila y fungsi mulus dari x pada seluruh selang, selain itu tulis x sebagai fungsi y.') },
        { name: L('Differentiate', 'Turunkan'), text: L('Find the derivative and check that it is continuous between the limits.', 'Cari turunannya dan periksa bahwa ia kontinu di antara kedua batas.') },
        { name: L('Simplify under the root', 'Sederhanakan isi akar'), text: L('Square the derivative, add 1 and look for a perfect square.', 'Kuadratkan turunannya, tambah 1, dan cari kuadrat sempurna.') },
        { name: L('Integrate', 'Integralkan'), text: L('Integrate the square root exactly if you can, and numerically if you cannot.', 'Integralkan akar itu secara eksak bila bisa, dan secara numerik bila tidak.') },
        { name: L('Check the size', 'Periksa besarnya'), text: L('The answer must be at least the distance between the two end points.', 'Jawabannya harus sedikitnya sebesar jarak antara kedua titik ujung.') },
      ],
    },
  ],

  faq: [
    {
      q: L('What is the arc length formula?', 'Apa rumus panjang busur sebuah kurva?'),
      a: L(
        'For a graph y = f(x) with a continuous derivative on the interval from a to b, the length is the integral from a to b of the square root of 1 plus the square of the derivative.',
        'Untuk grafik y = f(x) yang turunannya kontinu pada selang a sampai b, panjangnya adalah integral dari a ke b akar kuadrat dari 1 ditambah kuadrat turunannya.',
      ),
    },
    {
      q: L('Why is there a square root in the arc length formula?', 'Mengapa ada akar kuadrat pada rumus panjang busur?'),
      a: L(
        'Each tiny piece of the curve is nearly the hypotenuse of a right triangle with sides dx and dy. Pythagoras gives its length as the square root of dx squared plus dy squared.',
        'Tiap potongan kecil kurva hampir berupa sisi miring segitiga siku-siku dengan sisi dx dan dy. Pythagoras memberi panjangnya sebagai akar dari dx kuadrat tambah dy kuadrat.',
      ),
    },
    {
      q: L('What if the derivative does not exist at a point?', 'Bagaimana jika turunannya tidak ada di suatu titik?'),
      a: L(
        'If the graph is vertical there, describe the curve with x as a function of y. At a corner, split the curve at the corner and add the lengths of the two smooth parts.',
        'Bila grafiknya tegak di sana, nyatakan kurvanya dengan x sebagai fungsi y. Pada sudut, pecah kurva di sudut itu dan jumlahkan panjang kedua bagian yang mulus.',
      ),
    },
    {
      q: L('Is arc length the same as the distance between the end points?', 'Apakah panjang busur sama dengan jarak antara kedua ujungnya?'),
      a: L(
        'Only when the curve is a straight segment. Every other curve between the same two points is longer than that distance.',
        'Hanya bila kurvanya berupa ruas garis lurus. Setiap kurva lain di antara dua titik yang sama lebih panjang daripada jarak itu.',
      ),
    },
    {
      q: L('Can a curve have infinite length?', 'Bisakah sebuah kurva panjangnya tak hingga?'),
      a: L(
        'Yes. The Koch curve gets four thirds as long at every step of its construction, so its length is infinite, although it never leaves a small region. A curve with a continuous derivative on a closed interval always has a finite length.',
        'Bisa. Kurva Koch menjadi empat pertiga kali lebih panjang pada setiap langkah pembuatannya, sehingga panjangnya tak hingga, walaupun tidak pernah keluar dari daerah kecil. Kurva yang turunannya kontinu pada selang tertutup selalu berhingga panjangnya.',
      ),
    },
    {
      q: L('How do I get a length when there is no antiderivative?', 'Bagaimana mencari panjang bila tidak ada antiturunan?'),
      a: L(
        'Compute the integral numerically. Adding a few hundred chords or applying Simpson rule to the square root gives several correct digits at once.',
        'Hitung integralnya secara numerik. Menjumlahkan beberapa ratus ruas garis atau menerapkan kaidah Simpson pada akarnya langsung memberi beberapa angka yang benar.',
      ),
    },
  ],

  references: [
    { title: "Thomas' Calculus: Early Transcendentals in SI Units (15th ed.), Section 6.3: Arc Length", author: 'Joel Hass, Christopher Heil, Maurice D. Weir et al.', year: 2023, source: 'Pearson' },
    { title: 'A History of Mathematics: An Introduction (3rd ed.), Section 15.3: Rectification of Curves and the Fundamental Theorem', author: 'Victor J. Katz', year: 2008, source: 'Pearson' },
    { title: 'A History of Mathematics (3rd ed.), chapter on analysis, synthesis, the infinite and numbers', author: 'Carl B. Boyer, Uta C. Merzbach', year: 2011, source: 'Wiley' },
    { title: 'How Long Is the Coast of Britain? Statistical Self-Similarity and Fractional Dimension, Science 156(3775), 636–638', author: 'Benoit Mandelbrot', year: 1967, source: 'AAAS' },
  ],

  related: ['volumes-using-cylindrical-shells', 'definite-integral', 'pythagorean-theorem', 'ellipse'],
}
