import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './cylinder.meta'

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
    T`**A cylinder is a solid with two equal parallel circles as bases joined by a curved surface. With radius $r$ and height $h$ its volume is $V=\pi r^2h$, its curved (lateral) area is $2\pi rh$, and its whole surface is $2\pi r(r+h)$.** A cylinder with $r=7$ and $h=10$ holds about $1539.4$, or exactly $1540$ when $\pi$ is taken as $\frac{22}{7}$, and its curved side unrolls into a rectangle $2\pi r$ long and $h$ wide.`,
    T`**Tabung adalah bangun ruang dengan dua lingkaran sama yang sejajar sebagai alas dan tutup, dihubungkan oleh permukaan lengkung. Dengan jari-jari $r$ dan tinggi $h$ volumenya $V=\pi r^2h$, luas selimutnya $2\pi rh$, dan luas permukaannya $2\pi r(r+h)$.** Tabung dengan $r=7$ dan $h=10$ bervolume sekitar $1539{,}4$, atau tepat $1540$ jika $\pi$ diambil $\frac{22}{7}$, dan selimutnya terbuka menjadi persegi panjang sepanjang $2\pi r$ dan selebar $h$.`,
  ),

  keyPoints: [
    L(
      T`A cylinder has two circular faces and one curved face, two curved edges and no vertices; it is the limit of prisms whose bases have more and more sides.`,
      T`Tabung memiliki dua sisi lingkaran dan satu sisi lengkung, dua rusuk lengkung, dan tanpa titik sudut; tabung adalah limit prisma yang alasnya bersisi makin banyak.`,
    ),
    L(
      T`Volume is base area times height, $V=\pi r^2h$, for a right and for an oblique cylinder alike; $1000$ cm³ is one liter.`,
      T`Volume adalah luas alas kali tinggi, $V=\pi r^2h$, sama untuk tabung tegak maupun miring; $1000$ cm³ adalah satu liter.`,
    ),
    L(
      T`The curved side unrolls into a rectangle of length $2\pi r$ and width $h$, so the lateral area is $2\pi rh$ and the surface area $2\pi r^2+2\pi rh$; an open cylinder has one circle less.`,
      T`Selimut tabung terbuka menjadi persegi panjang dengan panjang $2\pi r$ dan lebar $h$, sehingga luas selimutnya $2\pi rh$ dan luas permukaannya $2\pi r^2+2\pi rh$; tabung tanpa tutup kurang satu lingkaran.`,
    ),
    L(
      T`A pipe of outer radius $R$ and inner radius $r$ holds $\pi(R^2-r^2)h$ of material.`,
      T`Pipa dengan jari-jari luar $R$ dan jari-jari dalam $r$ memuat bahan sebanyak $\pi(R^2-r^2)h$.`,
    ),
    L(
      T`A cone, a sphere and a cylinder of the same radius and height $2r$ have volumes in the ratio $1:2:3$, and the sphere's surface equals the cylinder's curved side: Archimedes' favorite result.`,
      T`Kerucut, bola, dan tabung dengan jari-jari yang sama dan tinggi $2r$ memiliki volume berbanding $1:2:3$, dan luas bola sama dengan selimut tabung: hasil kesukaan Archimedes.`,
    ),
    L(
      T`A tank lying on its side filled to a quarter of its depth holds only about $19.6\%$ of its volume: the liquid is a circular segment, not a rectangle.`,
      T`Tangki terbaring yang terisi sampai seperempat kedalamannya hanya memuat sekitar $19{,}6\%$ volumenya: cairannya berbentuk tembereng, bukan persegi panjang.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- what */
    {
      id: 'what-is-a-cylinder',
      heading: L('What is a cylinder, and what are its parts?', 'Apa itu tabung, dan apa saja bagiannya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A cylinder (a right circular cylinder, to be exact) is the solid swept out by a rectangle turning about one of its sides, or equally the solid between two equal parallel circles whose centers are joined by a segment at right angles to them.** Cans, pipes, rolls of paper and the columns of a building are cylinders.

**The parts.**
- two **bases**, the bottom and the top, equal circles with radius $r$;
- the **lateral surface**, the curved side between them;
- the **axis**, the segment joining the centers of the bases, and the **height** $h$, its length;
- the **generators** (lines on the side), segments of the lateral surface parallel to the axis, each as long as the height.

**Faces, edges, vertices.** A cylinder has three faces, two flat and one curved, two edges, the circles where they meet, and no vertices. It is not a polyhedron, so Euler's $V-E+F=2$ does not apply to it.

**Right and oblique.** When the axis is at right angles to the bases the cylinder is **right**; when it leans it is **oblique**, and its side is no longer at right angles to the bases. "Cylinder" in school means a right circular cylinder.

**The prism with infinitely many sides.** A [prism](article:prism#towards-the-cylinder) on a regular polygon with more and more sides comes closer and closer to a cylinder, which is why the formulas for the two look alike: base times height for the volume, perimeter times height for the side.`,
            T`**Tabung (tepatnya tabung lingkaran tegak) adalah bangun ruang yang terbentuk oleh persegi panjang yang diputar pada salah satu sisinya, atau sama saja, bangun di antara dua lingkaran sama yang sejajar dan titik pusatnya dihubungkan ruas garis yang tegak lurus terhadap keduanya.** Kaleng, pipa, gulungan kertas, dan tiang bangunan berbentuk tabung.

**Bagian-bagiannya.**
- dua **alas**, alas bawah dan tutup atas, berupa lingkaran sama dengan jari-jari $r$;
- **selimut**, sisi lengkung di antara keduanya;
- **sumbu**, ruas garis yang menghubungkan titik pusat kedua alas, dan **tinggi** $h$, panjangnya;
- **garis pelukis**, ruas garis pada selimut yang sejajar sumbu, masing-masing sepanjang tinggi.

**Sisi, rusuk, titik sudut.** Tabung memiliki tiga sisi, dua datar dan satu lengkung, dua rusuk, yaitu lingkaran tempat keduanya bertemu, dan tidak memiliki titik sudut. Tabung bukan polihedron, sehingga rumus Euler $V-E+F=2$ tidak berlaku untuknya.

**Tegak dan miring.** Jika sumbu tegak lurus alas, tabung itu **tegak**; jika sumbunya condong, tabung itu **miring**, dan selimutnya tidak lagi tegak lurus alas. "Tabung" di sekolah berarti tabung lingkaran tegak.

**Prisma dengan tak hingga banyak sisi.** [Prisma](article:prism#towards-the-cylinder) beralas segi banyak beraturan yang sisinya makin banyak makin mendekati tabung, itulah sebabnya rumus keduanya mirip: alas kali tinggi untuk volume, keliling kali tinggi untuk selimut.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- volume */
    {
      id: 'volume',
      heading: L('How do you find the volume of a cylinder?', 'Bagaimana mencari volume tabung?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The volume of a cylinder is the area of its base times its height:**
$$V=\pi r^2h.$$
Every horizontal slice is the same circle of area $\pi r^2$, the [area of a circle](article:circles), and stacking slices to the height $h$ gives $\pi r^2$ times $h$.

**Example 1.** A cylinder with radius $7$ cm and height $10$ cm. With $\pi=\frac{22}{7}$, the base is $\frac{22}{7}\cdot49=154$ and $V=154\cdot10=1540$ cm³. With the true $\pi$, $V\approx1539.38$ cm³; with $3.14$, $V=1538.6$ cm³. School books choose $\frac{22}{7}$ when the radius is a multiple of $7$ and $3.14$ otherwise; both are approximations of $\pi=3.14159\ldots$, and the answers differ in the fourth digit.

**Example 2, a water tank.** A tank with radius $0.5$ m and height $1.2$ m holds $\pi\cdot0.25\cdot1.2\approx0.942$ m³. One cubic meter is $1000$ liters, so that is about $942$ liters.

**Oblique cylinders.** A stack of coins pushed sideways keeps every coin, so by Cavalieri's principle, the same that keeps the volume of an [oblique prism](article:prism#oblique-prism), an oblique cylinder holds $\pi r^2h$ too, with $h$ the perpendicular height, not the slanted side.

**Doubling.** Doubling the height doubles the volume, but doubling the radius multiplies it by $4$, because the radius is squared. Change $r$, $h$ and the value of $\pi$ below.`,
            T`**Volume tabung adalah luas alas kali tinggi:**
$$V=\pi r^2h.$$
Setiap irisan mendatar adalah lingkaran yang sama dengan luas $\pi r^2$, [luas lingkaran](article:circles), dan menumpuk irisan sampai tinggi $h$ memberi $\pi r^2$ kali $h$.

**Contoh 1.** Tabung dengan jari-jari $7$ cm dan tinggi $10$ cm. Dengan $\pi=\frac{22}{7}$, luas alasnya $\frac{22}{7}\cdot49=154$ dan $V=154\cdot10=1540$ cm³. Dengan $\pi$ yang sebenarnya, $V\approx1539{,}38$ cm³; dengan $3{,}14$, $V=1538{,}6$ cm³. Buku sekolah memilih $\frac{22}{7}$ jika jari-jarinya kelipatan $7$ dan $3{,}14$ jika tidak; keduanya hampiran dari $\pi=3{,}14159\ldots$, dan jawabannya berbeda pada angka keempat.

**Contoh 2, tangki air.** Tangki dengan jari-jari $0{,}5$ m dan tinggi $1{,}2$ m memuat $\pi\cdot0{,}25\cdot1{,}2\approx0{,}942$ m³. Satu meter kubik adalah $1000$ liter, jadi sekitar $942$ liter.

**Tabung miring.** Tumpukan koin yang didorong ke samping tetap memuat setiap koinnya, sehingga menurut prinsip Cavalieri, prinsip yang sama yang mempertahankan volume [prisma miring](article:prism#oblique-prism), tabung miring juga bervolume $\pi r^2h$, dengan $h$ tinggi tegak lurus, bukan sisi miringnya.

**Menggandakan.** Menggandakan tinggi menggandakan volume, tetapi menggandakan jari-jari mengalikannya dengan $4$, karena jari-jari dikuadratkan. Ubah $r$, $h$, dan nilai $\pi$ di bawah.`,
          ),
        },
        { kind: 'widget', name: 'cybuild' },
      ],
    },

    /* ----------------------------------------------------------------------------- surface */
    {
      id: 'surface-area',
      heading: L('How do you find the surface area of a cylinder?', 'Bagaimana mencari luas permukaan tabung?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Cut the curved side along a generator and unroll it: it becomes a rectangle as long as the circumference $2\pi r$ and as wide as the height $h$. So the lateral area is $2\pi rh$, and with the two circles the surface area is**
$$S=2\pi r^2+2\pi rh=2\pi r(r+h).$$
The label of a can is exactly that rectangle.

**Example 3.** For $r=7$ and $h=10$ with $\pi=\frac{22}{7}$: the lateral area is $2\cdot\frac{22}{7}\cdot7\cdot10=440$ cm², each circle is $154$ cm², and $S=440+2\cdot154=748$ cm². With the true $\pi$ these are $439.82$ and $747.70$.

**Open or closed.** A glass, a bucket or a tank without a lid has one circle: $S=\pi r^2+2\pi rh$. A pipe open at both ends has none, only its sides. Read the problem for which circles are there.

**Not the volume formula.** Area is two-dimensional, so every term has two lengths multiplied ($r\cdot r$ or $r\cdot h$), measured in cm²; volume has three ($r\cdot r\cdot h$), in cm³.`,
            T`**Potong selimut sepanjang garis pelukis lalu buka: hasilnya persegi panjang sepanjang keliling $2\pi r$ dan selebar tinggi $h$. Jadi luas selimutnya $2\pi rh$, dan dengan dua lingkaran luas permukaannya**
$$S=2\pi r^2+2\pi rh=2\pi r(r+h).$$
Label sebuah kaleng tepat berbentuk persegi panjang itu.

**Contoh 3.** Untuk $r=7$ dan $h=10$ dengan $\pi=\frac{22}{7}$: luas selimutnya $2\cdot\frac{22}{7}\cdot7\cdot10=440$ cm², setiap lingkaran $154$ cm², dan $S=440+2\cdot154=748$ cm². Dengan $\pi$ yang sebenarnya nilainya $439{,}82$ dan $747{,}70$.

**Terbuka atau tertutup.** Gelas, ember, atau tangki tanpa tutup memiliki satu lingkaran: $S=\pi r^2+2\pi rh$. Pipa yang terbuka di kedua ujungnya tidak memiliki lingkaran, hanya selimutnya. Baca soalnya untuk mengetahui lingkaran mana yang ada.

**Bukan rumus volume.** Luas berdimensi dua, sehingga setiap sukunya adalah dua panjang yang dikalikan ($r\cdot r$ atau $r\cdot h$), diukur dalam cm²; volume berdimensi tiga ($r\cdot r\cdot h$), dalam cm³.`,
          ),
        },
        { kind: 'widget', name: 'cynet' },
      ],
    },

    /* ----------------------------------------------------------------------------- backward */
    {
      id: 'finding-r-and-h',
      heading: L('How do you find the radius or the height of a cylinder from its volume or area?', 'Bagaimana mencari jari-jari atau tinggi tabung dari volume atau luasnya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Solve the formula for the unknown: from $V=\pi r^2h$ the height is $h=\frac{V}{\pi r^2}$ and the radius is $r=\sqrt{\frac{V}{\pi h}}$; from the lateral area, $h=\frac{L}{2\pi r}$.**

**Example 4.** A cylinder with radius $7$ cm holds $1540$ cm³. With $\pi=\frac{22}{7}$ the base is $154$, so $h=\frac{1540}{154}=10$ cm.

**Example 5.** A cylinder $10$ cm high holds $1100$ cm³. Then $r^2=\frac{1100}{\frac{22}{7}\cdot10}=35$ and $r=\sqrt{35}\approx5.92$ cm.

**Example 6.** A label of $440$ cm² goes around a can $10$ cm high. The circumference is $\frac{440}{10}=44$ cm, so $2\pi r=44$ and $r=7$ cm.

**Liters to centimeters.** A one-liter cylinder ($1000$ cm³) with radius $5$ cm must be $\frac{1000}{\pi\cdot25}\approx12.73$ cm high.`,
            T`**Selesaikan rumusnya untuk besaran yang dicari: dari $V=\pi r^2h$ tingginya $h=\frac{V}{\pi r^2}$ dan jari-jarinya $r=\sqrt{\frac{V}{\pi h}}$; dari luas selimut, $h=\frac{L}{2\pi r}$.**

**Contoh 4.** Tabung dengan jari-jari $7$ cm memuat $1540$ cm³. Dengan $\pi=\frac{22}{7}$ luas alasnya $154$, sehingga $h=\frac{1540}{154}=10$ cm.

**Contoh 5.** Tabung setinggi $10$ cm memuat $1100$ cm³. Maka $r^2=\frac{1100}{\frac{22}{7}\cdot10}=35$ dan $r=\sqrt{35}\approx5{,}92$ cm.

**Contoh 6.** Label seluas $440$ cm² melingkari kaleng setinggi $10$ cm. Kelilingnya $\frac{440}{10}=44$ cm, sehingga $2\pi r=44$ dan $r=7$ cm.

**Dari liter ke sentimeter.** Tabung bervolume satu liter ($1000$ cm³) dengan jari-jari $5$ cm harus setinggi $\frac{1000}{\pi\cdot25}\approx12{,}73$ cm.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- pipe */
    {
      id: 'hollow-cylinder',
      heading: L('How do you find the volume of a pipe or a hollow cylinder?', 'Bagaimana mencari volume pipa atau tabung berongga?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A pipe is a big cylinder with a smaller one taken out; with outer radius $R$, inner radius $r$ and length $h$ its material has volume**
$$V=\pi R^2h-\pi r^2h=\pi(R^2-r^2)h.$$
Its cross-section is a ring of area $\pi(R^2-r^2)$, and the wall thickness is $R-r$. Its surface has an outside $2\pi Rh$, an inside $2\pi rh$ and two rings.

**Example 7.** A steel tube $1$ m long with outer radius $5$ cm and inner radius $4$ cm: the ring is $\pi(25-16)=9\pi\approx28.27$ cm², the volume $28.27\cdot100\approx2827.4$ cm³, and with steel at $7.85$ g/cm³ the tube weighs about $22.2$ kg.

**Not the difference of radii squared.** $R^2-r^2$ is not $(R-r)^2$: for this tube $25-16=9$, while $(5-4)^2=1$. The ring is the difference of two circles, which is why a thin wall still holds a lot of material in a wide pipe.`,
            T`**Pipa adalah tabung besar yang di dalamnya diambil tabung lebih kecil; dengan jari-jari luar $R$, jari-jari dalam $r$, dan panjang $h$ volume bahannya**
$$V=\pi R^2h-\pi r^2h=\pi(R^2-r^2)h.$$
Penampangnya berupa cincin seluas $\pi(R^2-r^2)$, dan tebal dindingnya $R-r$. Permukaannya terdiri atas sisi luar $2\pi Rh$, sisi dalam $2\pi rh$, dan dua cincin.

**Contoh 7.** Pipa baja sepanjang $1$ m dengan jari-jari luar $5$ cm dan jari-jari dalam $4$ cm: cincinnya $\pi(25-16)=9\pi\approx28{,}27$ cm², volumenya $28{,}27\cdot100\approx2827{,}4$ cm³, dan dengan massa jenis baja $7{,}85$ g/cm³ pipa itu bermassa sekitar $22{,}2$ kg.

**Bukan selisih jari-jari dikuadratkan.** $R^2-r^2$ tidak sama dengan $(R-r)^2$: untuk pipa ini $25-16=9$, sedangkan $(5-4)^2=1$. Cincin adalah selisih dua lingkaran, itulah sebabnya dinding tipis pada pipa lebar tetap memuat banyak bahan.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- Archimedes */
    {
      id: 'sphere-and-cone',
      heading: L('How are the cylinder, the cone and the sphere related?', 'Bagaimana hubungan tabung, kerucut, dan bola?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Take a cylinder of radius $r$ and height $2r$, the sphere that just fits inside it (the sphere inscribed in the cylinder), and the cone with the same base and height: their volumes are $\frac23\pi r^3$, $\frac43\pi r^3$ and $2\pi r^3$, in the ratio $1:2:3$.** The cone is a third of the cylinder for the same reason a pyramid is a third of its prism ([why one third](article:pyramid#why-one-third)), and the sphere is two thirds.

**The surfaces.** The sphere's area $4\pi r^2$ equals the cylinder's curved side, $2\pi r\cdot2r=4\pi r^2$, and with the two bases the cylinder has $6\pi r^2$, so the sphere has two thirds of the cylinder's surface as well. More is true: two parallel planes cut the same area from the sphere as from the curved side of the cylinder, whatever their position (Archimedes' hat-box theorem). It is why a map that projects the globe sideways onto a cylinder keeps areas.

**Example 8.** With $r=3$: cone $18\pi\approx56.55$, sphere $36\pi\approx113.10$, cylinder $54\pi\approx169.65$; the sphere's surface and the curved side are both $36\pi\approx113.10$.

Archimedes proved these results about 225 BCE in his book *On the Sphere and Cylinder*, and asked for a sphere inside a cylinder to be carved on his tomb.`,
            T`**Ambil tabung berjari-jari $r$ dan bertinggi $2r$, bola yang pas di dalamnya, dan kerucut dengan alas dan tinggi yang sama: volumenya $\frac23\pi r^3$, $\frac43\pi r^3$, dan $2\pi r^3$, berbanding $1:2:3$.** Kerucut sepertiga tabung karena alasan yang sama dengan limas sepertiga prismanya ([mengapa sepertiga](article:pyramid#why-one-third)), dan bola dua pertiganya.

**Luasnya.** Luas bola $4\pi r^2$ sama dengan selimut tabung, $2\pi r\cdot2r=4\pi r^2$, dan dengan kedua alasnya tabung berluas $6\pi r^2$, sehingga luas bola juga dua pertiga luas tabung. Bahkan lebih dari itu: dua bidang sejajar memotong luas yang sama dari bola dan dari selimut tabung, di mana pun letaknya (teorema kotak topi Archimedes). Itulah sebabnya peta yang memproyeksikan bola dunia ke samping pada tabung mempertahankan luas.

**Contoh 8.** Dengan $r=3$: kerucut $18\pi\approx56{,}55$, bola $36\pi\approx113{,}10$, tabung $54\pi\approx169{,}65$; luas bola dan selimut tabung sama-sama $36\pi\approx113{,}10$.

Archimedes membuktikan hasil-hasil ini sekitar 225 SM dalam bukunya *Tentang Bola dan Tabung*, dan meminta agar bola di dalam tabung dipahat di makamnya.`,
          ),
        },
        { kind: 'widget', name: 'cyarch' },
      ],
    },

    /* ----------------------------------------------------------------------------- tank */
    {
      id: 'lying-tank',
      heading: L('How much liquid is in a cylindrical tank lying on its side?', 'Berapa banyak cairan dalam tangki tabung yang terbaring?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**In a tank lying on its side, the liquid fills a circular segment at each end, so the volume is the segment's area times the length; filled to depth $d$ in a tank of radius $r$, that area is**
$$A=r^2\arccos\frac{r-d}{r}-(r-d)\sqrt{2rd-d^2}.$$
The first term is a sector of the circle, the second the triangle taken out of it. At $d=r$ the tank is half full, and at $d=2r$ the area is the whole circle $\pi r^2$.

**Example 9.** A fuel tank with radius $1$ m and length $3$ m holds $3\pi\approx9.42$ m³. Filled to a depth of $0.5$ m, a quarter of its height, it holds $1.84$ m³, only $19.6\%$; at $1.5$ m, three quarters of its height, it holds $80.4\%$. The tank is narrow near the bottom and the top and widest in the middle, so the volume grows slowly, then fast, then slowly again.

**A dipstick.** To mark tenths of the volume on a stick you need the inverse: the depth for each fraction. There is no formula for it, but the area grows with the depth, so halving the interval (bisection) finds it to any accuracy. For a tank of diameter $2$ m, $10\%$ is at a depth of about $0.313$ m and $90\%$ at about $1.687$ m.`,
            T`**Pada tangki yang terbaring, cairan mengisi tembereng lingkaran di setiap ujungnya, sehingga volumenya adalah luas tembereng kali panjang tangki; jika terisi sampai kedalaman $d$ pada tangki berjari-jari $r$, luas itu adalah**
$$A=r^2\arccos\frac{r-d}{r}-(r-d)\sqrt{2rd-d^2}.$$
Suku pertama adalah juring lingkaran, suku kedua segitiga yang diambil darinya. Pada $d=r$ tangki terisi setengah, dan pada $d=2r$ luasnya seluruh lingkaran $\pi r^2$.

**Contoh 9.** Tangki bahan bakar dengan jari-jari $1$ m dan panjang $3$ m memuat $3\pi\approx9{,}42$ m³. Terisi sampai kedalaman $0{,}5$ m, seperempat tingginya, tangki itu memuat $1{,}84$ m³, hanya $19{,}6\%$; pada $1{,}5$ m, tiga perempat tingginya, memuat $80{,}4\%$. Tangki sempit di dekat dasar dan puncak serta paling lebar di tengah, sehingga volumenya bertambah lambat, lalu cepat, lalu lambat lagi.

**Tongkat ukur.** Untuk menandai sepersepuluh volume pada tongkat, yang dibutuhkan kebalikannya: kedalaman untuk setiap bagian. Tidak ada rumusnya, tetapi luas bertambah seiring kedalaman, sehingga membagi dua selang (bisection) menemukannya sampai ketelitian berapa pun. Untuk tangki berdiameter $2$ m, $10\%$ ada pada kedalaman sekitar $0{,}313$ m dan $90\%$ pada sekitar $1{,}687$ m.`,
          ),
        },
        { kind: 'widget', name: 'cytank' },
      ],
    },

    /* ----------------------------------------------------------------------------- can */
    {
      id: 'least-material',
      heading: L('Which cylinder holds a given volume with the least material?', 'Tabung mana yang memuat volume tertentu dengan bahan paling sedikit?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**For a closed cylinder of a given volume, the surface is smallest when the height equals the diameter, $h=2r$.** The surface is $S=2\pi r^2+\frac{2V}{r}$, which is large for a very flat can (big circles) and for a very thin one (a long side); the [applied optimization](article:applied-optimization#geometry) article finds the minimum with a derivative, at $r=\sqrt[3]{\frac{V}{2\pi}}$.

For $330$ mL that is $r\approx3.745$ cm and $h\approx7.49$ cm, with $264.4$ cm² of metal. A slimmer can of radius $3.3$ cm needs $h\approx9.65$ cm for the same drink and $268.4$ cm², only about $1.5\%$ more: the minimum is flat, so makers are free to choose a shape that fits the hand, and real cans are also taller because their tops are thicker than their walls and they leave room for gas.`,
            T`**Untuk tabung tertutup dengan volume tertentu, luas permukaannya paling kecil ketika tinggi sama dengan diameter, $h=2r$.** Luas permukaannya $S=2\pi r^2+\frac{2V}{r}$, yang besar untuk kaleng yang sangat pendek (lingkarannya besar) dan untuk yang sangat ramping (selimutnya panjang); artikel [optimisasi terapan](article:applied-optimization#geometry) mencari minimumnya dengan turunan, pada $r=\sqrt[3]{\frac{V}{2\pi}}$.

Untuk $330$ mL nilainya $r\approx3{,}745$ cm dan $h\approx7{,}49$ cm, dengan logam seluas $264{,}4$ cm². Kaleng yang lebih ramping dengan jari-jari $3{,}3$ cm memerlukan $h\approx9{,}65$ cm untuk minuman yang sama dan $268{,}4$ cm², hanya sekitar $1{,}5\%$ lebih banyak: minimumnya landai, sehingga produsen bebas memilih bentuk yang pas di tangan, dan kaleng sungguhan juga lebih tinggi karena tutupnya lebih tebal daripada dindingnya dan menyisakan ruang untuk gas.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- code */
    {
      id: 'cylinder-in-code',
      heading: L('How do you work with a cylinder in a program?', 'Bagaimana bekerja dengan tabung dalam program?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**In code the formulas are one line each; what needs care is the choice of $\pi$ (use ´math.pi´, not $3.14$, unless a problem asks for it), the units, and the problems without a formula, such as the depth of a tank for a given volume, which bisection solves.** The JavaScript below also checks the segment formula by adding up thin strips of the liquid.`,
            T`**Dalam kode setiap rumus cukup satu baris; yang perlu diperhatikan adalah pilihan $\pi$ (pakai ´math.pi´, bukan $3{,}14$, kecuali soal memintanya), satuan, dan soal yang tidak punya rumus, seperti kedalaman tangki untuk volume tertentu, yang diselesaikan dengan bisection.** JavaScript di bawah juga memeriksa rumus tembereng dengan menjumlahkan jalur-jalur tipis cairan.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('Python: a cylinder, a lying tank and the best can', 'Python: tabung, tangki terbaring, dan kaleng terbaik'),
          code: `import math


def cylinder(r, h, pi=math.pi):
    """Volume, lateral area and total surface of the right circular cylinder."""
    return pi * r * r * h, 2 * pi * r * h, 2 * pi * r * (r + h)


print([round(v, 2) for v in cylinder(7, 10)])
print([round(v, 2) for v in cylinder(7, 10, 22 / 7)])


def segment(r, d):              # the liquid at the end of a lying tank, filled to depth d
    return r * r * math.acos((r - d) / r) - (r - d) * math.sqrt(2 * r * d - d * d)


r, L = 1.0, 3.0
for d in (0.25, 0.5, 1.0, 1.5):
    v = segment(r, d) * L
    print(d, round(v, 4), f'{v / (math.pi * r * r * L):.1%}')

V = 330                         # the 330 mL can with the least metal
r = (V / (2 * math.pi)) ** (1 / 3)
print(round(r, 3), round(2 * r, 3), round(6 * math.pi * r * r, 1))

# [1539.38, 439.82, 747.7]
# [1540.0, 440.0, 748.0]
# 0.25 0.68 7.2%
# 0.5 1.8426 19.6%
# 1.0 4.7124 50.0%
# 1.5 7.5822 80.4%
# 3.745 7.49 264.4`,
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('JavaScript: the segment by strips, and 1 : 2 : 3', 'JavaScript: tembereng dengan jalur, dan 1 : 2 : 3'),
          code: `// the liquid at depth d in a circle of radius r, as a sum of thin horizontal strips, against the formula
const r = 1, d = 0.5, n = 100000
let area = 0
for (let i = 0; i < n; i++) {
  const y = -r + ((i + 0.5) * d) / n                 // the middle of a strip, measured from the center
  area += 2 * Math.sqrt(r * r - y * y) * (d / n)     // its width times its thickness
}
const formula = r * r * Math.acos((r - d) / r) - (r - d) * Math.sqrt(2 * r * d - d * d)
console.log(area.toFixed(6), formula.toFixed(6), ((formula / (Math.PI * r * r)) * 100).toFixed(2) + '%')

// Archimedes: cone, sphere and cylinder of radius 3 and height 6
const R = 3
const cyl = Math.PI * R * R * 2 * R
console.log((cyl / 3).toFixed(2), ((4 / 3) * Math.PI * R ** 3).toFixed(2), cyl.toFixed(2))

// 0.614185 0.614185 19.55%
// 56.55 113.10 169.65`,
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('C++', 'C++'),
          code: `#include <cstdio>
#include <cmath>
using namespace std;

double segment(double r, double d) { return r * r * acos((r - d) / r) - (r - d) * sqrt(2 * r * d - d * d); }

int main() {
  double pi = acos(-1.0);
  double R = 5, r = 4, L = 100;                        // a steel tube, in centimeters
  double V = pi * (R * R - r * r) * L;
  printf("tube volume=%.1f cm3 mass=%.2f kg\\n", V, V * 7.85 / 1000);
  // a dipstick for a tank of radius 1: the depth at each tenth of the volume, by bisection
  for (int k = 1; k <= 9; k++) {
    double lo = 0, hi = 2;
    for (int i = 0; i < 60; i++) {
      double mid = (lo + hi) / 2;
      if (segment(1, mid) < pi * k / 10) lo = mid; else hi = mid;
    }
    printf("%d0 percent at depth %.3f\\n", k, (lo + hi) / 2);
  }
  return 0;
}

/* output:
tube volume=2827.4 cm3 mass=22.20 kg
10 percent at depth 0.313
20 percent at depth 0.508
30 percent at depth 0.680
40 percent at depth 0.842
50 percent at depth 1.000
60 percent at depth 1.158
70 percent at depth 1.320
80 percent at depth 1.492
90 percent at depth 1.687
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('Where do the cylinder formulas come from?', 'Dari mana asal rumus-rumus tabung?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The volume of a cylinder was used by surveyors and builders for granaries long before it was proved; the Greeks proved it, and Archimedes measured the sphere against it.**
- **Egypt and Babylon, before 1500 BCE.** Problems on cylindrical granaries appear in the Rhind papyrus, with the area of the circle approximated by the square of $\frac89$ of the diameter, which is $\pi\approx3.16$.
- **Eudoxus and Euclid, 4th to 3rd century BCE.** Book XII of the *Elements* proves that a cone is a third of the cylinder with the same base and height and that cylinders of the same height are to each other as their bases, by the method of exhaustion.
- **Archimedes, about 225 BCE.** *On the Sphere and Cylinder* proves that the sphere has two thirds of the volume and of the surface of the cylinder around it. When Cicero was a magistrate in Sicily in 75 BCE, he found the neglected tomb of Archimedes in Syracuse by the sphere and cylinder carved on it.
- **Today.** The formulas are in every engineering handbook, from the volume of tanks and pipes to the stiffness of shafts, and the lying-tank problem is solved by computers with exactly the bisection shown above.`,
            T`**Volume tabung dipakai juru ukur dan pembangun lumbung jauh sebelum dibuktikan; bangsa Yunani membuktikannya, dan Archimedes mengukur bola terhadapnya.**
- **Mesir dan Babilonia, sebelum 1500 SM.** Soal tentang lumbung berbentuk tabung muncul dalam papirus Rhind, dengan luas lingkaran dihampiri kuadrat dari $\frac89$ diameter, yaitu $\pi\approx3{,}16$.
- **Eudoxos dan Euclid, abad ke-4 sampai ke-3 SM.** Buku XII *Elements* membuktikan bahwa kerucut adalah sepertiga tabung dengan alas dan tinggi yang sama dan bahwa tabung-tabung yang tingginya sama berbanding seperti alasnya, dengan metode exhaustion.
- **Archimedes, sekitar 225 SM.** *Tentang Bola dan Tabung* membuktikan bahwa bola memiliki dua pertiga volume dan dua pertiga luas tabung yang melingkupinya. Ketika Cicero menjadi pejabat di Sisilia pada tahun 75 SM, ia menemukan makam Archimedes yang terbengkalai di Syracuse dari bola dan tabung yang dipahat di atasnya.
- **Masa kini.** Rumus-rumus ini ada di setiap buku pegangan teknik, dari volume tangki dan pipa sampai kekakuan poros, dan soal tangki terbaring diselesaikan komputer tepat dengan bisection seperti di atas.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What are the common mistakes with the cylinder?', 'Apa kesalahan umum pada tabung?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The most common mistakes with cylinders are the eight below, each with the correct statement.**

| Mistake | Correct |
|---|---|
| ❌ Use the diameter as $r$ | The formulas use the radius, half the diameter; a can $10$ cm across has $r=5$. |
| ❌ $V=2\pi rh$ | That is the lateral area; the volume is $\pi r^2h$. |
| ❌ Lateral area $\pi r^2h$ | The side unrolls into a rectangle $2\pi r$ by $h$: its area is $2\pi rh$. |
| ❌ Two circles for a glass | An open cylinder has one circle: $\pi r^2+2\pi rh$. |
| ❌ Doubling the radius doubles the volume | It multiplies the volume by $4$, because $r$ is squared. |
| ❌ The ring of a pipe is $\pi(R-r)^2$ | It is $\pi(R^2-r^2)$, the difference of two circles. |
| ❌ A tank at a quarter of its depth holds a quarter | A lying tank at a quarter of its depth holds about $19.6\%$. |
| ❌ Mixing cm³ and liters | One liter is $1000$ cm³, and one cubic meter is $1000$ liters. |`,
            T`**Kesalahan paling umum pada tabung adalah delapan hal berikut, masing-masing dengan pernyataan yang benar.**

| Kesalahan | Yang benar |
|---|---|
| ❌ Memakai diameter sebagai $r$ | Rumusnya memakai jari-jari, setengah diameter; kaleng selebar $10$ cm memiliki $r=5$. |
| ❌ $V=2\pi rh$ | Itu luas selimut; volumenya $\pi r^2h$. |
| ❌ Luas selimut $\pi r^2h$ | Selimut terbuka menjadi persegi panjang $2\pi r$ kali $h$: luasnya $2\pi rh$. |
| ❌ Dua lingkaran untuk gelas | Tabung tanpa tutup memiliki satu lingkaran: $\pi r^2+2\pi rh$. |
| ❌ Menggandakan jari-jari menggandakan volume | Volumenya menjadi $4$ kali, karena $r$ dikuadratkan. |
| ❌ Cincin pipa adalah $\pi(R-r)^2$ | Luasnya $\pi(R^2-r^2)$, selisih dua lingkaran. |
| ❌ Tangki pada seperempat kedalaman memuat seperempat | Tangki terbaring pada seperempat kedalamannya memuat sekitar $19{,}6\%$. |
| ❌ Mencampur cm³ dan liter | Satu liter adalah $1000$ cm³, dan satu meter kubik adalah $1000$ liter. |`,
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
              L(T`A cylinder has no vertices.`, T`Tabung tidak memiliki titik sudut.`),
              L(T`The lateral area of a cylinder is $\pi r^2h$.`, T`Luas selimut tabung adalah $\pi r^2h$.`),
              L(T`An oblique cylinder with the same base and perpendicular height holds the same as a right one.`, T`Tabung miring dengan alas dan tinggi tegak lurus yang sama memuat sebanyak tabung tegak.`),
              L(T`Doubling the height of a cylinder doubles its volume.`, T`Menggandakan tinggi tabung menggandakan volumenya.`),
              L(T`A sphere inside a cylinder of height $2r$ fills half of it.`, T`Bola di dalam tabung bertinggi $2r$ mengisi setengahnya.`),
              L(T`The unrolled side of a cylinder is a rectangle.`, T`Selimut tabung yang dibuka berbentuk persegi panjang.`),
            ],
            answer: [true, false, true, true, false, true],
            explain: L(
              T`The lateral area is $2\pi rh$, and the sphere fills two thirds of the cylinder, not half. The rest is true: volume grows with the height in proportion and does not change when the cylinder leans.`,
              T`Luas selimut adalah $2\pi rh$, dan bola mengisi dua pertiga tabung, bukan setengahnya. Sisanya benar: volume bertambah sebanding dengan tinggi dan tidak berubah ketika tabung condong.`,
            ),
            hint: L(T`Unroll the side in your mind, and recall Archimedes' ratio $1:2:3$.`, T`Bayangkan selimutnya dibuka, dan ingat perbandingan Archimedes $1:2:3$.`),
          },
        },
        {
          kind: 'activity',
          title: L('A volume', 'Sebuah volume'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`The base is $\frac{22}{7}\cdot9$.`, T`Luas alasnya $\frac{22}{7}\cdot9$.`), L(T`$V=\frac{22}{7}\cdot9\cdot7$.`, T`$V=\frac{22}{7}\cdot9\cdot7$.`)],
            explain: L(T`$V=\frac{22}{7}\cdot9\cdot7=22\cdot9=198$ cm³.`, T`$V=\frac{22}{7}\cdot9\cdot7=22\cdot9=198$ cm³.`),
            prompt: L(T`Find the volume of a cylinder with radius $3$ cm and height $7$ cm, with $\pi=\frac{22}{7}$.`, T`Tentukan volume tabung dengan jari-jari $3$ cm dan tinggi $7$ cm, dengan $\pi=\frac{22}{7}$.`),
            given: String.raw`V=v`,
            blanks: [{ label: 'V =', answer: 198 }],
          },
        },
        {
          kind: 'activity',
          title: L('The lateral area', 'Luas selimut'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`$L=2\pi rh$.`, T`$L=2\pi rh$.`), L(T`$2\cdot\frac{22}{7}\cdot7\cdot5$.`, T`$2\cdot\frac{22}{7}\cdot7\cdot5$.`)],
            explain: L(T`$L=2\cdot22\cdot5=220$ cm².`, T`$L=2\cdot22\cdot5=220$ cm².`),
            prompt: L(T`Find the lateral area of a cylinder with $r=7$ cm and $h=5$ cm, with $\pi=\frac{22}{7}$.`, T`Tentukan luas selimut tabung dengan $r=7$ cm dan $h=5$ cm, dengan $\pi=\frac{22}{7}$.`),
            given: String.raw`L=v`,
            blanks: [{ label: 'L =', answer: 220 }],
          },
        },
        {
          kind: 'activity',
          title: L('The surface area', 'Luas permukaan'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`Each circle is $\frac{22}{7}\cdot49=154$.`, T`Setiap lingkaran $\frac{22}{7}\cdot49=154$.`), L(T`Add two circles to the lateral area $220$.`, T`Tambahkan dua lingkaran pada luas selimut $220$.`)],
            explain: L(T`$S=2\cdot154+220=528$ cm².`, T`$S=2\cdot154+220=528$ cm².`),
            prompt: L(T`Find the surface area of the same closed cylinder ($r=7$, $h=5$, $\pi=\frac{22}{7}$).`, T`Tentukan luas permukaan tabung tertutup yang sama ($r=7$, $h=5$, $\pi=\frac{22}{7}$).`),
            given: String.raw`S=v`,
            blanks: [{ label: 'S =', answer: 528 }],
          },
        },
        {
          kind: 'activity',
          title: L('The height', 'Tinggi'),
          step: {
            kind: 'math',
            id: 'p5',
            hints: [L(T`The base is $154$.`, T`Luas alasnya $154$.`), L(T`$h=\frac{1540}{154}$.`, T`$h=\frac{1540}{154}$.`)],
            explain: L(T`$h=\frac{1540}{154}=10$ cm.`, T`$h=\frac{1540}{154}=10$ cm.`),
            prompt: L(T`A cylinder with radius $7$ cm holds $1540$ cm³ ($\pi=\frac{22}{7}$). How high is it?`, T`Tabung dengan jari-jari $7$ cm memuat $1540$ cm³ ($\pi=\frac{22}{7}$). Berapa tingginya?`),
            given: String.raw`h=v`,
            blanks: [{ label: 'h =', answer: 10 }],
          },
        },
        {
          kind: 'activity',
          title: L('Double the radius', 'Gandakan jari-jarinya'),
          step: {
            kind: 'quiz',
            id: 'p6',
            prompt: L(T`The radius of a cylinder is doubled and the height kept. The volume is multiplied by`, T`Jari-jari tabung digandakan dan tingginya tetap. Volumenya dikali`),
            options: [L(T`$4$`, T`$4$`), L(T`$2$`, T`$2$`), L(T`$8$`, T`$8$`), L(T`$\pi$`, T`$\pi$`)],
            answer: 0,
            explain: L(T`$\pi(2r)^2h=4\pi r^2h$: the radius is squared.`, T`$\pi(2r)^2h=4\pi r^2h$: jari-jarinya dikuadratkan.`),
            hint: L(T`Put $2r$ in place of $r$ in $\pi r^2h$.`, T`Ganti $r$ dengan $2r$ pada $\pi r^2h$.`),
          },
        },
        {
          kind: 'activity',
          title: L('A pipe', 'Sebuah pipa'),
          step: {
            kind: 'math',
            id: 'p7',
            hints: [L(T`$R^2-r^2=9-4=5$.`, T`$R^2-r^2=9-4=5$.`), L(T`$V=\frac{22}{7}\cdot5\cdot14$.`, T`$V=\frac{22}{7}\cdot5\cdot14$.`)],
            explain: L(T`$V=\frac{22}{7}\cdot5\cdot14=220$ cm³.`, T`$V=\frac{22}{7}\cdot5\cdot14=220$ cm³.`),
            prompt: L(T`A pipe $14$ cm long has outer radius $3$ cm and inner radius $2$ cm. Find the volume of its material, with $\pi=\frac{22}{7}$.`, T`Pipa sepanjang $14$ cm memiliki jari-jari luar $3$ cm dan jari-jari dalam $2$ cm. Tentukan volume bahannya, dengan $\pi=\frac{22}{7}$.`),
            given: String.raw`V=v`,
            blanks: [{ label: 'V =', answer: 220 }],
          },
        },
        {
          kind: 'activity',
          title: L('In liters', 'Dalam liter'),
          step: {
            kind: 'math',
            id: 'p8',
            hints: [L(T`$V=3.14\cdot100\cdot20$ cm³.`, T`$V=3{,}14\cdot100\cdot20$ cm³.`), L(T`Divide by $1000$.`, T`Bagi dengan $1000$.`)],
            explain: L(T`$V=6280$ cm³, which is $6.28$ liters.`, T`$V=6280$ cm³, yaitu $6{,}28$ liter.`),
            prompt: L(T`A bucket shaped like a cylinder has radius $10$ cm and height $20$ cm. How many liters does it hold, with $\pi=3.14$?`, T`Ember berbentuk tabung memiliki jari-jari $10$ cm dan tinggi $20$ cm. Berapa liter isinya, dengan $\pi=3{,}14$?`),
            given: String.raw`V=v`,
            blanks: [{ label: 'V =', answer: 6.28 }],
          },
        },
        {
          kind: 'activity',
          title: L('Sphere in a cylinder', 'Bola dalam tabung'),
          step: {
            kind: 'quiz',
            id: 'p9',
            prompt: L(T`A ball just fits in a cylindrical box (height = diameter). What fraction of the box does it fill?`, T`Sebuah bola pas di dalam kotak berbentuk tabung (tinggi = diameter). Berapa bagian kotak yang diisinya?`),
            options: [L(T`$\frac23$`, T`$\frac23$`), L(T`$\frac12$`, T`$\frac12$`), L(T`$\frac34$`, T`$\frac34$`), L(T`$\frac{\pi}{4}$`, T`$\frac{\pi}{4}$`)],
            answer: 0,
            explain: L(T`$\frac{4}{3}\pi r^3$ out of $\pi r^2\cdot2r=2\pi r^3$ is $\frac23$, Archimedes' result.`, T`$\frac{4}{3}\pi r^3$ dari $\pi r^2\cdot2r=2\pi r^3$ adalah $\frac23$, hasil Archimedes.`),
            hint: L(T`Divide the volume of the sphere by that of the cylinder.`, T`Bagi volume bola dengan volume tabung.`),
          },
        },
        {
          kind: 'activity',
          title: L('A lying tank', 'Tangki terbaring'),
          step: {
            kind: 'quiz',
            id: 'p10',
            prompt: L(T`A cylindrical tank lies on its side and the liquid stands at a quarter of its height. Roughly how full is it?`, T`Tangki tabung terbaring dan cairannya setinggi seperempat tingginya. Kira-kira seberapa penuh tangki itu?`),
            options: [L(T`about $20\%$`, T`sekitar $20\%$`), L(T`$25\%$`, T`$25\%$`), L(T`about $30\%$`, T`sekitar $30\%$`), L(T`$50\%$`, T`$50\%$`)],
            answer: 0,
            explain: L(T`The liquid is a circular segment, narrow at the bottom: at a quarter of the depth it is about $19.6\%$ of the circle.`, T`Cairannya berbentuk tembereng, sempit di dasar: pada seperempat kedalaman luasnya sekitar $19{,}6\%$ lingkaran.`),
            hint: L(T`The end of the tank is a circle, not a rectangle.`, T`Ujung tangki berupa lingkaran, bukan persegi panjang.`),
          },
        },
      ],
    },

    /* ----------------------------------------------------------------------------- summary */
    {
      id: 'summary',
      heading: L('Summary: the cylinder at a glance', 'Ringkasan: tabung sekilas'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`- **Parts:** two circular bases of radius $r$, a curved side, height $h$; three faces, two edges, no vertices.
- **Volume:** $V=\pi r^2h$, also for an oblique cylinder; $1000$ cm³ is one liter.
- **Surface:** lateral $2\pi rh$ (a rectangle when unrolled), total $2\pi r(r+h)$, open cylinder $\pi r^2+2\pi rh$.
- **Backward:** $h=\frac{V}{\pi r^2}$, $r=\sqrt{\frac{V}{\pi h}}$.
- **Pipe:** $\pi(R^2-r^2)h$.
- **Archimedes:** cone, sphere and cylinder of height $2r$ are as $1:2:3$; the sphere's surface equals the curved side.
- **Lying tank:** a circular segment; a quarter of the depth is about $19.6\%$ of the volume.
- **Least material:** height equal to the diameter.
- **Code:** one-line formulas, ´math.pi´, and bisection for the depths of a tank.`,
            T`- **Bagian:** dua alas lingkaran berjari-jari $r$, selimut lengkung, tinggi $h$; tiga sisi, dua rusuk, tanpa titik sudut.
- **Volume:** $V=\pi r^2h$, juga untuk tabung miring; $1000$ cm³ adalah satu liter.
- **Luas:** selimut $2\pi rh$ (persegi panjang jika dibuka), permukaan $2\pi r(r+h)$, tabung tanpa tutup $\pi r^2+2\pi rh$.
- **Mundur:** $h=\frac{V}{\pi r^2}$, $r=\sqrt{\frac{V}{\pi h}}$.
- **Pipa:** $\pi(R^2-r^2)h$.
- **Archimedes:** kerucut, bola, dan tabung bertinggi $2r$ berbanding $1:2:3$; luas bola sama dengan selimut tabung.
- **Tangki terbaring:** tembereng lingkaran; seperempat kedalaman sekitar $19{,}6\%$ volume.
- **Bahan paling sedikit:** tinggi sama dengan diameter.
- **Kode:** rumus satu baris, ´math.pi´, dan bisection untuk kedalaman tangki.`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Cylinder', 'Tabung'), definition: L('A solid with two equal parallel circles as bases joined by a curved surface; usually a right circular cylinder.', 'Bangun ruang dengan dua lingkaran sama yang sejajar sebagai alas dan tutup, dihubungkan permukaan lengkung; biasanya tabung lingkaran tegak.') },
    { term: L('Lateral surface', 'Selimut'), definition: L('The curved side of a cylinder; unrolled it is a rectangle as long as the circumference and as wide as the height.', 'Sisi lengkung tabung; jika dibuka berupa persegi panjang sepanjang keliling alas dan selebar tinggi.') },
    { term: L('Generator', 'Garis pelukis'), definition: L('A segment on the curved side of a cylinder parallel to its axis, as long as the height.', 'Ruas garis pada selimut tabung yang sejajar sumbunya, sepanjang tinggi.') },
    { term: L('Axis', 'Sumbu'), definition: L('The segment joining the centers of the two bases of a cylinder.', 'Ruas garis yang menghubungkan titik pusat kedua alas tabung.') },
    { term: L('Hollow cylinder', 'Tabung berongga'), definition: L('A cylinder with a smaller coaxial cylinder removed, such as a pipe; its cross-section is a ring.', 'Tabung yang di dalamnya diambil tabung lebih kecil dengan sumbu yang sama, seperti pipa; penampangnya berupa cincin.') },
    { term: L('Circular segment', 'Tembereng'), definition: L('The part of a circle cut off by a chord, the shape of the liquid at the end of a lying tank.', 'Bagian lingkaran yang dipotong oleh tali busur, bentuk cairan di ujung tangki yang terbaring.') },
    { term: L('Oblique cylinder', 'Tabung miring'), definition: L('A cylinder whose axis is not at right angles to its bases; its volume is still base area times perpendicular height.', 'Tabung yang sumbunya tidak tegak lurus alasnya; volumenya tetap luas alas kali tinggi tegak lurus.') },
  ],

  howTo: [
    {
      name: L('How to find the volume and surface area of a cylinder', 'Cara mencari volume dan luas permukaan tabung'),
      description: L('Find the radius, the base area and the circumference, then multiply by the height and add the circles that are there.', 'Cari jari-jari, luas alas, dan keliling, lalu kalikan dengan tinggi dan tambahkan lingkaran yang ada.'),
      steps: [
        { name: L('Find the radius', 'Cari jari-jari'), text: L('If the diameter is given, halve it; choose the value of pi the problem asks for.', 'Jika diameternya yang diketahui, bagi dua; pilih nilai pi yang diminta soal.') },
        { name: L('Compute the base area and circumference', 'Hitung luas alas dan keliling'), text: L('The base area is pi times r squared and the circumference is two times pi times r.', 'Luas alas adalah pi kali r kuadrat dan keliling adalah dua kali pi kali r.') },
        { name: L('Multiply by the height', 'Kalikan dengan tinggi'), text: L('Base area times height is the volume; circumference times height is the lateral area.', 'Luas alas kali tinggi adalah volume; keliling kali tinggi adalah luas selimut.') },
        { name: L('Add the circles', 'Tambahkan lingkarannya'), text: L('Add two base areas for a closed cylinder, one for an open one, none for a pipe, and give the units.', 'Tambahkan dua luas alas untuk tabung tertutup, satu untuk tabung tanpa tutup, tidak ada untuk pipa, dan tuliskan satuannya.') },
      ],
    },
  ],

  faq: [
    {
      q: L('What is the formula for the volume of a cylinder?', 'Apa rumus volume tabung?'),
      a: L(
        'The volume is pi times the radius squared times the height. It is the area of the circular base times the height, the same rule as for a prism, and it holds for an oblique cylinder too.',
        'Volumenya pi kali jari-jari kuadrat kali tinggi. Itu luas alas lingkaran kali tinggi, aturan yang sama dengan prisma, dan berlaku juga untuk tabung miring.',
      ),
    },
    {
      q: L('How do you find the surface area of a cylinder?', 'Bagaimana mencari luas permukaan tabung?'),
      a: L(
        'Add the two circles, each pi times the radius squared, to the curved side, which unrolls into a rectangle two pi r long and h wide. The total is two pi r times the sum of r and h.',
        'Jumlahkan dua lingkaran, masing-masing pi kali jari-jari kuadrat, dengan selimutnya, yang terbuka menjadi persegi panjang sepanjang dua pi r dan selebar h. Totalnya dua pi r kali jumlah r dan h.',
      ),
    },
    {
      q: L('What is the lateral area of a cylinder?', 'Apa itu luas selimut tabung?'),
      a: L(
        'It is the area of the curved side only, without the two circles: two times pi times the radius times the height. It equals the area of the label that wraps around a can.',
        'Luas selimut adalah luas sisi lengkung saja, tanpa dua lingkaran: dua kali pi kali jari-jari kali tinggi. Luasnya sama dengan luas label yang membungkus kaleng.',
      ),
    },
    {
      q: L('How many liters does a cylinder hold?', 'Berapa liter isi sebuah tabung?'),
      a: L(
        'Compute the volume in cubic centimeters and divide by 1000, or in cubic meters and multiply by 1000. A cylinder with radius 10 centimeters and height 20 centimeters holds about 6.28 liters.',
        'Hitung volumenya dalam sentimeter kubik lalu bagi 1000, atau dalam meter kubik lalu kali 1000. Tabung dengan jari-jari 10 sentimeter dan tinggi 20 sentimeter memuat sekitar 6,28 liter.',
      ),
    },
    {
      q: L('How many faces, edges and vertices does a cylinder have?', 'Berapa sisi, rusuk, dan titik sudut tabung?'),
      a: L(
        'A cylinder has three faces, two flat circles and one curved side, two curved edges where they meet, and no vertices. Because it is not a polyhedron, the Euler formula for polyhedra does not apply.',
        'Tabung memiliki tiga sisi, dua lingkaran datar dan satu sisi lengkung, dua rusuk lengkung tempat keduanya bertemu, dan tidak memiliki titik sudut. Karena bukan polihedron, rumus Euler untuk polihedron tidak berlaku.',
      ),
    },
    {
      q: L('How do you calculate the volume of liquid in a horizontal cylindrical tank?', 'Bagaimana menghitung volume cairan dalam tangki tabung mendatar?'),
      a: L(
        'Find the area of the circular segment the liquid fills at the end of the tank, which depends on the depth, and multiply it by the length. A quarter of the depth holds only about a fifth of the tank.',
        'Cari luas tembereng yang diisi cairan di ujung tangki, yang bergantung pada kedalamannya, lalu kalikan dengan panjang tangki. Seperempat kedalaman hanya memuat sekitar seperlima tangki.',
      ),
    },
    {
      q: L('What did Archimedes discover about the sphere and the cylinder?', 'Apa yang ditemukan Archimedes tentang bola dan tabung?'),
      a: L(
        'He proved that a sphere fitting exactly inside a cylinder has two thirds of the cylinder’s volume and two thirds of its surface area. He was so proud of it that he asked for the figure on his tomb.',
        'Ia membuktikan bahwa bola yang pas di dalam tabung memiliki dua pertiga volume tabung dan dua pertiga luas permukaannya. Ia begitu bangga sehingga meminta gambar itu dipahat di makamnya.',
      ),
    },
  ],

  references: [
    { title: 'On the Sphere and Cylinder (in The Works of Archimedes)', author: 'Archimedes (trans. T. L. Heath)', year: 1897, source: 'Cambridge University Press' },
    { title: 'The Elements, Book XII', author: 'Euclid (trans. T. L. Heath)', year: 1908, source: 'Cambridge University Press' },
    { title: 'Tusculan Disputations, Book V (trans. J. E. King)', author: 'Marcus Tullius Cicero', year: 1927, source: 'Loeb Classical Library, Harvard University Press' },
  ],

  related: ['prism', 'pyramid', 'circles', 'applied-optimization'],
}
