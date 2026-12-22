import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './cone.meta'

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
    T`**A cone is a solid with a circular base and a curved side that narrows to a single point, the apex. With radius $r$, height $h$ and slant height $s=\sqrt{r^2+h^2}$, its volume is $V=\frac13\pi r^2h$, its curved (lateral) area is $\pi rs$, and its whole surface is $\pi r(r+s)$.** A cone with $r=7$ and $h=24$ has $s=25$ and holds about $1231.50$, exactly $1232$ with $\pi=\frac{22}{7}$, a third of the cylinder with the same base and height.`,
    T`**Kerucut adalah bangun ruang dengan alas berbentuk lingkaran dan sisi lengkung yang menyempit ke satu titik, yaitu titik puncak. Dengan jari-jari $r$, tinggi $h$, dan garis pelukis $s=\sqrt{r^2+h^2}$, volumenya $V=\frac13\pi r^2h$, luas selimutnya $\pi rs$, dan luas permukaannya $\pi r(r+s)$.** Kerucut dengan $r=7$ dan $h=24$ memiliki $s=25$ dan bervolume sekitar $1231{,}50$, tepat $1232$ dengan $\pi=\frac{22}{7}$, sepertiga tabung dengan alas dan tinggi yang sama.`,
  ),

  keyPoints: [
    L(
      T`A cone has a circular base, a curved side, one curved edge and an apex; it is the limit of pyramids whose bases have more and more sides.`,
      T`Kerucut memiliki alas lingkaran, selimut lengkung, satu rusuk lengkung, dan titik puncak; kerucut adalah limit limas yang alasnya bersisi makin banyak.`,
    ),
    L(
      T`Its volume is a third of base times height, $V=\frac13\pi r^2h$: three cones of water fill the cylinder with the same base and height.`,
      T`Volumenya sepertiga luas alas kali tinggi, $V=\frac13\pi r^2h$: tiga kerucut berisi air memenuhi tabung dengan alas dan tinggi yang sama.`,
    ),
    L(
      T`The slant height $s=\sqrt{r^2+h^2}$ comes from Pythagoras; the height goes in the volume, the slant height in the area.`,
      T`Garis pelukis $s=\sqrt{r^2+h^2}$ berasal dari Pythagoras; tinggi dipakai untuk volume, garis pelukis untuk luas.`,
    ),
    L(
      T`The curved side unrolls into a sector of radius $s$ and angle $360^\circ\cdot\frac rs$, so its area is $\pi rs$ and the surface area is $\pi r(r+s)$.`,
      T`Selimut kerucut terbuka menjadi juring berjari-jari $s$ dengan sudut $360^\circ\cdot\frac rs$, sehingga luasnya $\pi rs$ dan luas permukaannya $\pi r(r+s)$.`,
    ),
    L(
      T`A cone-shaped glass filled to half its height holds only one eighth of its volume, because similar cones scale by the cube.`,
      T`Gelas berbentuk kerucut yang terisi setengah tingginya hanya memuat seperdelapan volumenya, karena kerucut sebangun berskala pangkat tiga.`,
    ),
    L(
      T`A plane cuts a cone in a circle, an ellipse, a parabola or a hyperbola, depending on its tilt: the conic sections.`,
      T`Bidang memotong kerucut menurut lingkaran, elips, parabola, atau hiperbola, bergantung pada kemiringannya: irisan kerucut.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- what */
    {
      id: 'what-is-a-cone',
      heading: L('What is a cone, and what are its parts?', 'Apa itu kerucut, dan apa saja bagiannya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A cone (a right circular cone, to be exact) is the solid swept out by a right triangle turning about one of its legs, or equally the solid made of all the segments from one point, the apex, to the points of a circle, the base.** Ice cream cones, party hats, funnels, traffic cones and the beam of a flashlight are cones.

**The parts.**
- the **base**, a circle with radius $r$;
- the **apex**, the point at the top;
- the **lateral surface**, the curved side between the apex and the base;
- the **height** $h$, the distance from the apex to the center of the base, along the **axis**;
- the **slant height** $s$, the length of a segment on the side from the apex to the rim of the base (in Indonesian, garis pelukis).

**Faces, edges, vertices.** A cone has two faces, a flat circle and a curved side, and one edge, the circle where they meet. The apex is not a corner where edges meet, so books disagree on whether to count it as a vertex; Indonesian school books list it as one apex (titik puncak). A cone is not a polyhedron, and Euler's formula is not meant for it.

**Right and oblique.** When the apex is right above the center of the base the cone is **right**, and all its slant segments are equally long; otherwise it is **oblique**. "Cone" in school means a right circular cone.

**The pyramid with infinitely many sides.** A [pyramid](article:pyramid#what-is-a-pyramid) on a regular polygon with more and more sides comes closer and closer to a cone, which is why the two share the volume formula, one third of base times height.`,
            T`**Kerucut (tepatnya kerucut lingkaran tegak) adalah bangun ruang yang terbentuk oleh segitiga siku-siku yang diputar pada salah satu sisi siku-sikunya, atau sama saja, bangun yang terdiri atas semua ruas garis dari satu titik, yaitu titik puncak, ke titik-titik sebuah lingkaran, yaitu alasnya.** Cone es krim, topi ulang tahun, corong, kerucut lalu lintas, dan berkas cahaya senter berbentuk kerucut.

**Bagian-bagiannya.**
- **alas**, lingkaran dengan jari-jari $r$;
- **titik puncak**, titik di ujung atas;
- **selimut**, sisi lengkung di antara titik puncak dan alas;
- **tinggi** $h$, jarak dari titik puncak ke titik pusat alas, sepanjang **sumbu**;
- **garis pelukis** $s$, panjang ruas garis pada selimut dari titik puncak ke tepi alas.

**Sisi, rusuk, titik sudut.** Kerucut memiliki dua sisi, lingkaran datar dan selimut lengkung, serta satu rusuk, yaitu lingkaran tempat keduanya bertemu. Titik puncak bukan pojok tempat rusuk-rusuk bertemu, sehingga buku-buku berbeda pendapat apakah ia dihitung sebagai titik sudut; buku sekolah di Indonesia menyebutnya satu titik puncak. Kerucut bukan polihedron, dan rumus Euler tidak ditujukan untuknya.

**Tegak dan miring.** Jika titik puncak tepat di atas titik pusat alas, kerucut itu **tegak**, dan semua garis pelukisnya sama panjang; jika tidak, kerucut itu **miring**. "Kerucut" di sekolah berarti kerucut lingkaran tegak.

**Limas dengan tak hingga banyak sisi.** [Limas](article:pyramid#what-is-a-pyramid) beralas segi banyak beraturan yang sisinya makin banyak makin mendekati kerucut, itulah sebabnya keduanya memiliki rumus volume yang sama, sepertiga luas alas kali tinggi.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- volume */
    {
      id: 'volume',
      heading: L('How do you find the volume of a cone?', 'Bagaimana mencari volume kerucut?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The volume of a cone is one third of the area of its base times its height:**
$$V=\frac13\pi r^2h.$$
It is a third of the cylinder with the same base and height. Fill a paper cone with water three times and pour it into the cylinder: it is full. The reason is the same as for a pyramid and its prism ([why one third](article:pyramid#why-one-third)), and Archimedes put the cone beside the sphere and the cylinder in the ratio $1:2:3$ ([cone, sphere and cylinder](article:cylinder#sphere-and-cone)).

**Example 1.** A cone with radius $7$ cm and height $24$ cm. With $\pi=\frac{22}{7}$ the base is $154$ cm², and $V=\frac13\cdot154\cdot24=1232$ cm³. With the true $\pi$, $V\approx1231.50$ cm³; with $3.14$, $V\approx1230.88$ cm³.

**Example 2, an ice cream cone.** A wafer cone $5$ cm across and $12$ cm deep has $r=2.5$ and holds $\frac13\pi\cdot6.25\cdot12=25\pi\approx78.54$ cm³ of ice cream, not counting the scoop on top.

**Example 3, turning a triangle.** A right triangle with legs $3$ and $4$ and hypotenuse $5$. Turned about the leg $4$ it sweeps a cone with $r=3$ and $h=4$, of volume $12\pi\approx37.70$; turned about the leg $3$ the radius is $4$ and the volume $16\pi$, larger, because the radius is squared. Turned about the hypotenuse it sweeps two cones base to base, with the triangle's altitude $\frac{12}{5}$ as their common radius and heights adding up to $5$: $V=\frac13\pi\cdot\frac{144}{25}\cdot5=\frac{48\pi}{5}\approx30.16$.

**Oblique cones.** Pushing the apex sideways keeps every horizontal slice, so by Cavalieri's principle an oblique cone also holds $\frac13\pi r^2h$, with $h$ the perpendicular height. Change $r$, $h$ and the value of $\pi$ below.`,
            T`**Volume kerucut adalah sepertiga luas alas kali tinggi:**
$$V=\frac13\pi r^2h.$$
Volumenya sepertiga tabung dengan alas dan tinggi yang sama. Isi kerucut kertas dengan air tiga kali lalu tuangkan ke tabungnya: tabung itu penuh. Alasannya sama dengan limas dan prismanya ([mengapa sepertiga](article:pyramid#why-one-third)), dan Archimedes menempatkan kerucut di samping bola dan tabung dengan perbandingan $1:2:3$ ([kerucut, bola, dan tabung](article:cylinder#sphere-and-cone)).

**Contoh 1.** Kerucut dengan jari-jari $7$ cm dan tinggi $24$ cm. Dengan $\pi=\frac{22}{7}$ luas alasnya $154$ cm², dan $V=\frac13\cdot154\cdot24=1232$ cm³. Dengan $\pi$ yang sebenarnya, $V\approx1231{,}50$ cm³; dengan $3{,}14$, $V\approx1230{,}88$ cm³.

**Contoh 2, kerucut es krim.** Cone wafer selebar $5$ cm dan sedalam $12$ cm memiliki $r=2{,}5$ dan memuat $\frac13\pi\cdot6{,}25\cdot12=25\pi\approx78{,}54$ cm³ es krim, belum termasuk bulatan di atasnya.

**Contoh 3, memutar segitiga.** Segitiga siku-siku dengan sisi siku-siku $3$ dan $4$ serta sisi miring $5$. Diputar pada sisi $4$, segitiga itu membentuk kerucut dengan $r=3$ dan $h=4$, bervolume $12\pi\approx37{,}70$; diputar pada sisi $3$ jari-jarinya $4$ dan volumenya $16\pi$, lebih besar, karena jari-jari dikuadratkan. Diputar pada sisi miringnya, segitiga itu membentuk dua kerucut yang alasnya berimpit, dengan tinggi segitiga $\frac{12}{5}$ sebagai jari-jari bersama dan tinggi yang jumlahnya $5$: $V=\frac13\pi\cdot\frac{144}{25}\cdot5=\frac{48\pi}{5}\approx30{,}16$.

**Kerucut miring.** Menggeser titik puncak ke samping tidak mengubah irisan mendatarnya, sehingga menurut prinsip Cavalieri kerucut miring juga bervolume $\frac13\pi r^2h$, dengan $h$ tinggi tegak lurus. Ubah $r$, $h$, dan nilai $\pi$ di bawah.`,
          ),
        },
        { kind: 'widget', name: 'cobuild' },
      ],
    },

    /* ----------------------------------------------------------------------------- slant height */
    {
      id: 'slant-height',
      heading: L('How do you find the slant height of a cone?', 'Bagaimana mencari garis pelukis kerucut?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The height, the radius and the slant height form a right triangle with the slant height as its hypotenuse, so by the Pythagorean theorem**
$$s=\sqrt{r^2+h^2},\qquad h=\sqrt{s^2-r^2}.$$
Cut a cone straight down through its apex: the cut is an isosceles triangle with sides $s$, $s$ and $2r$, and its height is $h$.

**Example 4.** With $r=7$ and $h=24$: $s=\sqrt{49+576}=\sqrt{625}=25$. With $r=3$ and $h=4$: $s=5$. School problems choose the [Pythagorean triples](article:pythagorean-theorem#pythagorean-triples) such as $3,4,5$, $5,12,13$ and $7,24,25$ so that the root comes out whole.

**Example 5, backward.** A cone has slant height $13$ cm and radius $5$ cm. Its height is $\sqrt{169-25}=\sqrt{144}=12$ cm.

**The slant height is always longer** than both the height and the radius, because it is the hypotenuse. A problem that gives $s\le r$ describes no cone. The angle between the axis and the side, the half-angle at the apex, has $\tan=\frac rh$; for $r=3$ and $h=4$ it is about $36.87^\circ$.`,
            T`**Tinggi, jari-jari, dan garis pelukis membentuk segitiga siku-siku dengan garis pelukis sebagai sisi miringnya, sehingga menurut teorema Pythagoras**
$$s=\sqrt{r^2+h^2},\qquad h=\sqrt{s^2-r^2}.$$
Potong kerucut lurus ke bawah melalui titik puncaknya: potongannya segitiga sama kaki dengan sisi $s$, $s$, dan $2r$, dan tingginya $h$.

**Contoh 4.** Dengan $r=7$ dan $h=24$: $s=\sqrt{49+576}=\sqrt{625}=25$. Dengan $r=3$ dan $h=4$: $s=5$. Soal sekolah memilih [tripel Pythagoras](article:pythagorean-theorem#pythagorean-triples) seperti $3,4,5$, $5,12,13$, dan $7,24,25$ agar akarnya bulat.

**Contoh 5, mundur.** Sebuah kerucut memiliki garis pelukis $13$ cm dan jari-jari $5$ cm. Tingginya $\sqrt{169-25}=\sqrt{144}=12$ cm.

**Garis pelukis selalu lebih panjang** daripada tinggi maupun jari-jari, karena ia sisi miring. Soal yang memberi $s\le r$ tidak menggambarkan kerucut apa pun. Sudut antara sumbu dan selimut, yaitu setengah sudut puncak, memenuhi $\tan=\frac rh$; untuk $r=3$ dan $h=4$ besarnya sekitar $36{,}87^\circ$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- surface */
    {
      id: 'surface-area',
      heading: L('How do you find the surface area of a cone?', 'Bagaimana mencari luas permukaan kerucut?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Cut the curved side along a slant segment and flatten it: it becomes a sector of a circle with radius $s$ whose arc is the circumference of the base, $2\pi r$. A sector's area is half its arc times its radius, so the lateral area is $\frac12\cdot2\pi r\cdot s=\pi rs$, and with the base the surface area is**
$$S=\pi r^2+\pi rs=\pi r(r+s).$$

**Example 6.** For $r=7$ and $s=25$ with $\pi=\frac{22}{7}$: the lateral area is $\frac{22}{7}\cdot7\cdot25=550$ cm², the base $154$ cm², and $S=704$ cm². With the true $\pi$ these are $549.78$ and $703.72$.

**Example 7.** For $r=3$, $h=4$, first $s=5$, then the lateral area $15\pi\approx47.12$ and the surface $24\pi\approx75.40$.

**Open or closed.** An ice cream cone, a party hat or a funnel has no base: only the lateral area $\pi rs$ counts. A solid cone, or a closed box, has both.

**Height or slant height?** The area uses $s$, the volume uses $h$. Using $h$ in place of $s$ in $\pi rs$ is the most common mistake with cones, and it always gives too little, because $h<s$.`,
            T`**Potong selimut sepanjang sebuah garis pelukis lalu ratakan: hasilnya juring lingkaran berjari-jari $s$ yang busurnya sama dengan keliling alas, $2\pi r$. Luas juring adalah setengah busur kali jari-jarinya, sehingga luas selimutnya $\frac12\cdot2\pi r\cdot s=\pi rs$, dan dengan alasnya luas permukaannya**
$$S=\pi r^2+\pi rs=\pi r(r+s).$$

**Contoh 6.** Untuk $r=7$ dan $s=25$ dengan $\pi=\frac{22}{7}$: luas selimutnya $\frac{22}{7}\cdot7\cdot25=550$ cm², alasnya $154$ cm², dan $S=704$ cm². Dengan $\pi$ yang sebenarnya nilainya $549{,}78$ dan $703{,}72$.

**Contoh 7.** Untuk $r=3$, $h=4$, mula-mula $s=5$, lalu luas selimutnya $15\pi\approx47{,}12$ dan luas permukaannya $24\pi\approx75{,}40$.

**Terbuka atau tertutup.** Cone es krim, topi ulang tahun, atau corong tidak beralas: hanya luas selimut $\pi rs$ yang dihitung. Kerucut pejal, atau wadah tertutup, memiliki keduanya.

**Tinggi atau garis pelukis?** Luas memakai $s$, volume memakai $h$. Memakai $h$ sebagai pengganti $s$ dalam $\pi rs$ adalah kesalahan paling umum pada kerucut, dan hasilnya selalu terlalu kecil, karena $h<s$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- net */
    {
      id: 'net',
      heading: L('What does the net of a cone look like, and how big is its sector?', 'Seperti apa jaring-jaring kerucut, dan seberapa besar juringnya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The net of a cone is a circle (the base) touching a sector of radius $s$ (the side). The sector's arc must go once around the base, so its angle is the fraction $\frac rs$ of a full turn:**
$$\theta=360^\circ\cdot\frac rs.$$
Its area, the fraction $\frac rs$ of the whole circle $\pi s^2$, is again $\pi rs$ (see [arcs and sectors](article:circles#arcs-and-sectors)).

**Example 8.** For $r=7$ and $s=25$ the sector is $360^\circ\cdot\frac{7}{25}=100.8^\circ$, a narrow slice: a tall, slim cone. For $r=3$ and $s=5$ it is $216^\circ$, more than half the circle: a wide cone. A half circle, $180^\circ$, rolls into a cone with $s=2r$, whose side makes an angle of $30^\circ$ with the axis.

**Example 9, a party hat.** Cut a $216^\circ$ sector from a circle of card with radius $20$ cm and roll it up. The slant is $20$, the rim $\frac{216}{360}\cdot2\pi\cdot20$ long, so $r=12$, $h=\sqrt{400-144}=16$, and the hat holds $\frac13\pi\cdot144\cdot16\approx2412.74$ cm³.

**Which sector holds the most?** From a circle of radius $10$ cm, a half circle rolls into a cone of only $226.7$ cm³, and the whole circle into a flat cone of zero volume. The largest cone, $403.1$ cm³, with $r\approx8.16$ and $h\approx5.77$, comes from a sector of about $293.9^\circ$, cutting out a gap of only $66.1^\circ$. It is a problem for [applied optimization](article:applied-optimization#geometry): the volume $\frac13\pi(100-h^2)h$ is largest at $h=\frac{10}{\sqrt3}$. The maximum is flat, so $300^\circ$ already gives $402.0$ cm³.`,
            T`**Jaring-jaring kerucut adalah lingkaran (alas) yang menempel pada juring berjari-jari $s$ (selimut). Busur juring harus melingkari alas tepat satu kali, sehingga sudutnya adalah bagian $\frac rs$ dari satu putaran penuh:**
$$\theta=360^\circ\cdot\frac rs.$$
Luasnya, bagian $\frac rs$ dari lingkaran penuh $\pi s^2$, kembali $\pi rs$ (lihat [busur dan juring](article:circles#arcs-and-sectors)).

**Contoh 8.** Untuk $r=7$ dan $s=25$ juringnya $360^\circ\cdot\frac{7}{25}=100{,}8^\circ$, irisan sempit: kerucut yang tinggi dan ramping. Untuk $r=3$ dan $s=5$ juringnya $216^\circ$, lebih dari setengah lingkaran: kerucut yang lebar. Setengah lingkaran, $180^\circ$, tergulung menjadi kerucut dengan $s=2r$, yang selimutnya membentuk sudut $30^\circ$ dengan sumbu.

**Contoh 9, topi ulang tahun.** Potong juring $216^\circ$ dari lingkaran karton berjari-jari $20$ cm lalu gulung. Garis pelukisnya $20$, tepinya sepanjang $\frac{216}{360}\cdot2\pi\cdot20$, sehingga $r=12$, $h=\sqrt{400-144}=16$, dan topi itu memuat $\frac13\pi\cdot144\cdot16\approx2412{,}74$ cm³.

**Juring mana yang memuat paling banyak?** Dari lingkaran berjari-jari $10$ cm, setengah lingkaran tergulung menjadi kerucut yang hanya $226{,}7$ cm³, dan lingkaran utuh menjadi kerucut datar bervolume nol. Kerucut terbesar, $403{,}1$ cm³, dengan $r\approx8{,}16$ dan $h\approx5{,}77$, berasal dari juring sekitar $293{,}9^\circ$, dengan celah yang dipotong hanya $66{,}1^\circ$. Ini soal [optimisasi terapan](article:applied-optimization#geometry): volume $\frac13\pi(100-h^2)h$ paling besar pada $h=\frac{10}{\sqrt3}$. Maksimumnya landai, sehingga $300^\circ$ sudah memberi $402{,}0$ cm³.`,
          ),
        },
        { kind: 'widget', name: 'conet' },
      ],
    },

    /* ----------------------------------------------------------------------------- frustum */
    {
      id: 'frustum-of-a-cone',
      heading: L('How do you find the volume of a frustum of a cone?', 'Bagaimana mencari volume kerucut terpancung?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A frustum of a cone is a cone with its tip cut off by a plane parallel to the base, like a bucket, a flowerpot or a lampshade. With bottom radius $R$, top radius $r$ and height $h$,**
$$V=\frac13\pi h\left(R^2+Rr+r^2\right),$$
and its curved side, with slant $s=\sqrt{h^2+(R-r)^2}$, has area $\pi(R+r)s$. It is the cone version of the [frustum of a pyramid](article:pyramid#frustum) with $\pi R^2$ and $\pi r^2$ as the two bases.

**Example 10, whole minus tip.** A frustum with $R=14$, $r=7$ and $h=24$, with $\pi=\frac{22}{7}$. The top radius is half the bottom one, so the cut is halfway up a whole cone $48$ high. The whole cone holds $\frac13\cdot\frac{22}{7}\cdot196\cdot48=9856$, the tip is the cone of Example 1, $1232$, and the frustum is $9856-1232=8624$. The formula agrees: $R^2+Rr+r^2=343$ and $\frac13\cdot\frac{22}{7}\cdot24\cdot343=8624$. The slant is $\sqrt{576+49}=25$ and the side $\frac{22}{7}\cdot21\cdot25=1650$. With the true $\pi$: $8620.53$ and $1649.34$.

**Example 11, a bucket.** A bucket $30$ cm deep, $30$ cm across the bottom and $20$ cm across the top ($R=15$, $r=10$) holds $\frac13\pi\cdot30\cdot475\approx14922.6$ cm³, about $14.9$ liters. Its side, the plastic, has slant height $\sqrt{900+25}\approx30.41$ cm.

**Not the average.** The volume is not $h$ times the average of the two circles: that would be $\frac12\pi h(R^2+r^2)$, too much, because the frustum narrows like a cone, not like a straight line between two areas.`,
            T`**Kerucut terpancung adalah kerucut yang ujungnya dipotong oleh bidang yang sejajar alasnya, seperti ember, pot bunga, atau kap lampu. Dengan jari-jari bawah $R$, jari-jari atas $r$, dan tinggi $h$,**
$$V=\frac13\pi h\left(R^2+Rr+r^2\right),$$
dan selimutnya, dengan garis pelukis $s=\sqrt{h^2+(R-r)^2}$, seluas $\pi(R+r)s$. Ini versi kerucut dari [limas terpancung](article:pyramid#frustum) dengan $\pi R^2$ dan $\pi r^2$ sebagai kedua alasnya.

**Contoh 10, utuh dikurangi ujung.** Kerucut terpancung dengan $R=14$, $r=7$, dan $h=24$, dengan $\pi=\frac{22}{7}$. Jari-jari atas setengah jari-jari bawah, sehingga potongannya berada di tengah kerucut utuh yang tingginya $48$. Kerucut utuh bervolume $\frac13\cdot\frac{22}{7}\cdot196\cdot48=9856$, ujungnya adalah kerucut pada Contoh 1, $1232$, dan kerucut terpancungnya $9856-1232=8624$. Rumusnya cocok: $R^2+Rr+r^2=343$ dan $\frac13\cdot\frac{22}{7}\cdot24\cdot343=8624$. Garis pelukisnya $\sqrt{576+49}=25$ dan selimutnya $\frac{22}{7}\cdot21\cdot25=1650$. Dengan $\pi$ yang sebenarnya: $8620{,}53$ dan $1649{,}34$.

**Contoh 11, ember.** Ember sedalam $30$ cm, selebar $30$ cm di dasar dan $20$ cm di atas ($R=15$, $r=10$) memuat $\frac13\pi\cdot30\cdot475\approx14922{,}6$ cm³, sekitar $14{,}9$ liter. Sisinya, yaitu plastiknya, memiliki garis pelukis $\sqrt{900+25}\approx30{,}41$ cm.

**Bukan rata-rata.** Volumenya bukan $h$ kali rata-rata kedua lingkaran: itu akan menjadi $\frac12\pi h(R^2+r^2)$, terlalu besar, karena kerucut terpancung menyempit seperti kerucut, bukan seperti garis lurus di antara dua luas.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- filling */
    {
      id: 'filling-a-cone',
      heading: L('How full is a cone-shaped glass filled to half its height?', 'Seberapa penuh gelas kerucut yang terisi setengah tingginya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Only one eighth. The liquid in a glass standing point down is a smaller cone similar to the glass; at the fraction $k$ of the height its radius is also $k$ times, so its volume is $k^3$ times the whole.** At half the height, $\left(\frac12\right)^3=\frac18$, that is $12.5\%$.

**The other way round.** For half the volume the liquid must reach $\sqrt[3]{\frac12}\approx0.7937$ of the height, almost four fifths. A cocktail glass $10$ cm deep and $10$ cm across holds $\frac13\pi\cdot25\cdot10\approx261.8$ mL, and half of it reaches $7.94$ cm. A quarter of the volume is at $0.630$ of the height and three quarters at $0.909$.

**Point up.** A pile of sand, or a funnel standing on its rim, is wide at the bottom: up to the fraction $k$ of the height it holds $1-(1-k)^3$, so half the height is already $\frac78$ of the volume.

**Scaling.** The same rule says that a cone twice as tall and twice as wide holds $2^3=8$ times as much, and that a cut halfway up a cone leaves a tip with an eighth of its volume, which is why the frustum of Example 10 holds seven eighths of its whole cone. How fast the level rises while a cone fills is a problem of [related rates](article:related-rates#strategy).`,
            T`**Hanya seperdelapan. Cairan dalam gelas yang berdiri dengan ujung di bawah adalah kerucut lebih kecil yang sebangun dengan gelasnya; pada bagian $k$ dari tinggi, jari-jarinya juga $k$ kali, sehingga volumenya $k^3$ kali keseluruhan.** Pada setengah tinggi, $\left(\frac12\right)^3=\frac18$, yaitu $12{,}5\%$.

**Sebaliknya.** Agar terisi setengah volume, cairan harus mencapai $\sqrt[3]{\frac12}\approx0{,}7937$ dari tinggi, hampir empat perlima. Gelas koktail sedalam $10$ cm dan selebar $10$ cm memuat $\frac13\pi\cdot25\cdot10\approx261{,}8$ mL, dan setengahnya mencapai $7{,}94$ cm. Seperempat volume berada pada $0{,}630$ dari tinggi dan tiga perempat pada $0{,}909$.

**Ujung di atas.** Tumpukan pasir, atau corong yang berdiri pada tepinya, lebar di bawah: sampai bagian $k$ dari tinggi isinya $1-(1-k)^3$, sehingga setengah tinggi sudah $\frac78$ volumenya.

**Penskalaan.** Aturan yang sama mengatakan bahwa kerucut yang dua kali lebih tinggi dan dua kali lebih lebar memuat $2^3=8$ kali lebih banyak, dan bahwa potongan di tengah tinggi kerucut menyisakan ujung yang volumenya seperdelapan, itulah sebabnya kerucut terpancung pada Contoh 10 memuat tujuh perdelapan kerucut utuhnya. Seberapa cepat permukaan naik ketika kerucut diisi adalah soal [laju terkait](article:related-rates#strategy).`,
          ),
        },
        { kind: 'widget', name: 'coglass' },
      ],
    },

    /* ----------------------------------------------------------------------------- conics */
    {
      id: 'conic-sections',
      heading: L('What curves do you get when you cut a cone with a plane?', 'Kurva apa yang didapat ketika kerucut dipotong bidang?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A plane that misses the apex cuts a double cone (two cones apex to apex) in one of four curves, the conic sections: a circle, an ellipse, a parabola or a hyperbola. Which one depends only on how the tilt of the plane compares with the side of the cone.** Let $\alpha$ be the angle between the axis and the side, and $\beta$ the angle between the plane and the axis:
- $\beta=90^\circ$, the plane straight across: a **circle**;
- $\beta>\alpha$, steeper than across but less than the side: an **ellipse**, a closed oval;
- $\beta=\alpha$, parallel to the side: a **parabola**, open at one end;
- $\beta<\alpha$, steeper than the side: a **hyperbola**, which meets both cones and has two branches.

**The eccentricity.** One number measures how stretched the curve is:
$$e=\frac{\cos\beta}{\cos\alpha}.$$
It is $0$ for the circle, between $0$ and $1$ for an ellipse, exactly $1$ for the parabola and more than $1$ for a hyperbola. For the cone of a half circle, $\alpha=30^\circ$: a plane at $60^\circ$ to the axis gives an ellipse with $e\approx0.5774$, at $45^\circ$ one with $e\approx0.8165$, at $30^\circ$ the parabola, and at $20^\circ$ a hyperbola with $e\approx1.085$.

**Where you see them.** Point a flashlight, whose beam is a cone, straight at a wall: a circle; tilt it: an ellipse, then a parabola, then a hyperbola. A lampshade throws hyperbolas on the wall. The planets go around the Sun on ellipses, and a thrown ball, without air, flies on a parabola. If the plane does pass through the apex the cut is a point, one line or two crossing lines, the degenerate conics.`,
            T`**Bidang yang tidak melalui titik puncak memotong kerucut ganda (dua kerucut yang titik puncaknya bertemu) menurut salah satu dari empat kurva, yaitu irisan kerucut: lingkaran, elips, parabola, atau hiperbola. Kurva mana yang muncul hanya bergantung pada kemiringan bidang dibandingkan dengan selimut kerucut.** Misalkan $\alpha$ sudut antara sumbu dan selimut, dan $\beta$ sudut antara bidang dan sumbu:
- $\beta=90^\circ$, bidang memotong tegak lurus sumbu: **lingkaran**;
- $\beta>\alpha$, lebih condong daripada tegak lurus sumbu tetapi kurang dari selimut: **elips**, oval tertutup;
- $\beta=\alpha$, sejajar selimut: **parabola**, terbuka di satu ujung;
- $\beta<\alpha$, lebih curam daripada selimut: **hiperbola**, yang memotong kedua kerucut dan memiliki dua cabang.

**Eksentrisitas.** Satu bilangan mengukur seberapa lonjong kurvanya:
$$e=\frac{\cos\beta}{\cos\alpha}.$$
Nilainya $0$ untuk lingkaran, antara $0$ dan $1$ untuk elips, tepat $1$ untuk parabola, dan lebih dari $1$ untuk hiperbola. Untuk kerucut dari setengah lingkaran, $\alpha=30^\circ$: bidang yang membentuk sudut $60^\circ$ dengan sumbu memberi elips dengan $e\approx0{,}5774$, pada $45^\circ$ elips dengan $e\approx0{,}8165$, pada $30^\circ$ parabola, dan pada $20^\circ$ hiperbola dengan $e\approx1{,}085$.

**Di mana kita melihatnya.** Arahkan senter, yang berkas cahayanya berbentuk kerucut, tegak lurus ke dinding: lingkaran; miringkan: elips, lalu parabola, lalu hiperbola. Kap lampu melemparkan hiperbola ke dinding. Planet-planet mengelilingi Matahari menurut elips, dan bola yang dilempar, tanpa hambatan udara, terbang menurut parabola. Jika bidang melalui titik puncak, potongannya berupa titik, satu garis, atau dua garis berpotongan, yaitu irisan kerucut yang merosot.`,
          ),
        },
        { kind: 'widget', name: 'cocut' },
      ],
    },

    /* ----------------------------------------------------------------------------- code */
    {
      id: 'cone-in-code',
      heading: L('How do you work with a cone in a program?', 'Bagaimana bekerja dengan kerucut dalam program?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**In code each formula is one line; what needs care is the slant height (compute it with ´math.hypot´ and keep it apart from the height), the value of $\pi$ (use ´math.pi´ unless a problem asks for $3.14$ or $\frac{22}{7}$) and the units.** The JavaScript below checks the one third by stacking thin discs, and the C++ program finds a bucket as a whole cone minus its tip.`,
            T`**Dalam kode setiap rumus cukup satu baris; yang perlu diperhatikan adalah garis pelukis (hitung dengan ´math.hypot´ dan bedakan dari tinggi), nilai $\pi$ (pakai ´math.pi´ kecuali soal meminta $3{,}14$ atau $\frac{22}{7}$), dan satuan.** JavaScript di bawah memeriksa sepertiga itu dengan menumpuk cakram-cakram tipis, dan program C++ menghitung ember sebagai kerucut utuh dikurangi ujungnya.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('Python: a cone, its net, a bucket and a glass', 'Python: kerucut, jaring-jaringnya, ember, dan gelas'),
          code: `import math


def cone(r, h, pi=math.pi):
    """Slant height, volume, lateral area and total surface of the right circular cone."""
    s = math.hypot(r, h)
    return s, pi * r * r * h / 3, pi * r * s, pi * r * (r + s)


print([round(v, 2) for v in cone(7, 24)])
print([round(v, 2) for v in cone(7, 24, 22 / 7)])
print(round(360 * 7 / 25, 1))            # the angle of the sector in the net, in degrees


def frustum(R, r, h):
    return math.pi * h * (R * R + R * r + r * r) / 3


V = frustum(15, 10, 30)                  # the bucket, in cm3 and in liters
print(round(V, 1), round(V / 1000, 1))

for f in (0.25, 0.5, 0.75):              # a glass standing point down: the depth for a fraction of the volume
    print(f, round(f ** (1 / 3), 4))

print(round(360 * math.sqrt(2 / 3), 1))  # the paper sector that rolls into the largest cone

# [25.0, 1231.5, 549.78, 703.72]
# [25.0, 1232.0, 550.0, 704.0]
# 100.8
# 14922.6 14.9
# 0.25 0.63
# 0.5 0.7937
# 0.75 0.9086
# 293.9`,
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('JavaScript: one third by thin discs, and the conic sections', 'JavaScript: sepertiga dengan cakram tipis, dan irisan kerucut'),
          code: `// a cone of radius 3 and height 4 as a stack of thin discs, against one third of base times height
const r = 3, h = 4, n = 100000
let v = 0
for (let i = 0; i < n; i++) {
  const z = ((i + 0.5) * h) / n           // the middle of a disc, measured from the base
  const rho = r * (1 - z / h)             // the radius shrinks in proportion to the height left
  v += Math.PI * rho * rho * (h / n)
}
console.log(v.toFixed(6), ((Math.PI * r * r * h) / 3).toFixed(6))

// the curve a plane cuts from a cone: alpha between the axis and the side, beta between the plane and the axis
function conic(alpha, beta) {
  const e = Math.abs(Math.cos((beta * Math.PI) / 180)) / Math.cos((alpha * Math.PI) / 180)
  const name = beta === 90 ? 'circle' : Math.abs(e - 1) < 1e-12 ? 'parabola' : e < 1 ? 'ellipse' : 'hyperbola'
  return name + ' e=' + (beta === 90 ? 0 : e).toFixed(4)
}
for (const beta of [90, 60, 45, 30, 20]) console.log(beta, conic(30, beta))

// 37.699112 37.699112
// 90 circle e=0.0000
// 60 ellipse e=0.5774
// 45 ellipse e=0.8165
// 30 parabola e=1.0000
// 20 hyperbola e=1.0851`,
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('C++', 'C++'),
          code: `#include <cstdio>
#include <cmath>
using namespace std;

double coneVolume(double r, double h) { return acos(-1.0) * r * r * h / 3; }

int main() {
  // a bucket: the whole cone minus the tip that was cut off
  double R = 15, r = 10, h = 30;
  double H = h * R / (R - r);                         // the height of the whole cone
  double V = coneVolume(R, H) - coneVolume(r, H - h);
  printf("whole height=%.0f bucket=%.1f cm3\\n", H, V);
  // cones rolled from sectors of a paper circle of radius 10
  for (int deg = 60; deg <= 360; deg += 60) {
    double rr = 10.0 * deg / 360;
    double hh = sqrt(100 - rr * rr);
    printf("%d degrees: r=%.3f h=%.3f V=%.1f\\n", deg, rr, hh, coneVolume(rr, hh));
  }
  return 0;
}

/* output:
whole height=90 bucket=14922.6 cm3
60 degrees: r=1.667 h=9.860 V=28.7
120 degrees: r=3.333 h=9.428 V=109.7
180 degrees: r=5.000 h=8.660 V=226.7
240 degrees: r=6.667 h=7.454 V=346.9
300 degrees: r=8.333 h=5.528 V=402.0
360 degrees: r=10.000 h=0.000 V=0.0
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('Where do the cone formulas and the conic sections come from?', 'Dari mana asal rumus kerucut dan irisan kerucut?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The Greeks found that a cone is a third of its cylinder and then cut cones with planes, which gave mathematics the ellipse, the parabola and the hyperbola, curves that Kepler and Galileo found again in the sky and in falling bodies.**
- **Democritus and Eudoxus, 5th to 4th century BCE.** Archimedes writes that Democritus first stated that a cone is a third of the cylinder with the same base and height, and that Eudoxus first proved it. Euclid gives the proof in Book XII of the *Elements* (Proposition 10).
- **Menaechmus, about 350 BCE.** Looking for a way to double the cube, he found the parabola and the hyperbola as sections of cones (see [doubling the cube](article:cube#doubling-the-cube)).
- **Apollonius of Perga, about 200 BCE.** His eight books *Conics* studied the curves from a single double cone and gave them the names ellipse ("falling short"), parabola ("equal") and hyperbola ("exceeding").
- **Kepler, 1609, and Galileo, 1638.** Kepler showed that Mars moves on an ellipse with the Sun at a focus; Galileo, that a thrown body moves on a parabola.
- **Dandelin, 1822.** Two spheres inside the cone, touching the cutting plane, show where the foci of the ellipse are, a proof now taught as the Dandelin spheres.`,
            T`**Bangsa Yunani menemukan bahwa kerucut sepertiga tabungnya lalu memotong kerucut dengan bidang, yang memberi matematika elips, parabola, dan hiperbola, kurva-kurva yang ditemukan kembali oleh Kepler dan Galileo di langit dan pada benda jatuh.**
- **Demokritos dan Eudoxos, abad ke-5 sampai ke-4 SM.** Archimedes menulis bahwa Demokritos yang pertama menyatakan kerucut sepertiga tabung dengan alas dan tinggi yang sama, dan Eudoxos yang pertama membuktikannya. Euclid memberi buktinya dalam Buku XII *Elements* (Proposisi 10).
- **Menaechmus, sekitar 350 SM.** Ketika mencari cara menggandakan kubus, ia menemukan parabola dan hiperbola sebagai irisan kerucut (lihat [menggandakan kubus](article:cube#doubling-the-cube)).
- **Apollonius dari Perga, sekitar 200 SM.** Delapan bukunya, *Conics*, mempelajari kurva-kurva itu dari satu kerucut ganda dan memberi nama elips ("kurang"), parabola ("sama"), dan hiperbola ("lebih").
- **Kepler, 1609, dan Galileo, 1638.** Kepler menunjukkan bahwa Mars bergerak menurut elips dengan Matahari di salah satu titik apinya; Galileo, bahwa benda yang dilempar bergerak menurut parabola.
- **Dandelin, 1822.** Dua bola di dalam kerucut yang menyinggung bidang potong menunjukkan letak titik api elips, bukti yang kini diajarkan sebagai bola Dandelin.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What are the common mistakes with the cone?', 'Apa kesalahan umum pada kerucut?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The most common mistakes with cones are the eight below, each with the correct statement.**

| Mistake | Correct |
|---|---|
| ❌ $V=\pi r^2h$ | That is the cylinder; the cone is a third of it, $\frac13\pi r^2h$. |
| ❌ Slant height in the volume | The volume uses the height $h$; the slant height $s$ is for the area. |
| ❌ Lateral area $\pi rh$ | The side unrolls into a sector of radius $s$: its area is $\pi rs$. |
| ❌ Use the diameter as $r$ | The formulas use the radius; a cone $10$ cm across has $r=5$. |
| ❌ The sector of the net is a half circle | Its angle is $360^\circ\cdot\frac rs$, a half circle only when $s=2r$. |
| ❌ Half the height holds half | A glass filled to half its height holds $\frac18$. |
| ❌ A frustum is height times the average circle | It is $\frac13\pi h(R^2+Rr+r^2)$. |
| ❌ Every cut of a cone is a circle | Only a cut across the axis; tilted cuts give ellipses, parabolas, hyperbolas. |`,
            T`**Kesalahan paling umum pada kerucut adalah delapan hal berikut, masing-masing dengan pernyataan yang benar.**

| Kesalahan | Yang benar |
|---|---|
| ❌ $V=\pi r^2h$ | Itu tabung; kerucut sepertiganya, $\frac13\pi r^2h$. |
| ❌ Garis pelukis untuk volume | Volume memakai tinggi $h$; garis pelukis $s$ untuk luas. |
| ❌ Luas selimut $\pi rh$ | Selimut terbuka menjadi juring berjari-jari $s$: luasnya $\pi rs$. |
| ❌ Memakai diameter sebagai $r$ | Rumusnya memakai jari-jari; kerucut selebar $10$ cm memiliki $r=5$. |
| ❌ Juring jaring-jaringnya setengah lingkaran | Sudutnya $360^\circ\cdot\frac rs$, setengah lingkaran hanya jika $s=2r$. |
| ❌ Setengah tinggi memuat setengah | Gelas yang terisi setengah tingginya memuat $\frac18$. |
| ❌ Kerucut terpancung adalah tinggi kali lingkaran rata-rata | Volumenya $\frac13\pi h(R^2+Rr+r^2)$. |
| ❌ Setiap potongan kerucut berupa lingkaran | Hanya potongan tegak lurus sumbu; potongan miring memberi elips, parabola, hiperbola. |`,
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
            'These questions mix everything above. Use the value of pi the question gives. A wrong answer costs nothing here: read the hint and try again.',
            'Soal-soal ini mencampur semua yang dibahas di atas. Pakai nilai pi yang diberikan soal. Jika jawabanmu belum tepat, perhatikan petunjuk yang tersedia, lalu coba kembali.',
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
              L(T`The slant height of a cone is longer than its height.`, T`Garis pelukis kerucut lebih panjang daripada tingginya.`),
              L(T`The volume of a cone is $\frac13\pi r^2s$.`, T`Volume kerucut adalah $\frac13\pi r^2s$.`),
              L(T`The curved side of a cone unrolls into a sector of a circle.`, T`Selimut kerucut terbuka menjadi juring lingkaran.`),
              L(T`A cone and a cylinder with the same base and height: the cylinder holds three times as much.`, T`Kerucut dan tabung dengan alas dan tinggi yang sama: tabung memuat tiga kali lebih banyak.`),
              L(T`A plane parallel to the side of a cone cuts it in an ellipse.`, T`Bidang yang sejajar selimut kerucut memotongnya menurut elips.`),
              L(T`A cone-shaped glass filled to half its height is half full.`, T`Gelas kerucut yang terisi setengah tingginya berisi setengah.`),
            ],
            answer: [true, false, true, true, false, false],
            explain: L(
              T`The volume uses the height, $\frac13\pi r^2h$; a plane parallel to the side gives a parabola; a glass at half its height holds $\frac18$. The rest is true: the slant height is the hypotenuse, and three cones fill the cylinder.`,
              T`Volume memakai tinggi, $\frac13\pi r^2h$; bidang yang sejajar selimut memberi parabola; gelas pada setengah tingginya memuat $\frac18$. Sisanya benar: garis pelukis adalah sisi miring, dan tiga kerucut memenuhi tabung.`,
            ),
            hint: L(T`Which length goes in the volume, and what does halving every length do to a volume?`, T`Panjang mana yang dipakai untuk volume, dan apa akibat membagi dua setiap panjang terhadap volume?`),
          },
        },
        {
          kind: 'activity',
          title: L('A volume', 'Sebuah volume'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`The base is $\frac{22}{7}\cdot49=154$.`, T`Luas alasnya $\frac{22}{7}\cdot49=154$.`), L(T`$V=\frac13\cdot154\cdot12$.`, T`$V=\frac13\cdot154\cdot12$.`)],
            explain: L(T`$V=\frac13\cdot154\cdot12=154\cdot4=616$ cm³.`, T`$V=\frac13\cdot154\cdot12=154\cdot4=616$ cm³.`),
            prompt: L(T`Find the volume of a cone with radius $7$ cm and height $12$ cm, with $\pi=\frac{22}{7}$.`, T`Tentukan volume kerucut dengan jari-jari $7$ cm dan tinggi $12$ cm, dengan $\pi=\frac{22}{7}$.`),
            given: String.raw`V=v`,
            blanks: [{ label: 'V =', answer: 616 }],
          },
        },
        {
          kind: 'activity',
          title: L('The slant height', 'Garis pelukis'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`$s^2=r^2+h^2$.`, T`$s^2=r^2+h^2$.`), L(T`$s^2=25+144=169$.`, T`$s^2=25+144=169$.`)],
            explain: L(T`$s=\sqrt{169}=13$ cm.`, T`$s=\sqrt{169}=13$ cm.`),
            prompt: L(T`A cone has radius $5$ cm and height $12$ cm. Find its slant height.`, T`Sebuah kerucut memiliki jari-jari $5$ cm dan tinggi $12$ cm. Tentukan garis pelukisnya.`),
            given: String.raw`s=v`,
            blanks: [{ label: 's =', answer: 13 }],
          },
        },
        {
          kind: 'activity',
          title: L('The lateral area', 'Luas selimut'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`$L=\pi rs$.`, T`$L=\pi rs$.`), L(T`$\frac{22}{7}\cdot7\cdot10$.`, T`$\frac{22}{7}\cdot7\cdot10$.`)],
            explain: L(T`$L=22\cdot10=220$ cm².`, T`$L=22\cdot10=220$ cm².`),
            prompt: L(T`Find the lateral area of a cone with $r=7$ cm and slant height $s=10$ cm, with $\pi=\frac{22}{7}$.`, T`Tentukan luas selimut kerucut dengan $r=7$ cm dan garis pelukis $s=10$ cm, dengan $\pi=\frac{22}{7}$.`),
            given: String.raw`L=v`,
            blanks: [{ label: 'L =', answer: 220 }],
          },
        },
        {
          kind: 'activity',
          title: L('The surface area', 'Luas permukaan'),
          step: {
            kind: 'math',
            id: 'p5',
            hints: [L(T`The base is $\frac{22}{7}\cdot49=154$.`, T`Luas alasnya $\frac{22}{7}\cdot49=154$.`), L(T`Add it to the lateral area $220$.`, T`Tambahkan pada luas selimut $220$.`)],
            explain: L(T`$S=154+220=374$ cm².`, T`$S=154+220=374$ cm².`),
            prompt: L(T`Find the surface area of the same solid cone ($r=7$, $s=10$, $\pi=\frac{22}{7}$).`, T`Tentukan luas permukaan kerucut pejal yang sama ($r=7$, $s=10$, $\pi=\frac{22}{7}$).`),
            given: String.raw`S=v`,
            blanks: [{ label: 'S =', answer: 374 }],
          },
        },
        {
          kind: 'activity',
          title: L('The sector of the net', 'Juring jaring-jaring'),
          step: {
            kind: 'math',
            id: 'p6',
            hints: [L(T`$\theta=360^\circ\cdot\frac rs$.`, T`$\theta=360^\circ\cdot\frac rs$.`), L(T`$\frac rs=\frac{4}{12}=\frac13$.`, T`$\frac rs=\frac{4}{12}=\frac13$.`)],
            explain: L(T`$\theta=360^\circ\cdot\frac13=120^\circ$.`, T`$\theta=360^\circ\cdot\frac13=120^\circ$.`),
            prompt: L(T`A cone has radius $4$ cm and slant height $12$ cm. How many degrees is the sector of its net?`, T`Sebuah kerucut memiliki jari-jari $4$ cm dan garis pelukis $12$ cm. Berapa derajat juring jaring-jaringnya?`),
            given: String.raw`\theta=v`,
            blanks: [{ label: 'θ =', answer: 120 }],
          },
        },
        {
          kind: 'activity',
          title: L('Cone and cylinder', 'Kerucut dan tabung'),
          step: {
            kind: 'quiz',
            id: 'p7',
            prompt: L(T`A cylinder holds $300$ mL. How much does the cone with the same base and height hold?`, T`Sebuah tabung memuat $300$ mL. Berapa isi kerucut dengan alas dan tinggi yang sama?`),
            options: [L(T`$100$ mL`, T`$100$ mL`), L(T`$150$ mL`, T`$150$ mL`), L(T`$200$ mL`, T`$200$ mL`), L(T`$900$ mL`, T`$900$ mL`)],
            answer: 0,
            explain: L(T`A cone is a third of its cylinder: $\frac{300}{3}=100$ mL.`, T`Kerucut sepertiga tabungnya: $\frac{300}{3}=100$ mL.`),
            hint: L(T`How many cones of water fill the cylinder?`, T`Berapa kerucut berisi air yang memenuhi tabung?`),
          },
        },
        {
          kind: 'activity',
          title: L('Half the height', 'Setengah tinggi'),
          step: {
            kind: 'quiz',
            id: 'p8',
            prompt: L(T`A cone-shaped glass is filled to half its height. What fraction of the glass is full?`, T`Gelas berbentuk kerucut terisi sampai setengah tingginya. Berapa bagian gelas yang terisi?`),
            options: [L(T`$\frac18$`, T`$\frac18$`), L(T`$\frac14$`, T`$\frac14$`), L(T`$\frac12$`, T`$\frac12$`), L(T`$\frac78$`, T`$\frac78$`)],
            answer: 0,
            explain: L(T`The liquid is a cone half as tall and half as wide: $\left(\frac12\right)^3=\frac18$ of the volume.`, T`Cairannya kerucut yang setengah tinggi dan setengah lebar: $\left(\frac12\right)^3=\frac18$ volume.`),
            hint: L(T`Every length of the liquid cone is half that of the glass.`, T`Setiap panjang kerucut cairan setengah panjang gelasnya.`),
          },
        },
        {
          kind: 'activity',
          title: L('A frustum', 'Kerucut terpancung'),
          step: {
            kind: 'math',
            id: 'p9',
            hints: [L(T`$R^2+Rr+r^2=16+8+4$.`, T`$R^2+Rr+r^2=16+8+4$.`), L(T`$V=\frac13\pi\cdot3\cdot28$.`, T`$V=\frac13\pi\cdot3\cdot28$.`)],
            explain: L(T`$V=\frac13\pi\cdot3\cdot28=28\pi$, so $k=28$.`, T`$V=\frac13\pi\cdot3\cdot28=28\pi$, jadi $k=28$.`),
            prompt: L(T`A frustum of a cone has $R=4$, $r=2$ and $h=3$. Its volume is $k\pi$. Find $k$.`, T`Sebuah kerucut terpancung memiliki $R=4$, $r=2$, dan $h=3$. Volumenya $k\pi$. Tentukan $k$.`),
            given: String.raw`k=v`,
            blanks: [{ label: 'k =', answer: 28 }],
          },
        },
        {
          kind: 'activity',
          title: L('A conic section', 'Irisan kerucut'),
          step: {
            kind: 'quiz',
            id: 'p10',
            prompt: L(T`A plane parallel to one side of a cone cuts it. What curve does it make?`, T`Sebuah bidang yang sejajar salah satu garis pelukis kerucut memotongnya. Kurva apa yang terbentuk?`),
            options: [L(T`a parabola`, T`parabola`), L(T`a circle`, T`lingkaran`), L(T`an ellipse`, T`elips`), L(T`a hyperbola`, T`hiperbola`)],
            answer: 0,
            explain: L(T`Parallel to the side means $\beta=\alpha$, so $e=1$: a parabola, open at one end.`, T`Sejajar selimut berarti $\beta=\alpha$, sehingga $e=1$: parabola, terbuka di satu ujung.`),
            hint: L(T`Compare the tilt of the plane with the side: less steep, equal, or steeper.`, T`Bandingkan kemiringan bidang dengan selimut: kurang curam, sama, atau lebih curam.`),
          },
        },
      ],
    },

    /* ----------------------------------------------------------------------------- summary */
    {
      id: 'summary',
      heading: L('Summary: the cone at a glance', 'Ringkasan: kerucut sekilas'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`- **Parts:** a circular base of radius $r$, a curved side, an apex, height $h$, slant height $s$; two faces and one edge.
- **Volume:** $V=\frac13\pi r^2h$, a third of the cylinder, also for an oblique cone.
- **Slant height:** $s=\sqrt{r^2+h^2}$, always longer than $h$ and $r$.
- **Surface:** lateral $\pi rs$, total $\pi r(r+s)$; an open cone has only the side.
- **Net:** a sector of radius $s$ and angle $360^\circ\cdot\frac rs$.
- **Frustum:** $\frac13\pi h(R^2+Rr+r^2)$, the whole cone minus its tip.
- **Filling:** at the fraction $k$ of the height a glass holds $k^3$; half the volume is at $0.7937$ of the height.
- **Conic sections:** circle, ellipse, parabola, hyperbola, with $e=\frac{\cos\beta}{\cos\alpha}$.
- **Code:** ´math.hypot´ for the slant, one line per formula.`,
            T`- **Bagian:** alas lingkaran berjari-jari $r$, selimut lengkung, titik puncak, tinggi $h$, garis pelukis $s$; dua sisi dan satu rusuk.
- **Volume:** $V=\frac13\pi r^2h$, sepertiga tabung, juga untuk kerucut miring.
- **Garis pelukis:** $s=\sqrt{r^2+h^2}$, selalu lebih panjang daripada $h$ dan $r$.
- **Luas:** selimut $\pi rs$, permukaan $\pi r(r+s)$; kerucut tanpa alas hanya selimutnya.
- **Jaring-jaring:** juring berjari-jari $s$ dengan sudut $360^\circ\cdot\frac rs$.
- **Kerucut terpancung:** $\frac13\pi h(R^2+Rr+r^2)$, kerucut utuh dikurangi ujungnya.
- **Mengisi:** pada bagian $k$ dari tinggi, gelas memuat $k^3$; setengah volume berada pada $0{,}7937$ dari tinggi.
- **Irisan kerucut:** lingkaran, elips, parabola, hiperbola, dengan $e=\frac{\cos\beta}{\cos\alpha}$.
- **Kode:** ´math.hypot´ untuk garis pelukis, satu baris per rumus.`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Cone', 'Kerucut'), definition: L('A solid with a circular base and a curved side narrowing to one point, the apex; usually a right circular cone.', 'Bangun ruang dengan alas lingkaran dan selimut lengkung yang menyempit ke satu titik, yaitu titik puncak; biasanya kerucut lingkaran tegak.') },
    { term: L('Apex', 'Titik puncak'), definition: L('The point of a cone opposite its base, where all the slant segments meet.', 'Titik kerucut di seberang alasnya, tempat semua garis pelukis bertemu.') },
    { term: L('Slant height', 'Garis pelukis'), definition: L('The length from the apex of a cone to the rim of its base, the square root of r squared plus h squared.', 'Panjang dari titik puncak kerucut ke tepi alasnya, akar dari r kuadrat ditambah h kuadrat.') },
    { term: L('Lateral surface', 'Selimut kerucut'), definition: L('The curved side of a cone; unrolled it is a sector of a circle whose radius is the slant height.', 'Sisi lengkung kerucut; jika dibuka berupa juring lingkaran yang jari-jarinya garis pelukis.') },
    { term: L('Frustum of a cone', 'Kerucut terpancung'), definition: L('The part of a cone between its base and a plane parallel to the base, such as a bucket.', 'Bagian kerucut di antara alasnya dan bidang yang sejajar alas, seperti ember.') },
    { term: L('Conic section', 'Irisan kerucut'), definition: L('A curve cut from a double cone by a plane: a circle, an ellipse, a parabola or a hyperbola.', 'Kurva hasil potongan kerucut ganda oleh bidang: lingkaran, elips, parabola, atau hiperbola.') },
    { term: L('Eccentricity', 'Eksentrisitas'), definition: L('The number that says how stretched a conic section is: zero for a circle, below one for an ellipse, one for a parabola.', 'Bilangan yang menyatakan seberapa lonjong irisan kerucut: nol untuk lingkaran, kurang dari satu untuk elips, satu untuk parabola.') },
  ],

  howTo: [
    {
      name: L('How to work out a cone from its radius and height', 'Cara menghitung kerucut dari jari-jari dan tingginya'),
      description: L('Find the slant height first, then the volume from the height and the areas from the slant height.', 'Cari garis pelukis lebih dulu, lalu volume dari tinggi dan luas dari garis pelukis.'),
      steps: [
        { name: L('Find the radius', 'Cari jari-jari'), text: L('If the diameter is given, halve it; choose the value of pi the problem asks for.', 'Jika diameternya yang diketahui, bagi dua; pilih nilai pi yang diminta soal.') },
        { name: L('Find the slant height', 'Cari garis pelukis'), text: L('Take the square root of the radius squared plus the height squared.', 'Ambil akar dari jari-jari kuadrat ditambah tinggi kuadrat.') },
        { name: L('Compute the volume', 'Hitung volume'), text: L('Multiply pi by the radius squared and by the height, then divide by three.', 'Kalikan pi dengan jari-jari kuadrat dan dengan tinggi, lalu bagi tiga.') },
        { name: L('Compute the areas', 'Hitung luasnya'), text: L('The lateral area is pi times radius times slant height; add the base for a closed cone, and give the units.', 'Luas selimut adalah pi kali jari-jari kali garis pelukis; tambahkan alas untuk kerucut tertutup, dan tuliskan satuannya.') },
      ],
    },
  ],

  faq: [
    {
      q: L('What is the formula for the volume of a cone?', 'Apa rumus volume kerucut?'),
      a: L(
        'The volume is one third of pi times the radius squared times the height. It is a third of the cylinder with the same base and height, and it holds for an oblique cone too.',
        'Volumenya sepertiga dari pi kali jari-jari kuadrat kali tinggi. Itu sepertiga tabung dengan alas dan tinggi yang sama, dan berlaku juga untuk kerucut miring.',
      ),
    },
    {
      q: L('How do you find the slant height of a cone?', 'Bagaimana mencari garis pelukis kerucut?'),
      a: L(
        'Use the Pythagorean theorem: the slant height is the square root of the radius squared plus the height squared. A cone with radius 3 and height 4 has slant height 5.',
        'Pakai teorema Pythagoras: garis pelukis adalah akar dari jari-jari kuadrat ditambah tinggi kuadrat. Kerucut dengan jari-jari 3 dan tinggi 4 memiliki garis pelukis 5.',
      ),
    },
    {
      q: L('What is the surface area of a cone?', 'Berapa luas permukaan kerucut?'),
      a: L(
        'It is the base, pi times the radius squared, plus the curved side, pi times the radius times the slant height. Together that is pi r times the sum of r and s.',
        'Luasnya adalah alas, pi kali jari-jari kuadrat, ditambah selimut, pi kali jari-jari kali garis pelukis. Bersama-sama menjadi pi r kali jumlah r dan s.',
      ),
    },
    {
      q: L('Why is the volume of a cone one third of a cylinder?', 'Mengapa volume kerucut sepertiga tabung?'),
      a: L(
        'A cone is the limit of pyramids with more and more sides, and a pyramid is one third of its prism. Stacking thin discs whose radius shrinks evenly to the apex gives the same one third.',
        'Kerucut adalah limit limas yang sisinya makin banyak, dan limas sepertiga prismanya. Menumpuk cakram tipis yang jari-jarinya mengecil merata sampai titik puncak memberi sepertiga yang sama.',
      ),
    },
    {
      q: L('How many faces, edges and vertices does a cone have?', 'Berapa sisi, rusuk, dan titik sudut kerucut?'),
      a: L(
        'A cone has two faces, a flat circle and a curved side, one curved edge where they meet, and one apex. Some books count the apex as a vertex and some do not, because no edges meet there.',
        'Kerucut memiliki dua sisi, lingkaran datar dan selimut lengkung, satu rusuk lengkung tempat keduanya bertemu, dan satu titik puncak. Sebagian buku menghitung titik puncak sebagai titik sudut dan sebagian tidak, karena tidak ada rusuk yang bertemu di sana.',
      ),
    },
    {
      q: L('How do you make a cone from a circle of paper?', 'Bagaimana membuat kerucut dari lingkaran kertas?'),
      a: L(
        'Cut a sector from the circle and roll it so the two straight edges meet. The radius of the paper becomes the slant height, and the arc becomes the rim of the base, so a larger sector makes a wider, flatter cone.',
        'Potong sebuah juring dari lingkaran lalu gulung sampai kedua tepi lurusnya bertemu. Jari-jari kertas menjadi garis pelukis, dan busurnya menjadi tepi alas, sehingga juring yang lebih besar menghasilkan kerucut yang lebih lebar dan lebih pendek.',
      ),
    },
    {
      q: L('What are the conic sections?', 'Apa itu irisan kerucut?'),
      a: L(
        'They are the curves a plane cuts from a double cone: a circle, an ellipse, a parabola and a hyperbola. The tilt of the plane compared with the side of the cone decides which one appears.',
        'Irisan kerucut adalah kurva-kurva hasil potongan kerucut ganda oleh bidang: lingkaran, elips, parabola, dan hiperbola. Kemiringan bidang dibandingkan dengan selimut kerucut menentukan kurva mana yang muncul.',
      ),
    },
  ],

  references: [
    { title: 'Apollonius of Perga: Treatise on Conic Sections', author: 'Apollonius (ed. T. L. Heath)', year: 1896, source: 'Cambridge University Press' },
    { title: 'The Elements, Book XII', author: 'Euclid (trans. T. L. Heath)', year: 1908, source: 'Cambridge University Press' },
    { title: 'The Method of Archimedes', author: 'Archimedes (ed. T. L. Heath)', year: 1912, source: 'Cambridge University Press' },
  ],

  related: ['cylinder', 'pyramid', 'circles', 'pythagorean-theorem'],
}
