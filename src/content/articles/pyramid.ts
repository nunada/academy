import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './pyramid.meta'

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
    T`**A pyramid is a solid with a polygon for its base and triangles for its other faces, all meeting at one point, the apex. Its volume is $V=\frac13Ah$, a third of base area times height, and its surface area is the base plus the triangles; for a regular pyramid the triangles add up to half the perimeter times the slant height.** A square pyramid with side $10$ and height $12$ holds $400$ and has a surface of $360$.`,
    T`**Limas adalah bangun ruang yang alasnya segi banyak dan sisi-sisi lainnya segitiga yang bertemu di satu titik, yaitu puncak. Volumenya $V=\frac13Ah$, sepertiga luas alas kali tinggi, dan luas permukaannya adalah alas ditambah segitiga-segitiga itu; pada limas beraturan segitiganya berjumlah setengah keliling alas kali tinggi sisi tegak.** Limas persegi dengan sisi $10$ dan tinggi $12$ bervolume $400$ dan luas permukaannya $360$.`,
  ),

  keyPoints: [
    L(
      T`A pyramid on an $n$-gon has $n+1$ vertices, $2n$ edges and $n+1$ faces, so $V-E+F=2$; it is named after its base: triangular, square, hexagonal.`,
      T`Limas pada segi-$n$ memiliki $n+1$ titik sudut, $2n$ rusuk, dan $n+1$ sisi, sehingga $V-E+F=2$; namanya mengikuti alasnya: limas segitiga, persegi, segienam.`,
    ),
    L(
      T`Volume $V=\frac13Ah$ for every pyramid, right or oblique: a cube splits into three equal square pyramids, and thin slabs close in on exactly a third.`,
      T`Volume $V=\frac13Ah$ untuk setiap limas, tegak maupun miring: kubus terbagi menjadi tiga limas persegi yang sama, dan lempeng-lempeng tipis mendekati tepat sepertiga.`,
    ),
    L(
      T`Surface area is base plus lateral area; for a regular pyramid the lateral area is $\frac12P\,s$ with $s$ the slant height, the height of a lateral triangle.`,
      T`Luas permukaan adalah alas ditambah luas selimut; untuk limas beraturan luas selimutnya $\frac12P\,s$ dengan $s$ tinggi sisi tegak, yaitu tinggi segitiga sisi tegak.`,
    ),
    L(
      T`The height $h$, the slant height and the lateral edge are joined by right triangles: slant height $\sqrt{h^2+a^2}$ with $a$ the apothem of the base, edge $\sqrt{h^2+R^2}$ with $R$ the circumradius.`,
      T`Tinggi $h$, tinggi sisi tegak, dan rusuk tegak dihubungkan oleh segitiga siku-siku: tinggi sisi tegak $\sqrt{h^2+a^2}$ dengan $a$ apotema alas, rusuk $\sqrt{h^2+R^2}$ dengan $R$ jari-jari lingkaran luar alas.`,
    ),
    L(
      T`A frustum, a pyramid with its top cut off, holds $\frac h3\left(A_1+\sqrt{A_1A_2}+A_2\right)$; the Moscow papyrus, about 1850 BCE, already computes $56$ for sides $4$ and $2$ and height $6$.`,
      T`Limas terpancung, limas yang puncaknya dipotong, bervolume $\frac h3\left(A_1+\sqrt{A_1A_2}+A_2\right)$; papirus Moskwa, sekitar 1850 SM, sudah menghitung $56$ untuk sisi $4$ dan $2$ serta tinggi $6$.`,
    ),
    L(
      T`The Great Pyramid of Giza, with base $230.33$ m and height $146.6$ m as built, holds about $2.59$ million m³, and its faces rise at about $51.85^\circ$.`,
      T`Piramida Agung Giza, dengan alas $230{,}33$ m dan tinggi $146{,}6$ m saat dibangun, bervolume sekitar $2{,}59$ juta m³, dan sisinya naik dengan kemiringan sekitar $51{,}85^\circ$.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- what */
    {
      id: 'what-is-a-pyramid',
      heading: L('What is a pyramid, and what are its parts and types?', 'Apa itu limas, dan apa saja bagian serta jenisnya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A pyramid is the solid you get by joining every point of a polygon, the base, to one point outside its plane, the apex.** Every side of the base becomes the bottom of a triangle, a lateral face, and all the lateral faces meet at the apex.

**The parts.**
- the **base**, a polygon, and the **apex**, the point opposite it;
- the **lateral faces**, one triangle on each side of the base;
- the **base edges**, the sides of the base, and the **lateral edges**, from each corner of the base to the apex;
- the **height** $h$, the distance from the apex to the plane of the base, measured at right angles to it;
- for a regular pyramid, the **slant height**, the height of one lateral triangle, from the middle of a base edge to the apex.

**The types.** A pyramid is named after its base: a triangular pyramid has a triangle, a square pyramid a square, a hexagonal pyramid a hexagon. It is **right** when the apex lies straight above the center of the base, and **oblique** when it does not. A right pyramid on a regular polygon is a **regular pyramid**: its lateral faces are equal isosceles triangles. A triangular pyramid is also called a tetrahedron, and it is the only pyramid in which any face can serve as the base.

**Counting.** On an $n$-gon there are $n$ corners plus the apex, $n$ base edges plus $n$ lateral edges, and $n$ triangles plus the base:
$$V=n+1,\qquad E=2n,\qquad F=n+1,$$
so $V-E+F=2$, Euler's formula, as for the [cube](article:cube#what-is-a-cube). A square pyramid has $5$ vertices, $8$ edges and $5$ faces.

**Pyramid or prism.** A [prism](article:prism#what-is-a-prism) has two equal parallel bases joined by parallelograms; a pyramid has one base and narrows to a point. That difference is what makes a pyramid hold exactly a third of the prism on the same base and with the same height.`,
            T`**Limas adalah bangun ruang yang diperoleh dengan menghubungkan setiap titik sebuah segi banyak, yaitu alas, ke satu titik di luar bidangnya, yaitu puncak.** Setiap sisi alas menjadi dasar sebuah segitiga, sisi tegak, dan semua sisi tegak bertemu di puncak.

**Bagian-bagiannya.**
- **alas**, sebuah segi banyak, dan **puncak**, titik di seberangnya;
- **sisi tegak**, satu segitiga pada setiap sisi alas;
- **rusuk alas**, sisi-sisi alas, dan **rusuk tegak**, dari setiap titik sudut alas ke puncak;
- **tinggi** $h$, jarak dari puncak ke bidang alas, diukur tegak lurus terhadapnya;
- untuk limas beraturan, **tinggi sisi tegak** (apotema limas), tinggi satu segitiga sisi tegak, dari tengah rusuk alas ke puncak.

**Jenis-jenisnya.** Limas diberi nama menurut alasnya: limas segitiga beralas segitiga, limas persegi beralas persegi, limas segienam beralas segienam. Limas disebut **tegak** jika puncaknya tepat di atas titik pusat alas, dan **miring** jika tidak. Limas tegak beralas segi banyak beraturan adalah **limas beraturan**: sisi-sisi tegaknya segitiga sama kaki yang sama. Limas segitiga juga disebut bidang empat (tetrahedron), dan itulah satu-satunya limas yang sisi mana pun dapat menjadi alasnya.

**Menghitung.** Pada segi-$n$ ada $n$ titik sudut alas ditambah puncak, $n$ rusuk alas ditambah $n$ rusuk tegak, dan $n$ segitiga ditambah alas:
$$V=n+1,\qquad E=2n,\qquad F=n+1,$$
sehingga $V-E+F=2$, rumus Euler, seperti pada [kubus](article:cube#what-is-a-cube). Limas persegi memiliki $5$ titik sudut, $8$ rusuk, dan $5$ sisi.

**Limas atau prisma.** [Prisma](article:prism#what-is-a-prism) memiliki dua alas sama yang sejajar dan dihubungkan jajar genjang; limas memiliki satu alas dan menyempit ke satu titik. Perbedaan itulah yang membuat limas memuat tepat sepertiga prisma yang alas dan tingginya sama.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- volume */
    {
      id: 'volume',
      heading: L('How do you find the volume of a pyramid?', 'Bagaimana mencari volume limas?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The volume of any pyramid is one third of the area of its base times its height:**
$$V=\frac13Ah.$$
It does not matter what the base is or whether the pyramid is right or oblique; only the base area $A$ and the height $h$ count.

**Example 1.** A square pyramid with base side $10$ cm and height $12$ cm: $A=100$, so $V=\frac13\cdot100\cdot12=400$ cm³.

**Example 2.** A triangular pyramid whose base is a right triangle with legs $6$ and $8$ m and whose height is $10$ m: $A=\frac12\cdot6\cdot8=24$, so $V=\frac13\cdot24\cdot10=80$ m³.

**Example 3.** A regular hexagonal pyramid with side $4$ and height $9$. The hexagon is six equilateral triangles, so $A=6\cdot\frac{\sqrt3}{4}\cdot16=24\sqrt3\approx41.57$, and $V=\frac13\cdot41.57\cdot9\approx124.71$.

**Leaning does not change it.** Slide the apex sideways at the same height: every horizontal cross-section keeps its area, a copy of the base shrunk by the same factor, so by Cavalieri's principle, the one that makes an [oblique prism](article:prism#oblique-prism) hold as much as a right one, the volume stays $\frac13Ah$. The lateral faces, however, change, and so does the surface area. Try it below.`,
            T`**Volume setiap limas adalah sepertiga luas alas kali tinggi:**
$$V=\frac13Ah.$$
Tidak peduli bentuk alasnya atau apakah limas itu tegak atau miring; yang menentukan hanya luas alas $A$ dan tinggi $h$.

**Contoh 1.** Limas persegi dengan sisi alas $10$ cm dan tinggi $12$ cm: $A=100$, sehingga $V=\frac13\cdot100\cdot12=400$ cm³.

**Contoh 2.** Limas segitiga yang alasnya segitiga siku-siku dengan sisi siku-siku $6$ dan $8$ m dan tingginya $10$ m: $A=\frac12\cdot6\cdot8=24$, sehingga $V=\frac13\cdot24\cdot10=80$ m³.

**Contoh 3.** Limas segienam beraturan dengan sisi $4$ dan tinggi $9$. Segienam terdiri atas enam segitiga sama sisi, sehingga $A=6\cdot\frac{\sqrt3}{4}\cdot16=24\sqrt3\approx41{,}57$, dan $V=\frac13\cdot41{,}57\cdot9\approx124{,}71$.

**Miring tidak mengubahnya.** Geser puncak ke samping pada ketinggian yang sama: setiap penampang mendatar tetap luasnya, salinan alas yang diperkecil dengan faktor yang sama, sehingga menurut prinsip Cavalieri, prinsip yang membuat [prisma miring](article:prism#oblique-prism) memuat sebanyak prisma tegak, volumenya tetap $\frac13Ah$. Namun sisi-sisi tegaknya berubah, begitu pula luas permukaannya. Coba di bawah.`,
          ),
        },
        { kind: 'widget', name: 'pybuild' },
      ],
    },

    /* ----------------------------------------------------------------------------- why a third */
    {
      id: 'why-one-third',
      heading: L('Why is the volume of a pyramid exactly one third?', 'Mengapa volume limas tepat sepertiga?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A cube can be cut into three equal square pyramids, and for any pyramid thin slabs squeeze the volume to exactly a third; no cutting into finitely many pieces proves it in general.**

**Three pyramids in a cube.** Pick one corner $P$ of a cube with edge $a$. The three faces of the cube that do not touch $P$ are squares, and each is the base of a pyramid with apex $P$ and height $a$. The three pyramids fill the cube without overlapping and are congruent, so each holds $\frac{a^3}{3}=\frac13\cdot a^2\cdot a$, a third of base times height. Six pyramids from the center to the six faces give the same answer: each holds $\frac{a^3}{6}=\frac13\cdot a^2\cdot\frac a2$.

**Slabs for every pyramid.** Cut a pyramid of base area $A$ and height $h$ into $k$ horizontal slabs of thickness $\frac hk$. At distance $t$ below the apex the cross-section is the base shrunk by the factor $\frac th$, so its area is $A\left(\frac th\right)^2$. Treat each slab as a thin prism with the section at its bottom, and the slabs cover the pyramid; with the section at its top, they fit inside. Adding them uses the sum of squares $1^2+2^2+\dots+k^2=\frac{k(k+1)(2k+1)}{6}$. From outside the slabs hold
$$\frac{(k+1)(2k+1)}{6k^2}\,Ah,$$
and from inside
$$\frac{(k-1)(2k-1)}{6k^2}\,Ah.$$
For $k=10$ these are $0.385\,Ah$ and $0.285\,Ah$, for $k=100$ they are $0.33835\,Ah$ and $0.32835\,Ah$, and as $k$ grows both close in on $\frac13Ah$. Calculus says the same in one line: the volume is the sum of the slices $A\frac{t^2}{h^2}\,dt$, and an [antiderivative](article:antiderivatives#formulas) of $t^2$ is $\frac{t^3}{3}$, which brings the third.`,
            T`**Kubus dapat dipotong menjadi tiga limas persegi yang sama, dan untuk limas apa pun lempeng-lempeng tipis menjepit volumenya tepat menjadi sepertiga; pemotongan menjadi sejumlah berhingga potongan tidak dapat membuktikannya secara umum.**

**Tiga limas dalam kubus.** Pilih satu titik sudut $P$ kubus dengan rusuk $a$. Tiga sisi kubus yang tidak menyentuh $P$ berbentuk persegi, dan masing-masing menjadi alas limas dengan puncak $P$ dan tinggi $a$. Ketiga limas itu mengisi kubus tanpa tumpang tindih dan kongruen, sehingga masing-masing bervolume $\frac{a^3}{3}=\frac13\cdot a^2\cdot a$, sepertiga alas kali tinggi. Enam limas dari titik pusat ke enam sisi memberi jawaban yang sama: masing-masing bervolume $\frac{a^3}{6}=\frac13\cdot a^2\cdot\frac a2$.

**Lempeng untuk setiap limas.** Potong limas dengan luas alas $A$ dan tinggi $h$ menjadi $k$ lempeng mendatar setebal $\frac hk$. Pada jarak $t$ di bawah puncak penampangnya adalah alas yang diperkecil dengan faktor $\frac th$, sehingga luasnya $A\left(\frac th\right)^2$. Perlakukan setiap lempeng sebagai prisma tipis dengan penampang di bagian bawahnya, maka lempeng-lempeng itu menutupi limas; dengan penampang di bagian atasnya, lempeng-lempeng itu muat di dalam. Menjumlahkannya memakai jumlah kuadrat $1^2+2^2+\dots+k^2=\frac{k(k+1)(2k+1)}{6}$. Dari luar lempeng-lempeng itu memuat
$$\frac{(k+1)(2k+1)}{6k^2}\,Ah,$$
dan dari dalam
$$\frac{(k-1)(2k-1)}{6k^2}\,Ah.$$
Untuk $k=10$ nilainya $0{,}385\,Ah$ dan $0{,}285\,Ah$, untuk $k=100$ nilainya $0{,}33835\,Ah$ dan $0{,}32835\,Ah$, dan saat $k$ bertambah keduanya mendekati $\frac13Ah$. Kalkulus menyatakan hal yang sama dalam satu baris: volumenya adalah jumlah irisan $A\frac{t^2}{h^2}\,dt$, dan [antiturunan](article:antiderivatives#formulas) dari $t^2$ adalah $\frac{t^3}{3}$, yang membawa sepertiga itu.`,
          ),
        },
        { kind: 'widget', name: 'pyslices' },
        {
          kind: 'callout',
          tone: 'note',
          title: L('Why not just cut and rearrange?', 'Mengapa tidak cukup dipotong lalu disusun ulang?'),
          text: L(
            T`For areas that always works: any two polygons of the same area can be cut into the same finite set of pieces. In 1900 David Hilbert asked whether the same holds for solids, as his third problem, and Max Dehn answered no that same year: a regular tetrahedron cannot be cut into finitely many pieces that reassemble into a cube. So the third in the volume of a pyramid needs an infinite process, the slabs, and Greek geometers had indeed used one.`,
            T`Untuk luas cara itu selalu berhasil: dua segi banyak yang luasnya sama selalu dapat dipotong menjadi himpunan potongan berhingga yang sama. Pada tahun 1900 David Hilbert menanyakan apakah hal yang sama berlaku untuk bangun ruang, sebagai soal ketiganya, dan Max Dehn menjawab tidak pada tahun yang sama: bidang empat beraturan tidak dapat dipotong menjadi sejumlah berhingga potongan yang tersusun ulang menjadi kubus. Jadi sepertiga pada volume limas memerlukan proses tak hingga, yaitu lempeng-lempeng itu, dan ahli geometri Yunani memang memakai proses seperti itu.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- surface */
    {
      id: 'surface-area',
      heading: L('How do you find the surface area of a pyramid?', 'Bagaimana mencari luas permukaan limas?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The surface area of a pyramid is the area of the base plus the areas of the lateral triangles; for a regular pyramid the triangles are equal and add up to half the perimeter times the slant height:**
$$L=\frac12P\,s,\qquad S=A+\frac12P\,s.$$
Each lateral triangle has a base edge $b$ as its base and the slant height $s$ as its height, so it covers $\frac12bs$; $n$ of them cover $\frac12(nb)s=\frac12Ps$.

**Example 4.** The square pyramid of Example 1 (side $10$, height $12$). The apothem of the base, the distance from its center to the middle of a side, is $5$, so by the [Pythagorean theorem](article:pythagorean-theorem#what-is-the-theorem) the slant height is $s=\sqrt{12^2+5^2}=13$. Then $L=\frac12\cdot40\cdot13=260$ and $S=100+260=360$ cm².

**Example 5.** The hexagonal pyramid of Example 3 (side $4$, height $9$). The apothem is $2\sqrt3\approx3.464$, so $s=\sqrt{81+12}\approx9.644$, $L=\frac12\cdot24\cdot9.644\approx115.72$ and $S\approx41.57+115.72=157.29$.

**Not the height.** The most common slip is to multiply by the height $h$ instead of the slant height $s$: the triangles lean, and their height is the longer $s$. For an oblique pyramid the triangles are not equal and each must be measured on its own.`,
            T`**Luas permukaan limas adalah luas alas ditambah luas segitiga-segitiga sisi tegak; untuk limas beraturan segitiganya sama dan berjumlah setengah keliling kali tinggi sisi tegak:**
$$L=\frac12P\,s,\qquad S=A+\frac12P\,s.$$
Setiap segitiga sisi tegak beralas rusuk alas $b$ dan bertinggi tinggi sisi tegak $s$, sehingga luasnya $\frac12bs$; $n$ segitiga menutupi $\frac12(nb)s=\frac12Ps$.

**Contoh 4.** Limas persegi pada Contoh 1 (sisi $10$, tinggi $12$). Apotema alas, jarak dari titik pusat ke tengah sisi, adalah $5$, sehingga menurut [teorema Pythagoras](article:pythagorean-theorem#what-is-the-theorem) tinggi sisi tegaknya $s=\sqrt{12^2+5^2}=13$. Maka $L=\frac12\cdot40\cdot13=260$ dan $S=100+260=360$ cm².

**Contoh 5.** Limas segienam pada Contoh 3 (sisi $4$, tinggi $9$). Apotemanya $2\sqrt3\approx3{,}464$, sehingga $s=\sqrt{81+12}\approx9{,}644$, $L=\frac12\cdot24\cdot9{,}644\approx115{,}72$, dan $S\approx41{,}57+115{,}72=157{,}29$.

**Bukan tinggi limas.** Kekeliruan paling umum adalah mengalikan dengan tinggi $h$, bukan tinggi sisi tegak $s$: segitiganya miring, dan tingginya adalah $s$ yang lebih panjang. Untuk limas miring segitiganya tidak sama dan masing-masing harus diukur sendiri.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- heights */
    {
      id: 'heights-and-edges',
      heading: L('How are the height, the slant height and the lateral edge related?', 'Bagaimana hubungan tinggi, tinggi sisi tegak, dan rusuk tegak?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**In a regular pyramid three right triangles join the four lengths: the height $h$ and the apothem $a$ of the base give the slant height, the height and the circumradius $R$ give the lateral edge, and the slant height and half a base edge give the lateral edge again:**
$$s=\sqrt{h^2+a^2},\qquad e=\sqrt{h^2+R^2},\qquad e=\sqrt{s^2+\left(\frac b2\right)^2}.$$
For the square pyramid with side $10$ and height $12$: $a=5$, $R=5\sqrt2\approx7.07$, $s=13$ and $e=\sqrt{144+50}\approx13.93$; and indeed $\sqrt{169+25}=\sqrt{194}\approx13.93$.

**Angles.** The angle between a lateral face and the base has tangent $\frac ha$; the angle between a lateral edge and the base has tangent $\frac hR$. For this pyramid they are $\arctan\frac{12}{5}\approx67.38^\circ$ and $\arctan\frac{12}{7.07}\approx59.49^\circ$. The face is steeper than the edge, because the edge runs out to a corner, farther than the middle of a side.

**Given the edge.** If a problem gives the lateral edge instead of the height, run the triangles backward: for a square pyramid with base $6$ and lateral edges $5$, the slant height is $\sqrt{25-9}=4$ and the height is $\sqrt{16-9}=\sqrt7\approx2.65$.`,
            T`**Pada limas beraturan tiga segitiga siku-siku menghubungkan empat panjang: tinggi $h$ dan apotema alas $a$ memberi tinggi sisi tegak, tinggi dan jari-jari lingkaran luar $R$ memberi rusuk tegak, dan tinggi sisi tegak dengan setengah rusuk alas memberi rusuk tegak lagi:**
$$s=\sqrt{h^2+a^2},\qquad e=\sqrt{h^2+R^2},\qquad e=\sqrt{s^2+\left(\frac b2\right)^2}.$$
Untuk limas persegi dengan sisi $10$ dan tinggi $12$: $a=5$, $R=5\sqrt2\approx7{,}07$, $s=13$, dan $e=\sqrt{144+50}\approx13{,}93$; dan memang $\sqrt{169+25}=\sqrt{194}\approx13{,}93$.

**Sudut.** Sudut antara sisi tegak dan alas bertangen $\frac ha$; sudut antara rusuk tegak dan alas bertangen $\frac hR$. Untuk limas ini nilainya $\arctan\frac{12}{5}\approx67{,}38^\circ$ dan $\arctan\frac{12}{7{,}07}\approx59{,}49^\circ$. Sisi tegak lebih curam daripada rusuknya, karena rusuk menjangkau titik sudut, lebih jauh daripada tengah sisi.

**Jika rusuknya yang diketahui.** Jika soal memberi rusuk tegak, bukan tinggi, jalankan segitiganya mundur: untuk limas persegi dengan alas $6$ dan rusuk tegak $5$, tinggi sisi tegaknya $\sqrt{25-9}=4$ dan tingginya $\sqrt{16-9}=\sqrt7\approx2{,}65$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- net */
    {
      id: 'net',
      heading: L('What does the net of a pyramid look like?', 'Seperti apa jaring-jaring limas?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The net of a pyramid is its base with a triangle folded out over each side, like a star; its area is the surface area, and it folds up only because the angles of the triangles at the apex add up to less than $360^\circ$.** For the square pyramid with side $10$ and slant height $13$, each triangle has the angle $2\arctan\frac{5}{13}\approx42.08^\circ$ at its tip, and the four make $168.3^\circ$. The missing $191.7^\circ$ is the gap that closes when the triangles are folded up to meet.

A lower pyramid has a shorter slant height and wider triangles, so the sum climbs toward $360^\circ$; at height zero the triangles would lie flat around the apex and could not rise. This is true of every corner of every convex solid: the face angles around a vertex of a convex solid add up to less than a full turn, and the shortfall, summed over all the vertices, is always $720^\circ$ (Descartes' theorem). A net is not unique either: the triangles can also hang from one another instead of from the base.`,
            T`**Jaring-jaring limas adalah alasnya dengan satu segitiga terlipat keluar di setiap sisi, seperti bintang; luasnya adalah luas permukaan, dan jaring-jaring itu dapat dilipat hanya karena sudut-sudut segitiga di puncak berjumlah kurang dari $360^\circ$.** Untuk limas persegi dengan sisi $10$ dan tinggi sisi tegak $13$, setiap segitiga bersudut $2\arctan\frac{5}{13}\approx42{,}08^\circ$ di ujungnya, dan keempatnya berjumlah $168{,}3^\circ$. Sisa $191{,}7^\circ$ adalah celah yang menutup saat segitiga-segitiga dilipat naik hingga bertemu.

Limas yang lebih rendah memiliki tinggi sisi tegak lebih pendek dan segitiga lebih lebar, sehingga jumlahnya naik mendekati $360^\circ$; pada tinggi nol segitiganya terbaring datar di sekitar puncak dan tidak dapat naik. Hal ini berlaku untuk setiap titik sudut setiap bangun konveks: sudut-sudut sisi di sekitar titik sudut bangun konveks berjumlah kurang dari satu putaran penuh, dan kekurangannya, dijumlahkan atas semua titik sudut, selalu $720^\circ$ (teorema Descartes). Jaring-jaring juga tidak tunggal: segitiga-segitiganya dapat pula bergantung satu sama lain, bukan pada alas.`,
          ),
        },
        { kind: 'widget', name: 'pynet' },
      ],
    },

    /* ----------------------------------------------------------------------------- frustum */
    {
      id: 'frustum',
      heading: L('What is a frustum, and how do you find its volume?', 'Apa itu limas terpancung, dan bagaimana mencari volumenya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A frustum is what is left of a pyramid when a plane parallel to the base cuts off the top; with bottom area $A_1$, top area $A_2$ and height $h$ its volume is**
$$V=\frac h3\left(A_1+\sqrt{A_1A_2}+A_2\right).$$
It is the whole pyramid minus the small one cut off. The two are similar, so their heights are in the ratio of their sides, and subtracting their volumes gives the formula. When $A_2=0$ it is the pyramid again, and when $A_2=A_1$ it is a prism, $Ah$.

**Example 6, the Moscow papyrus.** Problem 14 of the Moscow Mathematical Papyrus, written about 1850 BCE, asks for the volume of a square frustum with bottom side $4$, top side $2$ and height $6$. The scribe squares $4$ to get $16$, doubles $4$ to get $8$, squares $2$ to get $4$, adds them to $28$, takes a third of $6$, which is $2$, and multiplies: $56$. That is exactly the formula, $\frac63(16+8+4)=56$, written about four thousand years ago, and how the Egyptians found it is still not known.

**Example 7.** A square frustum with bottom side $6$, top side $3$ and height $4$: $V=\frac43(36+18+9)=84$. As a difference: the whole pyramid has height $8$ (the top side is half the bottom, so the cut is halfway up) and volume $\frac13\cdot36\cdot8=96$, the tip has volume $\frac13\cdot9\cdot4=12$, and $96-12=84$.

The lateral faces of a regular frustum are equal trapezoids, so its lateral area is $\frac12(P_1+P_2)$ times the slant height of a trapezoid.`,
            T`**Limas terpancung adalah sisa limas setelah bidang yang sejajar alas memotong bagian atasnya; dengan luas bawah $A_1$, luas atas $A_2$, dan tinggi $h$ volumenya adalah**
$$V=\frac h3\left(A_1+\sqrt{A_1A_2}+A_2\right).$$
Bangun ini adalah limas utuh dikurangi limas kecil yang terpotong. Keduanya sebangun, sehingga tingginya sebanding dengan sisinya, dan mengurangkan volumenya memberi rumus itu. Jika $A_2=0$ bangun itu kembali menjadi limas, dan jika $A_2=A_1$ menjadi prisma, $Ah$.

**Contoh 6, papirus Moskwa.** Soal 14 dalam Papirus Matematika Moskwa, yang ditulis sekitar 1850 SM, menanyakan volume limas terpancung persegi dengan sisi bawah $4$, sisi atas $2$, dan tinggi $6$. Juru tulisnya mengkuadratkan $4$ menjadi $16$, menggandakan $4$ menjadi $8$, mengkuadratkan $2$ menjadi $4$, menjumlahkannya menjadi $28$, mengambil sepertiga dari $6$, yaitu $2$, lalu mengalikan: $56$. Itulah tepat rumusnya, $\frac63(16+8+4)=56$, ditulis sekitar empat ribu tahun lalu, dan bagaimana orang Mesir menemukannya masih belum diketahui.

**Contoh 7.** Limas terpancung persegi dengan sisi bawah $6$, sisi atas $3$, dan tinggi $4$: $V=\frac43(36+18+9)=84$. Sebagai selisih: limas utuhnya bertinggi $8$ (sisi atas setengah sisi bawah, sehingga potongannya di tengah tinggi) dan bervolume $\frac13\cdot36\cdot8=96$, ujungnya bervolume $\frac13\cdot9\cdot4=12$, dan $96-12=84$.

Sisi tegak limas terpancung beraturan adalah trapesium-trapesium yang sama, sehingga luas selimutnya $\frac12(P_1+P_2)$ kali tinggi trapesium itu.`,
          ),
        },
        { kind: 'widget', name: 'pyfrustum' },
      ],
    },

    /* ----------------------------------------------------------------------------- Giza */
    {
      id: 'great-pyramid',
      heading: L('How big is the Great Pyramid of Giza, and how steep are its faces?', 'Seberapa besar Piramida Agung Giza, dan seberapa curam sisinya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The Great Pyramid of Khufu at Giza, built about 2560 BCE, is a square pyramid with base side about $230.33$ m and an original height of about $146.6$ m; it holds about $2.59$ million cubic meters, and its faces rise at about $51.85^\circ$.**
- **Volume:** $\frac13\cdot230.33^2\cdot146.6\approx2\,592\,000$ m³, on a base of about $5.3$ hectares.
- **Slope:** half the base is $115.17$ m, so the face meets the ground at $\arctan\frac{146.6}{115.17}\approx51.85^\circ$, and the slant height is about $186.4$ m. The top has lost its capstone, and the pyramid now stands about $138.5$ m.
- **The seked.** Egyptian builders gave a slope as the seked: how many palms the face runs back for every cubit of rise, a cubit being $7$ palms. The Rhind Mathematical Papyrus (about 1550 BCE) works out sekeds of pyramids in problems 56 to 60. The Great Pyramid's is $7\cdot\frac{115.17}{146.6}\approx5.50$ palms: a seked of $5\frac12$, whose angle is $\arctan\frac{7}{5.5}\approx51.84^\circ$.
- **The pi story.** The perimeter divided by the height is $\frac{4\cdot230.33}{146.6}\approx6.2846$, close to $2\pi\approx6.2832$, and some have claimed the builders encoded $\pi$. The seked explains it: perimeter over height is $\frac{8\cdot5.5}{7}=\frac{44}{7}$, which is $2\cdot\frac{22}{7}$, and $\frac{22}{7}$ is close to $\pi$ by coincidence. A slope chosen in palms and cubits is enough.

For about 3800 years it was the tallest structure built by people.`,
            T`**Piramida Agung Khufu di Giza, dibangun sekitar 2560 SM, adalah limas persegi dengan sisi alas sekitar $230{,}33$ m dan tinggi awal sekitar $146{,}6$ m; volumenya sekitar $2{,}59$ juta meter kubik, dan sisinya naik dengan kemiringan sekitar $51{,}85^\circ$.**
- **Volume:** $\frac13\cdot230{,}33^2\cdot146{,}6\approx2\,592\,000$ m³, di atas alas sekitar $5{,}3$ hektare.
- **Kemiringan:** setengah alas adalah $115{,}17$ m, sehingga sisi tegak bertemu tanah pada sudut $\arctan\frac{146{,}6}{115{,}17}\approx51{,}85^\circ$, dan tinggi sisi tegaknya sekitar $186{,}4$ m. Puncaknya telah kehilangan batu penutupnya, dan kini piramida itu setinggi sekitar $138{,}5$ m.
- **Seked.** Para pembangun Mesir menyatakan kemiringan dengan seked: berapa telapak (palm) sisi tegak mundur untuk setiap satu hasta (cubit) kenaikan, dengan satu hasta sama dengan $7$ telapak. Papirus Matematika Rhind (sekitar 1550 SM) menghitung seked piramida pada soal 56 sampai 60. Seked Piramida Agung adalah $7\cdot\frac{115{,}17}{146{,}6}\approx5{,}50$ telapak: seked $5\frac12$, yang sudutnya $\arctan\frac{7}{5{,}5}\approx51{,}84^\circ$.
- **Kisah pi.** Keliling dibagi tinggi adalah $\frac{4\cdot230{,}33}{146{,}6}\approx6{,}2846$, dekat dengan $2\pi\approx6{,}2832$, dan ada yang mengklaim para pembangun menyandikan $\pi$. Seked menjelaskannya: keliling dibagi tinggi adalah $\frac{8\cdot5{,}5}{7}=\frac{44}{7}$, yaitu $2\cdot\frac{22}{7}$, dan $\frac{22}{7}$ dekat dengan $\pi$ secara kebetulan. Kemiringan yang dipilih dalam telapak dan hasta sudah cukup.

Selama sekitar 3800 tahun bangunan ini adalah bangunan tertinggi buatan manusia.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- tetrahedron */
    {
      id: 'tetrahedron',
      heading: L('What are the volume and height of a regular tetrahedron?', 'Berapa volume dan tinggi bidang empat beraturan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A regular tetrahedron, a triangular pyramid with all six edges equal to $a$, has height $a\sqrt{\frac23}$, volume $\frac{a^3}{6\sqrt2}$ and surface $\sqrt3\,a^2$.** The apex lies above the center of the equilateral base, at distance $R=\frac{a}{\sqrt3}$ from each corner, so $h=\sqrt{a^2-\frac{a^2}{3}}=a\sqrt{\frac23}$. The base has area $\frac{\sqrt3}{4}a^2$, and $\frac13\cdot\frac{\sqrt3}{4}a^2\cdot a\sqrt{\frac23}=\frac{a^3}{6\sqrt2}$.

**Example 8.** With $a=6$: $h\approx4.899$, $V=\frac{216}{6\sqrt2}\approx25.456$ and the surface is $36\sqrt3\approx62.35$.

**The square pyramid with equal edges.** If all eight edges of a square pyramid are $a$, the apex is at distance $\frac{a}{\sqrt2}$ from each corner of the base horizontally, so $h=\frac{a}{\sqrt2}$ and $V=\frac{a^3\sqrt2}{6}$. Two of them, base to base, make a regular octahedron.`,
            T`**Bidang empat beraturan, limas segitiga yang keenam rusuknya sama dengan $a$, memiliki tinggi $a\sqrt{\frac23}$, volume $\frac{a^3}{6\sqrt2}$, dan luas permukaan $\sqrt3\,a^2$.** Puncaknya berada di atas titik pusat alas segitiga sama sisi, berjarak $R=\frac{a}{\sqrt3}$ dari setiap titik sudut, sehingga $h=\sqrt{a^2-\frac{a^2}{3}}=a\sqrt{\frac23}$. Alasnya berluas $\frac{\sqrt3}{4}a^2$, dan $\frac13\cdot\frac{\sqrt3}{4}a^2\cdot a\sqrt{\frac23}=\frac{a^3}{6\sqrt2}$.

**Contoh 8.** Dengan $a=6$: $h\approx4{,}899$, $V=\frac{216}{6\sqrt2}\approx25{,}456$, dan luas permukaannya $36\sqrt3\approx62{,}35$.

**Limas persegi dengan rusuk sama.** Jika kedelapan rusuk limas persegi sama dengan $a$, puncaknya berjarak mendatar $\frac{a}{\sqrt2}$ dari setiap titik sudut alas, sehingga $h=\frac{a}{\sqrt2}$ dan $V=\frac{a^3\sqrt2}{6}$. Dua limas seperti itu, alas bertemu alas, membentuk oktahedron beraturan.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- code */
    {
      id: 'pyramid-in-code',
      heading: L('How do you work with a pyramid in a program?', 'Bagaimana bekerja dengan limas dalam program?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**In code a regular pyramid needs only the number of sides, the side and the height: the apothem gives the base area and the slant height, and from them come the volume and the surface.** A fraction type makes the slab sums exact, which shows the third appearing without rounding; for any pyramid given by coordinates, the volume is a sixth of a determinant summed over the triangles of the base.`,
            T`**Dalam kode limas beraturan hanya memerlukan banyak sisi, panjang sisi, dan tinggi: apotema memberi luas alas dan tinggi sisi tegak, dan dari keduanya diperoleh volume dan luas permukaan.** Tipe pecahan membuat jumlah lempeng eksak, sehingga sepertiga terlihat muncul tanpa pembulatan; untuk limas sembarang yang diberikan dengan koordinat, volumenya adalah seperenam determinan yang dijumlahkan atas segitiga-segitiga alasnya.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('Python: a regular pyramid, a frustum, and the slabs as exact fractions', 'Python: limas beraturan, limas terpancung, dan lempeng sebagai pecahan eksak'),
          code: `import math
from fractions import Fraction


def regular_pyramid(n, s, h):
    """Base area, volume, slant height, lateral and total surface of the right pyramid on a regular n-gon of side s."""
    apothem = s / (2 * math.tan(math.pi / n))
    base = n * s * apothem / 2
    slant = math.hypot(h, apothem)
    lateral = n * s * slant / 2
    return base, base * h / 3, slant, lateral, base + lateral


for n, s, h in ((4, 10, 12), (6, 4, 9), (3, 6, 6)):
    print(n, s, h, [round(v, 4) for v in regular_pyramid(n, s, h)])


def frustum(A1, A2, h):
    return h / 3 * (A1 + math.sqrt(A1 * A2) + A2)


print(frustum(16, 4, 6), frustum(36, 9, 4))          # the Moscow papyrus, and a 6-by-6 to 3-by-3 frustum

for k in (10, 100, 1000):                              # slabs from outside: exactly (k+1)(2k+1)/(6k^2)
    print(k, Fraction(k * (k + 1) * (2 * k + 1), 6 * k**3))

# 4 10 12 [100.0, 400.0, 13.0, 260.0, 360.0]
# 6 4 9 [41.5692, 124.7077, 9.6437, 115.7238, 157.293]
# 3 6 6 [15.5885, 31.1769, 6.245, 56.205, 71.7934]
# 56.0 84.0
# 10 77/200
# 100 6767/20000
# 1000 667667/2000000`,
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('JavaScript: the same pyramid, Giza, and slabs summed in floating point', 'JavaScript: limas yang sama, Giza, dan lempeng yang dijumlahkan dalam floating point'),
          code: `const pyramid = (n, s, h) => {
  const a = s / (2 * Math.tan(Math.PI / n))           // the apothem of the base
  const base = (n * s * a) / 2
  const slant = Math.hypot(h, a)
  return { base, volume: (base * h) / 3, slant, surface: base + (n * s * slant) / 2 }
}
for (const [n, s, h] of [[4, 10, 12], [6, 4, 9]]) {
  const p = pyramid(n, s, h)
  console.log(n, s, h, p.volume.toFixed(2), p.slant.toFixed(2), p.surface.toFixed(2))
}

const G = { side: 230.33, height: 146.6 }              // the Great Pyramid as built, in meters
console.log('Giza', Math.round((G.side * G.side * G.height) / 3), 'm3, slope', (Math.atan2(G.height, G.side / 2) * 180 / Math.PI).toFixed(2), 'degrees')

// a pyramid of base area 1 and height 1 as k slabs, from inside and from outside
let lo = 0, hi = 0
const k = 1000
for (let i = 1; i <= k; i++) {
  hi += (i / k) ** 2 / k
  lo += ((i - 1) / k) ** 2 / k
}
console.log(lo.toFixed(6), hi.toFixed(6))

// 4 10 12 400.00 13.00 360.00
// 6 4 9 124.71 9.64 157.29
// Giza 2592470 m3, slope 51.85 degrees
// 0.332834 0.333834`,
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('C++', 'C++'),
          code: `#include <cstdio>
#include <cmath>
using namespace std;

int main() {
  double a = 6;                                        // a regular tetrahedron of edge 6
  printf("tetrahedron V=%.4f h=%.4f\\n", a * a * a / (6 * sqrt(2.0)), a * sqrt(2.0 / 3));

  double A1 = 16, A2 = 4, h = 6;                       // the frustum of the Moscow papyrus
  printf("frustum V=%.1f\\n", h / 3 * (A1 + sqrt(A1 * A2) + A2));

  double side = 230.33, H = 146.6;                     // the Great Pyramid
  double pi = acos(-1.0);
  printf("seked=%.3f palms slope=%.2f\\n", 7 * side / 2 / H, atan(H / (side / 2)) * 180 / pi);
  printf("perimeter/height=%.4f 2pi=%.4f\\n", 4 * side / H, 2 * pi);
  return 0;
}

/* output:
tetrahedron V=25.4558 h=4.8990
frustum V=56.0
seked=5.499 palms slope=51.85
perimeter/height=6.2846 2pi=6.2832
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('Where does the volume of the pyramid come from?', 'Dari mana asal rumus volume limas?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The Egyptians computed with pyramids four thousand years ago, the Greeks proved the third, and the twentieth century showed why a proof needs infinitely many pieces.**
- **Egypt, about 1850 and 1550 BCE.** The Moscow papyrus computes the volume of a frustum by the exact rule, and the Rhind papyrus the seked, the slope, of pyramids.
- **Democritus and Eudoxus, 5th and 4th centuries BCE.** According to Archimedes, Democritus first stated that a pyramid is a third of the prism with the same base and height, and Eudoxus first proved it, by the method of exhaustion.
- **Euclid, about 300 BCE.** Book XII of the *Elements* proves that a triangular prism divides into three pyramids of equal volume, so every pyramid is a third of its prism.
- **Liu Hui, 263 CE.** In his commentary on the Chinese *Nine Chapters*, Liu Hui cut a box into pyramids and tetrahedra and used an endless halving to prove the same third.
- **Hilbert and Dehn, 1900.** Hilbert's third problem asked whether the third could be had by cutting and rearranging finitely many pieces; Max Dehn proved it cannot.`,
            T`**Bangsa Mesir sudah menghitung dengan limas empat ribu tahun lalu, bangsa Yunani membuktikan sepertiga itu, dan abad ke-20 menunjukkan mengapa buktinya memerlukan tak hingga banyak potongan.**
- **Mesir, sekitar 1850 dan 1550 SM.** Papirus Moskwa menghitung volume limas terpancung dengan aturan yang tepat, dan papirus Rhind menghitung seked, kemiringan, piramida.
- **Demokritos dan Eudoxos, abad ke-5 dan ke-4 SM.** Menurut Archimedes, Demokritos yang pertama menyatakan bahwa limas adalah sepertiga prisma dengan alas dan tinggi yang sama, dan Eudoxos yang pertama membuktikannya, dengan metode exhaustion.
- **Euclid, sekitar 300 SM.** Buku XII *Elements* membuktikan bahwa prisma segitiga terbagi menjadi tiga limas yang volumenya sama, sehingga setiap limas adalah sepertiga prismanya.
- **Liu Hui, 263 M.** Dalam komentarnya atas *Sembilan Bab* dari Tiongkok, Liu Hui memotong sebuah balok menjadi limas dan bidang empat dan memakai pembagian dua tanpa akhir untuk membuktikan sepertiga yang sama.
- **Hilbert dan Dehn, 1900.** Soal ketiga Hilbert menanyakan apakah sepertiga itu dapat diperoleh dengan memotong dan menyusun ulang sejumlah berhingga potongan; Max Dehn membuktikan bahwa tidak bisa.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What are the common mistakes with the pyramid?', 'Apa kesalahan umum pada limas?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The most common mistakes with pyramids are the eight below, each with the correct statement.**

| Mistake | Correct |
|---|---|
| ❌ $V=Ah$ | That is the prism; the pyramid holds a third of it, $V=\frac13Ah$. |
| ❌ $V=\frac12Ah$ | One half belongs to a triangle's area; for a pyramid the fraction is one third. |
| ❌ Lateral area is $\frac12P\,h$ | Use the slant height $s$, the height of a lateral triangle, not the height $h$ of the pyramid. |
| ❌ The slant height is the lateral edge | The slant height goes to the middle of a base edge, the lateral edge to a corner; the edge is longer. |
| ❌ An oblique pyramid holds more | Only base area and height count, so leaning changes the surface but not the volume. |
| ❌ A pyramid on an $n$-gon has $2n$ faces | It has $n+1$: the base and $n$ triangles; it has $2n$ edges. |
| ❌ A frustum is the average of the two prisms, $\frac h2(A_1+A_2)$ | It is $\frac h3\left(A_1+\sqrt{A_1A_2}+A_2\right)$, which is less. |
| ❌ The Great Pyramid was built to encode $\pi$ | A seked of $5\frac12$ palms gives a perimeter over height of $\frac{44}{7}$, close to $2\pi$ by itself. |`,
            T`**Kesalahan paling umum pada limas adalah delapan hal berikut, masing-masing dengan pernyataan yang benar.**

| Kesalahan | Yang benar |
|---|---|
| ❌ $V=Ah$ | Itu prisma; limas memuat sepertiganya, $V=\frac13Ah$. |
| ❌ $V=\frac12Ah$ | Setengah adalah milik luas segitiga; untuk limas pecahannya sepertiga. |
| ❌ Luas selimut adalah $\frac12P\,h$ | Pakai tinggi sisi tegak $s$, tinggi segitiga sisi tegak, bukan tinggi limas $h$. |
| ❌ Tinggi sisi tegak sama dengan rusuk tegak | Tinggi sisi tegak menuju tengah rusuk alas, rusuk tegak menuju titik sudut; rusuknya lebih panjang. |
| ❌ Limas miring memuat lebih banyak | Hanya luas alas dan tinggi yang menentukan, sehingga kemiringan mengubah luas permukaan tetapi tidak volume. |
| ❌ Limas segi-$n$ memiliki $2n$ sisi | Limas itu memiliki $n+1$ sisi: alas dan $n$ segitiga; yang berjumlah $2n$ adalah rusuknya. |
| ❌ Limas terpancung adalah rata-rata dua prisma, $\frac h2(A_1+A_2)$ | Volumenya $\frac h3\left(A_1+\sqrt{A_1A_2}+A_2\right)$, yang lebih kecil. |
| ❌ Piramida Agung dibangun untuk menyandikan $\pi$ | Seked $5\frac12$ telapak memberi keliling dibagi tinggi $\frac{44}{7}$, dekat dengan $2\pi$ dengan sendirinya. |`,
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
              L(T`A pyramid on a hexagon has $7$ faces.`, T`Limas segienam memiliki $7$ sisi.`),
              L(T`A pyramid holds half of the prism with the same base and height.`, T`Limas memuat setengah prisma yang alas dan tingginya sama.`),
              L(T`Moving the apex sideways at the same height keeps the volume.`, T`Menggeser puncak ke samping pada ketinggian yang sama mempertahankan volume.`),
              L(T`The slant height of a regular pyramid is longer than its height.`, T`Tinggi sisi tegak limas beraturan lebih panjang daripada tingginya.`),
              L(T`A square pyramid has $8$ edges.`, T`Limas persegi memiliki $8$ rusuk.`),
              L(T`The lateral area of a regular pyramid is half the perimeter times the height.`, T`Luas selimut limas beraturan adalah setengah keliling kali tinggi limas.`),
            ],
            answer: [true, false, true, true, true, false],
            explain: L(
              T`A hexagonal pyramid has the base and six triangles, $7$ faces. A pyramid is a third of its prism, and the lateral area uses the slant height, which is the hypotenuse of a right triangle with the height as a leg, so it is longer.`,
              T`Limas segienam memiliki alas dan enam segitiga, $7$ sisi. Limas adalah sepertiga prismanya, dan luas selimut memakai tinggi sisi tegak, yaitu sisi miring segitiga siku-siku dengan tinggi limas sebagai salah satu sisi siku-sikunya, sehingga lebih panjang.`,
            ),
            hint: L(T`Count faces and edges on a picture, and remember the third.`, T`Hitung sisi dan rusuk pada gambar, dan ingat sepertiga itu.`),
          },
        },
        {
          kind: 'activity',
          title: L('A square pyramid', 'Limas persegi'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`The base area is $6^2=36$.`, T`Luas alasnya $6^2=36$.`), L(T`$V=\frac13\cdot36\cdot8$.`, T`$V=\frac13\cdot36\cdot8$.`)],
            explain: L(T`$V=\frac13\cdot36\cdot8=96$.`, T`$V=\frac13\cdot36\cdot8=96$.`),
            prompt: L(T`Find the volume of a square pyramid with base side $6$ and height $8$.`, T`Tentukan volume limas persegi dengan sisi alas $6$ dan tinggi $8$.`),
            given: String.raw`V=v`,
            blanks: [{ label: 'V =', answer: 96 }],
          },
        },
        {
          kind: 'activity',
          title: L('The slant height', 'Tinggi sisi tegak'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`The apothem of the base is half the side, $3$.`, T`Apotema alas adalah setengah sisinya, $3$.`), L(T`$s=\sqrt{4^2+3^2}$.`, T`$s=\sqrt{4^2+3^2}$.`)],
            explain: L(T`$s=\sqrt{16+9}=5$.`, T`$s=\sqrt{16+9}=5$.`),
            prompt: L(T`A square pyramid has base side $6$ and height $4$. Find its slant height.`, T`Limas persegi memiliki sisi alas $6$ dan tinggi $4$. Tentukan tinggi sisi tegaknya.`),
            given: String.raw`s=v`,
            blanks: [{ label: 's =', answer: 5 }],
          },
        },
        {
          kind: 'activity',
          title: L('The surface area', 'Luas permukaan'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`The slant height is $5$ (the last question), so $L=\frac12\cdot24\cdot5$.`, T`Tinggi sisi tegaknya $5$ (soal sebelumnya), sehingga $L=\frac12\cdot24\cdot5$.`), L(T`Add the base, $36$.`, T`Tambahkan alas, $36$.`)],
            explain: L(T`$L=60$ and $S=36+60=96$.`, T`$L=60$ dan $S=36+60=96$.`),
            prompt: L(T`Find the surface area of the same pyramid (base side $6$, height $4$).`, T`Tentukan luas permukaan limas yang sama (sisi alas $6$, tinggi $4$).`),
            given: String.raw`S=v`,
            blanks: [{ label: 'S =', answer: 96 }],
          },
        },
        {
          kind: 'activity',
          title: L('Select all that apply', 'Pilih semua yang benar'),
          step: {
            kind: 'multi',
            id: 'p5',
            prompt: L(T`Choose **all** the statements that are true for every pyramid.`, T`Pilih **semua** pernyataan yang benar untuk setiap limas.`),
            options: [
              L(T`It has one more face than its base has sides.`, T`Sisinya satu lebih banyak daripada banyak sisi alasnya.`),
              L(T`Its lateral faces are triangles.`, T`Sisi-sisi tegaknya segitiga.`),
              L(T`Its lateral faces are equal.`, T`Sisi-sisi tegaknya sama.`),
              L(T`Its volume is $\frac13Ah$.`, T`Volumenya $\frac13Ah$.`),
              L(T`Its apex lies above the center of the base.`, T`Puncaknya berada di atas titik pusat alas.`),
              L(T`$V-E+F=2$.`, T`$V-E+F=2$.`),
            ],
            answer: [0, 1, 3, 5],
            explain: L(
              T`Equal lateral faces and an apex above the center hold only for right and regular pyramids; an oblique pyramid has neither. The face count, the triangles, the third and Euler's formula hold for all.`,
              T`Sisi tegak yang sama dan puncak di atas titik pusat hanya berlaku untuk limas tegak dan beraturan; limas miring tidak memiliki keduanya. Banyak sisi, segitiga, sepertiga, dan rumus Euler berlaku untuk semuanya.`,
            ),
            hint: L(T`Think of a strongly leaning pyramid.`, T`Bayangkan limas yang sangat miring.`),
          },
        },
        {
          kind: 'activity',
          title: L('A frustum', 'Limas terpancung'),
          step: {
            kind: 'math',
            id: 'p6',
            hints: [L(T`$A_1=25$, $A_2=4$ and $\sqrt{A_1A_2}=10$.`, T`$A_1=25$, $A_2=4$, dan $\sqrt{A_1A_2}=10$.`), L(T`$V=\frac33(25+10+4)$.`, T`$V=\frac33(25+10+4)$.`)],
            explain: L(T`$V=1\cdot(25+10+4)=39$.`, T`$V=1\cdot(25+10+4)=39$.`),
            prompt: L(T`A square frustum has bottom side $5$, top side $2$ and height $3$. Find its volume.`, T`Limas terpancung persegi memiliki sisi bawah $5$, sisi atas $2$, dan tinggi $3$. Tentukan volumenya.`),
            given: String.raw`V=v`,
            blanks: [{ label: 'V =', answer: 39 }],
          },
        },
        {
          kind: 'activity',
          title: L('The height from the volume', 'Tinggi dari volume'),
          step: {
            kind: 'math',
            id: 'p7',
            hints: [L(T`$V=\frac13Ah$, so $h=\frac{3V}{A}$.`, T`$V=\frac13Ah$, sehingga $h=\frac{3V}{A}$.`), L(T`$h=\frac{3\cdot60}{20}$.`, T`$h=\frac{3\cdot60}{20}$.`)],
            explain: L(T`$h=\frac{180}{20}=9$.`, T`$h=\frac{180}{20}=9$.`),
            prompt: L(T`A pyramid has base area $20$ and volume $60$. What is its height?`, T`Sebuah limas memiliki luas alas $20$ dan volume $60$. Berapa tingginya?`),
            given: String.raw`h=v`,
            blanks: [{ label: 'h =', answer: 9 }],
          },
        },
        {
          kind: 'activity',
          title: L('Water in a pyramid', 'Air dalam limas'),
          step: {
            kind: 'quiz',
            id: 'p8',
            prompt: L(T`An upside-down pyramid-shaped glass is filled to half its height. What fraction of the glass is full?`, T`Gelas berbentuk limas terbalik diisi sampai setengah tingginya. Berapa bagian gelas yang terisi?`),
            options: [L(T`$\frac18$`, T`$\frac18$`), L(T`$\frac12$`, T`$\frac12$`), L(T`$\frac14$`, T`$\frac14$`), L(T`$\frac13$`, T`$\frac13$`)],
            answer: 0,
            explain: L(T`The water is a pyramid similar to the glass with every length halved, so its volume is $\left(\frac12\right)^3=\frac18$ of the glass.`, T`Airnya adalah limas yang sebangun dengan gelas dengan setiap panjang dibagi dua, sehingga volumenya $\left(\frac12\right)^3=\frac18$ gelas.`),
            hint: L(T`Similar solids: volumes go with the cube of the length ratio.`, T`Bangun sebangun: volume mengikuti pangkat tiga perbandingan panjang.`),
          },
        },
        {
          kind: 'activity',
          title: L('Counting', 'Menghitung'),
          step: {
            kind: 'math',
            id: 'p9',
            hints: [L(T`A pyramid on an $n$-gon has $2n$ edges.`, T`Limas segi-$n$ memiliki $2n$ rusuk.`), L(T`$2n=20$.`, T`$2n=20$.`)],
            explain: L(T`$n=10$, so the pyramid has $11$ vertices and $11$ faces: $11-20+11=2$.`, T`$n=10$, sehingga limas itu memiliki $11$ titik sudut dan $11$ sisi: $11-20+11=2$.`),
            prompt: L(T`A pyramid has $20$ edges. How many vertices does it have?`, T`Sebuah limas memiliki $20$ rusuk. Berapa titik sudutnya?`),
            given: String.raw`V=v`,
            blanks: [{ label: 'V =', answer: 11 }],
          },
        },
        {
          kind: 'activity',
          title: L('Three in a cube', 'Tiga dalam kubus'),
          step: {
            kind: 'quiz',
            id: 'p10',
            prompt: L(T`A cube of edge $6$ is cut into three equal square pyramids with a common apex at one corner. What is the volume of each?`, T`Kubus dengan rusuk $6$ dipotong menjadi tiga limas persegi yang sama dengan puncak bersama di satu titik sudut. Berapa volume masing-masing?`),
            options: [L(T`$72$`, T`$72$`), L(T`$36$`, T`$36$`), L(T`$108$`, T`$108$`), L(T`$216$`, T`$216$`)],
            answer: 0,
            explain: L(T`The cube holds $216$, and each pyramid is $\frac13\cdot36\cdot6=72$, a third of the cube.`, T`Kubus memuat $216$, dan setiap limas $\frac13\cdot36\cdot6=72$, sepertiga kubus.`),
            hint: L(T`Base $6\times6$, height $6$.`, T`Alas $6\times6$, tinggi $6$.`),
          },
        },
      ],
    },

    /* ----------------------------------------------------------------------------- summary */
    {
      id: 'summary',
      heading: L('Summary: the pyramid at a glance', 'Ringkasan: limas sekilas'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`- **Parts:** a base, an apex, $n$ triangular lateral faces; $n+1$ vertices, $2n$ edges, $n+1$ faces.
- **Volume:** $V=\frac13Ah$ for every pyramid, right or oblique.
- **Why a third:** three equal square pyramids fill a cube, and slabs squeeze the volume to $\frac13$.
- **Surface:** $S=A+\frac12P\,s$ for a regular pyramid, with the slant height $s=\sqrt{h^2+a^2}$.
- **Lengths:** lateral edge $\sqrt{h^2+R^2}$; the face is steeper than the edge.
- **Net:** the base with triangles around it; the angles at the apex add up to less than $360^\circ$.
- **Frustum:** $\frac h3\left(A_1+\sqrt{A_1A_2}+A_2\right)$, known to the Moscow papyrus.
- **Giza:** about $2.59$ million m³, faces at about $51.85^\circ$, a seked of $5\frac12$ palms.
- **Tetrahedron:** $V=\frac{a^3}{6\sqrt2}$, $h=a\sqrt{\frac23}$.`,
            T`- **Bagian:** satu alas, satu puncak, $n$ sisi tegak berbentuk segitiga; $n+1$ titik sudut, $2n$ rusuk, $n+1$ sisi.
- **Volume:** $V=\frac13Ah$ untuk setiap limas, tegak maupun miring.
- **Mengapa sepertiga:** tiga limas persegi yang sama mengisi kubus, dan lempeng-lempeng menjepit volumenya menjadi $\frac13$.
- **Luas permukaan:** $S=A+\frac12P\,s$ untuk limas beraturan, dengan tinggi sisi tegak $s=\sqrt{h^2+a^2}$.
- **Panjang:** rusuk tegak $\sqrt{h^2+R^2}$; sisi tegak lebih curam daripada rusuknya.
- **Jaring-jaring:** alas dengan segitiga di sekelilingnya; sudut-sudut di puncak berjumlah kurang dari $360^\circ$.
- **Limas terpancung:** $\frac h3\left(A_1+\sqrt{A_1A_2}+A_2\right)$, sudah dikenal papirus Moskwa.
- **Giza:** sekitar $2{,}59$ juta m³, sisi dengan kemiringan sekitar $51{,}85^\circ$, seked $5\frac12$ telapak.
- **Bidang empat:** $V=\frac{a^3}{6\sqrt2}$, $h=a\sqrt{\frac23}$.`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Pyramid', 'Limas'), definition: L('A solid whose base is a polygon and whose other faces are triangles meeting at one point, the apex.', 'Bangun ruang yang alasnya segi banyak dan sisi-sisi lainnya segitiga yang bertemu di satu titik, yaitu puncak.') },
    { term: L('Apex', 'Puncak'), definition: L('The point of a pyramid opposite the base, where all the lateral faces and lateral edges meet.', 'Titik limas di seberang alas, tempat semua sisi tegak dan rusuk tegak bertemu.') },
    { term: L('Slant height', 'Tinggi sisi tegak'), definition: L('In a regular pyramid, the height of a lateral triangle, from the middle of a base edge to the apex.', 'Pada limas beraturan, tinggi segitiga sisi tegak, dari tengah rusuk alas ke puncak.') },
    { term: L('Regular pyramid', 'Limas beraturan'), definition: L('A right pyramid on a regular polygon; its lateral faces are equal isosceles triangles.', 'Limas tegak beralas segi banyak beraturan; sisi-sisi tegaknya segitiga sama kaki yang sama.') },
    { term: L('Oblique pyramid', 'Limas miring'), definition: L('A pyramid whose apex is not directly above the center of the base; it has the same volume as a right one of equal base and height.', 'Limas yang puncaknya tidak tepat di atas titik pusat alas; volumenya sama dengan limas tegak yang alas dan tingginya sama.') },
    { term: L('Frustum', 'Limas terpancung'), definition: L('The part of a pyramid between the base and a plane parallel to it that cuts off the top.', 'Bagian limas di antara alas dan bidang sejajar alas yang memotong bagian atasnya.') },
    { term: L('Tetrahedron', 'Bidang empat'), definition: L('A triangular pyramid; in the regular tetrahedron all four faces are equilateral triangles.', 'Limas segitiga; pada bidang empat beraturan keempat sisinya segitiga sama sisi.') },
    { term: L('Seked', 'Seked'), definition: L('The ancient Egyptian measure of a slope: how many palms a face runs back for every cubit of rise.', 'Ukuran kemiringan Mesir kuno: berapa telapak sebuah sisi mundur untuk setiap satu hasta kenaikan.') },
  ],

  howTo: [
    {
      name: L('How to find the volume and surface area of a regular pyramid', 'Cara mencari volume dan luas permukaan limas beraturan'),
      description: L('Find the base area, take a third of it times the height, then find the slant height and add the lateral triangles to the base.', 'Cari luas alas, ambil sepertiganya kali tinggi, lalu cari tinggi sisi tegak dan tambahkan segitiga-segitiga sisi tegak pada alas.'),
      steps: [
        { name: L('Find the base area', 'Cari luas alas'), text: L('Work out the area of the base polygon, for a square the side squared, for a regular polygon half the perimeter times the apothem.', 'Hitung luas segi banyak alas, untuk persegi sisi dikuadratkan, untuk segi banyak beraturan setengah keliling kali apotema.') },
        { name: L('Take a third of base times height', 'Ambil sepertiga alas kali tinggi'), text: L('Multiply the base area by the height and divide by three to get the volume.', 'Kalikan luas alas dengan tinggi lalu bagi tiga untuk mendapatkan volume.') },
        { name: L('Find the slant height', 'Cari tinggi sisi tegak'), text: L('Use the right triangle with the height and the apothem of the base as legs: the slant height is its hypotenuse.', 'Pakai segitiga siku-siku dengan tinggi limas dan apotema alas sebagai sisi siku-siku: tinggi sisi tegak adalah sisi miringnya.') },
        { name: L('Add the lateral area', 'Tambahkan luas selimut'), text: L('Half the perimeter of the base times the slant height is the lateral area; add the base area for the surface area.', 'Setengah keliling alas kali tinggi sisi tegak adalah luas selimut; tambahkan luas alas untuk luas permukaan.') },
      ],
    },
  ],

  faq: [
    {
      q: L('What is the formula for the volume of a pyramid?', 'Apa rumus volume limas?'),
      a: L(
        'The volume is one third of the base area times the height. It holds for every pyramid, whatever the shape of the base and whether or not the apex is above the center of the base.',
        'Volumenya sepertiga luas alas kali tinggi. Rumus ini berlaku untuk setiap limas, apa pun bentuk alasnya dan baik puncaknya berada di atas titik pusat alas maupun tidak.',
      ),
    },
    {
      q: L('Why is a pyramid one third of a prism?', 'Mengapa limas sepertiga prisma?'),
      a: L(
        'A cube can be cut into three equal square pyramids that share one corner as apex, so each is a third of the cube. For any pyramid, stacking thin slabs and letting them get thinner gives exactly one third of base times height.',
        'Kubus dapat dipotong menjadi tiga limas persegi yang sama dengan satu titik sudut sebagai puncak bersama, sehingga masing-masing sepertiga kubus. Untuk limas apa pun, menumpuk lempeng tipis yang makin tipis memberi tepat sepertiga alas kali tinggi.',
      ),
    },
    {
      q: L('How do you find the surface area of a square pyramid?', 'Bagaimana mencari luas permukaan limas persegi?'),
      a: L(
        'Add the area of the square base to the four triangles. Each triangle has the base side as its base and the slant height as its height, so the four together are half the perimeter times the slant height.',
        'Jumlahkan luas alas persegi dengan empat segitiga. Setiap segitiga beralas sisi alas dan bertinggi tinggi sisi tegak, sehingga keempatnya bersama adalah setengah keliling kali tinggi sisi tegak.',
      ),
    },
    {
      q: L('What is the difference between the height and the slant height of a pyramid?', 'Apa beda tinggi limas dan tinggi sisi tegak?'),
      a: L(
        'The height is the straight vertical distance from the apex to the base. The slant height runs along a lateral face from the middle of a base edge to the apex, and it is always longer because it is the hypotenuse of a right triangle.',
        'Tinggi limas adalah jarak tegak lurus dari puncak ke alas. Tinggi sisi tegak berjalan di sepanjang sisi tegak dari tengah rusuk alas ke puncak, dan selalu lebih panjang karena merupakan sisi miring segitiga siku-siku.',
      ),
    },
    {
      q: L('How many faces, edges and vertices does a pyramid have?', 'Berapa sisi, rusuk, dan titik sudut limas?'),
      a: L(
        'A pyramid on a base with n sides has n plus 1 faces, 2n edges and n plus 1 vertices. A square pyramid has 5 faces, 8 edges and 5 vertices.',
        'Limas yang alasnya bersisi n memiliki n tambah 1 sisi, 2n rusuk, dan n tambah 1 titik sudut. Limas persegi memiliki 5 sisi, 8 rusuk, dan 5 titik sudut.',
      ),
    },
    {
      q: L('What is a frustum of a pyramid?', 'Apa itu limas terpancung?'),
      a: L(
        'It is a pyramid with its top cut off by a plane parallel to the base. Its volume is the height over three times the sum of the two areas and the square root of their product, a rule already used in Egypt about 1850 BCE.',
        'Limas terpancung adalah limas yang puncaknya dipotong oleh bidang sejajar alas. Volumenya tinggi dibagi tiga dikali jumlah kedua luas dan akar hasil kali keduanya, aturan yang sudah dipakai di Mesir sekitar 1850 SM.',
      ),
    },
    {
      q: L('How big is the Great Pyramid of Giza?', 'Seberapa besar Piramida Agung Giza?'),
      a: L(
        'As built it had a square base of about 230 meters on a side and a height of about 146.6 meters, a volume of about 2.6 million cubic meters. Its faces rise at about 52 degrees, a slope of five and a half palms per cubit.',
        'Saat dibangun alasnya persegi dengan sisi sekitar 230 meter dan tingginya sekitar 146,6 meter, dengan volume sekitar 2,6 juta meter kubik. Sisinya naik dengan kemiringan sekitar 52 derajat, lima setengah telapak per hasta.',
      ),
    },
  ],

  references: [
    { title: 'The Elements, Book XII', author: 'Euclid (trans. T. L. Heath)', year: 1908, source: 'Cambridge University Press' },
    { title: 'Mathematics in Ancient Egypt: A Contextual History', author: 'Annette Imhausen', year: 2016, source: 'Princeton University Press' },
    { title: 'Über den Rauminhalt', author: 'Max Dehn', year: 1901, source: 'Mathematische Annalen 55' },
    { title: 'The Nine Chapters on the Mathematical Art: Companion and Commentary', author: 'Kangshen Shen, John N. Crossley, Anthony W.-C. Lun', year: 1999, source: 'Oxford University Press' },
  ],

  related: ['prism', 'cube', 'cuboid', 'pythagorean-theorem'],
}
