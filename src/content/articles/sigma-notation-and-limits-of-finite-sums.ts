import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './sigma-notation-and-limits-of-finite-sums.meta'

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
    T`**Sigma notation writes a long sum with the Greek letter Σ, a rule for the general term, and the first and last value of a counting index.** A few rules and the formulas for the sums of integers, squares and cubes turn such sums into short expressions, and the limit of those expressions gives exact areas.`,
    T`**Notasi sigma menulis jumlah yang panjang dengan huruf Yunani Σ, rumus suku umum, serta nilai awal dan akhir sebuah indeks penghitung.** Beberapa sifat dan rumus jumlah bilangan asli, kuadrat, dan kubik mengubah jumlah seperti itu menjadi bentuk pendek, dan limit bentuk itu memberi luas yang eksak.`,
  ),

  keyPoints: [
    L(
      T`In $\sum_{k=m}^{n}a_k$ the index $k$ runs through the whole numbers from $m$ to $n$, so there are $n-m+1$ terms.`,
      T`Pada $\sum_{k=m}^{n}a_k$ indeks $k$ berjalan melalui bilangan bulat dari $m$ sampai $n$, sehingga banyak sukunya $n-m+1$.`,
    ),
    L(
      T`Sums split over addition and subtraction and constant factors come out, but a sum of products is not the product of the sums.`,
      T`Jumlah dapat dipecah pada penjumlahan dan pengurangan serta faktor konstan boleh dikeluarkan, tetapi jumlah hasil kali bukan hasil kali jumlah.`,
    ),
    L(
      T`$\sum k=\frac{n(n+1)}{2}$, $\sum k^2=\frac{n(n+1)(2n+1)}{6}$ and $\sum k^3=\left(\frac{n(n+1)}{2}\right)^2$.`,
      T`$\sum k=\frac{n(n+1)}{2}$, $\sum k^2=\frac{n(n+1)(2n+1)}{6}$, dan $\sum k^3=\left(\frac{n(n+1)}{2}\right)^2$.`,
    ),
    L(
      T`The right-end sums for $9-x^2$ on $[0,3]$ equal $27-\frac92\left(1+\frac1n\right)\left(2+\frac1n\right)$, and their limit is exactly $18$.`,
      T`Jumlah ujung kanan untuk $9-x^2$ pada $[0,3]$ sama dengan $27-\frac92\left(1+\frac1n\right)\left(2+\frac1n\right)$, dan limitnya tepat $18$.`,
    ),
    L(
      T`A Riemann sum may use pieces of different widths; what must shrink to zero is the width of the widest piece, called the norm.`,
      T`Jumlah Riemann boleh memakai bagian dengan lebar berbeda; yang harus mengecil menuju nol adalah lebar bagian terlebar, yang disebut norma.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- the notation */
    {
      id: 'what-is-sigma-notation',
      heading: L('What is sigma notation?', 'Apa itu notasi sigma?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**It is a compact way to write a sum whose terms follow a rule: the symbol Σ means add, and the writing around it says which terms.** Estimating an [area with rectangles](article:area-and-estimating-with-finite-sums) soon needs a hundred or a thousand terms, far too many to write out.

$$\sum_{k=1}^{5}(3k+1)=4+7+10+13+16=50$$

| Part | In the example | Meaning |
|---|---|---|
| $\sum$ | capital sigma | add the terms |
| index | $k$ | the counter that changes from term to term |
| lower limit | $k=1$ | the first value of the counter |
| upper limit | $5$ | the last value of the counter |
| general term | $3k+1$ | the rule that produces each term |

Read it aloud as "the sum of $3k+1$ for $k$ from $1$ to $5$". Substitute $k=1$, then $k=2$, and so on up to $5$, and add what comes out.

The counter steps up by exactly $1$ each time, so a sum from $m$ to $n$ has $n-m+1$ terms. From $4$ to $10$ there are $7$ terms, not $6$.`,
            T`**Ini cara ringkas menulis jumlah yang sukunya mengikuti aturan: lambang Σ berarti jumlahkan, dan tulisan di sekitarnya mengatakan suku mana saja.** Menaksir [luas dengan persegi panjang](article:area-and-estimating-with-finite-sums) segera memerlukan seratus atau seribu suku, terlalu banyak untuk ditulis satu per satu.

$$\sum_{k=1}^{5}(3k+1)=4+7+10+13+16=50$$

| Bagian | Pada contoh | Arti |
|---|---|---|
| $\sum$ | sigma kapital | jumlahkan suku-sukunya |
| indeks | $k$ | penghitung yang berubah dari suku ke suku |
| batas bawah | $k=1$ | nilai pertama penghitung |
| batas atas | $5$ | nilai terakhir penghitung |
| suku umum | $3k+1$ | aturan yang menghasilkan tiap suku |

Bacalah sebagai "jumlah $3k+1$ untuk $k$ dari $1$ sampai $5$". Masukkan $k=1$, lalu $k=2$, dan seterusnya sampai $5$, lalu jumlahkan hasilnya.

Penghitung naik tepat $1$ setiap kali, sehingga jumlah dari $m$ sampai $n$ memiliki $n-m+1$ suku. Dari $4$ sampai $10$ ada $7$ suku, bukan $6$.`,
          ),
        },
        { kind: 'widget', name: 'sgexpand' },
      ],
    },

    /* ----------------------------------------------------------------------------- writing sums */
    {
      id: 'writing-a-sum-with-sigma',
      heading: L('How do you write a long sum with sigma?', 'Bagaimana menulis jumlah panjang dengan sigma?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Find a formula that gives the terms one after another, then choose the starting and ending values of the index so that the first and last terms come out right.** Test the formula on at least the first two terms and the last one.

| Written out | In sigma notation |
|---|---|
| $1+4+9+16+25$ | $\sum_{k=1}^{5}k^2$ |
| $2+4+8+16+32+64$ | $\sum_{k=1}^{6}2^k$ |
| $1-2+3-4+5$ | $\sum_{k=1}^{5}(-1)^{k+1}k$ |
| $\frac12+\frac23+\frac34+\frac45$ | $\sum_{k=1}^{4}\frac{k}{k+1}$ |

A factor $(-1)^{k+1}$ makes the signs alternate, starting with plus.

The same sum can be written in many ways, because the index may start anywhere:

$$\sum_{k=1}^{5}(3k+1)=\sum_{j=0}^{4}(3j+4)=\sum_{i=3}^{7}(3i-5)$$

All three produce $4,7,10,13,16$. To shift an index, replace $k$ by $j+1$ in the term and subtract $1$ from both limits. The letter itself carries no meaning: $k$, $i$ and $j$ are only counters, and none of them appears in the value of the sum.`,
            T`**Cari rumus yang menghasilkan suku-suku secara berurutan, lalu pilih nilai awal dan akhir indeks agar suku pertama dan terakhirnya tepat.** Uji rumusnya paling tidak pada dua suku pertama dan suku terakhir.

| Ditulis lengkap | Dengan notasi sigma |
|---|---|
| $1+4+9+16+25$ | $\sum_{k=1}^{5}k^2$ |
| $2+4+8+16+32+64$ | $\sum_{k=1}^{6}2^k$ |
| $1-2+3-4+5$ | $\sum_{k=1}^{5}(-1)^{k+1}k$ |
| $\frac12+\frac23+\frac34+\frac45$ | $\sum_{k=1}^{4}\frac{k}{k+1}$ |

Faktor $(-1)^{k+1}$ membuat tandanya berselang-seling, dimulai dengan plus.

Jumlah yang sama dapat ditulis dengan banyak cara, karena indeks boleh mulai dari mana saja:

$$\sum_{k=1}^{5}(3k+1)=\sum_{j=0}^{4}(3j+4)=\sum_{i=3}^{7}(3i-5)$$

Ketiganya menghasilkan $4, 7, 10, 13, 16$. Untuk menggeser indeks, ganti $k$ dengan $j+1$ pada suku dan kurangi kedua batas dengan $1$. Hurufnya sendiri tidak berarti apa-apa: $k$, $i$, dan $j$ hanyalah penghitung, dan tidak satu pun muncul pada nilai jumlahnya.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- the rules */
    {
      id: 'rules-for-finite-sums',
      heading: L('What are the rules for finite sums?', 'Apa saja sifat notasi sigma?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**There are four: a sum of sums splits, a sum of differences splits, a constant factor comes out, and a constant added n times gives n times the constant.** They hold because a finite sum may be added in any order and grouped in any way.

| Rule | Formula |
|---|---|
| sum | $\sum_{k=1}^{n}(a_k+b_k)=\sum_{k=1}^{n}a_k+\sum_{k=1}^{n}b_k$ |
| difference | $\sum_{k=1}^{n}(a_k-b_k)=\sum_{k=1}^{n}a_k-\sum_{k=1}^{n}b_k$ |
| constant multiple | $\sum_{k=1}^{n}c\,a_k=c\sum_{k=1}^{n}a_k$ |
| constant value | $\sum_{k=1}^{n}c=n\,c$ |

For example, suppose $\sum_{k=1}^{10}a_k=7$ and $\sum_{k=1}^{10}b_k=-2$. Then

$$\sum_{k=1}^{10}(3a_k-b_k+4)=3\cdot 7-(-2)+10\cdot 4=63$$

Here "constant" means constant while the index runs. In $\sum_{k=1}^{n}\frac{k}{n}$ the number $n$ does not change from term to term, so $\frac1n$ may be taken outside. The counter $k$ may not.

There is no rule for products or powers. With $a=1,2,3$ and $b=4,5,6$ the sum of the products is $32$, while the product of the sums is $90$. In the same way $\sum a_k^2=14$ but $\left(\sum a_k\right)^2=36$.`,
            T`**Ada empat: jumlah dari penjumlahan dapat dipecah, jumlah dari pengurangan dapat dipecah, faktor konstan dapat dikeluarkan, dan konstanta yang dijumlahkan n kali menghasilkan n kali konstanta itu.** Semuanya berlaku karena jumlah hingga boleh dijumlahkan dalam urutan apa saja dan dikelompokkan sesuka kita.

| Sifat | Rumus |
|---|---|
| penjumlahan | $\sum_{k=1}^{n}(a_k+b_k)=\sum_{k=1}^{n}a_k+\sum_{k=1}^{n}b_k$ |
| pengurangan | $\sum_{k=1}^{n}(a_k-b_k)=\sum_{k=1}^{n}a_k-\sum_{k=1}^{n}b_k$ |
| kelipatan konstan | $\sum_{k=1}^{n}c\,a_k=c\sum_{k=1}^{n}a_k$ |
| nilai konstan | $\sum_{k=1}^{n}c=n\,c$ |

Sebagai contoh, misalkan $\sum_{k=1}^{10}a_k=7$ dan $\sum_{k=1}^{10}b_k=-2$. Maka

$$\sum_{k=1}^{10}(3a_k-b_k+4)=3\cdot 7-(-2)+10\cdot 4=63$$

"Konstan" di sini berarti tetap selama indeks berjalan. Pada $\sum_{k=1}^{n}\frac{k}{n}$ bilangan $n$ tidak berubah dari suku ke suku, sehingga $\frac1n$ boleh dikeluarkan. Penghitung $k$ tidak boleh.

Tidak ada sifat untuk hasil kali atau pangkat. Dengan $a=1, 2, 3$ dan $b=4, 5, 6$, jumlah hasil kalinya $32$, sedangkan hasil kali jumlahnya $90$. Demikian pula $\sum a_k^2=14$ tetapi $\left(\sum a_k\right)^2=36$.`,
          ),
        },
        { kind: 'widget', name: 'sgrules' },
      ],
    },

    /* ----------------------------------------------------------------------------- the formulas */
    {
      id: 'sums-of-integers-squares-and-cubes',
      heading: L('What are the formulas for sums of integers, squares and cubes?', 'Apa rumus jumlah bilangan asli, kuadrat, dan kubik?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Each of the three has a closed formula in n, so a sum with a million terms needs only a few multiplications.**

| Sum | Formula | $n=10$ | $n=100$ |
|---|---|---|---|
| $\sum_{k=1}^{n}k$ | $\frac{n(n+1)}{2}$ | $55$ | $5050$ |
| $\sum_{k=1}^{n}k^2$ | $\frac{n(n+1)(2n+1)}{6}$ | $385$ | $338350$ |
| $\sum_{k=1}^{n}k^3$ | $\left(\frac{n(n+1)}{2}\right)^2$ | $3025$ | $25502500$ |

The first formula can be proved by pairing the sum with itself written backward, the trick told about the young Gauss; it is worked out in the article on [arithmetic series](article:arithmetic-sequences-and-series#sum-of-an-arithmetic-series).

The third formula is surprising: the sum of the cubes is the square of the sum of the integers. For $n=4$, $1+8+27+64=100=10^2$. A picture explains it. Draw a square whose side is $1+2+\dots+n$ and cut it into L-shaped strips, the k-th strip of width $k$. That strip has area $k^3$:

$$\left(\tfrac{k(k+1)}{2}\right)^2-\left(\tfrac{(k-1)k}{2}\right)^2=k^3$$

In the widget, switch between the three powers and watch the pictures: a staircase, a row of squares, and the nested strips.`,
            T`**Ketiganya punya rumus tertutup dalam n, sehingga jumlah dengan sejuta suku hanya memerlukan beberapa perkalian.**

| Jumlah | Rumus | $n=10$ | $n=100$ |
|---|---|---|---|
| $\sum_{k=1}^{n}k$ | $\frac{n(n+1)}{2}$ | $55$ | $5050$ |
| $\sum_{k=1}^{n}k^2$ | $\frac{n(n+1)(2n+1)}{6}$ | $385$ | $338350$ |
| $\sum_{k=1}^{n}k^3$ | $\left(\frac{n(n+1)}{2}\right)^2$ | $3025$ | $25502500$ |

Rumus pertama dapat dibuktikan dengan memasangkan jumlah itu dengan tulisannya sendiri yang dibalik, siasat yang diceritakan tentang Gauss kecil; uraiannya ada pada artikel [deret aritmetika](article:arithmetic-sequences-and-series#sum-of-an-arithmetic-series).

Rumus ketiga mengejutkan: jumlah bilangan kubik sama dengan kuadrat jumlah bilangan aslinya. Untuk $n=4$, $1+8+27+64=100=10^2$. Sebuah gambar menjelaskannya. Gambarlah persegi bersisi $1+2+\dots+n$ lalu potong menjadi pita berbentuk L, pita ke-k selebar $k$. Pita itu luasnya $k^3$:

$$\left(\tfrac{k(k+1)}{2}\right)^2-\left(\tfrac{(k-1)k}{2}\right)^2=k^3$$

Pada widget, berpindahlah di antara ketiga pangkat dan amati gambarnya: sebuah tangga, sederet persegi, dan pita yang bersarang.`,
          ),
        },
        { kind: 'widget', name: 'sgpowers' },
      ],
    },

    /* ----------------------------------------------------------------------------- telescoping */
    {
      id: 'telescoping-sums',
      heading: L('What is a telescoping sum?', 'Apa itu jumlah teleskopik?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**It is a sum of differences in which each term cancels part of the next, so that only the two ends survive:** $\sum_{k=1}^{n}(b_{k+1}-b_k)=b_{n+1}-b_1$.

Since $\frac{1}{k(k+1)}=\frac1k-\frac1{k+1}$,

$$\sum_{k=1}^{n}\frac{1}{k(k+1)}=\left(1-\tfrac12\right)+\left(\tfrac12-\tfrac13\right)+\dots+\left(\tfrac1n-\tfrac1{n+1}\right)=\frac{n}{n+1}$$

For $n=99$ the value is $\frac{99}{100}$. On a number line the terms are neighboring segments that fill the stretch from $\frac1{n+1}$ to $1$ without gaps.

Telescoping also proves the formula for the squares. Add the identity $(k+1)^3-k^3=3k^2+3k+1$ for $k=1$ to $n$. The left side collapses to $(n+1)^3-1$, so

$$(n+1)^3-1=3\sum_{k=1}^{n}k^2+3\cdot\frac{n(n+1)}{2}+n$$

Solving for the unknown sum gives $\frac{n(n+1)(2n+1)}{6}$. With $n=4$ the left side is $124$ and the equation reads $124=3\sum k^2+30+4$, so the sum of the first four squares is $30$.

Once a formula has been guessed, it can also be confirmed by induction: check it for $n=1$, then show that adding the next term turns the formula for $n$ into the formula for $n+1$.`,
            T`**Itu jumlah selisih yang tiap sukunya menghapus sebagian suku berikutnya, sehingga hanya kedua ujung yang tersisa:** $\sum_{k=1}^{n}(b_{k+1}-b_k)=b_{n+1}-b_1$.

Karena $\frac{1}{k(k+1)}=\frac1k-\frac1{k+1}$,

$$\sum_{k=1}^{n}\frac{1}{k(k+1)}=\left(1-\tfrac12\right)+\left(\tfrac12-\tfrac13\right)+\dots+\left(\tfrac1n-\tfrac1{n+1}\right)=\frac{n}{n+1}$$

Untuk $n=99$ nilainya $\frac{99}{100}$. Pada garis bilangan, suku-sukunya adalah ruas bersebelahan yang mengisi bentang dari $\frac1{n+1}$ sampai $1$ tanpa celah.

Cara teleskopik juga membuktikan rumus jumlah kuadrat. Jumlahkan identitas $(k+1)^3-k^3=3k^2+3k+1$ untuk $k=1$ sampai $n$. Ruas kirinya runtuh menjadi $(n+1)^3-1$, sehingga

$$(n+1)^3-1=3\sum_{k=1}^{n}k^2+3\cdot\frac{n(n+1)}{2}+n$$

Menyelesaikan jumlah yang belum diketahui memberi $\frac{n(n+1)(2n+1)}{6}$. Dengan $n=4$ ruas kirinya $124$ dan persamaannya $124=3\sum k^2+30+4$, sehingga jumlah empat kuadrat pertama adalah $30$.

Setelah sebuah rumus diduga, ia juga bisa dipastikan dengan induksi: periksa untuk $n=1$, lalu tunjukkan bahwa menambahkan suku berikutnya mengubah rumus untuk $n$ menjadi rumus untuk $n+1$.`,
          ),
        },
        { kind: 'widget', name: 'sgtelescope' },
      ],
    },

    /* ----------------------------------------------------------------------------- using them */
    {
      id: 'evaluating-sums',
      heading: L('How do you evaluate a sum without adding term by term?', 'Bagaimana menghitung jumlah tanpa menambah satu per satu?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Use the four rules to break the sum into pieces that match a known formula, then put in the value of n.**

*A polynomial term.*

$$\sum_{k=1}^{20}(3k^2-2k+5)=3\sum k^2-2\sum k+\sum 5$$

With $n=20$ the three pieces are $3\cdot 2870$, $2\cdot 210$ and $20\cdot 5$, so the value is $8610-420+100=8290$.

*A sum that does not start at 1.* Take the full sum and remove the terms you do not want:

$$\sum_{k=11}^{20}k^2=\sum_{k=1}^{20}k^2-\sum_{k=1}^{10}k^2=2870-385=2485$$

Notice that the part removed ends at $10$, one below the lower limit.

*A product.* Multiply it out first. $\sum_{k=1}^{n}k(k+1)=\sum k^2+\sum k=\frac{n(n+1)(n+2)}{3}$.

*A power with a constant ratio.* Terms such as $2^k$ form a geometric series and follow a different formula: $\sum_{k=0}^{n-1}2^k=2^n-1$. See [geometric series](article:geometric-sequences-and-series).

Always test a result on a tiny case. Putting $n=1$ or $n=2$ into your final expression takes seconds and catches most slips.`,
            T`**Pakai keempat sifat untuk memecah jumlah menjadi potongan yang cocok dengan rumus yang sudah dikenal, lalu masukkan nilai n.**

*Suku polinomial.*

$$\sum_{k=1}^{20}(3k^2-2k+5)=3\sum k^2-2\sum k+\sum 5$$

Dengan $n=20$ ketiga potongannya $3\cdot 2870$, $2\cdot 210$, dan $20\cdot 5$, sehingga nilainya $8610-420+100=8290$.

*Jumlah yang tidak mulai dari 1.* Ambil jumlah penuh lalu buang suku yang tidak diinginkan:

$$\sum_{k=11}^{20}k^2=\sum_{k=1}^{20}k^2-\sum_{k=1}^{10}k^2=2870-385=2485$$

Perhatikan bahwa bagian yang dibuang berakhir di $10$, satu di bawah batas bawah.

*Hasil kali.* Jabarkan dahulu. $\sum_{k=1}^{n}k(k+1)=\sum k^2+\sum k=\frac{n(n+1)(n+2)}{3}$.

*Pangkat dengan rasio tetap.* Suku seperti $2^k$ membentuk deret geometri dan mengikuti rumus lain: $\sum_{k=0}^{n-1}2^k=2^n-1$. Lihat [deret geometri](article:geometric-sequences-and-series).

Selalu uji hasil pada kasus kecil. Memasukkan $n=1$ atau $n=2$ ke bentuk akhirmu hanya perlu beberapa detik dan menangkap sebagian besar kekeliruan.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- limits */
    {
      id: 'limit-of-a-finite-sum',
      heading: L('What is the limit of a finite sum?', 'Apa itu limit jumlah hingga?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Write the sum with n pieces as a formula in n, then find the number that formula approaches as n grows without end.** The order matters: sum first, take the limit afterward.

Take the area under $9-x^2$ on $[0,3]$ with $n$ equal pieces. Each has width $\Delta x=\frac3n$ and right end $x_k=\frac{3k}{n}$. The right-end sum is

$$R_n=\sum_{k=1}^{n}\left(9-\frac{9k^2}{n^2}\right)\frac3n=\sum_{k=1}^{n}\frac{27}{n}-\frac{27}{n^3}\sum_{k=1}^{n}k^2$$

The first sum adds a constant $n$ times and equals $27$. In the second, use the formula for the squares:

$$R_n=27-\frac{27}{n^3}\cdot\frac{n(n+1)(2n+1)}{6}=27-\frac92\left(1+\frac1n\right)\left(2+\frac1n\right)$$

As $n$ grows, $\frac1n$ goes to $0$, so the product of the brackets goes to $2$:

$$\lim_{n\to\infty}R_n=27-9=18$$

| $n$ | $R_n$ | Distance from $18$ |
|---|---|---|
| $10$ | $16.605$ | $1.395$ |
| $100$ | $17.86455$ | $0.13545$ |
| $1000$ | $17.9864955$ | $0.0135045$ |
| $10000$ | $17.998649955$ | $0.001350045$ |

To be within $0.001$ of $18$ takes $n=13501$. The left-end sums are $R_n+\frac{27}{n}$ and approach $18$ from above, and the midpoint sums $18+\frac{9}{4n^2}$ get there much faster. All of them have the same limit, and that common number is what we call the area.`,
            T`**Tulis jumlah dengan n bagian sebagai rumus dalam n, lalu cari bilangan yang didekati rumus itu ketika n membesar tanpa batas.** Urutannya penting: jumlahkan dahulu, baru ambil limitnya.

Ambil luas di bawah $9-x^2$ pada $[0,3]$ dengan $n$ bagian sama. Tiap bagian selebar $\Delta x=\frac3n$ dengan ujung kanan $x_k=\frac{3k}{n}$. Jumlah ujung kanannya

$$R_n=\sum_{k=1}^{n}\left(9-\frac{9k^2}{n^2}\right)\frac3n=\sum_{k=1}^{n}\frac{27}{n}-\frac{27}{n^3}\sum_{k=1}^{n}k^2$$

Jumlah pertama menambahkan konstanta sebanyak $n$ kali dan bernilai $27$. Pada yang kedua, pakai rumus jumlah kuadrat:

$$R_n=27-\frac{27}{n^3}\cdot\frac{n(n+1)(2n+1)}{6}=27-\frac92\left(1+\frac1n\right)\left(2+\frac1n\right)$$

Ketika $n$ membesar, $\frac1n$ menuju $0$, sehingga hasil kali kedua kurung menuju $2$:

$$\lim_{n\to\infty}R_n=27-9=18$$

| $n$ | $R_n$ | Jarak dari $18$ |
|---|---|---|
| $10$ | $16{,}605$ | $1{,}395$ |
| $100$ | $17{,}86455$ | $0{,}13545$ |
| $1000$ | $17{,}9864955$ | $0{,}0135045$ |
| $10000$ | $17{,}998649955$ | $0{,}001350045$ |

Agar berada dalam jarak $0{,}001$ dari $18$ perlu $n=13501$. Jumlah ujung kiri sama dengan $R_n+\frac{27}{n}$ dan mendekati $18$ dari atas, sedangkan jumlah titik tengah $18+\frac{9}{4n^2}$ sampai jauh lebih cepat. Semuanya punya limit yang sama, dan bilangan bersama itulah yang kita sebut luas.`,
          ),
        },
        { kind: 'widget', name: 'sglimit' },
      ],
    },

    /* ----------------------------------------------------------------------------- more limits */
    {
      id: 'areas-under-power-functions',
      heading: L('Which other areas can be found this way?', 'Luas apa lagi yang bisa dicari dengan cara ini?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Any region under a polynomial of degree three or less: the formulas for the integers, squares and cubes are exactly what its sums need.** On the interval $[0,b]$ with right ends $x_k=\frac{bk}{n}$:

| Function | Right-end sum | Limit |
|---|---|---|
| $x$ | $\frac{b^2}{2}\left(1+\frac1n\right)$ | $\frac{b^2}{2}$ |
| $x^2$ | $\frac{b^3}{6}\left(1+\frac1n\right)\left(2+\frac1n\right)$ | $\frac{b^3}{3}$ |
| $x^3$ | $\frac{b^4}{4}\left(1+\frac1n\right)^2$ | $\frac{b^4}{4}$ |

The first line is the area of a triangle, which confirms that the method agrees with school geometry. The pattern $\frac{b^{p+1}}{p+1}$ is not an accident: $\frac{x^{p+1}}{p+1}$ is an [antiderivative](article:antiderivatives) of $x^p$, and the Fundamental Theorem of Calculus explains the link.

Combine the lines with the rules for sums. The area under $x^2+2x$ on $[0,3]$ is $\frac{27}{3}+2\cdot\frac{9}{2}=18$.

For an interval that does not start at zero, use $x_k=a+k\,\Delta x$ with $\Delta x=\frac{b-a}{n}$:

$$R_n=\sum_{k=1}^{n}f(a+k\,\Delta x)\,\Delta x$$`,
            T`**Daerah di bawah polinomial berderajat paling tinggi tiga: rumus jumlah bilangan asli, kuadrat, dan kubik persis yang diperlukan jumlahnya.** Pada selang $[0,b]$ dengan ujung kanan $x_k=\frac{bk}{n}$:

| Fungsi | Jumlah ujung kanan | Limit |
|---|---|---|
| $x$ | $\frac{b^2}{2}\left(1+\frac1n\right)$ | $\frac{b^2}{2}$ |
| $x^2$ | $\frac{b^3}{6}\left(1+\frac1n\right)\left(2+\frac1n\right)$ | $\frac{b^3}{3}$ |
| $x^3$ | $\frac{b^4}{4}\left(1+\frac1n\right)^2$ | $\frac{b^4}{4}$ |

Baris pertama adalah luas segitiga, yang membenarkan bahwa cara ini cocok dengan geometri sekolah. Pola $\frac{b^{p+1}}{p+1}$ bukan kebetulan: $\frac{x^{p+1}}{p+1}$ adalah [antiturunan](article:antiderivatives) dari $x^p$, dan Teorema Dasar Kalkulus menjelaskan hubungannya.

Gabungkan baris-baris itu dengan sifat sigma. Luas di bawah $x^2+2x$ pada $[0,3]$ adalah $\frac{27}{3}+2\cdot\frac{9}{2}=18$.

Untuk selang yang tidak mulai dari nol, pakai $x_k=a+k\,\Delta x$ dengan $\Delta x=\frac{b-a}{n}$:

$$R_n=\sum_{k=1}^{n}f(a+k\,\Delta x)\,\Delta x$$`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- riemann sums */
    {
      id: 'riemann-sums',
      heading: L('What is a Riemann sum?', 'Apa itu jumlah Riemann?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**It is a sum of function values times widths over any way of cutting the interval, with any sample point in each piece.** Equal widths and special points are only convenient choices.

A partition of $[a,b]$ is a list of points

$$a=x_0<x_1<x_2<\dots<x_n=b$$

The k-th piece is $[x_{k-1},x_k]$ with width $\Delta x_k=x_k-x_{k-1}$. Pick any $c_k$ in it. The Riemann sum is

$$S_P=\sum_{k=1}^{n}f(c_k)\,\Delta x_k$$

The function may be negative. A rectangle below the axis then contributes a negative number, so the sum measures area above the axis minus area below it.

Take $f(x)=x^2-4$ on $[0,3]$ with the partition $0,\ 0.5,\ 1.5,\ 2,\ 3$ and midpoints as samples:

| Piece | Width | Sample | $f(c_k)$ | Product |
|---|---|---|---|---|
| $[0,0.5]$ | $0.5$ | $0.25$ | $-3.9375$ | $-1.96875$ |
| $[0.5,1.5]$ | $1$ | $1$ | $-3$ | $-3$ |
| $[1.5,2]$ | $0.5$ | $1.75$ | $-0.9375$ | $-0.46875$ |
| $[2,3]$ | $1$ | $2.5$ | $2.25$ | $2.25$ |

The total is $S_P=-3.1875$. The negative sign says that more area lies below the axis than above it. With equal pieces and right ends the sums are $\frac92\left(1+\frac1n\right)\left(2+\frac1n\right)-12$, which tend to $-3$.`,
            T`**Itu jumlah nilai fungsi kali lebar atas cara apa pun memotong selang, dengan titik sampel sembarang di tiap bagian.** Lebar sama dan titik khusus hanyalah pilihan yang memudahkan.

Partisi dari $[a,b]$ adalah sederet titik

$$a=x_0<x_1<x_2<\dots<x_n=b$$

Bagian ke-k adalah $[x_{k-1},x_k]$ dengan lebar $\Delta x_k=x_k-x_{k-1}$. Pilih sembarang $c_k$ di dalamnya. Jumlah Riemann-nya

$$S_P=\sum_{k=1}^{n}f(c_k)\,\Delta x_k$$

Fungsinya boleh negatif. Persegi panjang di bawah sumbu lalu menyumbang bilangan negatif, sehingga jumlahnya mengukur luas di atas sumbu dikurangi luas di bawahnya.

Ambil $f(x)=x^2-4$ pada $[0,3]$ dengan partisi $0;\ 0{,}5;\ 1{,}5;\ 2;\ 3$ dan titik tengah sebagai sampel:

| Bagian | Lebar | Sampel | $f(c_k)$ | Hasil kali |
|---|---|---|---|---|
| $[0;\,0{,}5]$ | $0{,}5$ | $0{,}25$ | $-3{,}9375$ | $-1{,}96875$ |
| $[0{,}5;\,1{,}5]$ | $1$ | $1$ | $-3$ | $-3$ |
| $[1{,}5;\,2]$ | $0{,}5$ | $1{,}75$ | $-0{,}9375$ | $-0{,}46875$ |
| $[2;\,3]$ | $1$ | $2{,}5$ | $2{,}25$ | $2{,}25$ |

Jumlahnya $S_P=-3{,}1875$. Tanda negatif berarti luas di bawah sumbu lebih besar daripada di atasnya. Dengan bagian sama dan ujung kanan, jumlahnya $\frac92\left(1+\frac1n\right)\left(2+\frac1n\right)-12$, yang menuju $-3$.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- the norm */
    {
      id: 'norm-of-a-partition',
      heading: L('What is the norm of a partition, and why does it matter?', 'Apa itu norma partisi, dan mengapa penting?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The norm is the width of the widest piece, and it is the norm that must shrink to zero for the sums to settle on one value; having many pieces is not enough.** It is written $\Vert P\Vert$.

For the partition $0,\ 0.5,\ 1.5,\ 2,\ 3$ the widths are $0.5,\ 1,\ 0.5,\ 1$, so $\Vert P\Vert=1$.

Here is a partition with many pieces that goes wrong. Take $f(x)=x$ on $[0,1]$, whose area is $\frac12$. Never cut the first half $[0,0.5]$, and cut the second half into $n$ equal pieces. With right ends the sum is

$$S_n=\tfrac58+\tfrac{1}{8n}$$

| $n$ | Pieces in all | Norm | Sum |
|---|---|---|---|
| $5$ | $6$ | $0.5$ | $0.65$ |
| $10$ | $11$ | $0.5$ | $0.6375$ |
| $100$ | $101$ | $0.5$ | $0.62625$ |

The number of pieces grows without end, but the sums approach $0.625$, not $0.5$. The one wide rectangle never improves.

When $f$ is continuous on $[a,b]$, every choice of partitions with $\Vert P\Vert\to0$, and every choice of sample points, leads to the same limit. That number is the [definite integral](article:definite-integral). Try it in the widget with random cuts and random points.`,
            T`**Norma adalah lebar bagian terlebar, dan norma itulah yang harus mengecil menuju nol agar jumlahnya menetap pada satu nilai; banyaknya bagian saja tidak cukup.** Ia ditulis $\Vert P\Vert$.

Untuk partisi $0;\ 0{,}5;\ 1{,}5;\ 2;\ 3$ lebarnya $0{,}5;\ 1;\ 0{,}5;\ 1$, sehingga $\Vert P\Vert=1$.

Berikut partisi dengan banyak bagian yang hasilnya keliru. Ambil $f(x)=x$ pada $[0,1]$, yang luasnya $\frac12$. Jangan pernah memotong paruh pertama $[0;\,0{,}5]$, dan potong paruh kedua menjadi $n$ bagian sama. Dengan ujung kanan jumlahnya

$$S_n=\tfrac58+\tfrac{1}{8n}$$

| $n$ | Banyak bagian seluruhnya | Norma | Jumlah |
|---|---|---|---|
| $5$ | $6$ | $0{,}5$ | $0{,}65$ |
| $10$ | $11$ | $0{,}5$ | $0{,}6375$ |
| $100$ | $101$ | $0{,}5$ | $0{,}62625$ |

Banyak bagiannya membesar tanpa batas, tetapi jumlahnya mendekati $0{,}625$, bukan $0{,}5$. Satu persegi panjang yang lebar itu tidak pernah membaik.

Jika $f$ kontinu pada $[a,b]$, setiap pilihan partisi dengan $\Vert P\Vert\to0$, dan setiap pilihan titik sampel, menuju limit yang sama. Bilangan itu adalah [integral tentu](article:definite-integral). Cobalah pada widget dengan potongan acak dan titik acak.`,
          ),
        },
        { kind: 'widget', name: 'sgriemann' },
      ],
    },

    /* ----------------------------------------------------------------------------- unequal widths */
    {
      id: 'unequal-widths',
      heading: L('Can pieces of unequal width give an exact area?', 'Bisakah lebar yang tidak sama memberi luas eksak?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Yes, and sometimes they are the only easy way: a partition fitted to the function can turn a hard sum into one of the standard formulas.**

The area under $\sqrt x$ on $[0,1]$ is awkward with equal widths, because no formula in this article adds up $\sqrt1+\sqrt2+\dots+\sqrt n$. Choose instead the partition points

$$x_k=\left(\frac kn\right)^2$$

so that the square roots come out exactly: $\sqrt{x_k}=\frac kn$. The widths are $\Delta x_k=\frac{2k-1}{n^2}$, narrow near $0$ where the curve is steep. With right ends,

$$S_n=\sum_{k=1}^{n}\frac kn\cdot\frac{2k-1}{n^2}=\frac{1}{n^3}\left(2\sum k^2-\sum k\right)=\frac{(n+1)(4n-1)}{6n^2}$$

For $n=4,\ 10,\ 100,\ 1000$ this gives $0.78125,\ 0.715,\ 0.67165,\ 0.6671665$. The widest piece is the last one, $\frac{2n-1}{n^2}$, which goes to $0$, so the limit is allowed and equals

$$\lim_{n\to\infty}S_n=\frac46=\frac23$$

The idea of choosing the cuts to suit the curve is used by numerical software too, which places more points where a function changes quickly.`,
            T`**Bisa, dan kadang itulah satu-satunya jalan yang mudah: partisi yang disesuaikan dengan fungsi dapat mengubah jumlah yang sulit menjadi salah satu rumus baku.**

Luas di bawah $\sqrt x$ pada $[0,1]$ merepotkan dengan lebar sama, karena tidak ada rumus pada artikel ini yang menjumlahkan $\sqrt1+\sqrt2+\dots+\sqrt n$. Sebagai gantinya pilih titik partisi

$$x_k=\left(\frac kn\right)^2$$

sehingga akar kuadratnya keluar tepat: $\sqrt{x_k}=\frac kn$. Lebarnya $\Delta x_k=\frac{2k-1}{n^2}$, sempit di dekat $0$ tempat kurvanya curam. Dengan ujung kanan,

$$S_n=\sum_{k=1}^{n}\frac kn\cdot\frac{2k-1}{n^2}=\frac{1}{n^3}\left(2\sum k^2-\sum k\right)=\frac{(n+1)(4n-1)}{6n^2}$$

Untuk $n=4;\ 10;\ 100;\ 1000$ hasilnya $0{,}78125;\ 0{,}715;\ 0{,}67165;\ 0{,}6671665$. Bagian terlebar adalah yang terakhir, $\frac{2n-1}{n^2}$, yang menuju $0$, sehingga limitnya sah dan bernilai

$$\lim_{n\to\infty}S_n=\frac46=\frac23$$

Gagasan memilih potongan yang sesuai dengan kurva juga dipakai perangkat lunak numerik, yang menaruh lebih banyak titik di tempat fungsi berubah cepat.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- code */
    {
      id: 'sums-in-code',
      heading: L('How do you work with sigma notation in code?', 'Bagaimana mengolah notasi sigma dengan kode?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A sigma sum is a loop: the index is the loop counter, the limits are its first and last values, and the general term is what the loop adds.** Mind that Python's ´range´ stops before its second number. The Python program compares loops with the closed formulas, the JavaScript program builds Riemann sums on partitions of its own, and the C++ program watches the right-end sums approach $18$.`,
            T`**Jumlah sigma adalah sebuah perulangan: indeksnya penghitung perulangan, batasnya nilai pertama dan terakhirnya, dan suku umumnya yang ditambahkan.** Ingat bahwa ´range´ pada Python berhenti sebelum bilangan keduanya. Program Python membandingkan perulangan dengan rumus tertutup, program JavaScript menyusun jumlah Riemann pada partisi buatannya, dan program C++ mengamati jumlah ujung kanan mendekati $18$.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('Python', 'Python'),
          code: `from fractions import Fraction

def sigma(term, m, n):
    return sum(term(k) for k in range(m, n + 1))   # range stops before n + 1

n = 100
print(sigma(lambda k: k, 1, n), n * (n + 1) // 2)
print(sigma(lambda k: k**2, 1, n), n * (n + 1) * (2 * n + 1) // 6)
print(sigma(lambda k: k**3, 1, n), (n * (n + 1) // 2) ** 2)
print(sigma(lambda k: 3 * k**2 - 2 * k + 5, 1, 20))
print(sigma(lambda k: k**2, 11, 20))
print(sigma(lambda k: Fraction(1, k * (k + 1)), 1, 99))   # telescoping

# 5050 5050
# 338350 338350
# 25502500 25502500
# 8290
# 2485
# 99/100`,
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('JavaScript', 'JavaScript'),
          code: `// a Riemann sum on any partition; "pick" chooses the sample point in a piece
function riemann(f, points, pick) {
  let sum = 0
  let norm = 0
  for (let k = 1; k < points.length; k++) {
    const width = points[k] - points[k - 1]
    sum += f(pick(points[k - 1], points[k])) * width
    norm = Math.max(norm, width)
  }
  return { sum, norm }
}
const mid = (a, b) => (a + b) / 2
const right = (a, b) => b

const first = riemann((x) => x * x - 4, [0, 0.5, 1.5, 2, 3], mid)
console.log('x^2 - 4: sum ' + first.sum + ', norm ' + first.norm)

for (const n of [4, 100, 1000]) {
  const squares = Array.from({ length: n + 1 }, (_, k) => (k / n) ** 2)
  const r = riemann(Math.sqrt, squares, right)
  console.log('sqrt, n = ' + n + ': sum ' + r.sum.toFixed(7) + ', norm ' + r.norm.toFixed(7))
}

// x^2 - 4: sum -3.1875, norm 1
// sqrt, n = 4: sum 0.7812500, norm 0.4375000
// sqrt, n = 100: sum 0.6716500, norm 0.0199000
// sqrt, n = 1000: sum 0.6671665, norm 0.0019990`,
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('C++', 'C++'),
          code: `#include <cstdio>
using namespace std;

// right-end sum of 9 - x^2 on [0, 3], added term by term
double loopSum(int n) {
  double dx = 3.0 / n;
  double sum = 0;
  for (int k = 1; k <= n; k++) {
    double x = k * dx;
    sum += (9 - x * x) * dx;
  }
  return sum;
}

// the same number from the closed formula
double formula(int n) {
  return 27 - 4.5 * (1 + 1.0 / n) * (2 + 1.0 / n);
}

int main() {
  int sizes[4] = {10, 100, 1000, 10000};
  for (int i = 0; i < 4; i++) {
    int n = sizes[i];
    printf("n = %d: loop %.5f; formula %.5f\\n",n,loopSum(n),formula(n));
  }
  return 0;
}

/* output:
n = 10: loop 16.60500; formula 16.60500
n = 100: loop 17.86455; formula 17.86455
n = 1000: loop 17.98650; formula 17.98650
n = 10000: loop 17.99865; formula 17.99865
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('Where does the sigma sign come from?', 'Dari mana asal lambang sigma?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Leonhard Euler introduced the capital Greek sigma for a sum in 1755, in his book on differential calculus, where Σ undoes the difference sign Δ; S is the first letter of the Latin word summa.** Other authors, Lagrange among them, took it up gradually in the following decades.

The sums themselves are far older. Archimedes used a sum of squares to find the area inside a spiral. Around the year $100$, Nicomachus of Gerasa described how the cubes arise from consecutive odd numbers, $8=3+5$ and $27=7+9+11$, which leads to the formula for a sum of cubes. In 499 the Indian astronomer Aryabhata stated rules for the sums of squares and cubes in the Aryabhatiya.

In the seventeenth century Johann Faulhaber computed formulas for much higher powers, and Jacob Bernoulli found the general pattern behind them, published after his death in 1713, using numbers that now carry his name.

Leibniz chose a stretched letter S, ∫, for the limit of sums in which the widths become infinitely small. In 1854 Bernhard Riemann gave the definition with arbitrary partitions and sample points used above.`,
            T`**Leonhard Euler memperkenalkan sigma kapital Yunani untuk jumlah pada 1755, dalam bukunya tentang kalkulus diferensial, tempat Σ membalikkan lambang selisih Δ; S adalah huruf pertama kata Latin summa.** Penulis lain, antara lain Lagrange, memakainya sedikit demi sedikit pada dasawarsa berikutnya.

Jumlahnya sendiri jauh lebih tua. Archimedes memakai jumlah kuadrat untuk mencari luas di dalam spiral. Sekitar tahun $100$, Nikomakhos dari Gerasa menjelaskan bagaimana bilangan kubik muncul dari bilangan ganjil berurutan, $8=3+5$ dan $27=7+9+11$, yang mengantar ke rumus jumlah bilangan kubik. Pada 499 astronom India Aryabhata menyatakan aturan jumlah kuadrat dan kubik dalam Aryabhatiya.

Pada abad ketujuh belas Johann Faulhaber menghitung rumus untuk pangkat yang jauh lebih tinggi, dan Jacob Bernoulli menemukan pola umum di baliknya, yang terbit setelah ia wafat pada 1713, memakai bilangan yang kini memakai namanya.

Leibniz memilih huruf S yang diregangkan, ∫, untuk limit jumlah ketika lebarnya menjadi tak terhingga kecilnya. Pada 1854 Bernhard Riemann memberi definisi dengan partisi dan titik sampel sembarang yang dipakai di atas.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What are the common mistakes with sigma notation?', 'Apa kesalahan umum pada notasi sigma?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**These eight slips account for most wrong answers with sigma notation, each shown with the correct statement.**

| Mistake | Correct |
|---|---|
| ❌ $\sum_{k=1}^{n}5=5$ | The constant is added $n$ times: $5n$. |
| ❌ $\sum_{k=0}^{n}a_k$ has $n$ terms | It has $n+1$ terms. |
| ❌ $\sum a_kb_k=\sum a_k\cdot\sum b_k$ | There is no product rule for sums. |
| ❌ $\sum k^2=\left(\sum k\right)^2$ | The square of the sum equals the sum of the cubes, not of the squares. |
| ❌ $\sum_{k=5}^{12}a_k=\sum_{k=1}^{12}a_k-\sum_{k=1}^{5}a_k$ | Subtract the sum up to $4$, so that $a_5$ stays in. |
| ❌ $\sum_{k=1}^{n}k\cdot c=k\sum_{k=1}^{n}c$ | The index cannot leave the sum; the constant can. |
| ❌ Each term of $R_n$ goes to $0$, so the limit is $0$ | The number of terms grows too; add first, then take the limit. |
| ❌ More pieces always means a better sum | The widest piece has to shrink. |`,
            T`**Delapan kekeliruan ini penyebab sebagian besar jawaban salah pada notasi sigma, masing-masing dengan pernyataan yang benar.**

| Kesalahan | Yang benar |
|---|---|
| ❌ $\sum_{k=1}^{n}5=5$ | Konstantanya dijumlahkan $n$ kali: $5n$. |
| ❌ $\sum_{k=0}^{n}a_k$ memiliki $n$ suku | Sukunya $n+1$. |
| ❌ $\sum a_kb_k=\sum a_k\cdot\sum b_k$ | Tidak ada sifat perkalian untuk jumlah. |
| ❌ $\sum k^2=\left(\sum k\right)^2$ | Kuadrat jumlah sama dengan jumlah kubik, bukan jumlah kuadrat. |
| ❌ $\sum_{k=5}^{12}a_k=\sum_{k=1}^{12}a_k-\sum_{k=1}^{5}a_k$ | Kurangkan jumlah sampai $4$, agar $a_5$ tetap ada. |
| ❌ $\sum_{k=1}^{n}k\cdot c=k\sum_{k=1}^{n}c$ | Indeks tidak bisa keluar dari jumlah; konstanta bisa. |
| ❌ Tiap suku $R_n$ menuju $0$, jadi limitnya $0$ | Banyak sukunya juga membesar; jumlahkan dahulu, baru ambil limit. |
| ❌ Bagian lebih banyak selalu berarti jumlah lebih baik | Bagian terlebarlah yang harus mengecil. |`,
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
          title: L('Write it out', 'Tulis lengkap'),
          step: {
            kind: 'math',
            id: 'p1',
            hints: [L(T`The terms come from $k=1,2,3,4$.`, T`Sukunya berasal dari $k=1, 2, 3, 4$.`), L(T`The first term is $1^2-1=0$.`, T`Suku pertamanya $1^2-1=0$.`)],
            explain: L(T`$0+3+8+15=26$.`, T`$0+3+8+15=26$.`),
            prompt: L(T`Write the sum out and evaluate it.`, T`Tulis jumlahnya secara lengkap lalu hitung.`),
            given: String.raw`\sum_{k=1}^{4}(k^2-1)`,
            blanks: [{ label: 'S =', answer: 26, tol: 0.001 }],
          },
        },
        {
          kind: 'activity',
          title: L('Use the rules', 'Pakai sifatnya'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`Split it into $4\sum k-\sum 3$.`, T`Pecah menjadi $4\sum k-\sum 3$.`), L(T`$\sum_{k=1}^{30}k=465$.`, T`$\sum_{k=1}^{30}k=465$.`)],
            explain: L(T`$4\cdot 465-30\cdot 3=1860-90=1770$.`, T`$4\cdot 465-30\cdot 3=1860-90=1770$.`),
            prompt: L(T`Evaluate the sum without listing the terms.`, T`Hitung jumlahnya tanpa mendaftar sukunya.`),
            given: String.raw`\sum_{k=1}^{30}(4k-3)`,
            blanks: [{ label: 'S =', answer: 1770, tol: 0.001 }],
          },
        },
        {
          kind: 'activity',
          title: L('Starting in the middle', 'Mulai dari tengah'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`Subtract the squares up to $4$ from the squares up to $12$.`, T`Kurangkan jumlah kuadrat sampai $4$ dari jumlah kuadrat sampai $12$.`), L(T`The two full sums are $650$ and $30$.`, T`Kedua jumlah penuhnya $650$ dan $30$.`)],
            explain: L(T`$650-30=620$.`, T`$650-30=620$.`),
            prompt: L(T`Evaluate the sum of the squares from $5$ to $12$.`, T`Hitung jumlah kuadrat dari $5$ sampai $12$.`),
            given: String.raw`\sum_{k=5}^{12}k^2`,
            blanks: [{ label: 'S =', answer: 620, tol: 0.001 }],
          },
        },
        {
          kind: 'activity',
          title: L('A sum and its limit', 'Jumlah dan limitnya'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`Use $\frac{b^3}{6}\left(1+\frac1n\right)\left(2+\frac1n\right)$ with $b=3$ and $n=6$.`, T`Pakai $\frac{b^3}{6}\left(1+\frac1n\right)\left(2+\frac1n\right)$ dengan $b=3$ dan $n=6$.`), L(T`$\frac{27}{6}\cdot\frac76\cdot\frac{13}{6}$.`, T`$\frac{27}{6}\cdot\frac76\cdot\frac{13}{6}$.`)],
            explain: L(T`$4.5\cdot\frac{91}{36}=11.375$, and as $n$ grows the sum tends to $\frac{27}{3}=9$.`, T`$4{,}5\cdot\frac{91}{36}=11{,}375$, dan ketika $n$ membesar jumlahnya menuju $\frac{27}{3}=9$.`),
            prompt: L(T`For $f(x)=x^2$ on $[0,3]$, find the right-end sum with $n=6$ and the limit of the right-end sums.`, T`Untuk $f(x)=x^2$ pada $[0,3]$, carilah jumlah ujung kanan dengan $n=6$ dan limit jumlah ujung kanannya.`),
            given: String.raw`R_n=\sum_{k=1}^{n}f\!\left(\tfrac{3k}{n}\right)\tfrac3n`,
            blanks: [
              { label: 'R =', answer: 11.375, tol: 0.001 },
              { label: '\\lim =', answer: 9, tol: 0.001 },
            ],
          },
        },
        {
          kind: 'activity',
          title: L('The norm', 'Normanya'),
          step: {
            kind: 'math',
            id: 'p5',
            hints: [L(T`List the differences of neighboring points.`, T`Daftar selisih titik-titik yang bersebelahan.`), L(T`The widths are $0.2,\ 0.7,\ 0.5,\ 0.6$.`, T`Lebarnya $0{,}2;\ 0{,}7;\ 0{,}5;\ 0{,}6$.`)],
            explain: L(T`The widest piece is $[0.2,0.9]$, so the norm is $0.7$.`, T`Bagian terlebar adalah $[0{,}2;\,0{,}9]$, sehingga normanya $0{,}7$.`),
            prompt: L(T`Find the norm of the partition $0,\ 0.2,\ 0.9,\ 1.4,\ 2$.`, T`Carilah norma partisi $0;\ 0{,}2;\ 0{,}9;\ 1{,}4;\ 2$.`),
            given: String.raw`\Vert P\Vert=\max_k \Delta x_k`,
            blanks: [{ label: '‖P‖ =', answer: 0.7, tol: 0.001 }],
          },
        },
        {
          kind: 'activity',
          title: L('True or false?', 'Benar atau salah?'),
          step: {
            kind: 'judge',
            id: 'p6',
            prompt: L('Decide whether each statement is True or False.', 'Tentukan tiap pernyataan Benar atau Salah.'),
            statements: [
              L(T`$\sum_{k=2}^{9}a_k$ has $8$ terms.`, T`$\sum_{k=2}^{9}a_k$ memiliki $8$ suku.`),
              L(T`$\sum_{k=1}^{n}(a_k+1)=\sum_{k=1}^{n}a_k+1$.`, T`$\sum_{k=1}^{n}(a_k+1)=\sum_{k=1}^{n}a_k+1$.`),
              L(T`The sum of the first five cubes equals $15^2$.`, T`Jumlah lima bilangan kubik pertama sama dengan $15^2$.`),
              L(T`A Riemann sum can be negative.`, T`Jumlah Riemann bisa bernilai negatif.`),
              L(T`If the number of pieces goes to infinity, the norm must go to zero.`, T`Jika banyak bagian menuju tak hingga, norma pasti menuju nol.`),
            ],
            answer: [true, false, true, true, false],
            explain: L(
              T`From $2$ to $9$ there are $9-2+1=8$ terms. The added $1$ is counted $n$ times. $1+8+27+64+125=225$. Rectangles below the axis count as negative. One piece may stay wide while the others multiply.`,
              T`Dari $2$ sampai $9$ ada $9-2+1=8$ suku. Angka $1$ yang ditambahkan terhitung $n$ kali. $1+8+27+64+125=225$. Persegi panjang di bawah sumbu dihitung negatif. Satu bagian bisa tetap lebar sementara yang lain bertambah banyak.`,
            ),
            hint: L(T`Try each statement with a very small case, such as $n=2$.`, T`Uji tiap pernyataan dengan kasus yang sangat kecil, misalnya $n=2$.`),
          },
        },
        {
          kind: 'activity',
          title: L('Shift the index', 'Geser indeksnya'),
          step: {
            kind: 'quiz',
            id: 'p7',
            prompt: L(T`Which sum equals $\sum_{k=0}^{n-1}(k+1)^2$?`, T`Jumlah mana yang sama dengan $\sum_{k=0}^{n-1}(k+1)^2$?`),
            options: [
              L(T`$\sum_{j=1}^{n}j^2$`, T`$\sum_{j=1}^{n}j^2$`),
              L(T`$\sum_{j=1}^{n-1}j^2$`, T`$\sum_{j=1}^{n-1}j^2$`),
              L(T`$\sum_{j=0}^{n}j^2+1$`, T`$\sum_{j=0}^{n}j^2+1$`),
              L(T`$\sum_{j=1}^{n}(j+1)^2$`, T`$\sum_{j=1}^{n}(j+1)^2$`),
            ],
            answer: 0,
            explain: L(T`Put $j=k+1$: when $k$ runs from $0$ to $n-1$, $j$ runs from $1$ to $n$.`, T`Ambil $j=k+1$: ketika $k$ berjalan dari $0$ sampai $n-1$, $j$ berjalan dari $1$ sampai $n$.`),
            hint: L(T`Write the first and the last term of the given sum.`, T`Tulis suku pertama dan suku terakhir jumlah yang diberikan.`),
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
            T`**Sigma notation names a sum by its general term and the limits of its index, the rules and formulas shorten it, and a limit turns finite sums into exact values.**

| Idea | Formula | Remember |
|---|---|---|
| number of terms | $n-m+1$ | count both ends |
| linearity | $\sum(c\,a_k+b_k)=c\sum a_k+\sum b_k$ | no rule for products |
| integers | $\frac{n(n+1)}{2}$ | pair the sum with itself reversed |
| squares | $\frac{n(n+1)(2n+1)}{6}$ | proved by telescoping |
| cubes | $\left(\frac{n(n+1)}{2}\right)^2$ | square of the sum of integers |
| telescoping | $b_{n+1}-b_1$ | only the ends remain |
| area as a limit | $\lim_{n\to\infty}\sum f(x_k)\,\Delta x$ | add first, then take the limit |
| Riemann sum | $\sum f(c_k)\,\Delta x_k$ | the norm must go to zero |

The next step is to give the common limit of all Riemann sums its own name and symbol: the [definite integral](article:definite-integral).`,
            T`**Notasi sigma menamai jumlah lewat suku umum dan batas indeksnya, sifat serta rumus memendekkannya, dan limit mengubah jumlah hingga menjadi nilai eksak.**

| Gagasan | Rumus | Ingat |
|---|---|---|
| banyak suku | $n-m+1$ | hitung kedua ujungnya |
| kelinearan | $\sum(c\,a_k+b_k)=c\sum a_k+\sum b_k$ | tidak ada sifat untuk hasil kali |
| bilangan asli | $\frac{n(n+1)}{2}$ | pasangkan jumlah dengan kebalikannya |
| kuadrat | $\frac{n(n+1)(2n+1)}{6}$ | dibuktikan secara teleskopik |
| kubik | $\left(\frac{n(n+1)}{2}\right)^2$ | kuadrat jumlah bilangan asli |
| teleskopik | $b_{n+1}-b_1$ | hanya ujungnya tersisa |
| luas sebagai limit | $\lim_{n\to\infty}\sum f(x_k)\,\Delta x$ | jumlahkan dahulu, baru ambil limit |
| jumlah Riemann | $\sum f(c_k)\,\Delta x_k$ | norma harus menuju nol |

Langkah berikutnya adalah memberi nama dan lambang tersendiri pada limit bersama semua jumlah Riemann: [integral tentu](article:definite-integral).`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Sigma notation', 'Notasi sigma'), definition: L('A way of writing a sum with the letter sigma, a general term and the first and last values of an index.', 'Cara menulis jumlah dengan huruf sigma, suku umum, serta nilai pertama dan terakhir sebuah indeks.') },
    { term: L('Index of summation', 'Indeks penjumlahan'), definition: L('The counting letter that takes each whole value from the lower limit to the upper limit.', 'Huruf penghitung yang mengambil tiap nilai bulat dari batas bawah sampai batas atas.') },
    { term: L('General term', 'Suku umum'), definition: L('The formula that produces every term of a sum when the index is put into it.', 'Rumus yang menghasilkan setiap suku jumlah ketika indeksnya dimasukkan.') },
    { term: L('Telescoping sum', 'Jumlah teleskopik'), definition: L('A sum of differences in which the inner parts cancel and only the ends remain.', 'Jumlah selisih yang bagian dalamnya saling menghapus sehingga hanya ujungnya tersisa.') },
    { term: L('Closed formula', 'Rumus tertutup'), definition: L('An expression that gives the value of a sum directly, without adding the terms one by one.', 'Bentuk yang langsung memberi nilai jumlah tanpa menambahkan suku satu per satu.') },
    { term: L('Partition', 'Partisi'), definition: L('A list of increasing points that cuts an interval into pieces.', 'Sederet titik menaik yang memotong sebuah selang menjadi beberapa bagian.') },
    { term: L('Norm of a partition', 'Norma partisi'), definition: L('The width of the widest piece in a partition.', 'Lebar bagian terlebar pada sebuah partisi.') },
    { term: L('Sample point', 'Titik sampel'), definition: L('The point chosen inside a piece at which the function is evaluated.', 'Titik pilihan di dalam suatu bagian tempat nilai fungsi dihitung.') },
    { term: L('Limit of the sums', 'Limit jumlah'), definition: L('The number that the finite sums approach as the pieces are made ever thinner.', 'Bilangan yang didekati jumlah hingga ketika bagian-bagiannya dibuat makin tipis.') },
  ],

  howTo: [
    {
      name: L('How to find an exact area as the limit of sums', 'Cara mencari luas eksak sebagai limit jumlah'),
      description: L('For a polynomial of low degree, five steps give the exact area under its graph.', 'Untuk polinomial berderajat rendah, lima langkah memberi luas eksak di bawah grafiknya.'),
      steps: [
        { name: L('Describe the pieces', 'Gambarkan bagiannya'), text: L('Split the interval into n equal parts and write the width and the right end of the k-th part.', 'Bagi selang menjadi n bagian sama lalu tulis lebar dan ujung kanan bagian ke-k.') },
        { name: L('Write the sum', 'Tulis jumlahnya'), text: L('Put the function value at that end times the width inside a sigma sum from 1 to n.', 'Masukkan nilai fungsi di ujung itu kali lebarnya ke dalam jumlah sigma dari 1 sampai n.') },
        { name: L('Split and factor', 'Pecah dan keluarkan'), text: L('Use the sum rules and take everything that does not depend on k outside the sum.', 'Pakai sifat sigma dan keluarkan semua yang tidak bergantung pada k.') },
        { name: L('Apply the formulas', 'Terapkan rumusnya'), text: L('Replace the sums of integers, squares or cubes by their closed formulas in n.', 'Ganti jumlah bilangan asli, kuadrat, atau kubik dengan rumus tertutupnya dalam n.') },
        { name: L('Take the limit', 'Ambil limitnya'), text: L('Simplify so that n appears only in denominators, then let those fractions go to zero.', 'Sederhanakan sampai n hanya muncul sebagai penyebut, lalu biarkan pecahan itu menuju nol.') },
      ],
    },
  ],

  faq: [
    {
      q: L('How do you write a sum in sigma notation?', 'Bagaimana menulis jumlah dengan notasi sigma?'),
      a: L(
        'Put the sigma sign, write the first and the last value of the index below and above it, and the formula for the term beside it. Then test the formula on the first two terms and the last one. For example, 4, 7, 10, 13 and 16 are given by 3k plus 1 for k from 1 to 5.',
        'Taruh tanda sigma, tulis nilai pertama dan terakhir indeks di bawah dan di atasnya, dan rumus suku di sampingnya. Lalu uji rumusnya pada dua suku pertama dan suku terakhir. Misalnya 4, 7, 10, 13, dan 16 diberikan oleh 3k ditambah 1 untuk k dari 1 sampai 5.',
      ),
    },
    {
      q: L('Does the letter used as the index matter?', 'Apakah huruf indeks berpengaruh pada hasilnya?'),
      a: L(
        'No. The index is a temporary counter that exists only inside the sum. Replacing k by i or j everywhere in the sum changes nothing, as long as the letter does not already stand for something else, such as the upper limit n.',
        'Tidak. Indeks adalah penghitung sementara yang hanya ada di dalam jumlah. Mengganti k dengan i atau j di seluruh jumlah tidak mengubah apa pun, asalkan huruf itu belum dipakai untuk hal lain, misalnya batas atas n.',
      ),
    },
    {
      q: L('What is the formula for the sum of the first n squares?', 'Apa rumus jumlah n bilangan kuadrat pertama?'),
      a: L(
        'Multiply n by n plus 1 and by 2n plus 1, then divide by 6. For n equal to 10 this gives 10 times 11 times 21 divided by 6, which is 385. The formula can be proved with a telescoping sum of cubes or by induction.',
        'Kalikan n dengan n ditambah 1 dan dengan 2n ditambah 1, lalu bagi 6. Untuk n sama dengan 10 hasilnya 10 kali 11 kali 21 dibagi 6, yaitu 385. Rumus ini dapat dibuktikan dengan jumlah teleskopik bilangan kubik atau dengan induksi.',
      ),
    },
    {
      q: L('How can a sum with more and more terms have a finite limit?', 'Mengapa jumlah yang sukunya terus bertambah bisa punya limit berhingga?'),
      a: L(
        'Because the terms shrink while their number grows. Each rectangle gets thinner in proportion to one over n, so n of them together stay about the size of the region. The formula in n shows exactly which number the total approaches.',
        'Karena sukunya mengecil sementara banyaknya bertambah. Tiap persegi panjang menipis sebanding dengan satu per n, sehingga n buah bersama-sama tetap seukuran daerahnya. Rumus dalam n menunjukkan dengan tepat bilangan yang didekati jumlahnya.',
      ),
    },
    {
      q: L('Do all choices of sample points give the same limit?', 'Apakah semua pilihan titik sampel memberi limit yang sama?'),
      a: L(
        'For a continuous function on a closed interval, yes, provided the widest piece shrinks to zero. For some badly behaved functions the choice does matter, and then the function is said not to be integrable in the sense of Riemann.',
        'Untuk fungsi kontinu pada selang tertutup, ya, asalkan bagian terlebar mengecil menuju nol. Untuk sebagian fungsi yang perilakunya buruk, pilihannya berpengaruh, dan fungsi itu disebut tidak terintegralkan menurut Riemann.',
      ),
    },
    {
      q: L('Is there a formula for sums of fourth powers and higher?', 'Adakah rumus untuk jumlah pangkat empat dan lebih tinggi?'),
      a: L(
        'Yes. Every sum of p-th powers is a polynomial in n of degree p plus 1, and its leading term is n to the power p plus 1 divided by p plus 1. The general formula uses the Bernoulli numbers.',
        'Ada. Setiap jumlah pangkat p adalah polinomial dalam n berderajat p ditambah 1, dan suku tertingginya n pangkat p ditambah 1 dibagi p ditambah 1. Rumus umumnya memakai bilangan Bernoulli.',
      ),
    },
  ],

  references: [
    { title: "Thomas' Calculus: Early Transcendentals in SI Units (15th ed.), Section 5.2: Sigma Notation and Limits of Finite Sums", author: 'Joel Hass, Christopher Heil, Maurice D. Weir et al.', year: 2023, source: 'Pearson' },
    { title: 'Calculus Volume 1, Section 5.1: Approximating Areas', author: 'Gilbert Strang, Edwin Herman et al.', year: 2016, source: 'openstax.org' },
    { title: 'A History of Mathematical Notations, Volume II', author: 'Florian Cajori', year: 1929, source: 'Open Court' },
    { title: 'The Aryabhatiya of Aryabhata', author: 'Walter Eugene Clark (translator)', year: 1930, source: 'University of Chicago Press' },
  ],

  related: ['definite-integral', 'area-and-estimating-with-finite-sums', 'arithmetic-sequences-and-series', 'antiderivatives'],
}
