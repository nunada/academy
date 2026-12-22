import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './sphere.meta'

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
    T`**A sphere is the set of all points at the same distance $r$, the radius, from one point, the center; the solid inside is a ball. Its volume is $V=\frac43\pi r^3$ and its surface area is $S=4\pi r^2$, four times the area of its largest circle.** A sphere with $r=21$ holds about $38792.39$, exactly $38808$ with $\pi=\frac{22}{7}$, and its surface is $5544$; doubling the radius multiplies the volume by $8$ and the surface by $4$.`,
    T`**Bola adalah himpunan semua titik yang berjarak sama $r$, yaitu jari-jari, dari satu titik, yaitu titik pusat. Volumenya $V=\frac43\pi r^3$ dan luas permukaannya $S=4\pi r^2$, empat kali luas lingkaran terbesarnya.** Bola dengan $r=21$ bervolume sekitar $38792{,}39$, tepat $38808$ dengan $\pi=\frac{22}{7}$, dan luas permukaannya $5544$; menggandakan jari-jari mengalikan volume dengan $8$ dan luas dengan $4$.`,
  ),

  keyPoints: [
    L(
      T`A sphere has one curved face, no edges and no vertices; every plane through its center cuts it in a great circle of radius $r$.`,
      T`Bola memiliki satu sisi lengkung, tanpa rusuk dan tanpa titik sudut; setiap bidang melalui titik pusatnya memotongnya menurut lingkaran besar berjari-jari $r$.`,
    ),
    L(
      T`The volume $\frac43\pi r^3$ follows from slicing: a half ball has the same slices as a cylinder with a cone taken out, $\pi r^3-\frac13\pi r^3$.`,
      T`Volume $\frac43\pi r^3$ diperoleh dari mengiris: setengah bola memiliki irisan yang sama dengan tabung yang dikurangi kerucut, $\pi r^3-\frac13\pi r^3$.`,
    ),
    L(
      T`The surface $4\pi r^2$ is four great circles; a solid half ball has $3\pi r^2$, a bowl $2\pi r^2$.`,
      T`Luas $4\pi r^2$ adalah empat lingkaran besar; setengah bola pejal berluas $3\pi r^2$, mangkuk $2\pi r^2$.`,
    ),
    L(
      T`A cap of height $h$ holds $\frac13\pi h^2(3r-h)$: a spherical tank filled to a quarter of its depth holds only $15.6\%$.`,
      T`Tudung bola setinggi $h$ memuat $\frac13\pi h^2(3r-h)$: tangki bola yang terisi seperempat kedalamannya hanya memuat $15{,}6\%$.`,
    ),
    L(
      T`On the Earth the shortest way between two places follows a great circle; Sabang to Merauke is about $5248$ km along the surface.`,
      T`Di Bumi jalan terpendek antara dua tempat mengikuti lingkaran besar; Sabang ke Merauke sekitar $5248$ km sepanjang permukaan.`,
    ),
    L(
      T`Balls stacked like oranges fill $74.05\%$ of space, the most possible, as Kepler guessed in 1611 and Hales proved.`,
      T`Bola yang disusun seperti jeruk mengisi $74{,}05\%$ ruang, paling banyak yang mungkin, seperti dugaan Kepler pada 1611 yang dibuktikan Hales.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- what */
    {
      id: 'what-is-a-sphere',
      heading: L('What is a sphere, and what are its parts?', 'Apa itu bola, dan apa saja bagiannya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A sphere is the surface made of all the points in space at the distance $r$ from a fixed point, its center; it is what a circle becomes in three dimensions, and the solid it encloses is called a ball.** In school "sphere" often means both, the surface when we speak of area and the solid when we speak of volume. Marbles, oranges, footballs, bubbles and, nearly, the Earth are spheres.

**The parts.**
- the **center**, and the **radius** $r$, the distance from the center to the surface;
- the **diameter** $d=2r$, a segment through the center from one side to the other;
- a **great circle**, the cut through the center, with the same radius $r$, like the equator of the Earth;
- a **hemisphere**, half a sphere, cut off by a great circle.

**Faces, edges, vertices.** A sphere has one curved face, no edges and no vertices. It cannot be unrolled flat without stretching, so unlike a [cylinder](article:cylinder#surface-area) or a [cone](article:cone#net) it has no net, which is why every flat map of the world distorts something.

**Every cut is a circle.** A plane that meets a sphere cuts it in a circle. Through the center the circle is a great circle; at distance $a$ from the center its radius is $\sqrt{r^2-a^2}$, by the Pythagorean theorem.`,
            T`**Bola adalah permukaan yang terdiri atas semua titik di ruang yang berjarak $r$ dari satu titik tetap, yaitu titik pusatnya; bola adalah lingkaran dalam tiga dimensi.** Di sekolah "bola" sering berarti keduanya, permukaannya ketika membahas luas dan bangun pejalnya ketika membahas volume. Kelereng, jeruk, bola sepak, gelembung, dan, hampir, Bumi berbentuk bola.

**Bagian-bagiannya.**
- **titik pusat**, dan **jari-jari** $r$, jarak dari titik pusat ke permukaan;
- **diameter** $d=2r$, ruas garis melalui titik pusat dari satu sisi ke sisi lain;
- **lingkaran besar**, potongan melalui titik pusat, dengan jari-jari yang sama $r$, seperti garis khatulistiwa Bumi;
- **setengah bola**, separuh bola yang dipotong oleh lingkaran besar.

**Sisi, rusuk, titik sudut.** Bola memiliki satu sisi lengkung, tanpa rusuk dan tanpa titik sudut. Bola tidak dapat dibuka menjadi datar tanpa diregangkan, sehingga tidak seperti [tabung](article:cylinder#surface-area) atau [kerucut](article:cone#net) bola tidak memiliki jaring-jaring, itulah sebabnya setiap peta dunia yang datar mengubah sesuatu.

**Setiap potongan berupa lingkaran.** Bidang yang mengenai bola memotongnya menurut lingkaran. Melalui titik pusat, lingkaran itu lingkaran besar; pada jarak $a$ dari titik pusat jari-jarinya $\sqrt{r^2-a^2}$, menurut teorema Pythagoras.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- volume */
    {
      id: 'volume',
      heading: L('How do you find the volume of a sphere?', 'Bagaimana mencari volume bola?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The volume of a ball of radius $r$ is**
$$V=\frac43\pi r^3.$$
**It grows with the cube of the radius: a ball twice as wide holds $8$ times as much.**

**Example 1.** A ball with radius $21$ cm. With $\pi=\frac{22}{7}$: $V=\frac43\cdot\frac{22}{7}\cdot9261=38808$ cm³. With the true $\pi$, $V\approx38792.39$ cm³; with $3.14$, $V\approx38772.72$ cm³. Its surface is $5544$ cm² with $\frac{22}{7}$ and about $5541.77$ cm² with the true $\pi$.

**Example 2.** With $r=3$, $V=36\pi\approx113.10$. Curiously the surface is $4\pi\cdot9=36\pi$ as well; the numbers agree only at $r=3$, and they are not even the same kind of quantity (cm³ against cm²).

**Example 3, a football.** A size 5 football is about $69$ cm around its great circle, so $r=\frac{69}{2\pi}\approx10.98$ cm and the ball holds about $5.55$ liters of air.

**Example 4, the Earth.** With the mean radius $6371$ km, the Earth's volume is about $1.08$ trillion km³.

**From the diameter.** With $d$ given, put $r=\frac d2$, or use $V=\frac16\pi d^3$. Change the radius and the value of $\pi$ below.`,
            T`**Volume bola berjari-jari $r$ adalah**
$$V=\frac43\pi r^3.$$
**Volumenya bertambah menurut pangkat tiga jari-jari: bola yang dua kali lebih lebar memuat $8$ kali lebih banyak.**

**Contoh 1.** Bola dengan jari-jari $21$ cm. Dengan $\pi=\frac{22}{7}$: $V=\frac43\cdot\frac{22}{7}\cdot9261=38808$ cm³. Dengan $\pi$ yang sebenarnya, $V\approx38792{,}39$ cm³; dengan $3{,}14$, $V\approx38772{,}72$ cm³. Luas permukaannya $5544$ cm² dengan $\frac{22}{7}$ dan sekitar $5541{,}77$ cm² dengan $\pi$ yang sebenarnya.

**Contoh 2.** Dengan $r=3$, $V=36\pi\approx113{,}10$. Menariknya luas permukaannya juga $4\pi\cdot9=36\pi$; bilangannya sama hanya pada $r=3$, dan keduanya bahkan bukan besaran yang sejenis (cm³ terhadap cm²).

**Contoh 3, bola sepak.** Bola sepak ukuran 5 kelilingnya sekitar $69$ cm pada lingkaran besarnya, sehingga $r=\frac{69}{2\pi}\approx10{,}98$ cm dan bola itu memuat sekitar $5{,}55$ liter udara.

**Contoh 4, Bumi.** Dengan jari-jari rata-rata $6371$ km, volume Bumi sekitar $1{,}08$ triliun km³.

**Dari diameter.** Jika $d$ yang diketahui, ambil $r=\frac d2$, atau pakai $V=\frac16\pi d^3$. Ubah jari-jari dan nilai $\pi$ di bawah.`,
          ),
        },
        { kind: 'widget', name: 'sbbuild' },
      ],
    },

    /* ----------------------------------------------------------------------------- why */
    {
      id: 'why-four-thirds',
      heading: L('Why is the volume of a sphere four thirds pi r cubed?', 'Mengapa volume bola empat pertiga pi r pangkat tiga?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Slice a half ball and a cylinder of the same radius and height $r$ from which a cone has been taken out: at every height the two slices have the same area, so by Cavalieri's principle the two solids have the same volume, $\pi r^3-\frac13\pi r^3=\frac23\pi r^3$, and the whole ball has twice that.**

At height $z$ above the flat face, the slice of the half ball is a disc of radius $\sqrt{r^2-z^2}$, with area $\pi(r^2-z^2)$. The cylinder has radius $r$, and the cone stands upside down in it with its apex at the bottom center, so at height $z$ its radius is $z$; the slice of what is left is a ring between $z$ and $r$, with area $\pi r^2-\pi z^2$. The two areas are equal at every height.

**Example 5.** With $r=5$ and $z=3$: the disc has radius $\sqrt{25-9}=4$ and area $16\pi$; the ring has area $25\pi-9\pi=16\pi$.

The cylinder holds $\pi r^3$, the [cone](article:cone#volume) a third of it, so the half ball holds $\frac23\pi r^3$. Archimedes found this through the balance of a lever, and in China Zu Chongzhi and his son Zu Gengzhi, about 500 CE, used the same idea of comparing slices. It is also the ratio $1:2:3$ of the cone, the ball and the cylinder ([cone, sphere and cylinder](article:cylinder#sphere-and-cone)).`,
            T`**Iris setengah bola dan tabung dengan jari-jari dan tinggi $r$ yang di dalamnya diambil sebuah kerucut: pada setiap ketinggian kedua irisan memiliki luas yang sama, sehingga menurut prinsip Cavalieri kedua bangun memiliki volume yang sama, $\pi r^3-\frac13\pi r^3=\frac23\pi r^3$, dan bola utuh dua kalinya.**

Pada ketinggian $z$ di atas sisi datarnya, irisan setengah bola berupa cakram berjari-jari $\sqrt{r^2-z^2}$, dengan luas $\pi(r^2-z^2)$. Tabungnya berjari-jari $r$, dan kerucut berdiri terbalik di dalamnya dengan titik puncak di pusat alas, sehingga pada ketinggian $z$ jari-jarinya $z$; irisan sisanya berupa cincin di antara $z$ dan $r$, dengan luas $\pi r^2-\pi z^2$. Kedua luas sama pada setiap ketinggian.

**Contoh 5.** Dengan $r=5$ dan $z=3$: cakramnya berjari-jari $\sqrt{25-9}=4$ dan berluas $16\pi$; cincinnya berluas $25\pi-9\pi=16\pi$.

Tabung memuat $\pi r^3$, [kerucut](article:cone#volume) sepertiganya, sehingga setengah bola memuat $\frac23\pi r^3$. Archimedes menemukannya dengan keseimbangan tuas, dan di Tiongkok Zu Chongzhi dan putranya Zu Gengzhi, sekitar tahun 500, memakai gagasan yang sama, membandingkan irisan. Ini juga perbandingan $1:2:3$ antara kerucut, bola, dan tabung ([kerucut, bola, dan tabung](article:cylinder#sphere-and-cone)).`,
          ),
        },
        { kind: 'widget', name: 'sbslice' },
      ],
    },

    /* ----------------------------------------------------------------------------- surface */
    {
      id: 'surface-area',
      heading: L('How do you find the surface area of a sphere and a hemisphere?', 'Bagaimana mencari luas permukaan bola dan setengah bola?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The surface area of a sphere is four times the area of a great circle:**
$$S=4\pi r^2.$$
Peel an orange and lay the pieces in circles as wide as the orange: the peel fills about four of them.

**Example 6.** For $r=7$ with $\pi=\frac{22}{7}$: $S=4\cdot\frac{22}{7}\cdot49=616$ cm², and $V=\frac43\cdot\frac{22}{7}\cdot343\approx1437.33$ cm³.

**Hemispheres.** Half a ball holds $\frac23\pi r^3$; for $r=7$ that is about $718.67$ cm³. Its surface depends on what is there:
- a **solid hemisphere** has the curved half and the flat great circle, $2\pi r^2+\pi r^2=3\pi r^2$, which is $462$ cm² for $r=7$;
- a **bowl** has only the curved half, $2\pi r^2$, which is $308$ cm².

**Surface and volume.** The volume divided by the surface is $\frac r3$, so small balls have much surface for their volume. Ten balls of radius $1$ have $10$ times the surface of one, but one ball of the same total volume has only about $4.6$ times; this is why crushed ice cools a drink faster and why cells stay small.

**Why 4.** Two parallel planes cut the same area from a sphere as from the cylinder around it ([the hat-box theorem](article:cylinder#sphere-and-cone)); the whole cylinder side is $2\pi r\cdot2r=4\pi r^2$. The derivative of the volume is also the surface, $\frac{d}{dr}\frac43\pi r^3=4\pi r^2$: a thin extra layer of thickness $dr$ adds the surface times $dr$.`,
            T`**Luas permukaan bola adalah empat kali luas lingkaran besar:**
$$S=4\pi r^2.$$
Kupas sebuah jeruk dan letakkan potongan kulitnya di dalam lingkaran-lingkaran selebar jeruk itu: kulitnya memenuhi sekitar empat lingkaran.

**Contoh 6.** Untuk $r=7$ dengan $\pi=\frac{22}{7}$: $S=4\cdot\frac{22}{7}\cdot49=616$ cm², dan $V=\frac43\cdot\frac{22}{7}\cdot343\approx1437{,}33$ cm³.

**Setengah bola.** Setengah bola memuat $\frac23\pi r^3$; untuk $r=7$ sekitar $718{,}67$ cm³. Luas permukaannya bergantung pada bagian yang ada:
- **setengah bola pejal** memiliki belahan lengkung dan lingkaran besar yang datar, $2\pi r^2+\pi r^2=3\pi r^2$, yaitu $462$ cm² untuk $r=7$;
- **mangkuk** hanya memiliki belahan lengkung, $2\pi r^2$, yaitu $308$ cm².

**Luas dan volume.** Volume dibagi luas permukaan adalah $\frac r3$, sehingga bola kecil memiliki luas yang besar dibandingkan volumenya. Sepuluh bola berjari-jari $1$ memiliki luas $10$ kali satu bola, tetapi satu bola dengan volume total yang sama hanya sekitar $4{,}6$ kali; itulah sebabnya es serut mendinginkan minuman lebih cepat dan sel tetap kecil.

**Mengapa 4.** Dua bidang sejajar memotong luas yang sama dari bola dan dari tabung yang melingkupinya ([teorema kotak topi](article:cylinder#sphere-and-cone)); seluruh selimut tabung itu $2\pi r\cdot2r=4\pi r^2$. Turunan volume juga sama dengan luas, $\frac{d}{dr}\frac43\pi r^3=4\pi r^2$: lapisan tambahan setebal $dr$ menambah luas kali $dr$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- backward and hollow */
    {
      id: 'radius-and-hollow-balls',
      heading: L('How do you find the radius of a sphere, and the volume of a hollow ball?', 'Bagaimana mencari jari-jari bola, dan volume bola berongga?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Solve the formulas backward: from the volume $r=\sqrt[3]{\frac{3V}{4\pi}}$, from the surface $r=\sqrt{\frac{S}{4\pi}}$. A hollow ball with outer radius $R$ and inner radius $r$ is the big ball minus the small one, $\frac43\pi(R^3-r^3)$.**

**Example 7.** A ball that holds one liter, $1000$ cm³, has $r=\sqrt[3]{\frac{3000}{4\pi}}\approx6.20$ cm, about $12.4$ cm across: a liter is a smaller ball than most people guess.

**Example 8.** A ball with surface $616$ cm² ($\pi=\frac{22}{7}$) has $r^2=\frac{616}{4}\cdot\frac{7}{22}=49$, so $r=7$ cm.

**Example 9, a ping-pong ball.** It is $4$ cm across with a wall about $0.04$ cm thick, so $R=2$ and $r=1.96$: the plastic is $\frac43\pi(8-7.53)\approx1.97$ cm³. With plastic of about $1.4$ g/cm³ that is $2.8$ g, close to the $2.7$ g of a real ball.

**A thin wall.** For a thin shell, surface times thickness is a good estimate: $4\pi R^2(R-r)\approx2.01$ cm³ here, a little too much, because the inside surface is smaller than the outside.`,
            T`**Selesaikan rumusnya mundur: dari volume $r=\sqrt[3]{\frac{3V}{4\pi}}$, dari luas $r=\sqrt{\frac{S}{4\pi}}$. Bola berongga dengan jari-jari luar $R$ dan jari-jari dalam $r$ adalah bola besar dikurangi bola kecil, $\frac43\pi(R^3-r^3)$.**

**Contoh 7.** Bola yang memuat satu liter, $1000$ cm³, memiliki $r=\sqrt[3]{\frac{3000}{4\pi}}\approx6{,}20$ cm, selebar sekitar $12{,}4$ cm: satu liter adalah bola yang lebih kecil daripada perkiraan kebanyakan orang.

**Contoh 8.** Bola dengan luas $616$ cm² ($\pi=\frac{22}{7}$) memiliki $r^2=\frac{616}{4}\cdot\frac{7}{22}=49$, sehingga $r=7$ cm.

**Contoh 9, bola pingpong.** Bola itu selebar $4$ cm dengan dinding setebal sekitar $0{,}04$ cm, sehingga $R=2$ dan $r=1{,}96$: plastiknya $\frac43\pi(8-7{,}53)\approx1{,}97$ cm³. Dengan plastik sekitar $1{,}4$ g/cm³ massanya $2{,}8$ g, dekat dengan $2{,}7$ g bola sungguhan.

**Dinding tipis.** Untuk kulit yang tipis, luas kali tebal adalah taksiran yang baik: $4\pi R^2(R-r)\approx2{,}01$ cm³ di sini, sedikit terlalu besar, karena permukaan dalamnya lebih kecil daripada permukaan luarnya.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- cap */
    {
      id: 'spherical-cap',
      heading: L('How do you find the volume of a spherical cap, or the liquid in a spherical tank?', 'Bagaimana mencari volume tudung bola, atau cairan dalam tangki bola?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A plane cuts a cap of height $h$ from a ball of radius $r$; the cap holds**
$$V=\frac13\pi h^2(3r-h),$$
**and its curved surface is $2\pi rh$.** At $h=r$ it is a hemisphere, $\frac23\pi r^3$, and at $h=2r$ the whole ball. The same formula gives the liquid in a spherical tank filled to depth $h$.

**Example 10, a spherical tank.** A tank of radius $1$ m holds $\frac43\pi\approx4.19$ m³. Filled to $0.5$ m, a quarter of its depth, it holds $\frac13\pi\cdot0.25\cdot2.5\approx0.654$ m³, only $15.6\%$; at $1.5$ m it holds $84.4\%$. A [lying cylindrical tank](article:cylinder#lying-tank) at a quarter of its depth holds $19.6\%$: a ball is even narrower near the bottom.

**A dipstick.** For tenths of the volume, solve for the depth by bisection: in a tank of radius $1$ m, $10\%$ is at about $0.392$ m and $90\%$ at $1.608$ m.

**The curved area.** The curved area $2\pi rh$ depends only on the height of the cap, not on where it is, the hat-box theorem again: a slice of an orange $1$ cm thick has the same peel whether it is cut near the middle or near the end.`,
            T`**Sebuah bidang memotong tudung setinggi $h$ dari bola berjari-jari $r$; tudung itu memuat**
$$V=\frac13\pi h^2(3r-h),$$
**dan permukaan lengkungnya $2\pi rh$.** Pada $h=r$ tudung itu setengah bola, $\frac23\pi r^3$, dan pada $h=2r$ bola utuh. Rumus yang sama memberi cairan dalam tangki bola yang terisi sampai kedalaman $h$.

**Contoh 10, tangki bola.** Tangki berjari-jari $1$ m memuat $\frac43\pi\approx4{,}19$ m³. Terisi sampai $0{,}5$ m, seperempat kedalamannya, tangki itu memuat $\frac13\pi\cdot0{,}25\cdot2{,}5\approx0{,}654$ m³, hanya $15{,}6\%$; pada $1{,}5$ m memuat $84{,}4\%$. [Tangki tabung yang terbaring](article:cylinder#lying-tank) pada seperempat kedalamannya memuat $19{,}6\%$: bola lebih sempit lagi di dekat dasar.

**Tongkat ukur.** Untuk sepersepuluh volume, cari kedalamannya dengan bisection: pada tangki berjari-jari $1$ m, $10\%$ berada pada kedalaman sekitar $0{,}392$ m dan $90\%$ pada $1{,}608$ m.

**Luas lengkungnya.** Luas lengkung $2\pi rh$ hanya bergantung pada tinggi tudung, bukan letaknya, lagi-lagi teorema kotak topi: irisan jeruk setebal $1$ cm memiliki kulit yang sama luasnya, entah dipotong di dekat tengah atau di dekat ujung.`,
          ),
        },
        { kind: 'widget', name: 'sbcap' },
      ],
    },

    /* ----------------------------------------------------------------------------- Earth */
    {
      id: 'distances-on-earth',
      heading: L('How far apart are two places on the Earth?', 'Seberapa jauh dua tempat di Bumi?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The shortest way between two points on a sphere runs along the great circle through them, and its length is the radius times the angle between the points at the center, in radians. From latitudes $\varphi$ and longitudes $\lambda$, the haversine formula finds that angle.**

With $c=\cos\varphi_1\cos\varphi_2$, compute
$$a=\sin^2\frac{\Delta\varphi}{2}+c\sin^2\frac{\Delta\lambda}{2},$$
and then the distance is
$$d=2R\arcsin\sqrt a.$$

**Example 11.** With the Earth as a ball of radius $6371$ km: Jakarta to Surabaya is about $663$ km, Jakarta to Mecca $7916$ km, and Sabang to Merauke, the two ends of Indonesia, $5248$ km along the surface. A straight tunnel through the Earth from Sabang to Merauke would be $5101$ km. From Jakarta to New York, almost on the other side of the world, the surface way is $16177$ km and the tunnel $12168$ km.

**Bands of latitude.** The part of the Earth's surface between latitudes $\varphi_1$ and $\varphi_2$ is $\frac12\left(\sin\varphi_2-\sin\varphi_1\right)$ of the whole. From the equator to $30^\circ$ N is already a quarter of the Earth; the tropics, within $23.44^\circ$ of the equator, are $39.8\%$; the band of Indonesia, from $6^\circ$ N to $11^\circ$ S, is $14.8\%$. The whole surface is about $510$ million km².

The Earth is slightly flattened, about $0.3\%$ shorter from pole to pole, so these distances are good to about half a percent; navigation software uses an ellipsoid. The angle between the radii at the center is the same as in [arcs and sectors](article:circles#arcs-and-sectors) of a circle.`,
            T`**Jalan terpendek antara dua titik pada bola mengikuti lingkaran besar yang melalui keduanya, dan panjangnya adalah jari-jari kali sudut antara kedua titik di titik pusat, dalam radian. Dari lintang $\varphi$ dan bujur $\lambda$, rumus haversine mencari sudut itu.**

Dengan $c=\cos\varphi_1\cos\varphi_2$, hitung
$$a=\sin^2\frac{\Delta\varphi}{2}+c\sin^2\frac{\Delta\lambda}{2},$$
lalu jaraknya
$$d=2R\arcsin\sqrt a.$$

**Contoh 11.** Dengan Bumi sebagai bola berjari-jari $6371$ km: Jakarta ke Surabaya sekitar $663$ km, Jakarta ke Mekah $7916$ km, dan Sabang ke Merauke, kedua ujung Indonesia, $5248$ km sepanjang permukaan. Terowongan lurus menembus Bumi dari Sabang ke Merauke akan sepanjang $5101$ km. Dari Jakarta ke New York, hampir di sisi lain dunia, jalan di permukaan $16177$ km dan terowongannya $12168$ km.

**Jalur lintang.** Bagian permukaan Bumi di antara lintang $\varphi_1$ dan $\varphi_2$ adalah $\frac12\left(\sin\varphi_2-\sin\varphi_1\right)$ dari keseluruhan. Dari khatulistiwa sampai $30^\circ$ LU sudah seperempat Bumi; daerah tropis, dalam $23{,}44^\circ$ dari khatulistiwa, $39{,}8\%$; jalur Indonesia, dari $6^\circ$ LU sampai $11^\circ$ LS, $14{,}8\%$. Seluruh permukaannya sekitar $510$ juta km².

Bumi sedikit pepat, sekitar $0{,}3\%$ lebih pendek dari kutub ke kutub, sehingga jarak-jarak ini teliti sampai sekitar setengah persen; perangkat lunak navigasi memakai elipsoid. Sudut antara jari-jari di titik pusat sama seperti pada [busur dan juring](article:circles#arcs-and-sectors) lingkaran.`,
          ),
        },
        { kind: 'widget', name: 'sbglobe' },
      ],
    },

    /* ----------------------------------------------------------------------------- packing */
    {
      id: 'packing',
      heading: L('How tightly can balls be packed?', 'Seberapa rapat bola dapat disusun?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Equal balls stacked like oranges at a market, each layer sitting in the hollows of the one below, fill $\frac{\pi}{3\sqrt2}\approx74.05\%$ of space, and no arrangement does better.** Kepler guessed this in 1611; Thomas Hales proved it in 1998 with a long computer search, and a computer-checked version of the proof was finished in 2014.

**Other arrangements.** Balls in a square grid, each in its own cube, fill only $\frac\pi6\approx52.36\%$, the share of a [ball inside a cube](article:cube#spheres-and-cubes). Balls poured at random into a jar settle at about $64\%$.

**Example 12.** A box of $1$ liter filled with marbles holds about $0.64$ liter of glass and $0.36$ liter of air; stacked with care like oranges, the glass rises to about $0.74$ liter. To count sweets in a jar, estimate the jar's volume, take about two thirds, and divide by the volume of one sweet.`,
            T`**Bola-bola sama yang disusun seperti jeruk di pasar, setiap lapisan duduk di cekungan lapisan di bawahnya, mengisi $\frac{\pi}{3\sqrt2}\approx74{,}05\%$ ruang, dan tidak ada susunan yang lebih baik.** Kepler menduganya pada 1611; Thomas Hales membuktikannya pada 1998 dengan pencarian komputer yang panjang, dan versi buktinya yang diperiksa komputer selesai pada 2014.

**Susunan lain.** Bola dalam kisi persegi, masing-masing dalam kubusnya sendiri, hanya mengisi $\frac\pi6\approx52{,}36\%$, bagian [bola di dalam kubus](article:cube#spheres-and-cubes). Bola yang dituang acak ke dalam toples mengendap sekitar $64\%$.

**Contoh 12.** Kotak $1$ liter yang diisi kelereng memuat sekitar $0{,}64$ liter kaca dan $0{,}36$ liter udara; jika disusun rapi seperti jeruk, kacanya naik menjadi sekitar $0{,}74$ liter. Untuk menaksir banyak permen dalam toples, taksir volume toples, ambil sekitar dua pertiganya, lalu bagi dengan volume satu permen.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- code */
    {
      id: 'sphere-in-code',
      heading: L('How do you work with a sphere in a program?', 'Bagaimana bekerja dengan bola dalam program?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**In code each formula is one line; the care goes into the powers (´r ** 3´, not ´r * 3´), into degrees against radians for distances on the Earth (´math.radians´), and into problems without a formula, such as the depth of a spherical tank, which bisection solves.** The JavaScript below finds the volume of a ball by counting little cubes.`,
            T`**Dalam kode setiap rumus cukup satu baris; yang perlu diperhatikan adalah pangkatnya (´r ** 3´, bukan ´r * 3´), derajat terhadap radian untuk jarak di Bumi (´math.radians´), dan soal tanpa rumus, seperti kedalaman tangki bola, yang diselesaikan dengan bisection.** JavaScript di bawah mencari volume bola dengan menghitung kubus-kubus kecil.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('Python: a ball, a spherical tank and a distance on the Earth', 'Python: bola, tangki bola, dan jarak di Bumi'),
          code: `import math


def sphere(r, pi=math.pi):
    """Volume and surface area of a sphere of radius r."""
    return 4 / 3 * pi * r ** 3, 4 * pi * r * r


print([round(v, 2) for v in sphere(21)])
print([round(v, 2) for v in sphere(21, 22 / 7)])
print(round((3 * 1000 / (4 * math.pi)) ** (1 / 3), 2))     # the radius of a one-liter ball, in cm


def cap(r, h):                     # a cap of height h, or a spherical tank filled to depth h
    return math.pi * h * h * (3 * r - h) / 3


full = 4 / 3 * math.pi
for d in (0.5, 1.0, 1.5):
    print(d, f'{cap(1, d) / full:.1%}')


def distance(lat1, lon1, lat2, lon2, R=6371):
    """Great-circle distance in km (haversine)."""
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(math.sqrt(a))


print(round(distance(5.8926, 95.3238, -8.4991, 140.4049)))   # Sabang to Merauke

# [38792.39, 5541.77]
# [38808.0, 5544.0]
# 6.2
# 0.5 15.6%
# 1.0 50.0%
# 1.5 84.4%
# 5248`,
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('JavaScript: the volume by counting little cubes, and packing', 'JavaScript: volume dengan menghitung kubus kecil, dan susunan bola'),
          code: `// the volume of a ball of radius 1: count the centers of 200 x 200 x 200 little cubes that fall inside it
const n = 200
let inside = 0
for (let i = 0; i < n; i++)
  for (let j = 0; j < n; j++)
    for (let k = 0; k < n; k++) {
      const x = -1 + (2 * (i + 0.5)) / n, y = -1 + (2 * (j + 0.5)) / n, z = -1 + (2 * (k + 0.5)) / n
      if (x * x + y * y + z * z < 1) inside++
    }
console.log(((inside * 8) / n ** 3).toFixed(4), ((4 / 3) * Math.PI).toFixed(4))

// how much of space balls fill: in a square grid, and stacked like oranges
console.log(((Math.PI / 6) * 100).toFixed(2) + '%', ((Math.PI / (3 * Math.SQRT2)) * 100).toFixed(2) + '%')

// 4.1889 4.1888
// 52.36% 74.05%`,
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('C++', 'C++'),
          code: `#include <cstdio>
#include <cmath>
using namespace std;

double cap(double r, double h) { return acos(-1.0) * h * h * (3 * r - h) / 3; }

int main() {
  double pi = acos(-1.0);
  // a ping-pong ball: outer radius 2 cm, inner radius 1.96 cm, plastic of about 1.4 g/cm3
  double shell = 4.0 / 3 * pi * (8 - 1.96 * 1.96 * 1.96);
  printf("shell=%.2f cm3 mass=%.1f g\\n", shell, shell * 1.4);
  // a dipstick for a spherical tank of radius 1: the depth at each tenth of the volume, by bisection
  double full = 4.0 / 3 * pi;
  for (int k = 1; k <= 9; k++) {
    double lo = 0, hi = 2;
    for (int i = 0; i < 60; i++) {
      double mid = (lo + hi) / 2;
      if (cap(1, mid) < full * k / 10) lo = mid; else hi = mid;
    }
    printf("%d0 percent at depth %.3f\\n", k, (lo + hi) / 2);
  }
  return 0;
}

/* output:
shell=1.97 cm3 mass=2.8 g
10 percent at depth 0.392
20 percent at depth 0.574
30 percent at depth 0.727
40 percent at depth 0.866
50 percent at depth 1.000
60 percent at depth 1.134
70 percent at depth 1.273
80 percent at depth 1.426
90 percent at depth 1.608
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('Who found the formulas of the sphere?', 'Siapa yang menemukan rumus-rumus bola?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Archimedes proved both formulas about 225 BCE, Chinese mathematicians found the volume again by slicing around 500 CE, and the sphere has served ever since to measure the Earth and to pack the most into the least space.**
- **Eratosthenes, about 240 BCE.** From the angle of the noon Sun at Syene and at Alexandria he estimated the Earth's circumference, the length of a great circle, within a few percent of the true value.
- **Archimedes, about 225 BCE.** *On the Sphere and Cylinder* proves the volume and the surface, and *The Method* shows how he first found the volume by balancing slices on a lever.
- **Zu Chongzhi and Zu Gengzhi, about 500 CE.** They compared the slices of a ball with those of a solid made of two crossed cylinders, the "double umbrella" of Liu Hui, and found the volume of the ball, a version of Cavalieri's principle a thousand years before Cavalieri.
- **Kepler, 1611.** In a little book on snowflakes he claimed that the stack of oranges is the densest packing of balls.
- **Hales, 1998 to 2014.** Thomas Hales proved Kepler's claim with a computer, and the Flyspeck project checked every step of the proof by computer in 2014.`,
            T`**Archimedes membuktikan kedua rumus sekitar 225 SM, matematikawan Tiongkok menemukan volumenya kembali dengan mengiris sekitar tahun 500, dan sejak itu bola dipakai untuk mengukur Bumi dan untuk memuat sebanyak mungkin dalam ruang sesempit mungkin.**
- **Eratosthenes, sekitar 240 SM.** Dari sudut matahari siang di Syene dan di Alexandria ia menaksir keliling Bumi, panjang sebuah lingkaran besar, hanya meleset beberapa persen dari nilai sebenarnya.
- **Archimedes, sekitar 225 SM.** *Tentang Bola dan Tabung* membuktikan volume dan luasnya, dan *The Method* menunjukkan bagaimana ia mula-mula menemukan volumenya dengan menyeimbangkan irisan pada tuas.
- **Zu Chongzhi dan Zu Gengzhi, sekitar tahun 500.** Mereka membandingkan irisan bola dengan irisan bangun dari dua tabung yang bersilangan, "payung ganda" Liu Hui, dan menemukan volume bola, sebuah versi prinsip Cavalieri seribu tahun sebelum Cavalieri.
- **Kepler, 1611.** Dalam buku kecil tentang kepingan salju ia menyatakan bahwa tumpukan jeruk adalah susunan bola yang paling rapat.
- **Hales, 1998 sampai 2014.** Thomas Hales membuktikan dugaan Kepler dengan komputer, dan proyek Flyspeck memeriksa setiap langkah buktinya dengan komputer pada 2014.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What are the common mistakes with the sphere?', 'Apa kesalahan umum pada bola?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The most common mistakes with spheres are the eight below, each with the correct statement.**

| Mistake | Correct |
|---|---|
| ❌ $V=\frac43\pi r^2$ | The volume has the cube, $\frac43\pi r^3$; the square belongs to the area. |
| ❌ $S=\pi r^2$ | That is one great circle; the sphere is four of them, $4\pi r^2$. |
| ❌ Use the diameter as $r$ | Halve it first; a ball $12$ cm across has $r=6$. |
| ❌ A hemisphere's surface is $2\pi r^2$ | Only for a bowl; a solid hemisphere has $3\pi r^2$ with its flat face. |
| ❌ Doubling the radius doubles the volume | It multiplies the volume by $8$ and the area by $4$. |
| ❌ A hollow ball is $\frac43\pi(R-r)^3$ | It is $\frac43\pi(R^3-r^3)$, the difference of two balls. |
| ❌ A tank at a quarter of its depth holds a quarter | A spherical tank at a quarter of its depth holds $15.6\%$. |
| ❌ Degrees straight into ´sin´ | Convert latitudes and longitudes to radians first. |`,
            T`**Kesalahan paling umum pada bola adalah delapan hal berikut, masing-masing dengan pernyataan yang benar.**

| Kesalahan | Yang benar |
|---|---|
| ❌ $V=\frac43\pi r^2$ | Volume memakai pangkat tiga, $\frac43\pi r^3$; kuadrat untuk luas. |
| ❌ $S=\pi r^2$ | Itu satu lingkaran besar; bola adalah empat lingkaran besar, $4\pi r^2$. |
| ❌ Memakai diameter sebagai $r$ | Bagi dua lebih dulu; bola selebar $12$ cm memiliki $r=6$. |
| ❌ Luas setengah bola adalah $2\pi r^2$ | Hanya untuk mangkuk; setengah bola pejal berluas $3\pi r^2$ dengan sisi datarnya. |
| ❌ Menggandakan jari-jari menggandakan volume | Volumenya menjadi $8$ kali dan luasnya $4$ kali. |
| ❌ Bola berongga adalah $\frac43\pi(R-r)^3$ | Volumenya $\frac43\pi(R^3-r^3)$, selisih dua bola. |
| ❌ Tangki pada seperempat kedalaman memuat seperempat | Tangki bola pada seperempat kedalamannya memuat $15{,}6\%$. |
| ❌ Derajat langsung ke ´sin´ | Ubah lintang dan bujur ke radian lebih dulu. |`,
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
              L(T`A sphere has no edges and no vertices.`, T`Bola tidak memiliki rusuk dan titik sudut.`),
              L(T`The surface area of a sphere is $\pi r^2$.`, T`Luas permukaan bola adalah $\pi r^2$.`),
              L(T`Every plane that cuts a sphere cuts it in a circle.`, T`Setiap bidang yang memotong bola memotongnya menurut lingkaran.`),
              L(T`A ball twice as wide holds twice as much.`, T`Bola yang dua kali lebih lebar memuat dua kali lebih banyak.`),
              L(T`The shortest way between two cities on the Earth follows a great circle.`, T`Jalan terpendek antara dua kota di Bumi mengikuti lingkaran besar.`),
              L(T`A sphere can be cut and unrolled flat without stretching.`, T`Bola dapat dipotong dan dibuka menjadi datar tanpa diregangkan.`),
            ],
            answer: [true, false, true, false, true, false],
            explain: L(
              T`The surface is $4\pi r^2$, a ball twice as wide holds $8$ times as much, and a sphere has no net. The rest is true.`,
              T`Luasnya $4\pi r^2$, bola yang dua kali lebih lebar memuat $8$ kali lebih banyak, dan bola tidak memiliki jaring-jaring. Sisanya benar.`,
            ),
            hint: L(T`Recall the orange peel, and that volume grows with the cube of the radius.`, T`Ingat kulit jeruk, dan bahwa volume bertambah menurut pangkat tiga jari-jari.`),
          },
        },
        {
          kind: 'activity',
          title: L('A volume', 'Sebuah volume'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`$r=\frac{21}{2}$, and $r^3=1157.625$.`, T`$r=\frac{21}{2}$, dan $r^3=1157{,}625$.`), L(T`$V=\frac43\cdot\frac{22}{7}\cdot1157.625$.`, T`$V=\frac43\cdot\frac{22}{7}\cdot1157{,}625$.`)],
            explain: L(T`$V=\frac43\cdot\frac{22}{7}\cdot1157.625=4851$ cm³.`, T`$V=\frac43\cdot\frac{22}{7}\cdot1157{,}625=4851$ cm³.`),
            prompt: L(T`Find the volume of a ball $21$ cm across, with $\pi=\frac{22}{7}$.`, T`Tentukan volume bola berdiameter $21$ cm, dengan $\pi=\frac{22}{7}$.`),
            given: String.raw`V=v`,
            blanks: [{ label: 'V =', answer: 4851 }],
          },
        },
        {
          kind: 'activity',
          title: L('A surface area', 'Luas permukaan'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`$S=4\pi r^2$.`, T`$S=4\pi r^2$.`), L(T`$4\cdot\frac{22}{7}\cdot49$.`, T`$4\cdot\frac{22}{7}\cdot49$.`)],
            explain: L(T`$S=4\cdot22\cdot7=616$ cm².`, T`$S=4\cdot22\cdot7=616$ cm².`),
            prompt: L(T`Find the surface area of a ball with radius $7$ cm, with $\pi=\frac{22}{7}$.`, T`Tentukan luas permukaan bola berjari-jari $7$ cm, dengan $\pi=\frac{22}{7}$.`),
            given: String.raw`S=v`,
            blanks: [{ label: 'S =', answer: 616 }],
          },
        },
        {
          kind: 'activity',
          title: L('With 3.14', 'Dengan 3,14'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`$r^3=27$.`, T`$r^3=27$.`), L(T`$V=\frac43\cdot3.14\cdot27=4\cdot3.14\cdot9$.`, T`$V=\frac43\cdot3{,}14\cdot27=4\cdot3{,}14\cdot9$.`)],
            explain: L(T`$V=36\cdot3.14=113.04$ cm³.`, T`$V=36\cdot3{,}14=113{,}04$ cm³.`),
            prompt: L(T`Find the volume of a ball with radius $3$ cm, with $\pi=3.14$.`, T`Tentukan volume bola berjari-jari $3$ cm, dengan $\pi=3{,}14$.`),
            given: String.raw`V=v`,
            blanks: [{ label: 'V =', answer: 113.04 }],
          },
        },
        {
          kind: 'activity',
          title: L('A hemisphere', 'Setengah bola'),
          step: {
            kind: 'math',
            id: 'p5',
            hints: [L(T`$V=\frac23\pi r^3$, and $21^3=9261$.`, T`$V=\frac23\pi r^3$, dan $21^3=9261$.`), L(T`$\frac23\cdot\frac{22}{7}\cdot9261$.`, T`$\frac23\cdot\frac{22}{7}\cdot9261$.`)],
            explain: L(T`$V=\frac23\cdot\frac{22}{7}\cdot9261=19404$ cm³, half of $38808$.`, T`$V=\frac23\cdot\frac{22}{7}\cdot9261=19404$ cm³, setengah dari $38808$.`),
            prompt: L(T`Find the volume of a hemisphere with radius $21$ cm, with $\pi=\frac{22}{7}$.`, T`Tentukan volume setengah bola berjari-jari $21$ cm, dengan $\pi=\frac{22}{7}$.`),
            given: String.raw`V=v`,
            blanks: [{ label: 'V =', answer: 19404 }],
          },
        },
        {
          kind: 'activity',
          title: L('Double the radius', 'Gandakan jari-jarinya'),
          step: {
            kind: 'quiz',
            id: 'p6',
            prompt: L(T`The radius of a ball is doubled. Its volume is multiplied by`, T`Jari-jari sebuah bola digandakan. Volumenya dikali`),
            options: [L(T`$8$`, T`$8$`), L(T`$2$`, T`$2$`), L(T`$4$`, T`$4$`), L(T`$6$`, T`$6$`)],
            answer: 0,
            explain: L(T`$\frac43\pi(2r)^3=8\cdot\frac43\pi r^3$: the radius is cubed.`, T`$\frac43\pi(2r)^3=8\cdot\frac43\pi r^3$: jari-jarinya dipangkatkan tiga.`),
            hint: L(T`Put $2r$ in place of $r$ in $\frac43\pi r^3$.`, T`Ganti $r$ dengan $2r$ pada $\frac43\pi r^3$.`),
          },
        },
        {
          kind: 'activity',
          title: L('A solid hemisphere', 'Setengah bola pejal'),
          step: {
            kind: 'math',
            id: 'p7',
            hints: [L(T`The curved half is $2\pi r^2$ and the flat face $\pi r^2$.`, T`Belahan lengkungnya $2\pi r^2$ dan sisi datarnya $\pi r^2$.`), L(T`$3\cdot\frac{22}{7}\cdot49$.`, T`$3\cdot\frac{22}{7}\cdot49$.`)],
            explain: L(T`$S=3\pi r^2=3\cdot22\cdot7=462$ cm².`, T`$S=3\pi r^2=3\cdot22\cdot7=462$ cm².`),
            prompt: L(T`Find the whole surface of a solid hemisphere with radius $7$ cm, with $\pi=\frac{22}{7}$.`, T`Tentukan luas seluruh permukaan setengah bola pejal berjari-jari $7$ cm, dengan $\pi=\frac{22}{7}$.`),
            given: String.raw`S=v`,
            blanks: [{ label: 'S =', answer: 462 }],
          },
        },
        {
          kind: 'activity',
          title: L('The radius from the area', 'Jari-jari dari luas'),
          step: {
            kind: 'math',
            id: 'p8',
            hints: [L(T`$r^2=\frac{S}{4\pi}=\frac{1386}{4}\cdot\frac{7}{22}$.`, T`$r^2=\frac{S}{4\pi}=\frac{1386}{4}\cdot\frac{7}{22}$.`), L(T`$r^2=110.25$.`, T`$r^2=110{,}25$.`)],
            explain: L(T`$r=\sqrt{110.25}=10.5$ cm.`, T`$r=\sqrt{110{,}25}=10{,}5$ cm.`),
            prompt: L(T`A ball has surface area $1386$ cm² ($\pi=\frac{22}{7}$). Find its radius.`, T`Sebuah bola berluas permukaan $1386$ cm² ($\pi=\frac{22}{7}$). Tentukan jari-jarinya.`),
            given: String.raw`r=v`,
            blanks: [{ label: 'r =', answer: 10.5 }],
          },
        },
        {
          kind: 'activity',
          title: L('A spherical tank', 'Tangki bola'),
          step: {
            kind: 'quiz',
            id: 'p9',
            prompt: L(T`A spherical tank is filled to a quarter of its depth. Roughly how full is it?`, T`Sebuah tangki bola terisi sampai seperempat kedalamannya. Kira-kira seberapa penuh tangki itu?`),
            options: [L(T`about $16\%$`, T`sekitar $16\%$`), L(T`$25\%$`, T`$25\%$`), L(T`about $20\%$`, T`sekitar $20\%$`), L(T`about $35\%$`, T`sekitar $35\%$`)],
            answer: 0,
            explain: L(T`The cap of height $\frac r2$ holds $\frac13\pi\frac{r^2}{4}\cdot\frac{5r}{2}=\frac{5}{32}$ of the ball, about $15.6\%$.`, T`Tudung setinggi $\frac r2$ memuat $\frac13\pi\frac{r^2}{4}\cdot\frac{5r}{2}=\frac{5}{32}$ bola, sekitar $15{,}6\%$.`),
            hint: L(T`Use the cap formula with $h=\frac r2$.`, T`Pakai rumus tudung dengan $h=\frac r2$.`),
          },
        },
        {
          kind: 'activity',
          title: L('Oranges', 'Jeruk'),
          step: {
            kind: 'quiz',
            id: 'p10',
            prompt: L(T`What share of space do equal balls fill when stacked like oranges at a market?`, T`Berapa bagian ruang yang diisi bola-bola sama yang disusun seperti jeruk di pasar?`),
            options: [L(T`about $74\%$`, T`sekitar $74\%$`), L(T`about $52\%$`, T`sekitar $52\%$`), L(T`about $64\%$`, T`sekitar $64\%$`), L(T`$100\%$`, T`$100\%$`)],
            answer: 0,
            explain: L(T`$\frac{\pi}{3\sqrt2}\approx74.05\%$, the densest packing (Kepler's conjecture, proved by Hales).`, T`$\frac{\pi}{3\sqrt2}\approx74{,}05\%$, susunan paling rapat (konjektur Kepler, dibuktikan Hales).`),
            hint: L(T`A square grid gives about $52\%$ and random pouring about $64\%$; the oranges do better than both.`, T`Kisi persegi memberi sekitar $52\%$ dan tuangan acak sekitar $64\%$; jeruk lebih baik daripada keduanya.`),
          },
        },
      ],
    },

    /* ----------------------------------------------------------------------------- summary */
    {
      id: 'summary',
      heading: L('Summary: the sphere at a glance', 'Ringkasan: bola sekilas'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`- **Parts:** center, radius $r$, diameter $2r$, great circles; one curved face, no edges, no vertices, no net.
- **Volume:** $V=\frac43\pi r^3$, by slicing a half ball against a cylinder minus a cone.
- **Surface:** $S=4\pi r^2$; solid hemisphere $3\pi r^2$, bowl $2\pi r^2$.
- **Backward:** $r=\sqrt[3]{\frac{3V}{4\pi}}$, $r=\sqrt{\frac{S}{4\pi}}$; hollow ball $\frac43\pi(R^3-r^3)$.
- **Cap:** $\frac13\pi h^2(3r-h)$, curved area $2\pi rh$; a quarter of the depth of a spherical tank is $15.6\%$.
- **Earth:** great-circle distance $2R\arcsin\sqrt a$ with the haversine $a$; bands of latitude $\frac12(\sin\varphi_2-\sin\varphi_1)$.
- **Packing:** square grid $52.36\%$, random about $64\%$, oranges $74.05\%$, the best.
- **Code:** ´r ** 3´, radians, bisection for the depths of a tank.`,
            T`- **Bagian:** titik pusat, jari-jari $r$, diameter $2r$, lingkaran besar; satu sisi lengkung, tanpa rusuk, tanpa titik sudut, tanpa jaring-jaring.
- **Volume:** $V=\frac43\pi r^3$, dari mengiris setengah bola terhadap tabung dikurangi kerucut.
- **Luas:** $S=4\pi r^2$; setengah bola pejal $3\pi r^2$, mangkuk $2\pi r^2$.
- **Mundur:** $r=\sqrt[3]{\frac{3V}{4\pi}}$, $r=\sqrt{\frac{S}{4\pi}}$; bola berongga $\frac43\pi(R^3-r^3)$.
- **Tudung:** $\frac13\pi h^2(3r-h)$, luas lengkung $2\pi rh$; seperempat kedalaman tangki bola adalah $15{,}6\%$.
- **Bumi:** jarak lingkaran besar $2R\arcsin\sqrt a$ dengan $a$ dari haversine; jalur lintang $\frac12(\sin\varphi_2-\sin\varphi_1)$.
- **Susunan:** kisi persegi $52{,}36\%$, acak sekitar $64\%$, jeruk $74{,}05\%$, yang terbaik.
- **Kode:** ´r ** 3´, radian, bisection untuk kedalaman tangki.`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Sphere', 'Bola'), definition: L('The set of all points in space at the same distance, the radius, from a fixed point, the center.', 'Himpunan semua titik di ruang yang berjarak sama, yaitu jari-jari, dari satu titik tetap, yaitu titik pusat.') },
    { term: L('Ball', 'Bola pejal'), definition: L('The solid enclosed by a sphere, all the points no farther than the radius from the center.', 'Bangun pejal yang dilingkupi bola, yaitu semua titik yang jaraknya dari titik pusat tidak lebih dari jari-jari.') },
    { term: L('Great circle', 'Lingkaran besar'), definition: L('A circle cut from a sphere by a plane through its center; it has the same radius as the sphere.', 'Lingkaran hasil potongan bola oleh bidang yang melalui titik pusatnya; jari-jarinya sama dengan jari-jari bola.') },
    { term: L('Hemisphere', 'Setengah bola'), definition: L('Half of a sphere, cut off by a great circle.', 'Separuh bola yang dipotong oleh lingkaran besar.') },
    { term: L('Spherical cap', 'Tudung bola'), definition: L('The part of a ball cut off by a plane; its volume is one third of pi times h squared times three r minus h.', 'Bagian bola yang dipotong oleh sebuah bidang; volumenya sepertiga pi kali h kuadrat kali tiga r dikurangi h.') },
    { term: L('Great-circle distance', 'Jarak lingkaran besar'), definition: L('The length of the shortest path between two points along the surface of a sphere.', 'Panjang lintasan terpendek antara dua titik sepanjang permukaan bola.') },
    { term: L('Sphere packing', 'Susunan bola'), definition: L('An arrangement of equal balls that do not overlap; the densest fills about 74 percent of space.', 'Penataan bola-bola sama yang tidak saling tumpang tindih; yang paling rapat mengisi sekitar 74 persen ruang.') },
  ],

  howTo: [
    {
      name: L('How to work out a sphere from its radius', 'Cara menghitung bola dari jari-jarinya'),
      description: L('Find the radius, then the volume with its cube and the surface area with its square.', 'Cari jari-jari, lalu volume dengan pangkat tiganya dan luas dengan kuadratnya.'),
      steps: [
        { name: L('Find the radius', 'Cari jari-jari'), text: L('If the diameter is given, halve it; choose the value of pi the problem asks for.', 'Jika diameternya yang diketahui, bagi dua; pilih nilai pi yang diminta soal.') },
        { name: L('Compute the volume', 'Hitung volume'), text: L('Multiply four thirds by pi and by the radius cubed.', 'Kalikan empat pertiga dengan pi dan dengan jari-jari pangkat tiga.') },
        { name: L('Compute the surface area', 'Hitung luas permukaan'), text: L('Multiply four by pi and by the radius squared.', 'Kalikan empat dengan pi dan dengan jari-jari kuadrat.') },
        { name: L('Adjust for halves', 'Sesuaikan untuk setengah bola'), text: L('For a hemisphere halve the volume, and take three times pi r squared for a solid one or two times for a bowl.', 'Untuk setengah bola bagi dua volumenya, dan ambil tiga kali pi r kuadrat untuk yang pejal atau dua kali untuk mangkuk.') },
      ],
    },
  ],

  faq: [
    {
      q: L('What is the formula for the volume of a sphere?', 'Apa rumus volume bola?'),
      a: L(
        'The volume is four thirds of pi times the radius cubed. A ball with radius 3 centimeters holds 36 pi, about 113 cubic centimeters.',
        'Volumenya empat pertiga dari pi kali jari-jari pangkat tiga. Bola berjari-jari 3 sentimeter memuat 36 pi, sekitar 113 sentimeter kubik.',
      ),
    },
    {
      q: L('What is the surface area of a sphere?', 'Berapa luas permukaan bola?'),
      a: L(
        'It is four times pi times the radius squared, the area of four great circles. A ball with radius 7 centimeters has a surface of about 616 square centimeters.',
        'Luasnya empat kali pi kali jari-jari kuadrat, sama dengan empat lingkaran besar. Bola berjari-jari 7 sentimeter memiliki luas permukaan sekitar 616 sentimeter persegi.',
      ),
    },
    {
      q: L('What is the surface area of a hemisphere?', 'Berapa luas permukaan setengah bola?'),
      a: L(
        'A solid hemisphere has three times pi times the radius squared: the curved half plus the flat circle. A bowl without the flat face has only two times pi times the radius squared.',
        'Setengah bola pejal berluas tiga kali pi kali jari-jari kuadrat: belahan lengkung ditambah lingkaran datar. Mangkuk tanpa sisi datar hanya berluas dua kali pi kali jari-jari kuadrat.',
      ),
    },
    {
      q: L('How do you find the radius of a sphere from its volume?', 'Bagaimana mencari jari-jari bola dari volumenya?'),
      a: L(
        'Multiply the volume by three, divide by four pi, and take the cube root. A ball of one liter, 1000 cubic centimeters, has a radius of about 6.2 centimeters.',
        'Kalikan volume dengan tiga, bagi dengan empat pi, lalu ambil akar pangkat tiga. Bola satu liter, 1000 sentimeter kubik, berjari-jari sekitar 6,2 sentimeter.',
      ),
    },
    {
      q: L('How many faces, edges and vertices does a sphere have?', 'Berapa sisi, rusuk, dan titik sudut bola?'),
      a: L(
        'A sphere has one curved face and no edges or vertices. It cannot be flattened without stretching, so it has no net, which is why flat world maps always distort.',
        'Bola memiliki satu sisi lengkung dan tidak memiliki rusuk maupun titik sudut. Bola tidak dapat diratakan tanpa diregangkan, sehingga tidak memiliki jaring-jaring, itulah sebabnya peta dunia yang datar selalu mengubah bentuk.',
      ),
    },
    {
      q: L('How do you calculate the distance between two cities on the Earth?', 'Bagaimana menghitung jarak dua kota di Bumi?'),
      a: L(
        'Treat the Earth as a ball of radius 6371 kilometers and use the haversine formula with the latitudes and longitudes in radians. It gives the great-circle distance, the shortest way along the surface.',
        'Anggap Bumi sebagai bola berjari-jari 6371 kilometer dan pakai rumus haversine dengan lintang dan bujur dalam radian. Rumus itu memberi jarak lingkaran besar, jalan terpendek sepanjang permukaan.',
      ),
    },
    {
      q: L('What is the densest way to pack spheres?', 'Bagaimana cara menyusun bola yang paling rapat?'),
      a: L(
        'Stack them like oranges at a market, each layer in the hollows of the one below. They then fill about 74 percent of space, which Kepler guessed and Thomas Hales proved is the most possible.',
        'Tumpuk seperti jeruk di pasar, setiap lapisan di cekungan lapisan di bawahnya. Bola-bola itu mengisi sekitar 74 persen ruang, yang diduga Kepler dan dibuktikan Thomas Hales sebagai yang paling banyak.',
      ),
    },
  ],

  references: [
    { title: 'On the Sphere and Cylinder (in The Works of Archimedes)', author: 'Archimedes (trans. T. L. Heath)', year: 1897, source: 'Cambridge University Press' },
    { title: 'A proof of the Kepler conjecture', author: 'Thomas C. Hales', year: 2005, source: 'Annals of Mathematics 162' },
    { title: 'A formal proof of the Kepler conjecture', author: 'Thomas Hales and others', year: 2017, source: 'Forum of Mathematics, Pi 5' },
  ],

  related: ['cylinder', 'cone', 'cube', 'circles'],
}
