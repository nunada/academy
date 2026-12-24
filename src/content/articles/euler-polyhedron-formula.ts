import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './euler-polyhedron-formula.meta'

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
    T`**Euler’s polyhedron formula says that for every solid with flat faces and no holes, the number of vertices minus the number of edges plus the number of faces is always $2$: $V-E+F=2$.** A cube has $8-12+6=2$ and a soccer ball $60-90+32=2$. The formula explains why there are only five Platonic solids and why every soccer ball has exactly $12$ pentagons.`,
    T`**Rumus Euler polihedron menyatakan bahwa untuk setiap bangun ruang bersisi datar yang tidak berlubang, banyak titik sudut dikurangi banyak rusuk ditambah banyak sisi selalu sama dengan $2$: $V-E+F=2$.** Kubus memiliki $8-12+6=2$ dan bola sepak $60-90+32=2$. Rumus ini menjelaskan mengapa hanya ada lima bangun Platonik dan mengapa setiap bola sepak memiliki tepat $12$ segi lima.`,
  ),

  keyPoints: [
    L(
      T`$V-E+F=2$ holds for every polyhedron without holes, whatever its shape: cube, pyramid, prism or soccer ball.`,
      T`$V-E+F=2$ berlaku untuk setiap polihedron tanpa lubang, apa pun bentuknya: kubus, limas, prisma, atau bola sepak.`,
    ),
    L(
      T`Knowing two of the counts gives the third: a solid with $10$ faces and $24$ edges has $16$ vertices.`,
      T`Dua banyak yang diketahui memberi yang ketiga: bangun dengan $10$ sisi dan $24$ rusuk memiliki $16$ titik sudut.`,
    ),
    L(
      T`The proof flattens the solid into a network and takes it apart one triangle at a time; $V-E+F$ never changes.`,
      T`Buktinya meratakan bangun menjadi jaringan lalu membongkarnya satu segitiga demi satu segitiga; $V-E+F$ tidak pernah berubah.`,
    ),
    L(
      T`The angles at a corner must add up to less than $360^\circ$, which leaves exactly five regular solids.`,
      T`Sudut-sudut di satu titik sudut harus berjumlah kurang dari $360^\circ$, sehingga tersisa tepat lima bangun beraturan.`,
    ),
    L(
      T`A ball of pentagons and hexagons with three faces at every corner always has $12$ pentagons, and the angle defects of any solid add up to $720^\circ$.`,
      T`Bola dari segi lima dan segi enam dengan tiga sisi di setiap titik sudut selalu memiliki $12$ segi lima, dan defek sudut bangun apa pun berjumlah $720^\circ$.`,
    ),
    L(
      T`A solid with one hole has $V-E+F=0$; a flat network drawn without crossings has $V-E+F=2$ when the outside counts as a region.`,
      T`Bangun dengan satu lubang memiliki $V-E+F=0$; jaringan datar yang digambar tanpa perpotongan memiliki $V-E+F=2$ bila daerah luar ikut dihitung.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- what */
    {
      id: 'what-is-eulers-formula',
      heading: L('What is Euler’s polyhedron formula?', 'Apa itu rumus Euler polihedron?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**For a polyhedron, a solid bounded by flat polygons, with $V$ vertices (corners), $E$ edges and $F$ faces, Euler’s formula is**
$$V-E+F=2,$$
**true for every polyhedron without holes, however many faces it has and however they are shaped.** Indonesian school books write the same fact as $S+T=R+2$, with sisi (faces), titik sudut (vertices) and rusuk (edges).

| Solid | $V$ | $E$ | $F$ | $V-E+F$ |
|---|---|---|---|---|
| tetrahedron | $4$ | $6$ | $4$ | $2$ |
| cube | $8$ | $12$ | $6$ | $2$ |
| octahedron | $6$ | $12$ | $8$ | $2$ |
| dodecahedron | $20$ | $30$ | $12$ | $2$ |
| icosahedron | $12$ | $30$ | $20$ | $2$ |
| square pyramid | $5$ | $8$ | $5$ | $2$ |
| pentagonal prism | $10$ | $15$ | $7$ | $2$ |
| soccer ball | $60$ | $90$ | $32$ | $2$ |

The [cube](article:cube#what-is-a-cube) was the first check, and every [prism](article:prism#faces-edges-diagonals) and pyramid passes too. A cylinder, a cone or a [sphere](article:sphere#what-is-a-sphere) is not a polyhedron, because its faces are curved, so the formula does not apply to them as it stands.

**Why it is surprising.** The three counts can be almost anything: a polyhedron can have $4$ faces or $4000$. Yet one combination of them never moves. Turn the solids below, count for yourself, and look at the picture frame, the one solid in the list with a hole through it.`,
            T`**Untuk polihedron, yaitu bangun ruang yang dibatasi oleh segi banyak datar, dengan $V$ titik sudut, $E$ rusuk, dan $F$ sisi, rumus Euler adalah**
$$V-E+F=2,$$
**berlaku untuk setiap polihedron tanpa lubang, berapa pun banyak sisinya dan bagaimanapun bentuknya.** Buku sekolah di Indonesia menulis fakta yang sama sebagai $S+T=R+2$, dengan sisi ($F$), titik sudut ($V$), dan rusuk ($E$).

| Bangun | $V$ | $E$ | $F$ | $V-E+F$ |
|---|---|---|---|---|
| tetrahedron | $4$ | $6$ | $4$ | $2$ |
| kubus | $8$ | $12$ | $6$ | $2$ |
| oktahedron | $6$ | $12$ | $8$ | $2$ |
| dodekahedron | $20$ | $30$ | $12$ | $2$ |
| ikosahedron | $12$ | $30$ | $20$ | $2$ |
| limas persegi | $5$ | $8$ | $5$ | $2$ |
| prisma segi lima | $10$ | $15$ | $7$ | $2$ |
| bola sepak | $60$ | $90$ | $32$ | $2$ |

[Kubus](article:cube#what-is-a-cube) adalah pemeriksaan pertama, dan setiap [prisma](article:prism#faces-edges-diagonals) dan limas juga lolos. Tabung, kerucut, atau [bola](article:sphere#what-is-a-sphere) bukan polihedron, karena sisinya lengkung, sehingga rumus ini tidak berlaku begitu saja untuk bangun-bangun itu.

**Mengapa mengejutkan.** Ketiga banyak itu bisa hampir berapa saja: polihedron dapat memiliki $4$ sisi atau $4000$. Namun satu gabungan dari ketiganya tidak pernah bergeser. Putar bangun-bangun di bawah, hitung sendiri, dan perhatikan bingkai foto, satu-satunya bangun dalam daftar yang berlubang tembus.`,
          ),
        },
        { kind: 'widget', name: 'eusolid' },
      ],
    },

    /* ----------------------------------------------------------------------------- counting */
    {
      id: 'counting',
      heading: L('How do you find the number of edges, faces and vertices of a polyhedron?', 'Bagaimana mencari banyak rusuk, sisi, dan titik sudut polihedron?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Count the edges through the faces: add up the sides of all the faces and halve the total, because every edge borders exactly two faces. Count the vertices the same way when the same number of faces meets at every corner. Then use $V-E+F=2$ to check, or to find a count you do not know.**

**Example 1, the soccer ball.** It has $12$ pentagons and $20$ hexagons, so $F=32$. The sides add up to $12\cdot5+20\cdot6=180$, so $E=\frac{180}{2}=90$. Three faces meet at every corner, so $V=\frac{180}{3}=60$, and $60-90+32=2$.

**Example 2, a missing count.** A polyhedron has $10$ faces and $24$ edges. Then $V=2+E-F=2+24-10=16$.

**Families.** On a base with $n$ sides:
- a prism has $2n$ vertices, $3n$ edges and $n+2$ faces;
- a pyramid has $n+1$ vertices, $2n$ edges and $n+1$ faces;
- a bipyramid, two pyramids base to base, has $n+2$, $3n$ and $2n$;
- an antiprism, two $n$-gons joined by a band of triangles, has $2n$, $4n$ and $2n+2$.

**Which polyhedra can exist.** Euler’s formula is not enough. Every face has at least three edges and every edge borders two faces, so $2E\ge3F$; every corner has at least three edges, so $2E\ge3V$. In 1906 Ernst Steinitz proved that these conditions are also sufficient: a convex polyhedron with $V$, $E$ and $F$ exists exactly when $V-E+F=2$, $2E\ge3F$ and $2E\ge3V$. So no polyhedron has $7$ edges: $V=4$, $E=7$, $F=5$ obeys Euler, but $2\cdot7=14<15=3\cdot5$. Every other number of edges from $6$ on does occur: a pyramid on an $n$-gon has $2n$ edges, and cutting one corner off its base adds $3$, which gives $2n+3$.`,
            T`**Hitung rusuk melalui sisi: jumlahkan banyak sisi semua bidang sisinya lalu bagi dua, karena setiap rusuk membatasi tepat dua sisi. Hitung titik sudut dengan cara yang sama bila banyak sisi yang bertemu di setiap titik sudut sama. Lalu pakai $V-E+F=2$ untuk memeriksa, atau untuk mencari banyak yang belum diketahui.**

**Contoh 1, bola sepak.** Bola sepak memiliki $12$ segi lima dan $20$ segi enam, sehingga $F=32$. Banyak sisi bidangnya berjumlah $12\cdot5+20\cdot6=180$, sehingga $E=\frac{180}{2}=90$. Tiga sisi bertemu di setiap titik sudut, sehingga $V=\frac{180}{3}=60$, dan $60-90+32=2$.

**Contoh 2, banyak yang hilang.** Sebuah polihedron memiliki $10$ sisi dan $24$ rusuk. Maka $V=2+E-F=2+24-10=16$.

**Keluarga bangun.** Pada alas bersisi $n$:
- prisma memiliki $2n$ titik sudut, $3n$ rusuk, dan $n+2$ sisi;
- limas memiliki $n+1$ titik sudut, $2n$ rusuk, dan $n+1$ sisi;
- limas ganda, dua limas yang alasnya ditempelkan, memiliki $n+2$, $3n$, dan $2n$;
- antiprisma, dua segi-$n$ yang dihubungkan pita segitiga, memiliki $2n$, $4n$, dan $2n+2$.

**Polihedron mana yang mungkin ada.** Rumus Euler saja belum cukup. Setiap sisi memiliki sedikitnya tiga rusuk dan setiap rusuk membatasi dua sisi, sehingga $2E\ge3F$; setiap titik sudut memiliki sedikitnya tiga rusuk, sehingga $2E\ge3V$. Pada 1906 Ernst Steinitz membuktikan bahwa syarat-syarat ini juga cukup: polihedron konveks dengan $V$, $E$, dan $F$ ada tepat ketika $V-E+F=2$, $2E\ge3F$, dan $2E\ge3V$. Jadi tidak ada polihedron dengan $7$ rusuk: $V=4$, $E=7$, $F=5$ memenuhi rumus Euler, tetapi $2\cdot7=14<15=3\cdot5$. Setiap banyak rusuk lain mulai dari $6$ memang ada: limas pada segi-$n$ memiliki $2n$ rusuk, dan memotong satu titik sudut alasnya menambah $3$, sehingga menjadi $2n+3$.`,
          ),
        },
        { kind: 'widget', name: 'eufind' },
      ],
    },

    /* ----------------------------------------------------------------------------- proof */
    {
      id: 'proof',
      heading: L('Why is V − E + F always 2?', 'Mengapa V − E + F selalu 2?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Take one face out and stretch the rest of the solid flat, so that $V-E+F$ drops to $1$; then cut every region into triangles and remove them from the outside one at a time. No step changes $V-E+F$, and at the end one triangle is left with $3-3+1=1$. Putting the missing face back gives $2$.** This is the proof of the Euler formula that Augustin Cauchy gave in 1813.

1. **Flatten.** Remove one face and stretch the solid, as if it were made of rubber, until it lies flat. The removed face becomes the outline and every other face a region inside it; nothing crosses. This flat picture is called a Schlegel diagram. One face is gone, so $V-E+F=1$.
2. **Cut into triangles.** A diagonal across a region adds one edge and one region: $V-E+F$ stays the same.
3. **Take triangles away.** A triangle with one edge on the outline loses that edge: one edge and one region fewer. A triangle with two outer edges goes with the corner between them: one vertex, two edges and one region fewer. Either way $V-E+F$ stays the same.
4. **The end.** One triangle is left: $3-3+1=1$. So the flattened network had $1$ from the start, and the solid has $1+1=2$.

**Example 3, the cube.** Flattened, it has $8-12+5=1$. Five diagonals cut its five regions into $10$ triangles, giving $8-17+10=1$, and nine removals take it down to one triangle. Step through it below.

The rubber stretch is where the "no holes" condition is used: a picture frame cannot be flattened into one piece inside an outline.`,
            T`**Ambil satu sisi dan regangkan sisa bangun hingga datar, sehingga $V-E+F$ turun menjadi $1$; lalu belah setiap daerah menjadi segitiga dan buang segitiga-segitiga itu dari tepi satu per satu. Tidak ada langkah yang mengubah $V-E+F$, dan pada akhirnya tersisa satu segitiga dengan $3-3+1=1$. Mengembalikan sisi yang hilang memberi $2$.** Inilah bukti rumus Euler yang diberikan Augustin Cauchy pada 1813.

1. **Ratakan.** Ambil satu sisi dan regangkan bangunnya, seolah terbuat dari karet, sampai terbaring datar. Sisi yang diambil menjadi garis tepi dan setiap sisi lain menjadi daerah di dalamnya; tidak ada yang berpotongan. Gambar datar ini disebut diagram Schlegel. Satu sisi hilang, sehingga $V-E+F=1$.
2. **Belah menjadi segitiga.** Diagonal yang melintasi satu daerah menambah satu rusuk dan satu daerah: $V-E+F$ tetap.
3. **Buang segitiga.** Segitiga dengan satu rusuk di garis tepi kehilangan rusuk itu: satu rusuk dan satu daerah berkurang. Segitiga dengan dua rusuk luar dibuang bersama titik sudut di antaranya: satu titik sudut, dua rusuk, dan satu daerah berkurang. Keduanya membuat $V-E+F$ tetap.
4. **Akhirnya.** Tersisa satu segitiga: $3-3+1=1$. Jadi jaringan yang diratakan itu sejak awal bernilai $1$, dan bangunnya $1+1=2$.

**Contoh 3, kubus.** Setelah diratakan, kubus memiliki $8-12+5=1$. Lima diagonal membelah kelima daerahnya menjadi $10$ segitiga, menjadi $8-17+10=1$, dan sembilan kali pembuangan menyisakan satu segitiga. Ikuti langkah-langkahnya di bawah.

Peregangan karet itulah tempat syarat "tanpa lubang" dipakai: bingkai foto tidak dapat diratakan menjadi satu bagian di dalam garis tepi.`,
          ),
        },
        { kind: 'widget', name: 'euproof' },
      ],
    },

    /* ----------------------------------------------------------------------------- Platonic */
    {
      id: 'platonic-solids',
      heading: L('Why are there only five Platonic solids?', 'Mengapa hanya ada lima bangun Platonik?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A Platonic solid has identical regular faces with the same number meeting at every corner. At least three faces meet at a corner and their angles must add up to less than $360^\circ$, or the corner would lie flat. Only five choices pass: three, four or five triangles, three squares, or three pentagons.**

A regular polygon with $p$ sides has angles of $180^\circ-\frac{360^\circ}{p}$ ([polygon angles](article:angles#polygon-angles)): $60^\circ$, $90^\circ$, $108^\circ$, $120^\circ$ for $p=3,4,5,6$.
- three triangles, $180^\circ$: the tetrahedron; four, $240^\circ$: the octahedron; five, $300^\circ$: the icosahedron; six, $360^\circ$: flat;
- three squares, $270^\circ$: the cube; four, $360^\circ$: flat;
- three pentagons, $324^\circ$: the dodecahedron; four, $432^\circ$: too much;
- three hexagons, $360^\circ$: flat, the honeycomb.

**Euler gives the counts.** With $p$ sides on each face and $q$ faces at each corner, counting sides gives $pF=2E$ and counting corners $qV=2E$. Put $V=\frac{2E}{q}$ and $F=\frac{2E}{p}$ into $V-E+F=2$:
$$E=\frac{2pq}{2p+2q-pq}.$$
For three pentagons at a corner, $E=\frac{30}{1}=30$, so $V=20$ and $F=12$, the dodecahedron.

**Pairs.** The cube and the octahedron swap $V$ and $F$, as do the dodecahedron and the icosahedron: put a point in the middle of every face and join neighbors, and one solid becomes the other. The tetrahedron is its own partner; it is the triangular [pyramid](article:pyramid#tetrahedron).`,
            T`**Bangun Platonik memiliki sisi-sisi beraturan yang identik dengan banyak sisi yang sama bertemu di setiap titik sudut. Sedikitnya tiga sisi bertemu di satu titik sudut dan sudut-sudutnya harus berjumlah kurang dari $360^\circ$, sebab kalau tidak titik sudut itu menjadi rata. Hanya lima pilihan yang lolos: tiga, empat, atau lima segitiga, tiga persegi, atau tiga segi lima.**

Segi banyak beraturan dengan $p$ sisi memiliki sudut $180^\circ-\frac{360^\circ}{p}$ ([sudut segi banyak](article:angles#polygon-angles)): $60^\circ$, $90^\circ$, $108^\circ$, $120^\circ$ untuk $p=3,4,5,6$.
- tiga segitiga, $180^\circ$: tetrahedron; empat, $240^\circ$: oktahedron; lima, $300^\circ$: ikosahedron; enam, $360^\circ$: rata;
- tiga persegi, $270^\circ$: kubus; empat, $360^\circ$: rata;
- tiga segi lima, $324^\circ$: dodekahedron; empat, $432^\circ$: terlalu besar;
- tiga segi enam, $360^\circ$: rata, seperti sarang lebah.

**Euler memberi banyaknya.** Dengan $p$ sisi pada setiap bidang dan $q$ bidang di setiap titik sudut, menghitung sisi bidang memberi $pF=2E$ dan menghitung titik sudut memberi $qV=2E$. Masukkan $V=\frac{2E}{q}$ dan $F=\frac{2E}{p}$ ke $V-E+F=2$:
$$E=\frac{2pq}{2p+2q-pq}.$$
Untuk tiga segi lima di satu titik sudut, $E=\frac{30}{1}=30$, sehingga $V=20$ dan $F=12$, yaitu dodekahedron.

**Pasangan.** Kubus dan oktahedron saling bertukar $V$ dan $F$, begitu pula dodekahedron dan ikosahedron: letakkan satu titik di tengah setiap sisi dan hubungkan yang bertetangga, maka bangun yang satu menjadi yang lain. Tetrahedron berpasangan dengan dirinya sendiri; tetrahedron adalah [limas](article:pyramid#tetrahedron) segitiga.`,
          ),
        },
        { kind: 'widget', name: 'euplatonic' },
      ],
    },

    /* ----------------------------------------------------------------------------- soccer ball */
    {
      id: 'soccer-ball',
      heading: L('Why does a soccer ball have exactly 12 pentagons?', 'Mengapa bola sepak memiliki tepat 12 segi lima?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Any ball sewn from pentagons and hexagons with three panels at every corner has exactly $12$ pentagons, whatever the number of hexagons, because Euler’s formula leaves no other choice.**

With $P$ pentagons and $H$ hexagons, the sides add up to $5P+6H$, so
$$F=P+H,\quad E=\frac{5P+6H}{2},\quad V=\frac{5P+6H}{3}.$$
Then $V-E+F=\frac{P}{6}$, and $\frac P6=2$ gives $P=12$. The hexagons cancel out.

**Cutting corners.** The classic ball is the truncated icosahedron: cut all $12$ corners off an icosahedron, a third of the way along each edge. Each corner has $5$ edges, so each cut adds $4$ vertices, $5$ edges and $1$ face: $V=12+48=60$, $E=30+60=90$, $F=20+12=32$. Cutting a single corner of a cube gives $10-15+7=2$; cutting all eight gives $24$ vertices, $36$ edges and $14$ faces. A cut never changes $V-E+F$, because it adds $d-1$ vertices, $d$ edges and one face.

**Molecules.** Carbon atoms can form exactly this ball: the molecule C60, found in 1985, has an atom at each of the $60$ corners. The larger C70 has $12$ pentagons too, with $25$ hexagons, $70$ corners and $105$ edges.`,
            T`**Setiap bola yang dijahit dari segi lima dan segi enam dengan tiga panel di setiap titik sudut memiliki tepat $12$ segi lima, berapa pun banyak segi enamnya, karena rumus Euler tidak memberi pilihan lain.**

Dengan $P$ segi lima dan $H$ segi enam, banyak sisi bidangnya berjumlah $5P+6H$, sehingga
$$F=P+H,\quad E=\frac{5P+6H}{2},\quad V=\frac{5P+6H}{3}.$$
Maka $V-E+F=\frac{P}{6}$, dan $\frac P6=2$ memberi $P=12$. Segi enamnya saling menghapus.

**Memotong titik sudut.** Bola yang klasik adalah ikosahedron terpancung (truncated icosahedron): potong kedua belas titik sudut ikosahedron, sepertiga jalan sepanjang setiap rusuk. Setiap titik sudut memiliki $5$ rusuk, sehingga setiap potongan menambah $4$ titik sudut, $5$ rusuk, dan $1$ sisi: $V=12+48=60$, $E=30+60=90$, $F=20+12=32$. Memotong satu titik sudut kubus memberi $10-15+7=2$; memotong kedelapannya memberi $24$ titik sudut, $36$ rusuk, dan $14$ sisi. Potongan tidak pernah mengubah $V-E+F$, karena menambah $d-1$ titik sudut, $d$ rusuk, dan satu sisi.

**Molekul.** Atom karbon dapat membentuk bola yang persis seperti ini: molekul C60, yang ditemukan pada 1985, memiliki satu atom di setiap $60$ titik sudutnya. C70 yang lebih besar juga memiliki $12$ segi lima, dengan $25$ segi enam, $70$ titik sudut, dan $105$ rusuk.`,
          ),
        },
        { kind: 'widget', name: 'eucut' },
      ],
    },

    /* ----------------------------------------------------------------------------- angle defect */
    {
      id: 'angle-defect',
      heading: L('What is the angle defect, and why do the defects add up to 720 degrees?', 'Apa itu defek sudut, dan mengapa jumlahnya 720 derajat?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The angle defect of a corner is what its face angles fall short of $360^\circ$. René Descartes found, about 1630, that the defects of all the corners of a polyhedron without holes add up to $720^\circ$, and this is Euler’s formula in another form.**

**Example 4.** At a corner of a cube three right angles meet, $270^\circ$, so the defect is $90^\circ$, and $8\cdot90^\circ=720^\circ$. The tetrahedron has $4\cdot180^\circ$, the icosahedron $12\cdot60^\circ$, the dodecahedron $20\cdot36^\circ$. At a corner of a soccer ball one pentagon and two hexagons meet, $108^\circ+120^\circ+120^\circ=348^\circ$, so the defect is $12^\circ$, and $60\cdot12^\circ=720^\circ$.

**Why.** A face with $n$ sides has angles adding up to $(n-2)\cdot180^\circ$. Over all the faces, the sides add up to $2E$, so all the face angles together are $(2E-2F)\cdot180^\circ$. The defects are $360^\circ$ for each corner minus all of that:
$$360^\circ V-360^\circ E+360^\circ F=360^\circ\,(V-E+F),$$
which is $720^\circ$ exactly when $V-E+F=2$. The defect is the corner’s share of the bending, and a closed surface without holes always bends a full $720^\circ$; the [sphere](article:sphere#what-is-a-sphere) spreads it evenly over its whole surface instead of gathering it at corners.`,
            T`**Defek sudut sebuah titik sudut adalah kekurangan jumlah sudut-sudut sisinya dari $360^\circ$. René Descartes menemukan, sekitar 1630, bahwa defek semua titik sudut polihedron tanpa lubang berjumlah $720^\circ$, dan inilah rumus Euler dalam bentuk lain.**

**Contoh 4.** Di titik sudut kubus bertemu tiga sudut siku-siku, $270^\circ$, sehingga defeknya $90^\circ$, dan $8\cdot90^\circ=720^\circ$. Tetrahedron memiliki $4\cdot180^\circ$, ikosahedron $12\cdot60^\circ$, dodekahedron $20\cdot36^\circ$. Di titik sudut bola sepak bertemu satu segi lima dan dua segi enam, $108^\circ+120^\circ+120^\circ=348^\circ$, sehingga defeknya $12^\circ$, dan $60\cdot12^\circ=720^\circ$.

**Mengapa.** Sisi dengan $n$ rusuk memiliki sudut-sudut yang berjumlah $(n-2)\cdot180^\circ$. Pada semua sisi, banyak rusuk sisinya berjumlah $2E$, sehingga semua sudut sisi bersama-sama adalah $(2E-2F)\cdot180^\circ$. Jumlah defek adalah $360^\circ$ untuk setiap titik sudut dikurangi semua itu:
$$360^\circ V-360^\circ E+360^\circ F=360^\circ\,(V-E+F),$$
yang bernilai $720^\circ$ tepat ketika $V-E+F=2$. Defek adalah bagian lengkungan di titik sudut itu, dan permukaan tertutup tanpa lubang selalu melengkung sebesar $720^\circ$; [bola](article:sphere#what-is-a-sphere) menyebarkannya merata ke seluruh permukaan alih-alih mengumpulkannya di titik sudut.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- holes */
    {
      id: 'holes',
      heading: L('Does Euler’s formula work for a polyhedron with a hole?', 'Apakah rumus Euler berlaku untuk polihedron berlubang?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**No: a polyhedron with one hole through it, shaped like a picture frame or a ring (a torus), has $V-E+F=0$, and every further hole takes away $2$ more. The number $V-E+F$, called the Euler characteristic, counts holes, not shapes.**

**Example 5, the picture frame.** A square frame cut from a thick board has $16$ vertices (eight on top, eight below), $32$ edges and $16$ faces (four on top, four below, four outside, four inside the hole): $16-32+16=0$. Its outer corners have a defect of $90^\circ$ and its inner corners $-90^\circ$, so the defects add up to $0$, again $360^\circ$ times the characteristic.

**The general rule.** A surface with $g$ holes has $V-E+F=2-2g$: $2$ for a ball, $0$ for a ring, $-2$ for a figure eight with two holes. Simon Lhuilier pointed out these exceptions in 1813, and they led to topology, the geometry in which a coffee cup and a ring are the same shape, because one can be bent into the other without tearing, and both have $V-E+F=0$.

**Other traps.** Two cubes sharing only a corner count that corner once and give $15-24+12=3$, and a cube with a smaller cube removed from inside has two surfaces, $4$. The formula is for one connected surface.`,
            T`**Tidak: polihedron dengan satu lubang tembus, berbentuk seperti bingkai foto atau cincin (torus), memiliki $V-E+F=0$, dan setiap lubang tambahan mengurangi $2$ lagi. Bilangan $V-E+F$, yang disebut karakteristik Euler, menghitung lubang, bukan bentuk.**

**Contoh 5, bingkai foto.** Bingkai persegi yang dipotong dari papan tebal memiliki $16$ titik sudut (delapan di atas, delapan di bawah), $32$ rusuk, dan $16$ sisi (empat di atas, empat di bawah, empat di luar, empat di dalam lubang): $16-32+16=0$. Titik sudut luarnya memiliki defek $90^\circ$ dan titik sudut dalamnya $-90^\circ$, sehingga jumlah defeknya $0$, lagi-lagi $360^\circ$ kali karakteristiknya.

**Aturan umumnya.** Permukaan dengan $g$ lubang memiliki $V-E+F=2-2g$: $2$ untuk bola, $0$ untuk cincin, $-2$ untuk angka delapan dengan dua lubang. Simon Lhuilier menunjukkan pengecualian ini pada 1813, dan pengecualian itu melahirkan topologi, geometri yang menganggap cangkir kopi dan cincin berbentuk sama, karena yang satu dapat dibengkokkan menjadi yang lain tanpa merobek, dan keduanya memiliki $V-E+F=0$.

**Jebakan lain.** Dua kubus yang hanya berbagi satu titik sudut menghitung titik itu sekali dan memberi $15-24+12=3$, dan kubus yang di dalamnya diambil kubus yang lebih kecil memiliki dua permukaan, $4$. Rumus ini untuk satu permukaan yang tersambung.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- planar graphs */
    {
      id: 'planar-graphs',
      heading: L('How does Euler’s formula work for maps and networks?', 'Bagaimana rumus Euler berlaku untuk peta dan jaringan?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A network of points and lines drawn on paper without crossings, a planar graph, also has $V-E+F=2$ when the region outside counts as a face. From it follows that such a network has at most $3V-6$ lines, which proves that the three utilities problem has no solution.**

**Example 6.** A square with both diagonals drawn, the diagonals crossing at a new point, has $5$ points, $8$ lines and $4$ triangles plus the outside: $5-8+5=2$. A country map works the same way: borders meeting at points, border pieces as lines, countries and the sea as regions.

**At most $3V-6$ lines.** Every region of a simple network is bounded by at least three lines and every line borders two regions, so $2E\ge3F$. Put $F\le\frac{2E}{3}$ into $V-E+F=2$ and $E\le3V-6$. Five points each joined to all the others need $10$ lines, more than $3\cdot5-6=9$, so they cannot be drawn without a crossing.

**The three utilities problem.** Three houses must each be joined to water, power and gas, $9$ lines in all, without crossings. Here a line always joins a house to a utility, so no region is a triangle and every region has at least four lines: $2E\ge4F$, which gives $E\le2V-4=8$. Nine lines are one too many: on a flat sheet it cannot be done. On a coffee cup, with its hole, it can.`,
            T`**Jaringan titik dan garis yang digambar di kertas tanpa perpotongan, yaitu graf planar, juga memiliki $V-E+F=2$ bila daerah di luar ikut dihitung sebagai sisi. Dari situ diperoleh bahwa jaringan seperti itu memiliki paling banyak $3V-6$ garis, yang membuktikan bahwa masalah tiga utilitas tidak memiliki penyelesaian.**

**Contoh 6.** Persegi dengan kedua diagonalnya, yang berpotongan di satu titik baru, memiliki $5$ titik, $8$ garis, dan $4$ segitiga ditambah daerah luar: $5-8+5=2$. Peta negara pun sama: perbatasan bertemu di titik-titik, potongan perbatasan sebagai garis, negara dan laut sebagai daerah.

**Paling banyak $3V-6$ garis.** Setiap daerah dari jaringan sederhana dibatasi sedikitnya tiga garis dan setiap garis membatasi dua daerah, sehingga $2E\ge3F$. Masukkan $F\le\frac{2E}{3}$ ke $V-E+F=2$ dan diperoleh $E\le3V-6$. Lima titik yang masing-masing dihubungkan ke semua yang lain memerlukan $10$ garis, lebih dari $3\cdot5-6=9$, sehingga tidak dapat digambar tanpa perpotongan.

**Masalah tiga utilitas.** Tiga rumah masing-masing harus dihubungkan ke air, listrik, dan gas, seluruhnya $9$ garis, tanpa perpotongan. Di sini sebuah garis selalu menghubungkan rumah dengan utilitas, sehingga tidak ada daerah yang berupa segitiga dan setiap daerah memiliki sedikitnya empat garis: $2E\ge4F$, yang memberi $E\le2V-4=8$. Sembilan garis berlebih satu: di lembar datar hal ini tidak mungkin. Di cangkir kopi, dengan lubangnya, hal ini bisa.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- code */
    {
      id: 'euler-in-code',
      heading: L('How do you check Euler’s formula in a program?', 'Bagaimana memeriksa rumus Euler dalam program?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Store a solid as its list of faces, each face a list of corners; the vertices are the distinct corners, the faces are the list, and the edges are the distinct pairs of neighbors around each face, kept in a set so that each counts once.** The Python below counts a cube, lists the five Platonic solids from the angle rule, and counts the soccer ball. The JavaScript prints four families of solids and the edge limits of flat networks, and the C++ adds up the angle defects.`,
            T`**Simpan bangun sebagai daftar sisinya, setiap sisi berupa daftar titik sudut; titik sudutnya adalah titik-titik yang berbeda, sisinya adalah daftar itu, dan rusuknya adalah pasangan tetangga yang berbeda di sekeliling setiap sisi, disimpan dalam set agar masing-masing dihitung sekali.** Python di bawah menghitung kubus, mendaftar kelima bangun Platonik dari aturan sudut, dan menghitung bola sepak. JavaScript mencetak empat keluarga bangun dan batas rusuk jaringan datar, dan C++ menjumlahkan defek sudut.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('Python: count a solid, find the Platonic solids, count a soccer ball', 'Python: menghitung bangun, mencari bangun Platonik, menghitung bola sepak'),
          code: `def count(faces):
    """V, E, F of a solid given as a list of faces, each a string of corner names."""
    corners = {c for f in faces for c in f}
    edges = {frozenset((f[i], f[(i + 1) % len(f)])) for f in faces for i in range(len(f))}
    return len(corners), len(edges), len(faces)


cube = ['ABCD', 'EFGH', 'ABFE', 'BCGF', 'CDHG', 'DAEH']
V, E, F = count(cube)
print(V, E, F, V - E + F)

# q regular p-gons at each corner: a solid when the angles add up to less than 360 degrees
for p in range(3, 7):
    for q in range(3, 7):
        if q * (180 - 360 / p) < 360:
            E = 2 * p * q // (2 * p + 2 * q - p * q)
            print(p, q, 2 * E // q, E, 2 * E // p)

# a ball of 12 pentagons and 20 hexagons, three faces at every corner
P, H = 12, 20
sides = 5 * P + 6 * H
print(sides // 3, sides // 2, P + H)

# 8 12 6 2
# 3 3 4 6 4
# 3 4 6 12 8
# 3 5 12 30 20
# 4 3 8 12 6
# 5 3 20 30 12
# 60 90 32`,
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('JavaScript: families of solids, and networks without crossings', 'JavaScript: keluarga bangun, dan jaringan tanpa perpotongan'),
          code: `// vertices, edges and faces of four families of solids on a base with n sides
const families = {
  prism: (n) => [2 * n, 3 * n, n + 2],
  pyramid: (n) => [n + 1, 2 * n, n + 1],
  bipyramid: (n) => [n + 2, 3 * n, 2 * n],
  antiprism: (n) => [2 * n, 4 * n, 2 * n + 2],
}
for (const [name, f] of Object.entries(families)) {
  const [V, E, F] = f(6)
  console.log(name, V, E, F, V - E + F)
}

// a flat network without crossings has at most 3V - 6 lines, or 2V - 4 when no region is a triangle
console.log('five points joined to each other:', 10, 'lines, room for', 3 * 5 - 6)
console.log('three houses and three utilities:', 9, 'lines, room for', 2 * 6 - 4)

// prism 12 18 8 2
// pyramid 7 12 7 2
// bipyramid 8 18 12 2
// antiprism 12 24 14 2
// five points joined to each other: 10 lines, room for 9
// three houses and three utilities: 9 lines, room for 8`,
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('C++', 'C++'),
          code: `#include <cstdio>
using namespace std;

int main() {
  // the five Platonic solids and the angle defect at each corner: the defects always add up to 720 degrees
  for (int p = 3; p <= 6; p++) {
    for (int q = 3; q <= 6; q++) {
      double corner = q * (180.0 - 360.0 / p);
      if (corner >= 360) continue;
      int E = 2 * p * q / (2 * p + 2 * q - p * q);
      int V = 2 * E / q;
      double defect = 360 - corner;
      printf("p=%d q=%d V=%d defect=%.0f total=%.0f\\n", p, q, V, defect, V * defect);
    }
  }
  return 0;
}

/* output:
p=3 q=3 V=4 defect=180 total=720
p=3 q=4 V=6 defect=120 total=720
p=3 q=5 V=12 defect=60 total=720
p=4 q=3 V=8 defect=90 total=720
p=5 q=3 V=20 defect=36 total=720
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('Who discovered Euler’s polyhedron formula?', 'Siapa yang menemukan rumus Euler polihedron?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The Greeks knew the five regular solids, Descartes came close about 1630, Leonhard Euler stated $V-E+F=2$ in 1750, and the long search for a correct proof, with its counterexamples, helped give birth to topology.**
- **Plato, about 360 BCE.** In the Timaeus he matched four of the regular solids with fire, air, water and earth, and the fifth with the cosmos; they are still called Platonic solids.
- **Euclid, about 300 BCE.** The last book of the Elements builds the five solids and proves that there are no others.
- **Kepler, 1596.** In his Mysterium Cosmographicum he nested the five solids between the orbits of the six known planets.
- **Descartes, about 1630.** His notes on the angle defects contain the formula in hidden form; they survived only in a copy made by Leibniz in 1676 and were found in 1860.
- **Euler, 1750.** In a letter to Christian Goldbach he wrote that $V-E+F=2$ holds for all solids, and published it in 1758 with a proof that had a gap.
- **Legendre, 1794, and Cauchy, 1813.** Adrien-Marie Legendre gave the first complete proof, with spherical geometry; Cauchy gave the flattening proof above. In the same year Lhuilier showed the exceptions with holes.
- **Poincaré, 1895.** Henri Poincaré extended the formula to any number of dimensions, a founding result of topology.
- **Lakatos, 1976.** Proofs and Refutations told the story of the formula and its counterexamples as a lesson in how mathematics grows.
- **1985.** Chemists found C60, a molecule shaped like a soccer ball, with Euler’s $12$ pentagons; the discovery won the Nobel Prize in Chemistry in 1996.`,
            T`**Bangsa Yunani sudah mengenal lima bangun beraturan, Descartes nyaris menemukannya sekitar 1630, Leonhard Euler menyatakan $V-E+F=2$ pada 1750, dan pencarian panjang akan bukti yang benar, dengan contoh-contoh penyangkalnya, ikut melahirkan topologi.**
- **Plato, sekitar 360 SM.** Dalam Timaeus ia memasangkan empat bangun beraturan dengan api, udara, air, dan tanah, dan bangun kelima dengan alam semesta; bangun-bangun itu sampai sekarang disebut bangun Platonik.
- **Euclid, sekitar 300 SM.** Buku terakhir Elements membangun kelima bangun itu dan membuktikan bahwa tidak ada yang lain.
- **Kepler, 1596.** Dalam Mysterium Cosmographicum ia menyusun kelima bangun itu bersarang di antara orbit enam planet yang dikenal saat itu.
- **Descartes, sekitar 1630.** Catatannya tentang defek sudut memuat rumus ini dalam bentuk tersembunyi; catatan itu hanya bertahan dalam salinan yang dibuat Leibniz pada 1676 dan ditemukan pada 1860.
- **Euler, 1750.** Dalam surat kepada Christian Goldbach ia menulis bahwa $V-E+F=2$ berlaku untuk semua bangun ruang, lalu menerbitkannya pada 1758 dengan bukti yang masih berlubang.
- **Legendre, 1794, dan Cauchy, 1813.** Adrien-Marie Legendre memberi bukti lengkap pertama, dengan geometri bola; Cauchy memberi bukti perataan di atas. Pada tahun yang sama Lhuilier menunjukkan pengecualian yang berlubang.
- **Poincaré, 1895.** Henri Poincaré memperluas rumus ini ke dimensi berapa pun, hasil yang menjadi dasar topologi.
- **Lakatos, 1976.** Proofs and Refutations menceritakan rumus ini dan contoh-contoh penyangkalnya sebagai pelajaran tentang bagaimana matematika bertumbuh.
- **1985.** Para ahli kimia menemukan C60, molekul berbentuk bola sepak dengan $12$ segi lima Euler; penemuan itu meraih Hadiah Nobel Kimia pada 1996.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What are the common mistakes with Euler’s formula?', 'Apa kesalahan umum pada rumus Euler?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The most common mistakes with Euler’s formula are the eight below, each with the correct statement.**

| Mistake | Correct |
|---|---|
| ❌ $V+E-F=2$ | The edges are subtracted: $V-E+F=2$, or $S+T=R+2$. |
| ❌ Edges counted face by face | Each edge belongs to two faces: add the sides and halve. |
| ❌ A cylinder has $V-E+F=2$ | It is not a polyhedron; its faces are curved. |
| ❌ Any $V$, $E$, $F$ with $V-E+F=2$ is a solid | Also $2E\ge3F$ and $2E\ge3V$; no solid has $7$ edges. |
| ❌ The formula holds for every solid | A solid with one hole has $V-E+F=0$. |
| ❌ There are infinitely many regular solids | Only five: the corner angles must stay below $360^\circ$. |
| ❌ A soccer ball can have $10$ or $14$ pentagons | With three panels at each corner it always has $12$. |
| ❌ The outside of a flat network is not a region | Count it, and $V-E+F=2$. |`,
            T`**Kesalahan paling umum pada rumus Euler adalah delapan hal berikut, masing-masing dengan pernyataan yang benar.**

| Kesalahan | Yang benar |
|---|---|
| ❌ $V+E-F=2$ | Rusuknya dikurangkan: $V-E+F=2$, atau $S+T=R+2$. |
| ❌ Rusuk dihitung per sisi | Setiap rusuk dimiliki dua sisi: jumlahkan lalu bagi dua. |
| ❌ Tabung memiliki $V-E+F=2$ | Tabung bukan polihedron; sisinya lengkung. |
| ❌ Setiap $V$, $E$, $F$ dengan $V-E+F=2$ adalah bangun ruang | Perlu juga $2E\ge3F$ dan $2E\ge3V$; tidak ada bangun dengan $7$ rusuk. |
| ❌ Rumus ini berlaku untuk setiap bangun | Bangun dengan satu lubang memiliki $V-E+F=0$. |
| ❌ Ada tak hingga banyak bangun beraturan | Hanya lima: sudut di titik sudut harus di bawah $360^\circ$. |
| ❌ Bola sepak bisa memiliki $10$ atau $14$ segi lima | Dengan tiga panel di setiap titik sudut selalu $12$. |
| ❌ Daerah luar jaringan datar tidak dihitung | Hitung juga, maka $V-E+F=2$. |`,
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
              L(T`Every polyhedron without holes has $V-E+F=2$.`, T`Setiap polihedron tanpa lubang memiliki $V-E+F=2$.`),
              L(T`A cylinder is a polyhedron.`, T`Tabung adalah polihedron.`),
              L(T`There are exactly five Platonic solids.`, T`Ada tepat lima bangun Platonik.`),
              L(T`Regular hexagons can be the faces of a Platonic solid.`, T`Segi enam beraturan dapat menjadi sisi bangun Platonik.`),
              L(T`A polyhedron with $7$ edges exists.`, T`Ada polihedron dengan $7$ rusuk.`),
              L(T`A picture frame with a hole through it has $V-E+F=0$.`, T`Bingkai foto yang berlubang tembus memiliki $V-E+F=0$.`),
            ],
            answer: [true, false, true, false, false, true],
            explain: L(
              T`A cylinder has curved faces, three hexagons at a corner lie flat at $360^\circ$, and $7$ edges are impossible: $2E\ge3F$ and $2E\ge3V$ allow at most $F=4$ and $V=4$, but Euler needs $V+F=9$. The rest is true.`,
              T`Tabung bersisi lengkung, tiga segi enam di satu titik sudut rata pada $360^\circ$, dan $7$ rusuk mustahil: $2E\ge3F$ dan $2E\ge3V$ membatasi paling banyak $F=4$ dan $V=4$, padahal rumus Euler menuntut $V+F=9$. Sisanya benar.`,
            ),
            hint: L(T`Think of curved faces, of $360^\circ$ at a corner, and of the frame’s hole.`, T`Pikirkan sisi lengkung, $360^\circ$ di satu titik sudut, dan lubang bingkai.`),
          },
        },
        {
          kind: 'activity',
          title: L('The missing vertices', 'Titik sudut yang hilang'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`$V=2+E-F$.`, T`$V=2+E-F$.`), L(T`$2+24-10$.`, T`$2+24-10$.`)],
            explain: L(T`$V=2+24-10=16$.`, T`$V=2+24-10=16$.`),
            prompt: L(T`A polyhedron has $10$ faces and $24$ edges. How many vertices does it have?`, T`Sebuah polihedron memiliki $10$ sisi dan $24$ rusuk. Berapa titik sudutnya?`),
            given: String.raw`V=v`,
            blanks: [{ label: 'V =', answer: 16 }],
          },
        },
        {
          kind: 'activity',
          title: L('The edges of a prism', 'Rusuk prisma'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`Each of the two bases has $8$ edges, and there are $8$ upright edges.`, T`Masing-masing dari kedua alas memiliki $8$ rusuk, dan ada $8$ rusuk tegak.`), L(T`$E=3n$.`, T`$E=3n$.`)],
            explain: L(T`$E=3\cdot8=24$; with $V=16$ and $F=10$, $16-24+10=2$.`, T`$E=3\cdot8=24$; dengan $V=16$ dan $F=10$, $16-24+10=2$.`),
            prompt: L(T`How many edges does a prism on an octagon have?`, T`Berapa rusuk prisma segi delapan?`),
            given: String.raw`E=v`,
            blanks: [{ label: 'E =', answer: 24 }],
          },
        },
        {
          kind: 'activity',
          title: L('The missing faces', 'Sisi yang hilang'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`$F=2-V+E$.`, T`$F=2-V+E$.`), L(T`$2-12+30$.`, T`$2-12+30$.`)],
            explain: L(T`$F=2-12+30=20$: the icosahedron.`, T`$F=2-12+30=20$: ikosahedron.`),
            prompt: L(T`A polyhedron has $12$ vertices and $30$ edges. How many faces does it have?`, T`Sebuah polihedron memiliki $12$ titik sudut dan $30$ rusuk. Berapa sisinya?`),
            given: String.raw`F=v`,
            blanks: [{ label: 'F =', answer: 20 }],
          },
        },
        {
          kind: 'activity',
          title: L('A cube with its corners cut', 'Kubus yang titik sudutnya dipotong'),
          step: {
            kind: 'math',
            id: 'p5',
            hints: [L(T`Each corner of a cube has $3$ edges, so a cut replaces $1$ vertex by $3$.`, T`Setiap titik sudut kubus memiliki $3$ rusuk, sehingga potongan mengganti $1$ titik sudut dengan $3$.`), L(T`$V=8+8\cdot2$.`, T`$V=8+8\cdot2$.`)],
            explain: L(T`$V=8\cdot3=24$, with $E=36$ and $F=14$: $24-36+14=2$.`, T`$V=8\cdot3=24$, dengan $E=36$ dan $F=14$: $24-36+14=2$.`),
            prompt: L(T`All $8$ corners of a cube are cut off, not too deep. How many vertices does the new solid have?`, T`Kedelapan titik sudut kubus dipotong, tidak terlalu dalam. Berapa titik sudut bangun yang baru?`),
            given: String.raw`V=v`,
            blanks: [{ label: 'V =', answer: 24 }],
          },
        },
        {
          kind: 'activity',
          title: L('Pentagons', 'Segi lima'),
          step: {
            kind: 'quiz',
            id: 'p6',
            prompt: L(T`A ball is sewn from pentagons and $30$ hexagons, three panels at every corner. How many pentagons does it have?`, T`Sebuah bola dijahit dari segi lima dan $30$ segi enam, tiga panel di setiap titik sudut. Berapa segi limanya?`),
            options: [L(T`$12$`, T`$12$`), L(T`$30$`, T`$30$`), L(T`$20$`, T`$20$`), L(T`$18$`, T`$18$`)],
            answer: 0,
            explain: L(T`$V-E+F=\frac P6$, so $P=12$ whatever the number of hexagons.`, T`$V-E+F=\frac P6$, sehingga $P=12$ berapa pun banyak segi enamnya.`),
            hint: L(T`The hexagons cancel out of $V-E+F$.`, T`Segi enam saling menghapus dalam $V-E+F$.`),
          },
        },
        {
          kind: 'activity',
          title: L('Angle defects', 'Defek sudut'),
          step: {
            kind: 'quiz',
            id: 'p7',
            prompt: L(T`The angle defects of all the corners of a polyhedron without holes add up to`, T`Defek sudut semua titik sudut polihedron tanpa lubang berjumlah`),
            options: [L(T`$720^\circ$`, T`$720^\circ$`), L(T`$360^\circ$`, T`$360^\circ$`), L(T`$180^\circ$`, T`$180^\circ$`), L(T`it depends on the solid`, T`bergantung pada bangunnya`)],
            answer: 0,
            explain: L(T`The total is $360^\circ\,(V-E+F)=720^\circ$; a cube has $8\cdot90^\circ$.`, T`Jumlahnya $360^\circ\,(V-E+F)=720^\circ$; kubus memiliki $8\cdot90^\circ$.`),
            hint: L(T`Add up the defects of a cube: three right angles meet at each of its $8$ corners.`, T`Jumlahkan defek kubus: tiga sudut siku-siku bertemu di setiap $8$ titik sudutnya.`),
          },
        },
        {
          kind: 'activity',
          title: L('Hexagons', 'Segi enam'),
          step: {
            kind: 'quiz',
            id: 'p8',
            prompt: L(T`Why is there no Platonic solid with regular hexagons as faces?`, T`Mengapa tidak ada bangun Platonik bersisi segi enam beraturan?`),
            options: [
              L(T`Three hexagons at a corner already make $360^\circ$ and lie flat.`, T`Tiga segi enam di satu titik sudut sudah $360^\circ$ dan rata.`),
              L(T`Hexagons have too many sides to be faces.`, T`Segi enam terlalu banyak sisinya untuk menjadi sisi bangun.`),
              L(T`Euler’s formula forbids even numbers of sides.`, T`Rumus Euler melarang banyak sisi yang genap.`),
              L(T`Two hexagons cannot share an edge.`, T`Dua segi enam tidak dapat berbagi rusuk.`),
            ],
            answer: 0,
            explain: L(T`Each angle is $120^\circ$, and three make $360^\circ$: a flat honeycomb, not a corner.`, T`Setiap sudutnya $120^\circ$, dan tiga menjadi $360^\circ$: sarang lebah yang rata, bukan titik sudut.`),
            hint: L(T`A regular hexagon has angles of $120^\circ$.`, T`Segi enam beraturan memiliki sudut $120^\circ$.`),
          },
        },
        {
          kind: 'activity',
          title: L('Three houses', 'Tiga rumah'),
          step: {
            kind: 'quiz',
            id: 'p9',
            prompt: L(T`Can three houses each be joined to water, power and gas on a flat sheet without any lines crossing?`, T`Dapatkah tiga rumah masing-masing dihubungkan ke air, listrik, dan gas di lembar datar tanpa ada garis yang berpotongan?`),
            options: [
              L(T`No: $9$ lines are more than the $2V-4=8$ such a network can have.`, T`Tidak: $9$ garis lebih banyak daripada $2V-4=8$ yang dapat dimiliki jaringan seperti itu.`),
              L(T`Yes, with careful drawing.`, T`Bisa, dengan menggambar secara cermat.`),
              L(T`Yes, because $6-9+5=2$.`, T`Bisa, karena $6-9+5=2$.`),
              L(T`No, because $6$ points are too many.`, T`Tidak, karena $6$ titik terlalu banyak.`),
            ],
            answer: 0,
            explain: L(T`No region can be a triangle, so $2E\ge4F$ and $E\le2V-4=8$, but $9$ lines are needed.`, T`Tidak ada daerah yang berupa segitiga, sehingga $2E\ge4F$ dan $E\le2V-4=8$, padahal diperlukan $9$ garis.`),
            hint: L(T`Every line joins a house to a utility, so a region has at least four lines around it.`, T`Setiap garis menghubungkan rumah dengan utilitas, sehingga satu daerah dikelilingi sedikitnya empat garis.`),
          },
        },
        {
          kind: 'activity',
          title: L('The dodecahedron', 'Dodekahedron'),
          step: {
            kind: 'math',
            id: 'p10',
            hints: [L(T`$E=\frac{2pq}{2p+2q-pq}$ with $p=5$, $q=3$.`, T`$E=\frac{2pq}{2p+2q-pq}$ dengan $p=5$, $q=3$.`), L(T`$\frac{30}{10+6-15}$.`, T`$\frac{30}{10+6-15}$.`)],
            explain: L(T`$E=30$, then $V=\frac{60}{3}=20$ and $F=\frac{60}{5}=12$.`, T`$E=30$, lalu $V=\frac{60}{3}=20$ dan $F=\frac{60}{5}=12$.`),
            prompt: L(T`Three regular pentagons meet at every corner of a solid. How many edges does it have?`, T`Tiga segi lima beraturan bertemu di setiap titik sudut sebuah bangun. Berapa rusuknya?`),
            given: String.raw`E=v`,
            blanks: [{ label: 'E =', answer: 30 }],
          },
        },
      ],
    },

    /* ----------------------------------------------------------------------------- summary */
    {
      id: 'summary',
      heading: L('Summary: Euler’s formula at a glance', 'Ringkasan: rumus Euler sekilas'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`- **The formula:** $V-E+F=2$ for every polyhedron without holes; in Indonesian books $S+T=R+2$.
- **Counting:** edges are half the sides of all faces; two counts give the third; a convex solid needs $2E\ge3F$ and $2E\ge3V$.
- **Proof:** remove a face, flatten, cut into triangles, remove them from the outside; $V-E+F$ stays $1$.
- **Platonic solids:** corner angles below $360^\circ$ leave five; $E=\frac{2pq}{2p+2q-pq}$.
- **Soccer ball:** pentagons and hexagons with three at each corner always mean $12$ pentagons.
- **Angle defects:** they add up to $720^\circ$, which is $360^\circ$ times $V-E+F$.
- **Holes:** $V-E+F=2-2g$ with $g$ holes; a picture frame has $0$.
- **Networks:** a flat network has $V-E+F=2$ with the outside, at most $3V-6$ lines; the three utilities cannot be joined.`,
            T`- **Rumusnya:** $V-E+F=2$ untuk setiap polihedron tanpa lubang; di buku Indonesia $S+T=R+2$.
- **Menghitung:** banyak rusuk adalah setengah dari banyak sisi semua bidang; dua banyak memberi yang ketiga; bangun konveks memerlukan $2E\ge3F$ dan $2E\ge3V$.
- **Bukti:** ambil satu sisi, ratakan, belah menjadi segitiga, buang dari tepi; $V-E+F$ tetap $1$.
- **Bangun Platonik:** sudut di titik sudut di bawah $360^\circ$ menyisakan lima; $E=\frac{2pq}{2p+2q-pq}$.
- **Bola sepak:** segi lima dan segi enam dengan tiga di setiap titik sudut selalu berarti $12$ segi lima.
- **Defek sudut:** jumlahnya $720^\circ$, yaitu $360^\circ$ kali $V-E+F$.
- **Lubang:** $V-E+F=2-2g$ dengan $g$ lubang; bingkai foto bernilai $0$.
- **Jaringan:** jaringan datar memiliki $V-E+F=2$ dengan daerah luar, paling banyak $3V-6$ garis; tiga utilitas tidak dapat dihubungkan.`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Polyhedron', 'Polihedron'), definition: L('A solid bounded by flat polygons, its faces, which meet along straight edges and at corners called vertices.', 'Bangun ruang yang dibatasi oleh segi banyak datar, yaitu sisinya, yang bertemu sepanjang rusuk lurus dan di titik-titik yang disebut titik sudut.') },
    { term: L('Euler characteristic', 'Karakteristik Euler'), definition: L('The number V minus E plus F; it is 2 for every solid without holes and 2 minus 2g for a surface with g holes.', 'Bilangan V dikurangi E ditambah F; nilainya 2 untuk setiap bangun tanpa lubang dan 2 dikurangi 2g untuk permukaan dengan g lubang.') },
    { term: L('Platonic solid', 'Bangun Platonik'), definition: L('A convex solid whose faces are identical regular polygons, with the same number at every corner; there are exactly five.', 'Bangun konveks yang sisinya segi banyak beraturan yang identik, dengan banyak yang sama di setiap titik sudut; ada tepat lima.') },
    { term: L('Angle defect', 'Defek sudut'), definition: L('At a corner of a polyhedron, 360 degrees minus the sum of the face angles meeting there.', 'Di titik sudut polihedron, 360 derajat dikurangi jumlah sudut sisi yang bertemu di sana.') },
    { term: L('Schlegel diagram', 'Diagram Schlegel'), definition: L('A flat drawing of a polyhedron seen through one of its faces, which becomes the outline, with no edges crossing.', 'Gambar datar polihedron yang dilihat melalui salah satu sisinya, yang menjadi garis tepi, tanpa rusuk yang berpotongan.') },
    { term: L('Planar graph', 'Graf planar'), definition: L('A network of points and lines that can be drawn on a flat sheet without any two lines crossing.', 'Jaringan titik dan garis yang dapat digambar di lembar datar tanpa ada dua garis yang berpotongan.') },
    { term: L('Truncation', 'Pemancungan'), definition: L('Cutting the corners off a solid, each corner becoming a new face; the soccer ball is the truncated icosahedron.', 'Memotong titik-titik sudut bangun, setiap titik sudut menjadi sisi baru; bola sepak adalah ikosahedron terpancung.') },
  ],

  howTo: [
    {
      name: L('How to check a solid with Euler’s formula', 'Cara memeriksa bangun ruang dengan rumus Euler'),
      description: L('Count the faces, the edges through the faces and the vertices, then check that V minus E plus F is 2.', 'Hitung sisi, rusuk melalui sisi, dan titik sudut, lalu periksa bahwa V dikurangi E ditambah F sama dengan 2.'),
      steps: [
        { name: L('Count the faces', 'Hitung sisinya'), text: L('Count the faces of each kind, such as the pentagons and the hexagons of a soccer ball.', 'Hitung sisi dari setiap jenis, misalnya segi lima dan segi enam bola sepak.') },
        { name: L('Count the edges', 'Hitung rusuknya'), text: L('Add up the sides of all the faces and halve the total, because every edge borders two faces.', 'Jumlahkan banyak sisi semua bidang lalu bagi dua, karena setiap rusuk membatasi dua sisi.') },
        { name: L('Count the vertices', 'Hitung titik sudutnya'), text: L('Count the corners, or divide the same total by the number of faces at each corner when it is the same everywhere.', 'Hitung titik sudutnya, atau bagi jumlah yang sama dengan banyak sisi di setiap titik sudut bila banyaknya sama di mana-mana.') },
        { name: L('Check the formula', 'Periksa rumusnya'), text: L('V minus E plus F must be 2; a different answer means a counting error or a hole in the solid.', 'V dikurangi E ditambah F harus 2; hasil lain berarti salah hitung atau bangunnya berlubang.') },
      ],
    },
  ],

  faq: [
    {
      q: L('What is Euler’s formula for polyhedra?', 'Apa rumus Euler untuk polihedron?'),
      a: L(
        'For every polyhedron without holes, the number of vertices minus the number of edges plus the number of faces equals 2. A cube has 8 minus 12 plus 6, which is 2.',
        'Untuk setiap polihedron tanpa lubang, banyak titik sudut dikurangi banyak rusuk ditambah banyak sisi sama dengan 2. Kubus memiliki 8 dikurangi 12 ditambah 6, yaitu 2.',
      ),
    },
    {
      q: L('Why are there only five regular solids?', 'Mengapa hanya ada lima bangun beraturan?'),
      a: L(
        'At least three faces meet at a corner, and their angles must add up to less than 360 degrees. Only three, four or five triangles, three squares and three pentagons fit, which gives the five Platonic solids.',
        'Sedikitnya tiga sisi bertemu di satu titik sudut, dan sudut-sudutnya harus berjumlah kurang dari 360 derajat. Hanya tiga, empat, atau lima segitiga, tiga persegi, dan tiga segi lima yang muat, sehingga ada lima bangun Platonik.',
      ),
    },
    {
      q: L('How many pentagons and hexagons does a soccer ball have?', 'Berapa segi lima dan segi enam pada bola sepak?'),
      a: L(
        'The classic ball has 12 pentagons and 20 hexagons, with 60 corners and 90 seams. Euler’s formula forces exactly 12 pentagons on any such ball, whatever the number of hexagons.',
        'Bola klasik memiliki 12 segi lima dan 20 segi enam, dengan 60 titik sudut dan 90 jahitan. Rumus Euler memaksa tepat 12 segi lima pada setiap bola seperti itu, berapa pun banyak segi enamnya.',
      ),
    },
    {
      q: L('Does Euler’s formula work for every solid?', 'Apakah rumus Euler berlaku untuk setiap bangun ruang?'),
      a: L(
        'It works for every polyhedron without holes. A solid with a hole through it, like a picture frame, gives 0, and curved solids such as the cylinder, the cone and the sphere are not polyhedra.',
        'Rumus ini berlaku untuk setiap polihedron tanpa lubang. Bangun yang berlubang tembus, seperti bingkai foto, memberi 0, dan bangun lengkung seperti tabung, kerucut, dan bola bukan polihedron.',
      ),
    },
    {
      q: L('How do you find the number of edges of a polyhedron?', 'Bagaimana mencari banyak rusuk polihedron?'),
      a: L(
        'Add up the number of sides of all the faces and divide by two, since every edge is shared by two faces. Or, if the vertices and faces are known, the edges are V plus F minus 2.',
        'Jumlahkan banyak sisi semua bidang lalu bagi dua, karena setiap rusuk dimiliki dua sisi. Atau, bila titik sudut dan sisinya diketahui, banyak rusuk adalah V ditambah F dikurangi 2.',
      ),
    },
    {
      q: L('Can three houses be connected to three utilities without crossing lines?', 'Dapatkah tiga rumah dihubungkan ke tiga utilitas tanpa garis yang berpotongan?'),
      a: L(
        'Not on a flat sheet. Such a network has no triangles, so Euler’s formula allows at most 8 lines for 6 points, but 9 are needed. On a surface with a hole, such as a coffee cup, it can be done.',
        'Tidak di lembar datar. Jaringan seperti itu tidak memiliki segitiga, sehingga rumus Euler hanya mengizinkan paling banyak 8 garis untuk 6 titik, padahal diperlukan 9. Di permukaan berlubang, seperti cangkir kopi, hal itu bisa.',
      ),
    },
  ],

  references: [
    { title: 'Elementa doctrinae solidorum', author: 'Leonhard Euler', year: 1758, source: 'Novi Commentarii Academiae Scientiarum Petropolitanae 4' },
    { title: 'Euler’s Gem: The Polyhedron Formula and the Birth of Topology', author: 'David S. Richeson', year: 2008, source: 'Princeton University Press' },
    { title: 'Proofs and Refutations: The Logic of Mathematical Discovery', author: 'Imre Lakatos', year: 1976, source: 'Cambridge University Press' },
  ],

  related: ['cube', 'prism', 'pyramid', 'sphere'],
}
