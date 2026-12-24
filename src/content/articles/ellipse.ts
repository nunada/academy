import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './ellipse.meta'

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
    T`**An ellipse is the set of points whose distances to two fixed points, the foci, add up to the same number $2a$. With its center at the origin it is $\frac{x^2}{a^2}+\frac{y^2}{b^2}=1$, where $a$ and $b$ are the semi-axes and the foci lie at distance $c=\sqrt{a^2-b^2}$ from the center.** Its area is $\pi ab$, its perimeter has no simple formula, a ray from one focus bounces to the other, and every planet moves on an ellipse with the Sun at a focus.`,
    T`**Elips adalah himpunan titik yang jumlah jaraknya ke dua titik tetap, yaitu titik api, selalu sama dengan $2a$. Dengan pusat di titik asal, persamaannya $\frac{x^2}{a^2}+\frac{y^2}{b^2}=1$, dengan $a$ dan $b$ setengah sumbu dan titik api berjarak $c=\sqrt{a^2-b^2}$ dari pusat.** Luasnya $\pi ab$, kelilingnya tidak punya rumus sederhana, sinar dari satu titik api memantul ke titik api lainnya, dan setiap planet bergerak menurut elips dengan Matahari di salah satu titik apinya.`,
  ),

  keyPoints: [
    L(
      T`Every point $P$ of an ellipse has $PF_1+PF_2=2a$, the length of the major axis; a circle is the ellipse whose two foci coincide.`,
      T`Setiap titik $P$ pada elips memenuhi $PF_1+PF_2=2a$, panjang sumbu mayor; lingkaran adalah elips yang kedua titik apinya berimpit.`,
    ),
    L(
      T`$\frac{x^2}{a^2}+\frac{y^2}{b^2}=1$ with $a>b$ is long along the $x$-axis; the larger denominator always belongs to $a^2$, and $c^2=a^2-b^2$.`,
      T`$\frac{x^2}{a^2}+\frac{y^2}{b^2}=1$ dengan $a>b$ memanjang searah sumbu $x$; penyebut yang lebih besar selalu $a^2$, dan $c^2=a^2-b^2$.`,
    ),
    L(
      T`Completing the square turns $Ax^2+Cy^2+Dx+Ey+F=0$ into the standard form and gives the center, the axes and the foci.`,
      T`Melengkapkan kuadrat mengubah $Ax^2+Cy^2+Dx+Ey+F=0$ menjadi bentuk baku dan memberi pusat, sumbu, dan titik apinya.`,
    ),
    L(
      T`The eccentricity $e=\frac ca$ lies between $0$ (a circle) and $1$ (a segment); Earth's orbit has $e\approx0.0167$.`,
      T`Eksentrisitas $e=\frac ca$ terletak antara $0$ (lingkaran) dan $1$ (ruas garis); orbit Bumi memiliki $e\approx0{,}0167$.`,
    ),
    L(
      T`The area is $\pi ab$; the perimeter needs an elliptic integral, and Ramanujan's formula comes within a few millionths.`,
      T`Luasnya $\pi ab$; kelilingnya memerlukan integral eliptik, dan rumus Ramanujan selisihnya hanya beberapa per sejuta.`,
    ),
    L(
      T`Rays and sound from one focus reflect to the other focus, all at the same time, which is how whispering galleries work.`,
      T`Sinar dan bunyi dari satu titik api dipantulkan ke titik api lainnya, semuanya pada saat yang sama; begitulah galeri bisikan bekerja.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- what */
    {
      id: 'what-is-an-ellipse',
      heading: L('What is an ellipse?', 'Apa itu elips?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**An ellipse is the set of all points $P$ in a plane whose distances to two fixed points $F_1$ and $F_2$, the foci, add up to a constant:**
$$PF_1+PF_2=2a.$$
**It looks like a circle stretched in one direction, and a circle is the special ellipse whose two foci are one point.** The word focus is Latin for hearth, the place of the fire; Kepler introduced it for these points in 1604, in a book on optics, where a focus is a point at which reflected rays gather.

**Draw one with two pins and a string.** Push two pins into a board, tie the ends of a string of length $2a$ to them, pull the string tight with a pencil and move the pencil all the way round. The string does not stretch, so the two distances from the pencil to the pins always add up to $2a$, and the pencil draws an ellipse. Gardeners lay out oval flower beds the same way, with two stakes and a rope.

**The parts have names.**
- The **center** is the midpoint between the foci.
- The **major axis** is the longest chord, through the foci, of length $2a$; its ends are the **vertices**, and $a$ is the **semi-major axis**.
- The **minor axis** is the chord through the center at right angles to it, of length $2b$; its ends are the **co-vertices**, and $b$ is the **semi-minor axis**.
- The **focal distance** $c$ is the distance from the center to each focus.

**Why $a^2=b^2+c^2$.** A co-vertex is equally far from both foci, and its two distances add up to $2a$, so each is $a$. That distance is the hypotenuse of a right triangle with legs $b$ and $c$, and the [Pythagorean theorem](article:pythagorean-theorem#what-is-the-theorem) gives
$$a^2=b^2+c^2.$$
With a string of $10$ cm and pins $8$ cm apart, $a=5$ and $c=4$, so $b=3$: the ellipse is $10$ cm long and $6$ cm wide. Change the string and the pins below and move the pencil.`,
            T`**Elips adalah himpunan semua titik $P$ pada bidang yang jumlah jaraknya ke dua titik tetap $F_1$ dan $F_2$, yaitu titik api, selalu sama:**
$$PF_1+PF_2=2a.$$
**Bentuknya seperti lingkaran yang diregangkan ke satu arah, dan lingkaran adalah elips istimewa yang kedua titik apinya menjadi satu titik.** Titik api disebut juga fokus, dari bahasa Latin yang berarti perapian, tempat api; Kepler memperkenalkan kata itu untuk titik-titik ini pada 1604, dalam buku tentang optika, tempat fokus berarti titik berkumpulnya sinar pantul.

**Gambar elips dengan dua paku dan seutas tali.** Tancapkan dua paku pada papan, ikatkan kedua ujung tali sepanjang $2a$ pada paku-paku itu, tarik tali hingga tegang dengan pensil, lalu gerakkan pensil berkeliling. Tali tidak mulur, sehingga jumlah kedua jarak dari pensil ke paku selalu $2a$, dan pensil menggambar elips. Tukang kebun membuat petak bunga lonjong dengan cara yang sama, memakai dua pasak dan seutas tambang.

**Bagian-bagiannya punya nama.**
- **Pusat** adalah titik tengah di antara kedua titik api.
- **Sumbu mayor** adalah tali busur terpanjang, melalui kedua titik api, dengan panjang $2a$; ujung-ujungnya adalah **titik puncak**, dan $a$ adalah **setengah sumbu mayor**.
- **Sumbu minor** adalah tali busur melalui pusat yang tegak lurus sumbu mayor, dengan panjang $2b$; ujung-ujungnya adalah **titik ujung sumbu minor**, dan $b$ adalah **setengah sumbu minor**.
- **Jarak fokus** $c$ adalah jarak dari pusat ke setiap titik api.

**Mengapa $a^2=b^2+c^2$.** Titik ujung sumbu minor berjarak sama ke kedua titik api, dan kedua jaraknya berjumlah $2a$, sehingga masing-masing $a$. Jarak itu adalah sisi miring segitiga siku-siku dengan sisi tegak $b$ dan $c$, dan [teorema Pythagoras](article:pythagorean-theorem#what-is-the-theorem) memberi
$$a^2=b^2+c^2.$$
Dengan tali $10$ cm dan paku berjarak $8$ cm, $a=5$ dan $c=4$, sehingga $b=3$: elipsnya sepanjang $10$ cm dan selebar $6$ cm. Ubah tali dan paku di bawah, lalu gerakkan pensilnya.`,
          ),
        },
        { kind: 'widget', name: 'elstring' },
      ],
    },

    /* ----------------------------------------------------------------------------- equation */
    {
      id: 'equation',
      heading: L('What is the equation of an ellipse?', 'Bagaimana persamaan elips?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**An ellipse with center $(0,0)$ and foci $(\pm c,0)$ on the $x$-axis has the equation**
$$\frac{x^2}{a^2}+\frac{y^2}{b^2}=1,\qquad b^2=a^2-c^2.$$
**This standard form comes straight from the definition.** A point $(x,y)$ is on the ellipse when its distances to $(-c,0)$ and $(c,0)$ add up to $2a$:
$$\sqrt{(x+c)^2+y^2}+\sqrt{(x-c)^2+y^2}=2a.$$
Move the second root to the right and square: everything cancels except $a\sqrt{(x-c)^2+y^2}=a^2-cx$. Squaring again leaves $(a^2-c^2)x^2+a^2y^2=a^2(a^2-c^2)$, and dividing by $a^2(a^2-c^2)=a^2b^2$ gives the standard form.

**Horizontal or vertical.** The larger denominator is always $a^2$, and its variable tells which way the ellipse is long.

| | Major axis horizontal | Major axis vertical |
|---|---|---|
| Equation | $\frac{x^2}{a^2}+\frac{y^2}{b^2}=1$ | $\frac{x^2}{b^2}+\frac{y^2}{a^2}=1$ |
| Vertices | $(\pm a,0)$ | $(0,\pm a)$ |
| Co-vertices | $(0,\pm b)$ | $(\pm b,0)$ |
| Foci | $(\pm c,0)$ | $(0,\pm c)$ |

For $\frac{x^2}{25}+\frac{y^2}{9}=1$, the larger denominator $25$ is under $x^2$: $a=5$, $b=3$, $c=\sqrt{25-9}=4$, the vertices are $(\pm5,0)$ and the foci $(\pm4,0)$. For $\frac{x^2}{9}+\frac{y^2}{25}=1$ the same ellipse stands up, with foci $(0,\pm4)$.

**Another center.** An ellipse with center $(h,k)$ is the same curve moved: replace $x$ by $x-h$ and $y$ by $y-k$,
$$\frac{(x-h)^2}{a^2}+\frac{(y-k)^2}{b^2}=1,$$
and add $h$ and $k$ to every point. With $a=b=r$ it becomes the [equation of a circle](article:circles#equation), $(x-h)^2+(y-k)^2=r^2$.`,
            T`**Elips berpusat $(0,0)$ dengan titik api $(\pm c,0)$ pada sumbu $x$ memiliki persamaan**
$$\frac{x^2}{a^2}+\frac{y^2}{b^2}=1,\qquad b^2=a^2-c^2.$$
**Bentuk baku ini langsung berasal dari definisinya.** Titik $(x,y)$ terletak pada elips bila jumlah jaraknya ke $(-c,0)$ dan $(c,0)$ sama dengan $2a$:
$$\sqrt{(x+c)^2+y^2}+\sqrt{(x-c)^2+y^2}=2a.$$
Pindahkan akar kedua ke ruas kanan lalu kuadratkan: semuanya saling menghapus kecuali $a\sqrt{(x-c)^2+y^2}=a^2-cx$. Kuadratkan sekali lagi sehingga tersisa $(a^2-c^2)x^2+a^2y^2=a^2(a^2-c^2)$, lalu bagi dengan $a^2(a^2-c^2)=a^2b^2$ untuk memperoleh bentuk baku.

**Horizontal atau vertikal.** Penyebut yang lebih besar selalu $a^2$, dan variabelnya menunjukkan arah elips memanjang.

| | Sumbu mayor horizontal | Sumbu mayor vertikal |
|---|---|---|
| Persamaan | $\frac{x^2}{a^2}+\frac{y^2}{b^2}=1$ | $\frac{x^2}{b^2}+\frac{y^2}{a^2}=1$ |
| Titik puncak | $(\pm a,0)$ | $(0,\pm a)$ |
| Ujung sumbu minor | $(0,\pm b)$ | $(\pm b,0)$ |
| Titik api | $(\pm c,0)$ | $(0,\pm c)$ |

Untuk $\frac{x^2}{25}+\frac{y^2}{9}=1$, penyebut yang lebih besar, $25$, berada di bawah $x^2$: $a=5$, $b=3$, $c=\sqrt{25-9}=4$, titik puncaknya $(\pm5,0)$ dan titik apinya $(\pm4,0)$. Untuk $\frac{x^2}{9}+\frac{y^2}{25}=1$ elips yang sama berdiri tegak, dengan titik api $(0,\pm4)$.

**Pusat yang lain.** Elips berpusat $(h,k)$ adalah kurva yang sama yang digeser: ganti $x$ dengan $x-h$ dan $y$ dengan $y-k$,
$$\frac{(x-h)^2}{a^2}+\frac{(y-k)^2}{b^2}=1,$$
lalu tambahkan $h$ dan $k$ pada setiap titiknya. Dengan $a=b=r$ persamaan itu menjadi [persamaan lingkaran](article:circles#equation), $(x-h)^2+(y-k)^2=r^2$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- general form */
    {
      id: 'general-form',
      heading: L('How do you find the center and foci from the general equation?', 'Bagaimana mencari pusat dan titik api dari persamaan umum?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Group the $x$ terms and the $y$ terms, complete each square, and divide by the number on the right: $Ax^2+Cy^2+Dx+Ey+F=0$ with $A$ and $C$ of the same sign becomes $\frac{(x-h)^2}{p}+\frac{(y-k)^2}{q}=1$, and the parts can be read off.** It is the same [completing the square](article:quadratic-equations#completing-the-square) that solves a quadratic equation, done twice.

**Example.** Take $4x^2+9y^2-16x+54y+61=0$.
1. Group and take out the coefficients: $4(x^2-4x)+9(y^2+6y)=-61$.
2. Complete the squares inside the brackets, $x^2-4x=(x-2)^2-4$ and $y^2+6y=(y+3)^2-9$, and add $4\cdot4=16$ and $9\cdot9=81$ to the right, which makes it $-61+16+81=36$: $4(x-2)^2+9(y+3)^2=36$.
3. Divide by $36$: $\frac{(x-2)^2}{9}+\frac{(y+3)^2}{4}=1$.

The center is $(2,-3)$, the larger denominator $9$ is under $x$, so $a=3$, $b=2$, the major axis is horizontal and $c=\sqrt{9-4}=\sqrt5\approx2.236$. The vertices are $(-1,-3)$ and $(5,-3)$, and the foci $(2\pm\sqrt5,\,-3)$.

**Not every such equation is an ellipse.** Step 2 always ends with $A(x-h)^2+C(y-k)^2=K$, and the number $K$ decides:
- $K$ with the sign of $A$ and $C$: an ellipse, a circle when $A=C$;
- $K=0$: only the point $(h,k)$, since two squares of the same sign add to $0$ only when both are $0$;
- $K$ with the opposite sign: no point at all, as in $x^2+4y^2+10=0$.

If $A$ and $C$ have opposite signs the curve is a hyperbola, and if one of them is $0$ a parabola; those curves belong with the other [conic sections](article:cone#conic-sections). Type any coefficients below to see each step.`,
            T`**Kelompokkan suku-suku $x$ dan suku-suku $y$, lengkapkan setiap kuadrat, lalu bagi dengan bilangan di ruas kanan: $Ax^2+Cy^2+Dx+Ey+F=0$ dengan $A$ dan $C$ bertanda sama menjadi $\frac{(x-h)^2}{p}+\frac{(y-k)^2}{q}=1$, dan unsur-unsurnya dapat langsung dibaca.** Caranya sama dengan [melengkapkan kuadrat](article:quadratic-equations#completing-the-square) untuk menyelesaikan persamaan kuadrat, dilakukan dua kali.

**Contoh.** Ambil $4x^2+9y^2-16x+54y+61=0$.
1. Kelompokkan lalu keluarkan koefisiennya: $4(x^2-4x)+9(y^2+6y)=-61$.
2. Lengkapkan kuadrat di dalam kurung, $x^2-4x=(x-2)^2-4$ dan $y^2+6y=(y+3)^2-9$, lalu tambahkan $4\cdot4=16$ dan $9\cdot9=81$ ke ruas kanan, sehingga menjadi $-61+16+81=36$: $4(x-2)^2+9(y+3)^2=36$.
3. Bagi dengan $36$: $\frac{(x-2)^2}{9}+\frac{(y+3)^2}{4}=1$.

Pusatnya $(2,-3)$, penyebut yang lebih besar, $9$, berada di bawah $x$, sehingga $a=3$, $b=2$, sumbu mayornya horizontal, dan $c=\sqrt{9-4}=\sqrt5\approx2{,}236$. Titik puncaknya $(-1,-3)$ dan $(5,-3)$, dan titik apinya $(2\pm\sqrt5,\,-3)$.

**Tidak setiap persamaan seperti itu adalah elips.** Langkah 2 selalu berakhir dengan $A(x-h)^2+C(y-k)^2=K$, dan bilangan $K$ yang menentukan:
- $K$ bertanda sama dengan $A$ dan $C$: elips, dan lingkaran bila $A=C$;
- $K=0$: hanya titik $(h,k)$, karena dua kuadrat bertanda sama berjumlah $0$ hanya bila keduanya $0$;
- $K$ berlawanan tanda: tidak ada titik sama sekali, seperti pada $x^2+4y^2+10=0$.

Jika $A$ dan $C$ berlawanan tanda, kurvanya hiperbola, dan jika salah satunya $0$, kurvanya parabola; kurva-kurva itu termasuk [irisan kerucut](article:cone#conic-sections) yang lain. Ketik koefisien apa pun di bawah untuk melihat setiap langkahnya.`,
          ),
        },
        { kind: 'widget', name: 'elequation' },
      ],
    },

    /* ----------------------------------------------------------------------------- eccentricity */
    {
      id: 'eccentricity',
      heading: L('What is the eccentricity of an ellipse?', 'Apa itu eksentrisitas elips?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The eccentricity $e=\frac ca$ says how far the foci are from the center compared with the semi-major axis, and so how flat the ellipse is: $e=0$ for a circle and $e$ close to $1$ for a long, thin ellipse, always with $0\le e<1$.** From $b^2=a^2-c^2$ the ratio of the axes is
$$\frac ba=\sqrt{1-e^2}.$$

| $e$ | $\frac ba$ | Shape |
|---|---|---|
| $0$ | $1$ | a circle |
| $0.0167$ | $0.99986$ | Earth's orbit, a circle to the eye |
| $0.5$ | $0.866$ | clearly oval |
| $0.9$ | $0.436$ | long and narrow |
| $0.967$ | $0.255$ | the orbit of Halley's comet |
| $0.99$ | $0.141$ | almost a segment |

The shape changes slowly at first: an ellipse with $e=0.5$ is still $87\%$ as wide as it is long. Even so, Earth's orbit is not centered on the Sun, which sits $c=ae$ from the center.

**The directrix.** For an ellipse with $e>0$, the lines $x=\pm\frac ae=\pm\frac{a^2}{c}$ are the directrices, and every point $P$ of the ellipse satisfies
$$PF=e\cdot PD,$$
where $PD$ is the distance from $P$ to the directrix on the same side as the focus $F$. For $\frac{x^2}{25}+\frac{y^2}{9}=1$, $e=\frac45$ and the right directrix is $x=6.25$; the vertex $(5,0)$ is $1$ from the focus $(4,0)$ and $1.25$ from the line, and $\frac{1}{1.25}=0.8$.

**The latus rectum** is the chord through a focus at right angles to the major axis. Its length is $\frac{2b^2}{a}$, which is $\frac{18}{5}=3.6$ for the same ellipse.`,
            T`**Eksentrisitas $e=\frac ca$ menyatakan seberapa jauh titik api dari pusat dibandingkan setengah sumbu mayor, jadi seberapa pipih elipsnya: $e=0$ untuk lingkaran dan $e$ mendekati $1$ untuk elips yang panjang dan ramping, selalu dengan $0\le e<1$.** Dari $b^2=a^2-c^2$ perbandingan sumbunya adalah
$$\frac ba=\sqrt{1-e^2}.$$

| $e$ | $\frac ba$ | Bentuk |
|---|---|---|
| $0$ | $1$ | lingkaran |
| $0{,}0167$ | $0{,}99986$ | orbit Bumi, tampak seperti lingkaran |
| $0{,}5$ | $0{,}866$ | jelas lonjong |
| $0{,}9$ | $0{,}436$ | panjang dan sempit |
| $0{,}967$ | $0{,}255$ | orbit komet Halley |
| $0{,}99$ | $0{,}141$ | hampir ruas garis |

Bentuknya mula-mula berubah perlahan: elips dengan $e=0{,}5$ lebarnya masih $87\%$ dari panjangnya. Meski begitu, pusat orbit Bumi bukan Matahari, yang berjarak $c=ae$ dari pusat.

**Direktris.** Untuk elips dengan $e>0$, garis $x=\pm\frac ae=\pm\frac{a^2}{c}$ adalah direktris, dan setiap titik $P$ pada elips memenuhi
$$PF=e\cdot PD,$$
dengan $PD$ jarak dari $P$ ke direktris yang sesisi dengan titik api $F$. Untuk $\frac{x^2}{25}+\frac{y^2}{9}=1$, $e=\frac45$ dan direktris kanannya $x=6{,}25$; titik puncak $(5,0)$ berjarak $1$ dari titik api $(4,0)$ dan $1{,}25$ dari garis itu, dan $\frac{1}{1{,}25}=0{,}8$.

**Latus rectum** adalah tali busur melalui titik api yang tegak lurus sumbu mayor. Panjangnya $\frac{2b^2}{a}$, yaitu $\frac{18}{5}=3{,}6$ untuk elips yang sama.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- area and perimeter */
    {
      id: 'area-and-perimeter',
      heading: L('What are the area and the perimeter of an ellipse?', 'Berapa luas dan keliling elips?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The area of an ellipse is $\pi ab$. The perimeter has no formula in elementary functions; it is an elliptic integral, and Ramanujan's formula $\pi\left(3(a+b)-\sqrt{(3a+b)(a+3b)}\right)$ is accurate enough for almost every use.**

**Why the area is $\pi ab$.** The ellipse is a circle of radius $a$ squeezed in the vertical direction by the factor $\frac ba$: the point $(x,y)$ of the circle goes to $\left(x,\frac bay\right)$. Every thin vertical strip of the circle shrinks by that factor, so the area $\pi a^2$ becomes $\pi a^2\cdot\frac ba=\pi ab$. For $a=5$ and $b=3$ it is $15\pi\approx47.12$.

**Why the perimeter is hard.** The same squeeze does not scale lengths evenly: a piece of the curve near the vertex keeps its length and a piece near the co-vertex shrinks. Adding the pieces gives
$$P=4a\int_0^{\pi/2}\sqrt{1-e^2\sin^2t}\,dt,$$
an elliptic integral, which has no answer in terms of roots, logarithms or trigonometric functions. It is computed numerically, fastest with Gauss's arithmetic-geometric mean, and approximated by formulas. For $a=5$ and $b=3$ the true perimeter is $25.52700$:

| Formula | Value | Error |
|---|---|---|
| $\pi(a+b)$ | $25.1327$ | $-1.5\%$ |
| $2\pi\sqrt{\frac{a^2+b^2}{2}}$ | $25.9062$ | $+1.5\%$ |
| Ramanujan I: $\pi\left(3(a+b)-\sqrt{(3a+b)(a+3b)}\right)$ | $25.52699$ | $-0.00005\%$ |
| Ramanujan II, below | $25.526999$ | $-2.4\cdot10^{-9}\%$ |

Ramanujan's second formula, with $h=\left(\frac{a-b}{a+b}\right)^2$, is
$$P\approx\pi(a+b)\left(1+\frac{3h}{10+\sqrt{4-3h}}\right).$$
The two guesses in the first rows are fine for a near-circle and poor for a flat ellipse: for $a=10$ and $b=1$ the perimeter is $40.64$ while $\pi(a+b)$ gives $34.56$. As $b$ shrinks to $0$ the ellipse becomes a segment of length $2a$ traced there and back, and the perimeter tends to $4a$.`,
            T`**Luas elips adalah $\pi ab$. Kelilingnya tidak punya rumus dalam fungsi elementer; kelilingnya berupa integral eliptik, dan rumus Ramanujan $\pi\left(3(a+b)-\sqrt{(3a+b)(a+3b)}\right)$ cukup teliti untuk hampir semua keperluan.**

**Mengapa luasnya $\pi ab$.** Elips adalah lingkaran berjari-jari $a$ yang dimampatkan ke arah tegak dengan faktor $\frac ba$: titik $(x,y)$ pada lingkaran berpindah ke $\left(x,\frac bay\right)$. Setiap jalur tegak yang tipis pada lingkaran menyusut dengan faktor itu, sehingga luas $\pi a^2$ menjadi $\pi a^2\cdot\frac ba=\pi ab$. Untuk $a=5$ dan $b=3$ luasnya $15\pi\approx47{,}12$.

**Mengapa kelilingnya sulit.** Pemampatan yang sama tidak mengubah panjang secara merata: potongan kurva di dekat titik puncak tetap panjangnya, sedangkan potongan di dekat ujung sumbu minor menyusut. Menjumlahkan potongan-potongan itu memberi
$$K=4a\int_0^{\pi/2}\sqrt{1-e^2\sin^2t}\,dt,$$
yaitu integral eliptik, yang tidak dapat dinyatakan dengan akar, logaritma, atau fungsi trigonometri. Nilainya dihitung secara numerik, paling cepat dengan rata-rata aritmetika-geometri Gauss, dan didekati dengan rumus. Untuk $a=5$ dan $b=3$ keliling sebenarnya $25{,}52700$:

| Rumus | Nilai | Galat |
|---|---|---|
| $\pi(a+b)$ | $25{,}1327$ | $-1{,}5\%$ |
| $2\pi\sqrt{\frac{a^2+b^2}{2}}$ | $25{,}9062$ | $+1{,}5\%$ |
| Ramanujan I: $\pi\left(3(a+b)-\sqrt{(3a+b)(a+3b)}\right)$ | $25{,}52699$ | $-0{,}00005\%$ |
| Ramanujan II, di bawah | $25{,}526999$ | $-2{,}4\cdot10^{-9}\%$ |

Rumus kedua Ramanujan, dengan $h=\left(\frac{a-b}{a+b}\right)^2$, adalah
$$K\approx\pi(a+b)\left(1+\frac{3h}{10+\sqrt{4-3h}}\right).$$
Dua tebakan di baris pertama cukup baik untuk elips yang hampir lingkaran dan buruk untuk elips yang pipih: untuk $a=10$ dan $b=1$ kelilingnya $40{,}64$, sedangkan $\pi(a+b)$ memberi $34{,}56$. Ketika $b$ menyusut ke $0$, elips menjadi ruas garis sepanjang $2a$ yang dilalui pergi dan pulang, dan kelilingnya mendekati $4a$.`,
          ),
        },
        { kind: 'widget', name: 'elmeasure' },
      ],
    },

    /* ----------------------------------------------------------------------------- reflection */
    {
      id: 'reflection-property',
      heading: L('Why does an ellipse reflect from one focus to the other?', 'Mengapa elips memantulkan dari satu titik api ke titik api lainnya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A ray of light or sound that leaves one focus bounces off the ellipse straight through the other focus, because the tangent at every point makes equal angles with the lines to the two foci.**

**Why.** Let $P$ be a point of the ellipse and $Q$ any other point of the tangent line at $P$. The tangent touches the ellipse only at $P$, so $Q$ lies outside it, and outside points have $QF_1+QF_2>2a=PF_1+PF_2$. So $P$ is the point of the tangent line with the shortest path from $F_1$ to the line and on to $F_2$, and the shortest such path, as Heron of Alexandria showed for mirrors, comes in and goes out at equal angles. A mirror shaped like the ellipse therefore sends every ray from $F_1$ to $F_2$. Every one of those paths has the same length $2a$, so sound made at one focus arrives at the other all at once.

**The tangent line.** By [implicit differentiation](article:implicit-differentiation#tangent-and-normal) the tangent at the point $(x_0,y_0)$ of $\frac{x^2}{a^2}+\frac{y^2}{b^2}=1$ is
$$\frac{x_0x}{a^2}+\frac{y_0y}{b^2}=1.$$
At $(3,2.4)$ on $\frac{x^2}{25}+\frac{y^2}{9}=1$ it is $\frac{3x}{25}+\frac{4y}{15}=1$.

**Where it is used.**
- **Whispering galleries.** In a room with an elliptical ceiling or walls, a whisper at one focus is heard clearly at the other. National Statuary Hall in the United States Capitol is often named as an example, although the room is a semicircle rather than an ellipse, and its whispering spots come from the curved ceiling.
- **Kidney stones.** A lithotripter makes a shock wave at one focus of a half-ellipsoid mirror; the patient is placed so that the stone is at the other focus, where the waves meet and break it without surgery.
- **Elliptical billiards.** A ball sent through one focus of an elliptical table always passes through the other after it bounces.`,
            T`**Sinar cahaya atau bunyi yang berangkat dari satu titik api dipantulkan elips tepat melalui titik api lainnya, karena garis singgung di setiap titik membentuk sudut yang sama dengan garis-garis ke kedua titik api.**

**Alasannya.** Misalkan $P$ titik pada elips dan $Q$ titik lain mana pun pada garis singgung di $P$. Garis singgung hanya menyentuh elips di $P$, sehingga $Q$ berada di luar elips, dan titik di luar memenuhi $QF_1+QF_2>2a=PF_1+PF_2$. Jadi $P$ adalah titik pada garis singgung dengan lintasan terpendek dari $F_1$ ke garis itu lalu ke $F_2$, dan lintasan terpendek seperti itu, sebagaimana ditunjukkan Heron dari Aleksandria untuk cermin, datang dan pergi dengan sudut yang sama. Cermin berbentuk elips karenanya mengirim setiap sinar dari $F_1$ ke $F_2$. Semua lintasan itu sama panjang, yaitu $2a$, sehingga bunyi di satu titik api tiba serentak di titik api lainnya.

**Garis singgung.** Dengan [turunan implisit](article:implicit-differentiation#tangent-and-normal), garis singgung di titik $(x_0,y_0)$ pada $\frac{x^2}{a^2}+\frac{y^2}{b^2}=1$ adalah
$$\frac{x_0x}{a^2}+\frac{y_0y}{b^2}=1.$$
Di $(3,\ 2{,}4)$ pada $\frac{x^2}{25}+\frac{y^2}{9}=1$ garis singgungnya $\frac{3x}{25}+\frac{4y}{15}=1$.

**Penggunaannya.**
- **Galeri bisikan.** Di ruangan dengan langit-langit atau dinding berbentuk elips, bisikan di satu titik api terdengar jelas di titik api lainnya. National Statuary Hall di Gedung Capitol Amerika Serikat sering disebut sebagai contoh, walaupun ruangannya setengah lingkaran, bukan elips, dan titik-titik bisikannya berasal dari langit-langitnya yang lengkung.
- **Batu ginjal.** Litotriptor membuat gelombang kejut di satu titik api cermin setengah elipsoida; pasien diatur sehingga batunya berada di titik api lainnya, tempat gelombang-gelombang itu bertemu dan memecahkannya tanpa operasi.
- **Biliar elips.** Bola yang dikirim melalui satu titik api meja biliar berbentuk elips selalu melewati titik api lainnya setelah memantul.`,
          ),
        },
        { kind: 'widget', name: 'elreflect' },
      ],
    },

    /* ----------------------------------------------------------------------------- orbits */
    {
      id: 'planet-orbits',
      heading: L('Why do planets move on ellipses?', 'Mengapa planet bergerak menurut elips?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Every planet moves on an ellipse with the Sun at one focus, because the Sun's gravity weakens with the square of the distance; Newton proved in 1687 that such a force gives exactly the ellipses Kepler had found.** Kepler's three laws describe the motion:
1. **The orbit is an ellipse with the Sun at a focus** (1609).
2. **The line from the Sun to the planet sweeps out equal areas in equal times** (1609), so the planet is fastest at perihelion, its nearest point, and slowest at aphelion, its farthest.
3. **The square of the period is proportional to the cube of the semi-major axis** (1619): in years and astronomical units (AU, $149.6$ million km), $T^2=a^3$.

The nearest and farthest distances are the two ends of the major axis, seen from the focus:
$$r_{\min}=a(1-e),\qquad r_{\max}=a(1+e).$$
For Earth, $a=149.6$ million km and $e=0.0167$, so the Sun is $c=ae\approx2.5$ million km from the center of the orbit. Earth is nearest, $147.1$ million km, in early January and farthest, $152.1$ million km, in early July, moving at about $30.3$ and $29.3$ km/s. [The seasons come from the tilt of Earth's axis](article:earth-rotation-and-revolution#seasons), not from the distance: the north has winter when Earth is nearest the Sun.

| Body | $a$ (AU) | $e$ | Nearest (AU) | Farthest (AU) | Period (years) |
|---|---|---|---|---|---|
| Mercury | $0.387$ | $0.2056$ | $0.307$ | $0.467$ | $0.241$ |
| Earth | $1.000$ | $0.0167$ | $0.983$ | $1.017$ | $1.000$ |
| Mars | $1.524$ | $0.0934$ | $1.382$ | $1.666$ | $1.88$ |
| Jupiter | $5.203$ | $0.0484$ | $4.951$ | $5.455$ | $11.87$ |
| Pluto | $39.48$ | $0.2488$ | $29.66$ | $49.30$ | $248$ |
| Halley's comet | $17.8$ | $0.967$ | $0.587$ | $35.0$ | $75$ |

Halley's comet comes inside the orbit of Venus and goes out beyond Neptune; it last passed the Sun in 1986 and returns in 2061. To find where a planet is at a given time, astronomers solve Kepler's equation $M=E-e\sin E$, which has no closed-form solution and is solved with [Newton's method](article:newtons-method#examples); the widget below does exactly that.`,
            T`**Setiap planet bergerak menurut elips dengan Matahari di salah satu titik apinya, karena gravitasi Matahari melemah sebanding dengan kuadrat jarak; pada 1687 Newton membuktikan bahwa gaya seperti itu memberi tepat elips-elips yang ditemukan Kepler.** Tiga hukum Kepler menggambarkan geraknya:
1. **Orbitnya elips dengan Matahari di salah satu titik api** (1609).
2. **Garis dari Matahari ke planet menyapu luas yang sama dalam waktu yang sama** (1609), sehingga planet paling cepat di perihelion, titik terdekatnya, dan paling lambat di aphelion, titik terjauhnya.
3. **Kuadrat periode sebanding dengan pangkat tiga setengah sumbu mayor** (1619): dalam tahun dan satuan astronomi (SA, $149{,}6$ juta km), $T^2=a^3$.

Jarak terdekat dan terjauh adalah kedua ujung sumbu mayor, dilihat dari titik api:
$$r_{\min}=a(1-e),\qquad r_{\max}=a(1+e).$$
Untuk Bumi, $a=149{,}6$ juta km dan $e=0{,}0167$, sehingga Matahari berjarak $c=ae\approx2{,}5$ juta km dari pusat orbit. Bumi paling dekat, $147{,}1$ juta km, pada awal Januari dan paling jauh, $152{,}1$ juta km, pada awal Juli, dengan kecepatan sekitar $30{,}3$ dan $29{,}3$ km/s. [Musim disebabkan kemiringan sumbu Bumi](article:earth-rotation-and-revolution#seasons), bukan jaraknya: belahan utara mengalami musim dingin ketika Bumi paling dekat dengan Matahari.

| Benda | $a$ (SA) | $e$ | Terdekat (SA) | Terjauh (SA) | Periode (tahun) |
|---|---|---|---|---|---|
| Merkurius | $0{,}387$ | $0{,}2056$ | $0{,}307$ | $0{,}467$ | $0{,}241$ |
| Bumi | $1{,}000$ | $0{,}0167$ | $0{,}983$ | $1{,}017$ | $1{,}000$ |
| Mars | $1{,}524$ | $0{,}0934$ | $1{,}382$ | $1{,}666$ | $1{,}88$ |
| Jupiter | $5{,}203$ | $0{,}0484$ | $4{,}951$ | $5{,}455$ | $11{,}87$ |
| Pluto | $39{,}48$ | $0{,}2488$ | $29{,}66$ | $49{,}30$ | $248$ |
| Komet Halley | $17{,}8$ | $0{,}967$ | $0{,}587$ | $35{,}0$ | $75$ |

Komet Halley masuk ke dalam orbit Venus dan keluar melewati Neptunus; komet itu terakhir melintas dekat Matahari pada 1986 dan kembali pada 2061. Untuk mengetahui posisi planet pada waktu tertentu, astronom menyelesaikan persamaan Kepler $M=E-e\sin E$, yang tidak punya penyelesaian bentuk tertutup dan diselesaikan dengan [metode Newton](article:newtons-method#examples); widget di bawah melakukan tepat hal itu.`,
          ),
        },
        { kind: 'widget', name: 'elorbit' },
      ],
    },

    /* ----------------------------------------------------------------------------- drawing and code */
    {
      id: 'drawing-and-code',
      heading: L('How do you draw an ellipse by hand and in code?', 'Bagaimana menggambar elips dengan tangan dan dengan kode?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**By hand, use two pins and a string, or a trammel; on a computer, use the parametric equations $x=a\cos t$, $y=b\sin t$ for $t$ from $0$ to $2\pi$.**

**Parametric equations.** Draw circles of radius $a$ and $b$ about the center. A ray from the center at angle $t$ meets the large circle at a point that gives $x=a\cos t$ and the small circle at a point that gives $y=b\sin t$; the point $(x,y)$ lies on the ellipse, since $\frac{x^2}{a^2}+\frac{y^2}{b^2}=\cos^2t+\sin^2t=1$. The parameter $t$, the eccentric angle, is not the angle of the point itself: at $t=60^\circ$ on $a=5$, $b=3$ the point is $(2.5,\,2.598)$, at an angle of about $46^\circ$.

**The trammel.** Mark two points on a stick, at distances $b$ and $a$ from the pencil end. Slide the first point along the major axis and the second along the minor axis: the pencil end draws the ellipse. Woodworkers use this tool, the trammel of Archimedes, to cut oval tables.

**In code.** The samples below compute the perimeter exactly with the arithmetic-geometric mean and with Ramanujan's formula, solve Kepler's equation for Earth a quarter of a year after perihelion, and find the period and the nearest distance of Halley's comet.`,
            T`**Dengan tangan, pakai dua paku dan seutas tali, atau trammel; di komputer, pakai persamaan parameter $x=a\cos t$, $y=b\sin t$ untuk $t$ dari $0$ sampai $2\pi$.**

**Persamaan parameter.** Gambar lingkaran berjari-jari $a$ dan $b$ dengan pusat yang sama. Sinar dari pusat dengan sudut $t$ memotong lingkaran besar di titik yang memberi $x=a\cos t$ dan lingkaran kecil di titik yang memberi $y=b\sin t$; titik $(x,y)$ terletak pada elips, karena $\frac{x^2}{a^2}+\frac{y^2}{b^2}=\cos^2t+\sin^2t=1$. Parameter $t$, yaitu sudut eksentrik, bukan sudut titik itu sendiri: pada $t=60^\circ$ untuk $a=5$, $b=3$ titiknya $(2{,}5,\ 2{,}598)$, pada sudut sekitar $46^\circ$.

**Trammel.** Tandai dua titik pada sebatang tongkat, berjarak $b$ dan $a$ dari ujung pensil. Geser titik pertama di sepanjang sumbu mayor dan titik kedua di sepanjang sumbu minor: ujung pensil menggambar elips. Tukang kayu memakai alat ini, trammel Archimedes, untuk memotong meja lonjong.

**Dalam kode.** Contoh di bawah menghitung keliling secara tepat dengan rata-rata aritmetika-geometri dan dengan rumus Ramanujan, menyelesaikan persamaan Kepler untuk Bumi seperempat tahun setelah perihelion, serta mencari periode dan jarak terdekat komet Halley.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('Python', 'Python'),
          code: `import math

# the exact perimeter by Gauss's arithmetic-geometric mean
def perimeter(a, b):
    a, b = max(a, b), min(a, b)
    x, y = a, b
    total = (a * a - b * b) / 2
    w = 0.5
    while x - y > 1e-15 * a:
        w *= 2
        total += w * ((x - y) / 2) ** 2
        x, y = (x + y) / 2, math.sqrt(x * y)
    return 2 * math.pi / x * (a * a - total)

def ramanujan(a, b):
    return math.pi * (3 * (a + b) - math.sqrt((3 * a + b) * (a + 3 * b)))

# Kepler's equation E - e sin E = M by Newton's method
def kepler(M, e):
    E = M if e < 0.8 else math.pi
    for _ in range(50):
        E -= (E - e * math.sin(E) - M) / (1 - e * math.cos(E))
    return E

print(f"{perimeter(5, 3):.6f} {ramanujan(5, 3):.6f}")
print(f"{perimeter(10, 1):.4f} {math.pi * 11:.4f}")
print(f"area {math.pi * 5 * 3:.4f}")
E = kepler(2 * math.pi / 4, 0.0167)
print(f"E = {E:.6f}, r = {1 - 0.0167 * math.cos(E):.6f} AU")
print(f"Halley: {17.8 ** 1.5:.1f} years, {17.8 * (1 - 0.967):.3f} AU")

# 25.526999 25.526986
# 40.6397 34.5575
# area 47.1239
# E = 1.587494, r = 1.000279 AU
# Halley: 75.1 years, 0.587 AU`,
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('JavaScript', 'JavaScript'),
          code: `// the exact perimeter by Gauss's arithmetic-geometric mean
function perimeter(a, b) {
  ;[a, b] = [Math.max(a, b), Math.min(a, b)]
  let [x, y] = [a, b]
  let total = (a * a - b * b) / 2
  let w = 0.5
  while (x - y > 1e-15 * a) {
    w *= 2
    total += w * ((x - y) / 2) ** 2
    ;[x, y] = [(x + y) / 2, Math.sqrt(x * y)]
  }
  return ((2 * Math.PI) / x) * (a * a - total)
}

// Ramanujan's second formula
function ramanujan2(a, b) {
  const h = ((a - b) / (a + b)) ** 2
  return Math.PI * (a + b) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)))
}

// points for drawing: x = a cos t, y = b sin t
const points = (a, b, n) => Array.from({ length: n }, (_, i) => [a * Math.cos((2 * Math.PI * i) / n), b * Math.sin((2 * Math.PI * i) / n)])

console.log(perimeter(5, 3).toFixed(9), ramanujan2(5, 3).toFixed(9))
console.log(points(5, 3, 6).map(([x, y]) => x.toFixed(3) + ',' + y.toFixed(3)).join(' '))
// the foci of 4x^2 + 9y^2 - 16x + 54y + 61 = 0: center (2, -3), a = 3, b = 2
const c = Math.sqrt(9 - 4)
console.log((2 - c).toFixed(4), (2 + c).toFixed(4))

// 25.526998863 25.526998863
// 5.000,0.000 2.500,2.598 -2.500,2.598 -5.000,0.000 -2.500,-2.598 2.500,-2.598
// -0.2361 4.2361`,
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('C++', 'C++'),
          code: `#include <cmath>
#include <cstdio>
using namespace std;

const double PI = 3.14159265358979323846;

// the exact perimeter by Gauss's arithmetic-geometric mean (a >= b)
double perimeter(double a, double b) {
  double x = a;
  double y = b;
  double total = (a * a - b * b) / 2;
  double w = 0.5;
  while (x - y > 1e-15 * a) {
    w *= 2;
    total += w * ((x - y) / 2) * ((x - y) / 2);
    double m = (x + y) / 2;
    y = sqrt(x * y);
    x = m;
  }
  return 2 * PI / x * (a * a - total);
}

// Kepler's equation E - e sin E = M by Newton's method
double kepler(double M, double e) {
  double E = e < 0.8 ? M : PI;
  for (int i = 0; i < 50; i++) E -= (E - e * sin(E) - M) / (1 - e * cos(E));
  return E;
}

int main() {
  printf("perimeter %.6f\\n", perimeter(5, 3));
  printf("Ramanujan %.6f\\n", PI * (3 * (5 + 3) - sqrt((3 * 5 + 3) * (5 + 3 * 3.0))));
  printf("a = 10 and b = 1: %.4f against %.4f for pi(a+b)\\n", perimeter(10, 1), PI * 11);
  // Halley's comet a quarter of a period after perihelion
  double E = kepler(PI / 2, 0.967);
  printf("Halley after a quarter period: r = %.3f AU\\n", 17.8 * (1 - 0.967 * cos(E)));
  printf("Halley's period: %.1f years\\n", pow(17.8, 1.5));
  return 0;
}

/* output:
perimeter 25.526999
Ramanujan 25.526986
a = 10 and b = 1: 40.6397 against 34.5575 for pi(a+b)
Halley after a quarter period: r = 29.205 AU
Halley's period: 75.1 years
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('Who discovered the properties of the ellipse?', 'Siapa yang menemukan sifat-sifat elips?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The Greeks studied the ellipse as a section of a cone two thousand years before Kepler found it in the sky; Newton explained it, and the question of its perimeter led to a new branch of mathematics.**
- **Menaechmus, about 350 BCE.** He found the curves cut from a cone while trying to double the cube.
- **Apollonius of Perga, about 200 BCE.** His Conics proved the focal properties, including the sum of the focal distances and the reflection at the foci, and named the curve.
- **Kepler, 1609 and 1619.** After years of fitting circles to Tycho Brahe's observations of Mars, Johannes Kepler found in Astronomia Nova that the orbit is an ellipse with the Sun at a focus, with $e\approx0.093$; the third law followed in Harmonices Mundi.
- **Newton, 1687.** Isaac Newton's Principia showed that a force toward the Sun falling off as the square of the distance gives exactly Kepler's ellipses.
- **Euler and Gauss, 18th century.** The perimeter led to elliptic integrals; Carl Friedrich Gauss found in 1799 that the arithmetic-geometric mean computes them very fast.
- **Ramanujan, 1914.** Srinivasa Ramanujan published his two approximations to the perimeter in a paper on modular equations and approximations to $\pi$.`,
            T`**Bangsa Yunani mempelajari elips sebagai irisan kerucut dua ribu tahun sebelum Kepler menemukannya di langit; Newton menjelaskannya, dan pertanyaan tentang kelilingnya melahirkan cabang matematika yang baru.**
- **Menaechmus, sekitar 350 SM.** Ia menemukan kurva-kurva hasil potongan kerucut ketika mencoba menggandakan kubus.
- **Apollonius dari Perga, sekitar 200 SM.** Karyanya, Conics, membuktikan sifat-sifat titik api, termasuk jumlah jarak ke titik api dan pemantulan di titik api, serta memberi nama kurva itu.
- **Kepler, 1609 dan 1619.** Setelah bertahun-tahun mencocokkan lingkaran dengan pengamatan Tycho Brahe atas Mars, Johannes Kepler menemukan dalam Astronomia Nova bahwa orbitnya elips dengan Matahari di salah satu titik api, dengan $e\approx0{,}093$; hukum ketiga menyusul dalam Harmonices Mundi.
- **Newton, 1687.** Principia karya Isaac Newton menunjukkan bahwa gaya ke arah Matahari yang melemah sebanding kuadrat jarak memberi tepat elips-elips Kepler.
- **Euler dan Gauss, abad ke-18.** Keliling elips melahirkan integral eliptik; pada 1799 Carl Friedrich Gauss menemukan bahwa rata-rata aritmetika-geometri menghitungnya dengan sangat cepat.
- **Ramanujan, 1914.** Srinivasa Ramanujan menerbitkan dua pendekatannya untuk keliling elips dalam makalah tentang persamaan modular dan pendekatan $\pi$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What are the common mistakes with ellipses?', 'Apa kesalahan umum tentang elips?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The most common mistakes with ellipses are the eight below, each with the correct way.**

| Mistake | Correct |
|---|---|
| ❌ $c=a^2-b^2$ | $c^2=a^2-b^2$, so $c=\sqrt{a^2-b^2}$. |
| ❌ $c^2=a^2+b^2$ | That is the hyperbola; for an ellipse $c^2=a^2-b^2$. |
| ❌ $\frac{x^2}{9}+\frac{y^2}{25}=1$ is long along $x$ | The larger denominator is under $y$: it is vertical, with $a=5$. |
| ❌ $a$ is the number under $x^2$ | $a^2$ is the larger denominator, wherever it is. |
| ❌ The perimeter is $\pi(a+b)$ | Only for a circle; it is $1.5\%$ short already for $a=5$, $b=3$. |
| ❌ The area is $\pi a^2$ or $2\pi ab$ | The area is $\pi ab$. |
| ❌ The Sun is at the center of Earth's orbit | It is at a focus, $2.5$ million km from the center. |
| ❌ $Ax^2+Cy^2+Dx+Ey+F=0$ with $A,C>0$ is always an ellipse | It can be a single point or have no points at all. |`,
            T`**Kesalahan paling umum tentang elips adalah delapan hal berikut, masing-masing dengan cara yang benar.**

| Kesalahan | Yang benar |
|---|---|
| ❌ $c=a^2-b^2$ | $c^2=a^2-b^2$, jadi $c=\sqrt{a^2-b^2}$. |
| ❌ $c^2=a^2+b^2$ | Itu untuk hiperbola; untuk elips $c^2=a^2-b^2$. |
| ❌ $\frac{x^2}{9}+\frac{y^2}{25}=1$ memanjang searah $x$ | Penyebut yang lebih besar di bawah $y$: elipsnya vertikal, dengan $a=5$. |
| ❌ $a$ adalah bilangan di bawah $x^2$ | $a^2$ adalah penyebut yang lebih besar, di mana pun letaknya. |
| ❌ Kelilingnya $\pi(a+b)$ | Hanya untuk lingkaran; selisihnya sudah $1{,}5\%$ untuk $a=5$, $b=3$. |
| ❌ Luasnya $\pi a^2$ atau $2\pi ab$ | Luasnya $\pi ab$. |
| ❌ Matahari di pusat orbit Bumi | Matahari di salah satu titik api, $2{,}5$ juta km dari pusat. |
| ❌ $Ax^2+Cy^2+Dx+Ey+F=0$ dengan $A,C>0$ selalu elips | Bisa berupa satu titik atau tidak punya titik sama sekali. |`,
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
              L(T`A circle is an ellipse with eccentricity $0$.`, T`Lingkaran adalah elips dengan eksentrisitas $0$.`),
              L(T`In $\frac{x^2}{16}+\frac{y^2}{25}=1$ the major axis is horizontal.`, T`Pada $\frac{x^2}{16}+\frac{y^2}{25}=1$ sumbu mayornya horizontal.`),
              L(T`For every ellipse, $c^2=a^2+b^2$.`, T`Untuk setiap elips, $c^2=a^2+b^2$.`),
              L(T`The area of the ellipse with semi-axes $4$ and $2$ is $8\pi$.`, T`Luas elips dengan setengah sumbu $4$ dan $2$ adalah $8\pi$.`),
              L(T`$x^2+2y^2+4=0$ is an ellipse.`, T`$x^2+2y^2+4=0$ adalah elips.`),
              L(T`A ray from one focus is reflected by the ellipse through the other focus.`, T`Sinar dari satu titik api dipantulkan elips melalui titik api lainnya.`),
            ],
            answer: [true, false, false, true, false, true],
            explain: L(
              T`In $\frac{x^2}{16}+\frac{y^2}{25}=1$ the larger denominator is under $y$, so the ellipse is vertical. For an ellipse $c^2=a^2-b^2$. The left side of $x^2+2y^2+4=0$ is at least $4$, so no point satisfies it. The rest is true: $\pi\cdot4\cdot2=8\pi$.`,
              T`Pada $\frac{x^2}{16}+\frac{y^2}{25}=1$ penyebut yang lebih besar di bawah $y$, sehingga elipsnya vertikal. Untuk elips $c^2=a^2-b^2$. Ruas kiri $x^2+2y^2+4=0$ paling kecil $4$, sehingga tidak ada titik yang memenuhinya. Sisanya benar: $\pi\cdot4\cdot2=8\pi$.`,
            ),
            hint: L(T`Which denominator is larger, and where is it? And can $x^2+2y^2+4$ ever be $0$?`, T`Penyebut mana yang lebih besar, dan di mana letaknya? Dan dapatkah $x^2+2y^2+4$ bernilai $0$?`),
          },
        },
        {
          kind: 'activity',
          title: L('The foci', 'Titik api'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`Here $a^2=25$ and $b^2=16$.`, T`Di sini $a^2=25$ dan $b^2=16$.`), L(T`$c^2=a^2-b^2$.`, T`$c^2=a^2-b^2$.`)],
            explain: L(T`$c^2=25-16=9$, so $c=3$ and the foci are $(\pm3,0)$.`, T`$c^2=25-16=9$, sehingga $c=3$ dan titik apinya $(\pm3,0)$.`),
            prompt: L(T`The foci of $\frac{x^2}{25}+\frac{y^2}{16}=1$ are $(\pm c,0)$. Find $c$.`, T`Titik api $\frac{x^2}{25}+\frac{y^2}{16}=1$ adalah $(\pm c,0)$. Tentukan $c$.`),
            given: String.raw`\frac{x^2}{25}+\frac{y^2}{16}=1`,
            blanks: [{ label: 'c =', answer: 3 }],
          },
        },
        {
          kind: 'activity',
          title: L('Eccentricity', 'Eksentrisitas'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`$a=10$, $b=6$, so $c=\sqrt{100-36}$.`, T`$a=10$, $b=6$, jadi $c=\sqrt{100-36}$.`), L(T`$c=8$, and $e=\frac ca$.`, T`$c=8$, dan $e=\frac ca$.`)],
            explain: L(T`$c=\sqrt{64}=8$ and $e=\frac{8}{10}=0.8$.`, T`$c=\sqrt{64}=8$ dan $e=\frac{8}{10}=0{,}8$.`),
            prompt: L(T`Find the eccentricity of $\frac{x^2}{100}+\frac{y^2}{36}=1$.`, T`Tentukan eksentrisitas $\frac{x^2}{100}+\frac{y^2}{36}=1$.`),
            given: String.raw`\frac{x^2}{100}+\frac{y^2}{36}=1`,
            blanks: [{ label: 'e =', answer: 0.8, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('Complete the squares', 'Lengkapkan kuadratnya'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`$x^2-6x=(x-3)^2-9$ and $4(y^2+2y)=4(y+1)^2-4$.`, T`$x^2-6x=(x-3)^2-9$ dan $4(y^2+2y)=4(y+1)^2-4$.`), L(T`$(x-3)^2+4(y+1)^2=4$.`, T`$(x-3)^2+4(y+1)^2=4$.`)],
            explain: L(T`$(x-3)^2+4(y+1)^2=-9+9+4=4$, so $\frac{(x-3)^2}{4}+(y+1)^2=1$ with center $(3,-1)$.`, T`$(x-3)^2+4(y+1)^2=-9+9+4=4$, sehingga $\frac{(x-3)^2}{4}+(y+1)^2=1$ dengan pusat $(3,-1)$.`),
            prompt: L(T`Find the center $(h,k)$ of $x^2+4y^2-6x+8y+9=0$.`, T`Tentukan pusat $(h,k)$ dari $x^2+4y^2-6x+8y+9=0$.`),
            given: String.raw`x^2+4y^2-6x+8y+9=0`,
            blanks: [
              { label: 'h =', answer: 3 },
              { label: 'k =', answer: -1 },
            ],
          },
        },
        {
          kind: 'activity',
          title: L('An oval table', 'Meja lonjong'),
          step: {
            kind: 'math',
            id: 'p5',
            hints: [L(T`The semi-axes are half the length and half the width: $a=1$ and $b=0.6$.`, T`Setengah sumbunya adalah setengah panjang dan setengah lebar: $a=1$ dan $b=0{,}6$.`), L(T`Area $=\pi ab$.`, T`Luas $=\pi ab$.`)],
            explain: L(T`$\pi\cdot1\cdot0.6\approx1.88$ square meters.`, T`$\pi\cdot1\cdot0{,}6\approx1{,}88$ meter persegi.`),
            prompt: L(T`An elliptical table is $2$ m long and $1.2$ m wide. Find its area in square meters, to two decimal places.`, T`Sebuah meja berbentuk elips panjangnya $2$ m dan lebarnya $1{,}2$ m. Tentukan luasnya dalam meter persegi, sampai dua angka di belakang koma.`),
            given: String.raw`2a=2,\ 2b=1.2`,
            blanks: [{ label: 'A ≈', answer: 0.6 * Math.PI, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('The string', 'Talinya'),
          step: {
            kind: 'math',
            id: 'p6',
            hints: [L(T`The string is $2a$, and the pins are the foci, $2c$ apart.`, T`Panjang tali adalah $2a$, dan paku-pakunya adalah titik api yang berjarak $2c$.`), L(T`$a=6.5$ and $c=6$, so $b=\sqrt{a^2-c^2}$.`, T`$a=6{,}5$ dan $c=6$, jadi $b=\sqrt{a^2-c^2}$.`)],
            explain: L(T`$b=\sqrt{42.25-36}=\sqrt{6.25}=2.5$, so the bed is $2b=5$ m wide.`, T`$b=\sqrt{42{,}25-36}=\sqrt{6{,}25}=2{,}5$, sehingga petaknya selebar $2b=5$ m.`),
            prompt: L(T`A gardener ties a rope of $13$ m to two stakes $12$ m apart and marks out an oval bed. How wide is the bed?`, T`Seorang tukang kebun mengikatkan tambang $13$ m pada dua pasak yang berjarak $12$ m lalu menandai petak lonjong. Berapa lebar petak itu?`),
            given: String.raw`2a=13,\ 2c=12`,
            blanks: [{ label: { en: '\\text{width} =', id: '\\text{lebar} =' }, answer: 5 }],
          },
        },
        {
          kind: 'activity',
          title: L('A comet', 'Sebuah komet'),
          step: {
            kind: 'math',
            id: 'p7',
            hints: [L(T`Kepler's third law: $T^2=a^3$ in years and AU.`, T`Hukum ketiga Kepler: $T^2=a^3$ dalam tahun dan SA.`), L(T`$T=a^{3/2}=\sqrt{a^3}$.`, T`$T=a^{3/2}=\sqrt{a^3}$.`)],
            explain: L(T`$T=\sqrt{4^3}=\sqrt{64}=8$ years.`, T`$T=\sqrt{4^3}=\sqrt{64}=8$ tahun.`),
            prompt: L(T`A comet's orbit has a semi-major axis of $4$ AU. How many years does one orbit take?`, T`Orbit sebuah komet memiliki setengah sumbu mayor $4$ SA. Berapa tahun waktu satu putarannya?`),
            given: String.raw`a=4`,
            blanks: [{ label: 'T =', answer: 8 }],
          },
        },
        {
          kind: 'activity',
          title: L('Nearest to the Sun', 'Terdekat dengan Matahari'),
          step: {
            kind: 'math',
            id: 'p8',
            hints: [L(T`The nearest distance is $a(1-e)$.`, T`Jarak terdekat adalah $a(1-e)$.`), L(T`$1.524\cdot(1-0.0934)$.`, T`$1{,}524\cdot(1-0{,}0934)$.`)],
            explain: L(T`$1.524\cdot0.9066\approx1.38$ AU, about $207$ million km.`, T`$1{,}524\cdot0{,}9066\approx1{,}38$ SA, sekitar $207$ juta km.`),
            prompt: L(T`Mars has $a=1.524$ AU and $e=0.0934$. Find its nearest distance to the Sun in AU, to two decimal places.`, T`Mars memiliki $a=1{,}524$ SA dan $e=0{,}0934$. Tentukan jarak terdekatnya ke Matahari dalam SA, sampai dua angka di belakang koma.`),
            given: String.raw`a=1.524,\ e=0.0934`,
            blanks: [{ label: 'r =', answer: 1.524 * (1 - 0.0934), tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('Which perimeter?', 'Keliling yang mana?'),
          step: {
            kind: 'quiz',
            id: 'p9',
            prompt: L(T`Which is closest to the perimeter of the ellipse with $a=10$ and $b=1$?`, T`Manakah yang paling dekat dengan keliling elips dengan $a=10$ dan $b=1$?`),
            options: [L(T`$34.6$, from $\pi(a+b)$`, T`$34{,}6$, dari $\pi(a+b)$`), L(T`$40.6$`, T`$40{,}6$`), L(T`$19.9$, from $2\pi\sqrt{ab}$`, T`$19{,}9$, dari $2\pi\sqrt{ab}$`), L(T`$20$, the length of the major axis`, T`$20$, panjang sumbu mayor`)],
            answer: 1,
            explain: L(
              T`The exact value is $40.64$. A flat ellipse is almost a segment of length $20$ traced there and back, so its perimeter is close to $4a=40$, far above $\pi(a+b)$.`,
              T`Nilai tepatnya $40{,}64$. Elips yang pipih hampir berupa ruas garis sepanjang $20$ yang dilalui pergi dan pulang, sehingga kelilingnya dekat dengan $4a=40$, jauh di atas $\pi(a+b)$.`,
            ),
            hint: L(T`Picture the ellipse squashed almost flat: how far do you walk around it?`, T`Bayangkan elips yang hampir gepeng: seberapa jauh kamu berjalan mengelilinginya?`),
          },
        },
      ],
    },

    /* ----------------------------------------------------------------------------- summary */
    {
      id: 'summary',
      heading: L('Summary: the ellipse at a glance', 'Ringkasan: elips sekilas'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`- **Definition:** $PF_1+PF_2=2a$ for every point $P$; a circle is the case $F_1=F_2$.
- **Standard form:** $\frac{x^2}{a^2}+\frac{y^2}{b^2}=1$, with $a^2$ the larger denominator and $c^2=a^2-b^2$.
- **Parts:** center, vertices at distance $a$, co-vertices at distance $b$, foci at distance $c$ along the major axis.
- **General form:** complete the squares in $Ax^2+Cy^2+Dx+Ey+F=0$; the right side decides between an ellipse, a point and nothing.
- **Shape:** $e=\frac ca$, $\frac ba=\sqrt{1-e^2}$, directrices $x=\pm\frac{a^2}{c}$, latus rectum $\frac{2b^2}{a}$.
- **Size:** area $\pi ab$; perimeter by an elliptic integral or Ramanujan's formulas.
- **Reflection:** rays from one focus meet at the other, all after the same distance $2a$.
- **Orbits:** planets move on ellipses with the Sun at a focus, between $a(1-e)$ and $a(1+e)$, with $T^2=a^3$.`,
            T`- **Definisi:** $PF_1+PF_2=2a$ untuk setiap titik $P$; lingkaran adalah keadaan $F_1=F_2$.
- **Bentuk baku:** $\frac{x^2}{a^2}+\frac{y^2}{b^2}=1$, dengan $a^2$ penyebut yang lebih besar dan $c^2=a^2-b^2$.
- **Unsur:** pusat, titik puncak berjarak $a$, ujung sumbu minor berjarak $b$, titik api berjarak $c$ sepanjang sumbu mayor.
- **Bentuk umum:** lengkapkan kuadrat pada $Ax^2+Cy^2+Dx+Ey+F=0$; ruas kanannya menentukan elips, satu titik, atau kosong.
- **Bentuk:** $e=\frac ca$, $\frac ba=\sqrt{1-e^2}$, direktris $x=\pm\frac{a^2}{c}$, latus rectum $\frac{2b^2}{a}$.
- **Ukuran:** luas $\pi ab$; keliling dengan integral eliptik atau rumus Ramanujan.
- **Pemantulan:** sinar dari satu titik api bertemu di titik api lainnya, semuanya setelah jarak yang sama, $2a$.
- **Orbit:** planet bergerak menurut elips dengan Matahari di salah satu titik api, antara $a(1-e)$ dan $a(1+e)$, dengan $T^2=a^3$.`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Ellipse', 'Elips'), definition: L('The set of points in a plane whose distances to two fixed points, the foci, have a constant sum.', 'Himpunan titik pada bidang yang jumlah jaraknya ke dua titik tetap, yaitu titik api, selalu sama.') },
    { term: L('Focus of an ellipse', 'Titik api elips'), definition: L('One of the two fixed points that define an ellipse; they lie on the major axis, at distance c from the center.', 'Salah satu dari dua titik tetap yang mendefinisikan elips; keduanya terletak pada sumbu mayor, berjarak c dari pusat.') },
    { term: L('Major axis', 'Sumbu mayor'), definition: L('The longest chord of an ellipse, through both foci, of length 2a; half of it is the semi-major axis a.', 'Tali busur terpanjang elips, melalui kedua titik api, dengan panjang 2a; setengahnya adalah setengah sumbu mayor a.') },
    { term: L('Minor axis', 'Sumbu minor'), definition: L('The chord through the center at right angles to the major axis, of length 2b.', 'Tali busur melalui pusat yang tegak lurus sumbu mayor, dengan panjang 2b.') },
    { term: L('Vertex of an ellipse', 'Titik puncak elips'), definition: L('Either end of the major axis, the points of the ellipse farthest from the center.', 'Salah satu ujung sumbu mayor, yaitu titik-titik elips yang paling jauh dari pusat.') },
    { term: L('Eccentricity of an ellipse', 'Eksentrisitas elips'), definition: L('The ratio c over a of the focal distance to the semi-major axis, from 0 for a circle up to nearly 1 for a flat ellipse.', 'Perbandingan c terhadap a antara jarak fokus dan setengah sumbu mayor, dari 0 untuk lingkaran sampai hampir 1 untuk elips yang pipih.') },
    { term: L('Directrix of an ellipse', 'Direktris elips'), definition: L('A line at distance a squared over c from the center; the distance to a focus is e times the distance to this line.', 'Garis berjarak a kuadrat per c dari pusat; jarak ke titik api sama dengan e kali jarak ke garis ini.') },
    { term: L('Latus rectum', 'Latus rectum'), definition: L('The chord through a focus at right angles to the major axis, of length 2b squared over a.', 'Tali busur melalui titik api yang tegak lurus sumbu mayor, dengan panjang 2b kuadrat per a.') },
    { term: L('Perihelion and aphelion', 'Perihelion dan aphelion'), definition: L('The nearest and farthest points of an orbit around the Sun, at distances a times 1 minus e and a times 1 plus e.', 'Titik terdekat dan terjauh orbit yang mengelilingi Matahari, berjarak a kali 1 dikurangi e dan a kali 1 ditambah e.') },
  ],

  howTo: [
    {
      name: L('How to draw an ellipse with two pins and a string', 'Cara menggambar elips dengan dua paku dan seutas tali'),
      description: L('Fix the ends of a string to two pins, pull it tight with a pencil and move the pencil all the way round.', 'Ikatkan kedua ujung tali pada dua paku, tegangkan dengan pensil, lalu gerakkan pensil berkeliling.'),
      steps: [
        { name: L('Choose the size', 'Tentukan ukurannya'), text: L('Pick the length 2a and the width 2b you want, and compute c as the square root of a squared minus b squared.', 'Pilih panjang 2a dan lebar 2b yang diinginkan, lalu hitung c sebagai akar dari a kuadrat dikurangi b kuadrat.') },
        { name: L('Place the pins', 'Pasang pakunya'), text: L('Push two pins into the board on a straight line, 2c apart, one on each side of the center.', 'Tancapkan dua paku pada papan di satu garis lurus, berjarak 2c, satu di setiap sisi pusat.') },
        { name: L('Tie the string', 'Ikat talinya'), text: L('Tie the ends of a string of length 2a to the two pins.', 'Ikatkan kedua ujung tali sepanjang 2a pada kedua paku.') },
        { name: L('Draw', 'Gambar'), text: L('Keep the string tight with the pencil and move the pencil all the way round the pins.', 'Jaga tali tetap tegang dengan pensil dan gerakkan pensil berkeliling mengitari paku.') },
      ],
    },
    {
      name: L('How to find the center, axes and foci of an ellipse from its general equation', 'Cara mencari pusat, sumbu, dan titik api elips dari persamaan umumnya'),
      description: L('Complete the square in x and in y, divide by the number on the right, and read the parts from the standard form.', 'Lengkapkan kuadrat dalam x dan dalam y, bagi dengan bilangan di ruas kanan, lalu baca unsur-unsurnya dari bentuk baku.'),
      steps: [
        { name: L('Group the terms', 'Kelompokkan sukunya'), text: L('Collect the x terms and the y terms, take out the coefficients of the squares, and move the constant to the right.', 'Kumpulkan suku-suku x dan suku-suku y, keluarkan koefisien kuadratnya, lalu pindahkan konstanta ke ruas kanan.') },
        { name: L('Complete the squares', 'Lengkapkan kuadratnya'), text: L('Add the square of half the linear coefficient inside each bracket, and add the same amounts, times the coefficients, to the right side.', 'Tambahkan kuadrat setengah koefisien linear di dalam setiap kurung, dan tambahkan jumlah yang sama, dikali koefisiennya, ke ruas kanan.') },
        { name: L('Divide', 'Bagi'), text: L('Divide by the number on the right; if it is zero or has the wrong sign there is no ellipse.', 'Bagi dengan bilangan di ruas kanan; bila bilangan itu nol atau bertanda salah, tidak ada elips.') },
        { name: L('Read the parts', 'Baca unsurnya'), text: L('The center is h, k; the larger denominator is a squared; c is the square root of a squared minus b squared.', 'Pusatnya h, k; penyebut yang lebih besar adalah a kuadrat; c adalah akar dari a kuadrat dikurangi b kuadrat.') },
      ],
    },
  ],

  faq: [
    {
      q: L('What is an ellipse in simple terms?', 'Apa itu elips secara sederhana?'),
      a: L(
        'An ellipse is a stretched circle. Every point on it has the same total distance to two fixed points inside it, the foci, which is why you can draw one with two pins and a piece of string.',
        'Elips adalah lingkaran yang diregangkan. Setiap titiknya memiliki jumlah jarak yang sama ke dua titik tetap di dalamnya, yaitu titik api, sehingga elips dapat digambar dengan dua paku dan seutas tali.',
      ),
    },
    {
      q: L('How do you find the foci of an ellipse?', 'Bagaimana mencari titik api elips?'),
      a: L(
        'Write the equation in standard form, take a squared as the larger denominator and b squared as the smaller, and compute c as the square root of a squared minus b squared. The foci lie on the major axis at distance c from the center.',
        'Tulis persamaannya dalam bentuk baku, ambil a kuadrat sebagai penyebut yang lebih besar dan b kuadrat sebagai yang lebih kecil, lalu hitung c sebagai akar dari a kuadrat dikurangi b kuadrat. Titik api terletak pada sumbu mayor berjarak c dari pusat.',
      ),
    },
    {
      q: L('What is the formula for the area of an ellipse?', 'Apa rumus luas elips?'),
      a: L(
        'The area is pi times a times b, where a and b are the semi-major and semi-minor axes. An ellipse 10 cm long and 6 cm wide has a = 5 and b = 3, so its area is 15 pi, about 47.1 square centimeters.',
        'Luasnya pi kali a kali b, dengan a dan b setengah sumbu mayor dan setengah sumbu minor. Elips sepanjang 10 cm dan selebar 6 cm memiliki a = 5 dan b = 3, sehingga luasnya 15 pi, sekitar 47,1 sentimeter persegi.',
      ),
    },
    {
      q: L('Is there an exact formula for the perimeter of an ellipse?', 'Adakah rumus tepat untuk keliling elips?'),
      a: L(
        'Not with ordinary functions. The perimeter is an elliptic integral, computed numerically. Ramanujan’s formula, pi times 3 times a plus b minus the square root of 3a plus b times a plus 3b, is accurate to a few millionths for most ellipses.',
        'Tidak dengan fungsi-fungsi biasa. Kelilingnya berupa integral eliptik yang dihitung secara numerik. Rumus Ramanujan, pi kali 3 kali a tambah b dikurangi akar dari 3a tambah b dikali a tambah 3b, teliti sampai beberapa per sejuta untuk kebanyakan elips.',
      ),
    },
    {
      q: L('Is a circle an ellipse?', 'Apakah lingkaran termasuk elips?'),
      a: L(
        'Yes. A circle is the ellipse whose two foci coincide, so a equals b, c is zero and the eccentricity is zero. Every formula for the ellipse then becomes the formula for the circle, such as pi a b becoming pi r squared.',
        'Ya. Lingkaran adalah elips yang kedua titik apinya berimpit, sehingga a sama dengan b, c nol, dan eksentrisitasnya nol. Setiap rumus elips lalu menjadi rumus lingkaran, misalnya pi a b menjadi pi r kuadrat.',
      ),
    },
    {
      q: L('Why are the orbits of planets ellipses and not circles?', 'Mengapa orbit planet berbentuk elips dan bukan lingkaran?'),
      a: L(
        'Gravity weakens with the square of the distance, and Newton showed that such a force makes a body move on a conic section with the Sun at a focus. A circle needs exactly the right speed in exactly the right direction, so real orbits are ellipses, most of them nearly circular.',
        'Gravitasi melemah sebanding kuadrat jarak, dan Newton menunjukkan bahwa gaya seperti itu membuat benda bergerak menurut irisan kerucut dengan Matahari di salah satu titik api. Lingkaran memerlukan kecepatan dan arah yang benar-benar tepat, sehingga orbit nyata berbentuk elips, kebanyakan hampir bulat.',
      ),
    },
    {
      q: L('What is the difference between an ellipse and an oval?', 'Apa beda elips dan oval?'),
      a: L(
        'An ellipse is one exact curve, defined by its two foci or its equation, with two lines of symmetry. Oval is an everyday word for any rounded, elongated shape, such as an egg, which is wider at one end and is not an ellipse.',
        'Elips adalah satu kurva yang tepat, ditentukan oleh dua titik api atau persamaannya, dengan dua sumbu simetri. Oval adalah kata sehari-hari untuk bentuk bulat memanjang apa pun, seperti telur, yang lebih lebar di salah satu ujungnya dan bukan elips.',
      ),
    },
  ],

  references: [
    { title: 'Conics, Books I–IV', author: 'Apollonius of Perga, translated by R. Catesby Taliaferro', year: 1998, source: 'Green Lion Press' },
    { title: 'Astronomia Nova', author: 'Johannes Kepler', year: 1609, source: 'Prague' },
    { title: 'Modular equations and approximations to π', author: 'Srinivasa Ramanujan', year: 1914, source: 'Quarterly Journal of Mathematics 45, 350–372' },
    { title: 'Gauss, Landen, Ramanujan, the arithmetic-geometric mean, ellipses, π, and the Ladies Diary', author: 'Gert Almkvist, Bruce Berndt', year: 1988, source: 'American Mathematical Monthly 95(7), 585–608' },
    { title: 'Planetary Fact Sheet', author: 'NASA Goddard Space Flight Center', year: 2024, source: 'nssdc.gsfc.nasa.gov' },
  ],

  related: ['cone', 'circles', 'quadratic-equations', 'newtons-method'],
}
