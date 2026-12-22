import type { Loc } from '../types'
import type { ArticleBody } from './types'
import { meta } from './logarithms.meta'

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
    T`**A logarithm answers the question "which power?": $\log_b x=y$ means $b^y=x$. So $\log_{10}1000=3$ because $10^3=1000$, and $\log_2 8=3$ because $2^3=8$.** Logarithms turn multiplication into addition, division into subtraction and powers into multiplication, which is why they solve exponential equations, count the digits of huge numbers, and measure things that span many powers of ten, such as pH, decibels and earthquakes.`,
    T`**Logaritma menjawab pertanyaan "pangkat berapa?": $\log_b x=y$ berarti $b^y=x$. Jadi $\log_{10}1000=3$ karena $10^3=1000$, dan $\log_2 8=3$ karena $2^3=8$.** Logaritma mengubah perkalian menjadi penjumlahan, pembagian menjadi pengurangan, dan pangkat menjadi perkalian. Karena itulah logaritma dipakai untuk menyelesaikan persamaan eksponen, menghitung banyak digit bilangan raksasa, dan mengukur besaran yang membentang sampai banyak pangkat sepuluh, seperti pH, desibel, dan gempa bumi.`,
  ),

  keyPoints: [
    L(
      T`$\log_b x=y$ and $b^y=x$ say the same thing; the base $b$ is positive and not $1$, and $x$ must be positive.`,
      T`$\log_b x=y$ dan $b^y=x$ menyatakan hal yang sama; basis $b$ positif dan bukan $1$, dan $x$ harus positif.`,
    ),
    L(
      T`The rules come from the laws of exponents: the log of a product is the sum of the logs, and $\log_b(m^n)=n\log_b m$.`,
      T`Sifat-sifatnya berasal dari hukum eksponen: log hasil kali adalah jumlah log-lognya, dan $\log_b(m^n)=n\log_b m$.`,
    ),
    L(
      T`There is no rule for the log of a sum: $\log(m+n)$ is not $\log m+\log n$.`,
      T`Tidak ada sifat untuk log suatu jumlah: $\log(m+n)$ bukan $\log m+\log n$.`,
    ),
    L(
      T`The change of base formula $\log_a x=\frac{\log x}{\log a}$ computes a logarithm in any base with the log or ln key.`,
      T`Rumus ganti basis $\log_a x=\frac{\log x}{\log a}$ menghitung logaritma basis apa pun dengan tombol log atau ln.`,
    ),
    L(
      T`A positive whole number $N$ has $\lfloor\log_{10}N\rfloor+1$ digits, so $2^{100}$ has $31$.`,
      T`Bilangan cacah positif $N$ memiliki $\lfloor\log_{10}N\rfloor+1$ digit, sehingga $2^{100}$ memiliki $31$ digit.`,
    ),
    L(
      T`On a logarithmic scale each step multiplies: one pH unit is $10$ times the acidity, $10$ dB is $10$ times the sound intensity, one magnitude is about $32$ times the energy of an earthquake.`,
      T`Pada skala logaritma setiap langkah berarti perkalian: satu satuan pH berarti keasaman $10$ kali, $10$ dB berarti intensitas bunyi $10$ kali, satu magnitudo berarti energi gempa sekitar $32$ kali.`,
    ),
  ],

  sections: [
    /* ----------------------------------------------------------------------------- what */
    {
      id: 'what-is-a-logarithm',
      heading: L('What is a logarithm?', 'Apa itu logaritma?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The logarithm of $x$ to the base $b$ is the exponent that $b$ must be raised to in order to give $x$:**
$$\log_b x=y\iff b^y=x.$$
**It is the reverse of raising to a power, in the same way that a square root reverses squaring.** The question $2^?=8$ has the answer $3$, and that answer is written $\log_2 8=3$.

| Logarithm | Because | Value |
|---|---|---|
| $\log_2 32$ | $2^5=32$ | $5$ |
| $\log_{10}1000$ | $10^3=1000$ | $3$ |
| $\log_{10}0.01$ | $10^{-2}=0.01$ | $-2$ |
| $\log_3\frac19$ | $3^{-2}=\frac19$ | $-2$ |
| $\log_4 2$ | $4^{1/2}=2$ | $\frac12$ |
| $\log_8 4$ | $8^{2/3}=4$ | $\frac23$ |
| $\log_b 1$ | $b^0=1$ | $0$ |
| $\log_b b$ | $b^1=b$ | $1$ |

The negative and fractional values come straight from [negative and fractional exponents](article:exponents-and-radicals#zero-negative-fractional).

**The conditions.** The base $b$ must be positive and not $1$, because $1^y$ is $1$ for every $y$ and no power of $1$ reaches $5$. The number $x$ must be positive, because a positive base raised to any real power is positive: $\log_2 0$ and $\log_2(-4)$ do not exist as real numbers.

**Three bases have their own names.**
- **Common logarithm**, base $10$: written $\log x$ (or $\operatorname{lg}x$). On a calculator it is the log key.
- **Natural logarithm**, base $e\approx2.718$: written $\ln x$. It is the one calculus prefers, for reasons explained with [the derivative of ln x](article:derivatives-of-inverse-functions-and-logarithms#natural-logarithm).
- **Binary logarithm**, base $2$: written $\log_2 x$ (or $\operatorname{lb}x$). Computer science counts bits and halvings with it.

**Most logarithms are not whole numbers.** $\log_2 10$ lies between $3$ and $4$, because $2^3=8$ and $2^4=16$ bracket $10$; its value is $3.3219\ldots$, an irrational number. The graph of $y=\log_b x$ is the graph of $y=b^x$ mirrored in the line $y=x$, because the two functions undo each other. Choose a base and a number below to see the exponent, the two powers that bracket it, and both graphs.`,
            T`**Logaritma $x$ dengan basis $b$ adalah pangkat yang harus dikenakan pada $b$ agar hasilnya $x$:**
$$\log_b x=y\iff b^y=x.$$
**Logaritma adalah kebalikan dari memangkatkan, sama seperti akar kuadrat membalikkan pengkuadratan.** Pertanyaan $2^?=8$ jawabannya $3$, dan jawaban itu ditulis $\log_2 8=3$. Di buku sekolah Indonesia bentuk ini juga ditulis $^2\log 8=3$, dengan basis di kiri atas.

| Logaritma | Karena | Nilai |
|---|---|---|
| $\log_2 32$ | $2^5=32$ | $5$ |
| $\log_{10}1000$ | $10^3=1000$ | $3$ |
| $\log_{10}0{,}01$ | $10^{-2}=0{,}01$ | $-2$ |
| $\log_3\frac19$ | $3^{-2}=\frac19$ | $-2$ |
| $\log_4 2$ | $4^{1/2}=2$ | $\frac12$ |
| $\log_8 4$ | $8^{2/3}=4$ | $\frac23$ |
| $\log_b 1$ | $b^0=1$ | $0$ |
| $\log_b b$ | $b^1=b$ | $1$ |

Nilai negatif dan pecahan itu langsung berasal dari [eksponen negatif dan pecahan](article:exponents-and-radicals#zero-negative-fractional).

**Syaratnya.** Basis $b$ harus positif dan bukan $1$, karena $1^y$ bernilai $1$ untuk setiap $y$ dan tidak ada pangkat $1$ yang mencapai $5$. Bilangan $x$ harus positif, karena basis positif dipangkatkan bilangan real apa pun hasilnya positif: $\log_2 0$ dan $\log_2(-4)$ tidak ada sebagai bilangan real.

**Tiga basis punya nama sendiri.**
- **Logaritma biasa**, basis $10$: ditulis $\log x$ (atau $\operatorname{lg}x$). Di kalkulator inilah tombol log.
- **Logaritma natural**, basis $e\approx2{,}718$: ditulis $\ln x$. Kalkulus lebih menyukainya, dengan alasan yang dijelaskan pada [turunan ln x](article:derivatives-of-inverse-functions-and-logarithms#natural-logarithm).
- **Logaritma biner**, basis $2$: ditulis $\log_2 x$ (atau $\operatorname{lb}x$). Ilmu komputer memakainya untuk menghitung bit dan banyaknya pembagian dua.

**Kebanyakan logaritma bukan bilangan bulat.** $\log_2 10$ terletak di antara $3$ dan $4$, karena $2^3=8$ dan $2^4=16$ mengapit $10$; nilainya $3{,}3219\ldots$, sebuah bilangan irasional. Grafik $y=\log_b x$ adalah grafik $y=b^x$ yang dicerminkan terhadap garis $y=x$, karena kedua fungsi itu saling membatalkan. Pilih basis dan bilangan di bawah ini untuk melihat pangkatnya, dua pangkat yang mengapitnya, dan kedua grafiknya.`,
          ),
        },
        { kind: 'widget', name: 'lgdef' },
      ],
    },

    /* ----------------------------------------------------------------------------- rules */
    {
      id: 'logarithm-rules',
      heading: L('What are the rules of logarithms?', 'Apa saja sifat-sifat logaritma?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Three rules do almost all the work: the log of a product is the sum of the logs, the log of a quotient is the difference, and the log of a power is the exponent times the log.** For a base $a$ and positive $m$, $n$:

| Rule | Formula | Example |
|---|---|---|
| Product | $\log_a(mn)=\log_a m+\log_a n$ | $\log_2 32=\log_2 4+\log_2 8$ |
| Quotient | $\log_a\frac mn=\log_a m-\log_a n$ | $\log 50=\log100-\log2$ |
| Power | $\log_a(m^n)=n\log_a m$ | $\log_3 9^5=5\log_3 9=10$ |
| Inverse | $a^{\log_a m}=m$ | $10^{\log 7}=7$ |
| Swap | $\log_a m=\frac{1}{\log_m a}$ | $\log_8 2=\frac13$ |
| Chain | $\log_a m\cdot\log_m n=\log_a n$ | $\log_2 9\cdot\log_9 32=5$ |

**Why the product rule holds.** Write $m=a^p$ and $n=a^q$, so $p=\log_a m$ and $q=\log_a n$. By the [laws of exponents](article:exponents-and-radicals#laws-of-exponents), $mn=a^pa^q=a^{p+q}$, and so
$$\log_a(mn)=p+q.$$
The quotient rule is the same argument with $\frac{a^p}{a^q}=a^{p-q}$, and the power rule uses $(a^p)^n=a^{pn}$. Every rule of logarithms is a law of exponents read backward.

**The rules that do not exist.** The log of a sum has no rule: $\log(2+8)=1$, while $\log2+\log8=\log16\approx1.204$. A quotient of logs is not a difference of logs: $\frac{\log 8}{\log 2}=3$, but $\log 8-\log 2=\log 4\approx0.602$. And $(\log x)^2$ is not $2\log x$; only the exponent inside the log comes out in front.

Pick a rule below and change $a$, $m$ and $n$: the true rules agree for every choice, and the three traps fail almost always. Sometimes a trap agrees by luck, for example $\log(m+n)=\log m+\log n$ when $m=n=2$, because $2+2=2\cdot2$; one lucky case does not make a rule.`,
            T`**Tiga sifat mengerjakan hampir semua pekerjaan: log hasil kali adalah jumlah log-lognya, log hasil bagi adalah selisihnya, dan log suatu pangkat adalah pangkat itu dikali log-nya.** Untuk basis $a$ dan $m$, $n$ positif:

| Sifat | Rumus | Contoh |
|---|---|---|
| Perkalian | $\log_a(mn)=\log_a m+\log_a n$ | $\log_2 32=\log_2 4+\log_2 8$ |
| Pembagian | $\log_a\frac mn=\log_a m-\log_a n$ | $\log 50=\log100-\log2$ |
| Pangkat | $\log_a(m^n)=n\log_a m$ | $\log_3 9^5=5\log_3 9=10$ |
| Invers | $a^{\log_a m}=m$ | $10^{\log 7}=7$ |
| Tukar | $\log_a m=\frac{1}{\log_m a}$ | $\log_8 2=\frac13$ |
| Rantai | $\log_a m\cdot\log_m n=\log_a n$ | $\log_2 9\cdot\log_9 32=5$ |

**Mengapa sifat perkalian berlaku.** Tulis $m=a^p$ dan $n=a^q$, sehingga $p=\log_a m$ dan $q=\log_a n$. Menurut [hukum eksponen](article:exponents-and-radicals#laws-of-exponents), $mn=a^pa^q=a^{p+q}$, sehingga
$$\log_a(mn)=p+q.$$
Sifat pembagian memakai argumen yang sama dengan $\frac{a^p}{a^q}=a^{p-q}$, dan sifat pangkat memakai $(a^p)^n=a^{pn}$. Setiap sifat logaritma adalah hukum eksponen yang dibaca terbalik.

**Sifat yang tidak ada.** Log suatu jumlah tidak punya sifat: $\log(2+8)=1$, sedangkan $\log2+\log8=\log16\approx1{,}204$. Hasil bagi dua log bukan selisih log: $\frac{\log 8}{\log 2}=3$, tetapi $\log 8-\log 2=\log 4\approx0{,}602$. Dan $(\log x)^2$ bukan $2\log x$; hanya pangkat di dalam log yang boleh keluar ke depan.

Pilih sebuah sifat di bawah dan ubah $a$, $m$, dan $n$: sifat yang benar selalu cocok untuk pilihan apa pun, dan ketiga jebakan hampir selalu gagal. Kadang jebakan cocok karena kebetulan, misalnya $\log(m+n)=\log m+\log n$ saat $m=n=2$, karena $2+2=2\cdot2$; satu kebetulan tidak menjadikannya sifat.`,
          ),
        },
        { kind: 'widget', name: 'lgrules' },
      ],
    },

    /* ----------------------------------------------------------------------------- change of base */
    {
      id: 'change-of-base',
      heading: L('How do you change the base of a logarithm?', 'Bagaimana mengganti basis logaritma?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Divide the log of the number by the log of the base, in any base you like:**
$$\log_a x=\frac{\log_b x}{\log_b a}.$$
**With $b=10$ or $b=e$ this computes every logarithm with the log or ln key of a calculator.**

**Example.** $\log_2 10=\frac{\log 10}{\log 2}=\frac{1}{0.30103}\approx3.3219$, and with natural logs $\frac{\ln10}{\ln2}=\frac{2.302585}{0.693147}$ gives the same $3.3219$. The base $b$ cancels out, so any base gives the same answer.

**Why it works.** Let $y=\log_a x$, so $a^y=x$. Take $\log_b$ of both sides and use the power rule: $y\log_b a=\log_b x$. Divide by $\log_b a$, and that is the formula.

**Exact answers by a common base.** When the base and the number are powers of the same number, the change of base gives a fraction: $\log_8 4=\frac{\log_2 4}{\log_2 8}=\frac23$, and $\log_{27}9=\frac23$ for the same reason. Putting $x=b$ in the formula gives the swap rule, $\log_a b=\frac{1}{\log_b a}$.

**All logarithms are the same curve.** Since $\log_a x=\frac{1}{\log_b a}\cdot\log_b x$, changing the base only multiplies every value by one constant: $\log_2 x$ is $3.32$ times $\log x$ for every $x$. That is why [big O notation](article:big-o-notation#growth-rates) writes $O(\log n)$ with no base.`,
            T`**Bagi log bilangannya dengan log basisnya, dalam basis apa saja yang kamu suka:**
$$\log_a x=\frac{\log_b x}{\log_b a}.$$
**Dengan $b=10$ atau $b=e$, rumus ini menghitung setiap logaritma memakai tombol log atau ln di kalkulator.**

**Contoh.** $\log_2 10=\frac{\log 10}{\log 2}=\frac{1}{0{,}30103}\approx3{,}3219$, dan dengan logaritma natural $\frac{\ln10}{\ln2}=\frac{2{,}302585}{0{,}693147}$ memberi $3{,}3219$ yang sama. Basis $b$ saling menghapus, sehingga basis apa pun memberi jawaban yang sama.

**Mengapa berlaku.** Misalkan $y=\log_a x$, jadi $a^y=x$. Ambil $\log_b$ di kedua ruas dan pakai sifat pangkat: $y\log_b a=\log_b x$. Bagi dengan $\log_b a$, dan itulah rumusnya.

**Jawaban eksak lewat basis bersama.** Bila basis dan bilangannya pangkat dari bilangan yang sama, ganti basis memberi pecahan: $\log_8 4=\frac{\log_2 4}{\log_2 8}=\frac23$, dan $\log_{27}9=\frac23$ dengan alasan yang sama. Memasukkan $x=b$ ke rumus itu memberi sifat tukar, $\log_a b=\frac{1}{\log_b a}$.

**Semua logaritma adalah kurva yang sama.** Karena $\log_a x=\frac{1}{\log_b a}\cdot\log_b x$, mengganti basis hanya mengalikan setiap nilai dengan satu konstanta: $\log_2 x$ adalah $3{,}32$ kali $\log x$ untuk setiap $x$. Itulah sebabnya [notasi big O](article:big-o-notation#growth-rates) menulis $O(\log n)$ tanpa basis.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- equations */
    {
      id: 'exponential-equations',
      heading: L('How do you solve exponential equations with logarithms?', 'Bagaimana menyelesaikan persamaan eksponen dengan logaritma?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Isolate the power, take the logarithm of both sides, and let the power rule bring the unknown down from the exponent.** When both sides are powers of the same base, as in $2^x=32$, [comparing exponents](article:exponents-and-radicals#equations) is enough; logarithms solve the rest.

**Example 1.** $2^x=10$. Take logs: $x\log2=\log10$, so
$$x=\frac{\log10}{\log2}\approx3.3219.$$

**Example 2.** $3^{2x-1}=50$. Then $2x-1=\log_3 50=\frac{\ln50}{\ln3}\approx3.5609$, and $x\approx2.2804$.

**Example 3, doubling time.** Savings of $10$ million dollars earn $6\%$ a year, compounded yearly, so after $t$ years they are worth $10\cdot1.06^t$ million, a [geometric sequence](article:geometric-sequences-and-series#growth-and-decay). They double when $1.06^t=2$:
$$t=\frac{\ln2}{\ln1.06}\approx11.9\ \mathrm{years}.$$
The rule of 72 estimates the same thing in your head: $72\div6=12$ years. It is close for rates from about $2\%$ to $15\%$; at $9\%$ it says $8$ years and the true value is $8.04$.

**Example 4, half-life.** Carbon-14 halves every $5730$ years. A bone with $10\%$ of its original carbon-14 satisfies $0.5^{t/5730}=0.1$, so
$$t=5730\cdot\frac{\ln0.1}{\ln0.5}\approx19\,035\ \mathrm{years}.$$

**Solving logarithmic equations.** Here the unknown sits inside a log. Combine the logs with the rules, then turn the equation back into a power. For $\log_2 x+\log_2(x-2)=3$: the product rule gives $\log_2\big(x(x-2)\big)=3$, so $x(x-2)=8$, the [quadratic equation](article:quadratic-equations#solve-by-factoring) $x^2-2x-8=0$, with roots $4$ and $-2$. **Check every root in the original equation**: $x=-2$ would need $\log_2(-2)$, which does not exist, so the only solution is $x=4$. The extra root appeared when the product rule was used, because $x(x-2)$ is positive also when both factors are negative.`,
            T`**Pisahkan bentuk pangkatnya, ambil logaritma kedua ruas, dan biarkan sifat pangkat menurunkan variabel dari eksponennya.** Bila kedua ruas pangkat dari basis yang sama, seperti $2^x=32$, [menyamakan pangkat](article:exponents-and-radicals#equations) sudah cukup; logaritma menyelesaikan sisanya.

**Contoh 1.** $2^x=10$. Ambil log: $x\log2=\log10$, sehingga
$$x=\frac{\log10}{\log2}\approx3{,}3219.$$

**Contoh 2.** $3^{2x-1}=50$. Maka $2x-1=\log_3 50=\frac{\ln50}{\ln3}\approx3{,}5609$, dan $x\approx2{,}2804$.

**Contoh 3, waktu penggandaan.** Tabungan Rp10 juta berbunga $6\%$ per tahun, dimajemukkan tiap tahun, sehingga setelah $t$ tahun nilainya $10\cdot1{,}06^t$ juta rupiah, sebuah [barisan geometri](article:geometric-sequences-and-series#growth-and-decay). Tabungan itu menjadi dua kali lipat saat $1{,}06^t=2$:
$$t=\frac{\ln2}{\ln1{,}06}\approx11{,}9\ \mathrm{tahun}.$$
Aturan 72 menaksir hal yang sama di kepala: $72\div6=12$ tahun. Taksiran ini dekat untuk bunga sekitar $2\%$ sampai $15\%$; pada $9\%$ aturan itu memberi $8$ tahun dan nilai sebenarnya $8{,}04$.

**Contoh 4, waktu paruh.** Karbon-14 tinggal separuh setiap $5730$ tahun. Sebuah tulang yang karbon-14-nya tinggal $10\%$ dari semula memenuhi $0{,}5^{t/5730}=0{,}1$, sehingga
$$t=5730\cdot\frac{\ln0{,}1}{\ln0{,}5}\approx19\,035\ \mathrm{tahun}.$$

**Persamaan logaritma.** Di sini variabelnya berada di dalam log. Gabungkan log-lognya dengan sifat-sifat tadi, lalu ubah persamaannya kembali menjadi bentuk pangkat. Untuk $\log_2 x+\log_2(x-2)=3$: sifat perkalian memberi $\log_2\big(x(x-2)\big)=3$, jadi $x(x-2)=8$, yaitu [persamaan kuadrat](article:quadratic-equations#solve-by-factoring) $x^2-2x-8=0$ dengan akar $4$ dan $-2$. **Periksa setiap akar pada persamaan semula**: $x=-2$ memerlukan $\log_2(-2)$, yang tidak ada, sehingga satu-satunya penyelesaian adalah $x=4$. Akar tambahan itu muncul saat sifat perkalian dipakai, karena $x(x-2)$ juga positif bila kedua faktornya negatif.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- digits */
    {
      id: 'counting-digits',
      heading: L('How many digits does a large power have?', 'Berapa banyak digit suatu bilangan berpangkat besar?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A positive whole number $N$ has $\lfloor\log_{10}N\rfloor+1$ digits, and $10$ to the fractional part of $\log_{10}N$ gives its first digits.** The reason: a number with $d$ digits lies between $10^{d-1}$ and $10^d$, so its common log lies between $d-1$ and $d$.

**Example, $2^{100}$.** $\log_{10}2^{100}=100\log_{10}2\approx30.103$. The whole part $30$ says $2^{100}$ lies between $10^{30}$ and $10^{31}$, so it has $31$ digits; the fractional part gives $10^{0.103}\approx1.268$, so
$$2^{100}\approx1.268\times10^{30}.$$
The exact value is $1\,267\,650\,600\,228\,229\,401\,496\,703\,205\,376$: $31$ digits, starting $1268$ after rounding.

**The record prime.** The prime $2^{136\,279\,841}-1$, found in October 2024, has $136\,279\,841\cdot\log_{10}2\approx41\,024\,319.9$, so $41\,024\,320$ digits. No one needs to write it out to know that.

**Bits instead of digits.** The same idea in base $2$: a whole number $n\ge1$ needs $\lfloor\log_2 n\rfloor+1$ bits, so one million needs $20$ bits, because $\log_2 10^6\approx19.93$ (see [bits and bytes](article:binary-numbers#bits-and-bytes)). [Binary search](article:binary-search-and-sorting#binary-search) halves the list at each step, so $8$ billion sorted names take at most $\lfloor\log_2(8\times10^9)\rfloor+1=33$ comparisons.

**Benford's law.** Write down $2^1, 2^2, \ldots, 2^{1000}$ and count the first digits: $301$ of them start with $1$ and only $45$ with $9$. A first digit is $1$ when the fractional part of $\log_{10}N$ is below $\log_{10}2\approx0.301$, and the fractional parts of $k\log_{10}2$ spread evenly, so about $30.1\%$ start with $1$. Benford's law says the first digit $d$ appears with probability $\log_{10}\left(1+\frac1d\right)$, and it fits many real data sets that span several powers of ten. Try other powers below.`,
            T`**Bilangan cacah positif $N$ memiliki $\lfloor\log_{10}N\rfloor+1$ digit, dan $10$ dipangkatkan bagian pecahan $\log_{10}N$ memberi digit-digit awalnya.** Alasannya: bilangan dengan $d$ digit terletak di antara $10^{d-1}$ dan $10^d$, sehingga log biasanya terletak di antara $d-1$ dan $d$.

**Contoh, $2^{100}$.** $\log_{10}2^{100}=100\log_{10}2\approx30{,}103$. Bagian bulat $30$ menyatakan $2^{100}$ terletak di antara $10^{30}$ dan $10^{31}$, jadi banyak digitnya $31$; bagian pecahannya memberi $10^{0{,}103}\approx1{,}268$, sehingga
$$2^{100}\approx1{,}268\times10^{30}.$$
Nilai eksaknya $1\,267\,650\,600\,228\,229\,401\,496\,703\,205\,376$: $31$ digit, diawali $1268$ setelah dibulatkan.

**Bilangan prima rekor.** Bilangan prima $2^{136\,279\,841}-1$, yang ditemukan pada Oktober 2024, memiliki $136\,279\,841\cdot\log_{10}2\approx41\,024\,319{,}9$, jadi $41\,024\,320$ digit. Tidak ada yang perlu menuliskannya untuk mengetahui hal itu.

**Bit, bukan digit.** Gagasan yang sama dalam basis $2$: bilangan cacah $n\ge1$ memerlukan $\lfloor\log_2 n\rfloor+1$ bit, sehingga satu juta memerlukan $20$ bit, karena $\log_2 10^6\approx19{,}93$ (lihat [bit dan byte](article:binary-numbers#bits-and-bytes)). [Pencarian biner](article:binary-search-and-sorting#binary-search) membagi dua daftar di setiap langkah, sehingga $8$ miliar nama yang terurut memerlukan paling banyak $\lfloor\log_2(8\times10^9)\rfloor+1=33$ perbandingan.

**Hukum Benford.** Tuliskan $2^1, 2^2, \ldots, 2^{1000}$ dan hitung digit pertamanya: $301$ di antaranya diawali $1$ dan hanya $45$ yang diawali $9$. Digit pertama bernilai $1$ bila bagian pecahan $\log_{10}N$ kurang dari $\log_{10}2\approx0{,}301$, dan bagian pecahan $k\log_{10}2$ tersebar merata, sehingga sekitar $30{,}1\%$ diawali $1$. Hukum Benford menyatakan digit pertama $d$ muncul dengan peluang $\log_{10}\left(1+\frac1d\right)$, dan hukum ini cocok untuk banyak data nyata yang membentang beberapa pangkat sepuluh. Coba pangkat-pangkat lain di bawah ini.`,
          ),
        },
        { kind: 'widget', name: 'lgdigits' },
      ],
    },

    /* ----------------------------------------------------------------------------- scales */
    {
      id: 'log-scales',
      heading: L('What is a logarithmic scale, and why do pH, decibels and earthquakes use one?', 'Apa itu skala logaritma, dan mengapa pH, desibel, dan gempa bumi memakainya?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A logarithmic scale places a quantity at the logarithm of its value, so equal steps on the scale are equal factors, not equal differences.** It is the natural choice when the values run from tiny to enormous: the loudest sound a person can bear is about a trillion times as intense as the faintest one heard.

**pH.** Acidity is measured by the concentration of hydrogen ions, in moles per liter:
$$\mathrm{pH}=-\log_{10}\left[\mathrm{H}^+\right].$$
Pure water has $\left[\mathrm{H}^+\right]=10^{-7}$, so pH $7$. Black coffee at pH $5$ has $10^{-5}$, which is $100$ times as many hydrogen ions; lemon juice at pH $2$ has $100\,000$ times as many as water. A smaller pH means more acid.

**Decibels.** A sound of intensity $I$ has the level $10\log_{10}\frac{I}{I_0}$ decibels, where $I_0$ is the faintest sound heard. Every $10$ dB multiplies the intensity by $10$, so a $60$ dB conversation carries $1000$ times the intensity of a $30$ dB whisper, and $+3$ dB is almost exactly double, since $10^{0.3}\approx1.995$.

**Earthquakes.** The moment magnitude $M$ grows with the logarithm of the energy released: each whole step multiplies the energy by $10^{1.5}\approx31.6$, and two steps by $1000$. The Aceh earthquake of 2004 ($M=9.1$) released about $10^{1.5\cdot1.6}\approx251$ times the energy of the Palu earthquake of 2018 ($M=7.5$), although the numbers differ by only $1.6$.

Switch between the three scales below and compare two values: the gap on the scale is a difference of logarithms, and the widget turns it back into a ratio.`,
            T`**Skala logaritma menempatkan suatu besaran pada logaritma nilainya, sehingga langkah yang sama pada skala berarti faktor pengali yang sama, bukan selisih yang sama.** Skala ini pilihan yang wajar bila nilainya membentang dari sangat kecil sampai sangat besar: bunyi paling keras yang masih tertahankan intensitasnya sekitar satu triliun kali bunyi paling lemah yang terdengar.

**pH.** Keasaman diukur dengan konsentrasi ion hidrogen, dalam mol per liter:
$$\mathrm{pH}=-\log_{10}\left[\mathrm{H}^+\right].$$
Air murni memiliki $\left[\mathrm{H}^+\right]=10^{-7}$, jadi pH $7$. Kopi hitam dengan pH $5$ memiliki $10^{-5}$, yaitu $100$ kali lebih banyak ion hidrogen; air jeruk nipis dengan pH $2$ memiliki $100\,000$ kali lebih banyak daripada air. pH yang lebih kecil berarti lebih asam.

**Desibel.** Bunyi dengan intensitas $I$ memiliki taraf $10\log_{10}\frac{I}{I_0}$ desibel, dengan $I_0$ bunyi paling lemah yang terdengar. Setiap $10$ dB mengalikan intensitas dengan $10$, sehingga percakapan $60$ dB membawa intensitas $1000$ kali bisikan $30$ dB, dan $+3$ dB hampir tepat dua kali lipat, karena $10^{0{,}3}\approx1{,}995$.

**Gempa bumi.** Magnitudo momen $M$ bertambah mengikuti logaritma energi yang dilepaskan: setiap satu langkah penuh mengalikan energi dengan $10^{1{,}5}\approx31{,}6$, dan dua langkah dengan $1000$. Gempa Aceh 2004 ($M=9{,}1$) melepaskan energi sekitar $10^{1{,}5\cdot1{,}6}\approx251$ kali energi gempa Palu 2018 ($M=7{,}5$), padahal angkanya hanya berselisih $1{,}6$.

Berpindahlah antara ketiga skala di bawah ini dan bandingkan dua nilai: jarak pada skala adalah selisih logaritma, dan widget ini mengubahnya kembali menjadi perbandingan.`,
          ),
        },
        { kind: 'widget', name: 'lgscale' },
      ],
    },

    /* ----------------------------------------------------------------------------- slide rule */
    {
      id: 'slide-rule',
      heading: L('How does a slide rule multiply with logarithms?', 'Bagaimana mistar hitung mengalikan dengan logaritma?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**A slide rule has two scales on which each number $x$ is printed at a distance proportional to $\log x$; sliding one scale along the other adds two lengths, and adding logarithms multiplies the numbers.** It is the product rule built in wood or plastic:
$$\log a+\log b=\log(ab).$$

**To multiply $2\times3$:** put the $1$ of the sliding C scale over the $2$ of the fixed D scale, find $3$ on the C scale, and read $6$ on the D scale below it. The length from $1$ to $2$ plus the length from $1$ to $3$ is the length from $1$ to $6$. **To divide**, run it backward: put the $3$ of C over the $6$ of D and read the answer under the $1$ of C. When the answer runs off the end of the rule, slide the other end of C, the $10$, over the first number instead.

The rule gives about three significant figures, and the user keeps track of the powers of ten: $2\times3$, $20\times300$ and $0.2\times0.03$ are all the same setting, $6$. Engineers worked this way from the 1620s until pocket calculators such as the HP-35 of 1972 replaced the slide rule within a few years; Apollo astronauts carried one to the Moon as a backup. Slide the C scale below and read off products and quotients.`,
            T`**Mistar hitung memiliki dua skala yang mencetak setiap bilangan $x$ pada jarak yang sebanding dengan $\log x$; menggeser satu skala di sepanjang skala lain menjumlahkan dua panjang, dan menjumlahkan logaritma berarti mengalikan bilangannya.** Mistar hitung adalah sifat perkalian yang dibuat dari kayu atau plastik:
$$\log a+\log b=\log(ab).$$

**Untuk mengalikan $2\times3$:** letakkan angka $1$ pada skala geser C di atas angka $2$ pada skala tetap D, cari $3$ pada skala C, lalu baca $6$ pada skala D di bawahnya. Panjang dari $1$ ke $2$ ditambah panjang dari $1$ ke $3$ sama dengan panjang dari $1$ ke $6$. **Untuk membagi**, kerjakan terbalik: letakkan $3$ pada C di atas $6$ pada D dan baca jawabannya di bawah angka $1$ pada C. Bila jawabannya keluar dari ujung mistar, geser ujung C yang lain, yaitu angka $10$, ke atas bilangan pertama.

Mistar hitung memberi sekitar tiga angka penting, dan pemakainya sendiri yang mengurus pangkat sepuluhnya: $2\times3$, $20\times300$, dan $0{,}2\times0{,}03$ semuanya memakai posisi yang sama, $6$. Para insinyur bekerja dengan cara ini sejak tahun 1620-an sampai kalkulator saku seperti HP-35 tahun 1972 menggantikan mistar hitung dalam beberapa tahun; para astronaut Apollo membawanya ke Bulan sebagai cadangan. Geser skala C di bawah ini dan bacalah hasil kali dan hasil baginya.`,
          ),
        },
        { kind: 'widget', name: 'lgslide' },
      ],
    },

    /* ----------------------------------------------------------------------------- code */
    {
      id: 'logs-in-code',
      heading: L('How do you compute logarithms in Python, JavaScript and C++?', 'Bagaimana menghitung logaritma di Python, JavaScript, dan C++?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**Use the built-in functions for base $10$, $2$ and $e$, and the change of base formula for the rest. Avoid computing a whole-number answer, such as a digit count, from a floating-point logarithm: an answer of $2.9999999999999996$ instead of $3$ makes the floor one too small.**

In Python, ´math.log(x)´ is $\ln x$, ´math.log10´ and ´math.log2´ are the other two, and ´math.log(x, b)´ divides two natural logs. In JavaScript the names are ´Math.log´, ´Math.log10´ and ´Math.log2´; in C++ they are ´log´, ´log10´ and ´log2´ from ´<cmath>´. The dedicated functions return exact results for exact powers; the division often does not, because each logarithm is [rounded](article:floating-point-numbers#rounding) before dividing.`,
            T`**Pakai fungsi bawaan untuk basis $10$, $2$, dan $e$, dan rumus ganti basis untuk basis lainnya. Hindari menghitung jawaban bilangan bulat, seperti banyak digit, dari logaritma floating-point: jawaban $2{,}9999999999999996$ alih-alih $3$ membuat pembulatan ke bawahnya kurang satu.**

Di Python, ´math.log(x)´ adalah $\ln x$, ´math.log10´ dan ´math.log2´ adalah dua lainnya, dan ´math.log(x, b)´ membagi dua logaritma natural. Di JavaScript namanya ´Math.log´, ´Math.log10´, dan ´Math.log2´; di C++ namanya ´log´, ´log10´, dan ´log2´ dari ´<cmath>´. Fungsi khusus itu memberi hasil eksak untuk pangkat yang eksak; pembagian sering tidak, karena setiap logaritma sudah [dibulatkan](article:floating-point-numbers#rounding) sebelum dibagi.`,
          ),
        },
        {
          kind: 'code',
          lang: 'python',
          caption: L('Python: the built-in logs, the rounding trap, and counting digits', 'Python: fungsi log bawaan, jebakan pembulatan, dan menghitung digit'),
          code: `import math

# the three built-in bases, and any other base as a second argument
print(math.log10(1000), math.log2(1024), math.log(math.e), math.log(81, 3))

# the general form divides two natural logs, so it can miss by one unit in the last place
print(math.log(1000, 10), math.log(125, 5))

# counting digits: the log formula fails near a power of ten, str() does not
n = 10**16 - 1
print(int(math.log10(n)) + 1, len(str(n)))

# 2^100: 100 log10(2) = 30.10..., so 31 digits and a leading 10^0.10... = 1.26...
L = 100 * math.log10(2)
print(math.floor(L) + 1, round(10 ** (L - math.floor(L)), 4), len(str(2**100)))

# how long does money take to double at 6% a year?
print(round(math.log(2) / math.log(1.06), 2), 72 / 6)

# 3.0 10.0 1.0 4.0
# 2.9999999999999996 3.0000000000000004
# 17 16
# 31 1.2677 31
# 11.9 12.0`,
        },
        {
          kind: 'code',
          lang: 'javascript',
          caption: L('JavaScript: change of base, an exponential equation, and bits', 'JavaScript: ganti basis, persamaan eksponen, dan bit'),
          code: `// Math.log is the natural log; Math.log10 and Math.log2 are exact on exact powers
console.log(Math.log10(1000), Math.log2(1024), Math.log(Math.E))

// dividing natural logs instead can miss by one unit in the last place
console.log(Math.log(1000) / Math.LN10, Math.log(8) / Math.LN2)

// log base b by the change of base formula
const logb = (b, x) => Math.log(x) / Math.log(b)
console.log(logb(2, 10).toFixed(4), logb(8, 4).toFixed(4))

// solve 3^(2x - 1) = 50: 2x - 1 = log_3 50
const x = (logb(3, 50) + 1) / 2
console.log(x.toFixed(4), (3 ** (2 * x - 1)).toFixed(6))

// how many bits does a number need? floor(log2 n) + 1, or the length of its binary string
for (const n of [255, 256, 1000000]) console.log(n, Math.floor(Math.log2(n)) + 1, n.toString(2).length)

// 3 10 1
// 2.9999999999999996 3
// 3.3219 0.6667
// 2.2804 50.000000
// 255 8 8
// 256 9 9
// 1000000 20 20`,
        },
        {
          kind: 'code',
          lang: 'cpp',
          caption: L('C++', 'C++'),
          code: `#include <cmath>
#include <cstdio>
using namespace std;

int main() {
  // digits and leading digits of b^e, from e * log10(b)
  int bases[4] = {2, 2, 3, 2};
  int exps[4] = {64, 100, 100, 136279841};
  for (int i = 0; i < 4; i++) {
    double L = exps[i] * log10((double)bases[i]);
    double whole = floor(L);
    printf("%d^%d: %.0f digits and starts %.4f\\n", bases[i], exps[i], whole + 1, pow(10.0, L - whole));
  }
  // earthquakes: the energy grows by 10^1.5 for each step of magnitude
  printf("Aceh 9.1 vs Palu 7.5: %.0f times the energy\\n", pow(10.0, 1.5 * (9.1 - 7.5)));
  // sound: +3 dB is about twice the intensity
  printf("+3 dB: %.3f times\\n", pow(10.0, 0.3));
  return 0;
}

/* output:
2^64: 20 digits and starts 1.8447
2^100: 31 digits and starts 1.2677
3^100: 48 digits and starts 5.1538
2^136279841: 41024320 digits and starts 8.8169
Aceh 9.1 vs Palu 7.5: 251 times the energy
+3 dB: 1.995 times
*/`,
        },
      ],
    },

    /* ----------------------------------------------------------------------------- history */
    {
      id: 'history',
      heading: L('How were logarithms used before calculators?', 'Bagaimana logaritma dipakai sebelum ada kalkulator?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**For three and a half centuries, logarithm tables and slide rules were how astronomers, navigators and engineers multiplied: look up two logs, add them, and look up the number whose log is the sum.**
- **Napier, 1614.** John Napier, a Scottish landowner, published Mirifici Logarithmorum Canonis Descriptio after some twenty years of computing, with logarithms of sines for astronomy. He coined the word from the Greek logos, ratio, and arithmos, number.
- **Briggs, 1617 and 1624.** Henry Briggs visited Napier, and the two agreed that base $10$ would be easier. Briggs published the first common logarithms in 1617 and, in 1624, Arithmetica Logarithmica, with fourteen digits for the numbers $1$ to $20\,000$ and $90\,000$ to $100\,000$.
- **Bürgi, 1620.** The Swiss clockmaker Jost Bürgi built a similar table independently and printed it in Prague in 1620, too late to be credited first.
- **Gunter and Oughtred, 1620s.** Edmund Gunter drew a logarithmic scale on a ruler and multiplied with a pair of dividers; William Oughtred put two such scales side by side and made the slide rule.
- **Kepler, 1627.** Johannes Kepler's Rudolphine Tables of planetary positions were computed with logarithms; Laplace later said that logarithms, by shortening the work, doubled the life of the astronomer.
- **Euler, 1748.** Leonhard Euler's Introductio defined the logarithm as the inverse of the exponential function, the definition this article starts from.
- **Newcomb, 1881, and Benford, 1938.** Simon Newcomb noticed that the first pages of log tables were the most worn; Frank Benford tested the pattern on twenty thousand numbers, and the law took his name.`,
            T`**Selama tiga setengah abad, tabel logaritma dan mistar hitung adalah cara para astronom, navigator, dan insinyur mengalikan: cari log dua bilangan di tabel, jumlahkan, lalu cari bilangan yang log-nya sama dengan jumlah itu.**
- **Napier, 1614.** John Napier, seorang tuan tanah Skotlandia, menerbitkan Mirifici Logarithmorum Canonis Descriptio setelah sekitar dua puluh tahun berhitung, berisi logaritma sinus untuk astronomi. Ia membentuk kata itu dari bahasa Yunani logos, rasio, dan arithmos, bilangan.
- **Briggs, 1617 dan 1624.** Henry Briggs mengunjungi Napier, dan keduanya sepakat bahwa basis $10$ akan lebih mudah. Briggs menerbitkan logaritma biasa pertama pada 1617 dan, pada 1624, Arithmetica Logarithmica, dengan empat belas digit untuk bilangan $1$ sampai $20\,000$ dan $90\,000$ sampai $100\,000$.
- **Bürgi, 1620.** Pembuat jam asal Swiss, Jost Bürgi, menyusun tabel serupa secara terpisah dan mencetaknya di Praha pada 1620, terlambat untuk diakui sebagai yang pertama.
- **Gunter dan Oughtred, 1620-an.** Edmund Gunter menggambar skala logaritma pada sebuah penggaris dan mengalikan dengan jangka; William Oughtred meletakkan dua skala seperti itu berdampingan dan jadilah mistar hitung.
- **Kepler, 1627.** Tabel Rudolphine karya Johannes Kepler tentang posisi planet dihitung dengan logaritma; Laplace kemudian berkata bahwa logaritma, dengan memangkas pekerjaan, menggandakan umur sang astronom.
- **Euler, 1748.** Introductio karya Leonhard Euler mendefinisikan logaritma sebagai invers fungsi eksponen, definisi yang menjadi titik awal artikel ini.
- **Newcomb, 1881, dan Benford, 1938.** Simon Newcomb memperhatikan bahwa halaman-halaman awal tabel log paling lusuh; Frank Benford menguji pola itu pada dua puluh ribu bilangan, dan hukumnya memakai namanya.`,
          ),
        },
      ],
    },

    /* ----------------------------------------------------------------------------- mistakes */
    {
      id: 'mistakes',
      heading: L('What are the common mistakes with logarithms?', 'Apa kesalahan umum pada logaritma?'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`**The most common mistakes with logarithms are the eight below, each with the correct way.**

| Mistake | Correct |
|---|---|
| ❌ $\log(m+n)=\log m+\log n$ | No rule for a sum; $\log(mn)=\log m+\log n$. |
| ❌ $\frac{\log m}{\log n}=\log m-\log n$ | $\frac{\log m}{\log n}=\log_n m$; the difference is $\log\frac mn$. |
| ❌ $(\log x)^2=2\log x$ | $\log\left(x^2\right)=2\log x$. |
| ❌ $\log_2 0=0$ | $\log_2 0$ does not exist; $\log_2 1=0$. |
| ❌ $\log(-100)=-2$ | No real log of a negative number; $\log0.01=-2$. |
| ❌ Keep every root of a log equation | Reject roots that put a log of a negative or zero. |
| ❌ pH $4$ is twice as acidic as pH $8$ | $10^4=10\,000$ times the hydrogen ions. |
| ❌ Digits of $n$ by ´int(log10(n)) + 1´ in code | Rounding can break it; count the characters of the number instead. |`,
            T`**Kesalahan paling umum pada logaritma adalah delapan hal berikut, masing-masing dengan cara yang benar.**

| Kesalahan | Yang benar |
|---|---|
| ❌ $\log(m+n)=\log m+\log n$ | Tidak ada sifat untuk jumlah; $\log(mn)=\log m+\log n$. |
| ❌ $\frac{\log m}{\log n}=\log m-\log n$ | $\frac{\log m}{\log n}=\log_n m$; selisihnya adalah $\log\frac mn$. |
| ❌ $(\log x)^2=2\log x$ | $\log\left(x^2\right)=2\log x$. |
| ❌ $\log_2 0=0$ | $\log_2 0$ tidak ada; $\log_2 1=0$. |
| ❌ $\log(-100)=-2$ | Bilangan negatif tidak punya log real; $\log0{,}01=-2$. |
| ❌ Semua akar persamaan log dipakai | Buang akar yang membuat log bilangan negatif atau nol. |
| ❌ pH $4$ dua kali lebih asam daripada pH $8$ | Ion hidrogennya $10^4=10\,000$ kali. |
| ❌ Banyak digit $n$ dengan ´int(log10(n)) + 1´ dalam kode | Pembulatan bisa merusaknya; hitung saja karakter bilangannya. |`,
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
              L(T`$\log_5 25=2$.`, T`$\log_5 25=2$.`),
              L(T`$\log_{10}0.001=-3$.`, T`$\log_{10}0{,}001=-3$.`),
              L(T`$\log(3+7)=\log3+\log7$.`, T`$\log(3+7)=\log3+\log7$.`),
              L(T`$\log_2(-8)=-3$.`, T`$\log_2(-8)=-3$.`),
              L(T`$\log 6=\log2+\log3$.`, T`$\log 6=\log2+\log3$.`),
              L(T`$\log_b 1=0$ for every allowed base $b$.`, T`$\log_b 1=0$ untuk setiap basis $b$ yang diperbolehkan.`),
            ],
            answer: [true, true, false, false, true, true],
            explain: L(
              T`$\log(3+7)=\log10=1$, while $\log3+\log7=\log21$. A negative number has no real logarithm, so $\log_2(-8)$ does not exist. The rest is true.`,
              T`$\log(3+7)=\log10=1$, sedangkan $\log3+\log7=\log21$. Bilangan negatif tidak punya logaritma real, sehingga $\log_2(-8)$ tidak ada. Sisanya benar.`,
            ),
            hint: L(T`The product rule is about $\log(mn)$, not $\log(m+n)$; and which numbers have a real logarithm?`, T`Sifat perkalian berlaku untuk $\log(mn)$, bukan $\log(m+n)$; dan bilangan mana yang punya logaritma real?`),
          },
        },
        {
          kind: 'activity',
          title: L('From the definition', 'Dari definisinya'),
          step: {
            kind: 'math',
            id: 'p2',
            hints: [L(T`Which power of $2$ is $32$?`, T`$2$ pangkat berapa sama dengan $32$?`), L(T`$2^5=32$.`, T`$2^5=32$.`)],
            explain: L(T`$2^5=32$, so $\log_2 32=5$.`, T`$2^5=32$, sehingga $\log_2 32=5$.`),
            prompt: L(T`Find $\log_2 32$.`, T`Tentukan $\log_2 32$.`),
            given: String.raw`\log_2 32=y`,
            blanks: [{ label: 'y =', answer: 5 }],
          },
        },
        {
          kind: 'activity',
          title: L('A fractional logarithm', 'Logaritma pecahan'),
          step: {
            kind: 'math',
            id: 'p3',
            hints: [L(T`Write both numbers as powers of $3$: $27=3^3$ and $9=3^2$.`, T`Tulis kedua bilangan sebagai pangkat $3$: $27=3^3$ dan $9=3^2$.`), L(T`$27^y=9$ means $3^{3y}=3^2$.`, T`$27^y=9$ berarti $3^{3y}=3^2$.`)],
            explain: L(T`$3y=2$, so $\log_{27}9=\frac23$.`, T`$3y=2$, sehingga $\log_{27}9=\frac23$.`),
            prompt: L(T`Find $\log_{27}9$.`, T`Tentukan $\log_{27}9$.`),
            given: String.raw`\log_{27}9=y`,
            blanks: [{ label: 'y =', answer: 2 / 3, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('Use the rules', 'Pakai sifat-sifatnya'),
          step: {
            kind: 'math',
            id: 'p4',
            hints: [L(T`$\log_2 40-\log_2 5=\log_2\frac{40}{5}$.`, T`$\log_2 40-\log_2 5=\log_2\frac{40}{5}$.`), L(T`$\log_2 8$.`, T`$\log_2 8$.`)],
            explain: L(T`By the quotient rule the expression is $\log_2 8=3$.`, T`Menurut sifat pembagian, bentuk itu sama dengan $\log_2 8=3$.`),
            prompt: L(T`Simplify $\log_2 40-\log_2 5$.`, T`Sederhanakan $\log_2 40-\log_2 5$.`),
            given: String.raw`\log_2 40-\log_2 5=v`,
            blanks: [{ label: 'v =', answer: 3 }],
          },
        },
        {
          kind: 'activity',
          title: L('Change of base', 'Ganti basis'),
          step: {
            kind: 'math',
            id: 'p5',
            hints: [L(T`$\log_2 50=\frac{\log50}{\log2}$.`, T`$\log_2 50=\frac{\log50}{\log2}$.`), L(T`$\log50\approx1.699$ and $\log2\approx0.301$.`, T`$\log50\approx1{,}699$ dan $\log2\approx0{,}301$.`)],
            explain: L(T`$\frac{1.69897}{0.30103}\approx5.644$; check: $2^5=32$ and $2^6=64$ bracket $50$.`, T`$\frac{1{,}69897}{0{,}30103}\approx5{,}644$; periksa: $2^5=32$ dan $2^6=64$ mengapit $50$.`),
            prompt: L(T`Find $\log_2 50$ to two decimal places.`, T`Tentukan $\log_2 50$ sampai dua angka di belakang koma.`),
            given: String.raw`\log_2 50=y`,
            blanks: [{ label: 'y =', answer: 5.643856189774724, tol: 0.01 }],
          },
        },
        {
          kind: 'activity',
          title: L('An exponential equation', 'Persamaan eksponen'),
          step: {
            kind: 'math',
            id: 'p6',
            hints: [L(T`Divide by $5$ first: $2^x=8$.`, T`Bagi dengan $5$ lebih dulu: $2^x=8$.`), L(T`$x=\log_2 8$.`, T`$x=\log_2 8$.`)],
            explain: L(T`$2^x=8$, so $x=3$; check: $5\cdot2^3=40$.`, T`$2^x=8$, sehingga $x=3$; periksa: $5\cdot2^3=40$.`),
            prompt: L(T`Solve $5\cdot2^x=40$.`, T`Selesaikan $5\cdot2^x=40$.`),
            given: String.raw`5\cdot2^x=40`,
            blanks: [{ label: 'x =', answer: 3 }],
          },
        },
        {
          kind: 'activity',
          title: L('Counting digits', 'Menghitung digit'),
          step: {
            kind: 'math',
            id: 'p7',
            hints: [L(T`$\log_{10}2^{50}=50\log_{10}2\approx15.05$.`, T`$\log_{10}2^{50}=50\log_{10}2\approx15{,}05$.`), L(T`Take the whole part and add $1$.`, T`Ambil bagian bulatnya dan tambahkan $1$.`)],
            explain: L(T`$\lfloor15.05\rfloor+1=16$, and indeed $2^{50}=1\,125\,899\,906\,842\,624$.`, T`$\lfloor15{,}05\rfloor+1=16$, dan memang $2^{50}=1\,125\,899\,906\,842\,624$.`),
            prompt: L(T`How many digits does $2^{50}$ have? Use $\log_{10}2\approx0.30103$.`, T`Berapa banyak digit $2^{50}$? Pakai $\log_{10}2\approx0{,}30103$.`),
            given: String.raw`2^{50}`,
            blanks: [{ label: { en: '\\text{digits} =', id: '\\text{digit} =' }, answer: 16 }],
          },
        },
        {
          kind: 'activity',
          title: L('A logarithmic equation', 'Persamaan logaritma'),
          step: {
            kind: 'math',
            id: 'p8',
            hints: [L(T`The product rule gives $\log_3\big(x(x+6)\big)=3$, so $x(x+6)=27$.`, T`Sifat perkalian memberi $\log_3\big(x(x+6)\big)=3$, jadi $x(x+6)=27$.`), L(T`$x^2+6x-27=(x+9)(x-3)$; which root keeps every log defined?`, T`$x^2+6x-27=(x+9)(x-3)$; akar mana yang membuat setiap log terdefinisi?`)],
            explain: L(T`The roots are $3$ and $-9$, and $-9$ would need $\log_3(-9)$, so $x=3$. Check: $\log_3 3+\log_3 9=1+2=3$.`, T`Akarnya $3$ dan $-9$, dan $-9$ memerlukan $\log_3(-9)$, sehingga $x=3$. Periksa: $\log_3 3+\log_3 9=1+2=3$.`),
            prompt: L(T`Solve $\log_3 x+\log_3(x+6)=3$.`, T`Selesaikan $\log_3 x+\log_3(x+6)=3$.`),
            given: String.raw`\log_3 x+\log_3(x+6)=3`,
            blanks: [{ label: 'x =', answer: 3 }],
          },
        },
        {
          kind: 'activity',
          title: L('How acidic?', 'Seberapa asam?'),
          step: {
            kind: 'quiz',
            id: 'p9',
            prompt: L(T`Tomato juice has pH $4$ and milk has pH $6$. How many times as many hydrogen ions does the tomato juice have?`, T`Jus tomat memiliki pH $4$ dan susu memiliki pH $6$. Berapa kali lebih banyak ion hidrogen dalam jus tomat?`),
            options: [L(T`$2$ times`, T`$2$ kali`), L(T`$1.5$ times`, T`$1{,}5$ kali`), L(T`$100$ times`, T`$100$ kali`), L(T`$20$ times`, T`$20$ kali`)],
            answer: 2,
            explain: L(T`$\frac{10^{-4}}{10^{-6}}=10^2=100$: two pH units are a factor of $100$.`, T`$\frac{10^{-4}}{10^{-6}}=10^2=100$: dua satuan pH berarti faktor $100$.`),
            hint: L(T`Each pH unit is a factor of $10$, not a step of $1$.`, T`Setiap satuan pH adalah faktor $10$, bukan langkah $1$.`),
          },
        },
      ],
    },

    /* ----------------------------------------------------------------------------- summary */
    {
      id: 'summary',
      heading: L('Summary: logarithms at a glance', 'Ringkasan: logaritma sekilas'),
      blocks: [
        {
          kind: 'text',
          text: L(
            T`- **Definition:** $\log_b x=y$ means $b^y=x$, with $b>0$, $b\ne1$ and $x>0$.
- **Names:** $\log x$ is base $10$, $\ln x$ is base $e$, $\log_2 x$ is base $2$.
- **Rules:** $\log(mn)=\log m+\log n$, $\log\frac mn=\log m-\log n$, $\log m^n=n\log m$; none for $\log(m+n)$.
- **Change of base:** $\log_a x=\frac{\log x}{\log a}$; all logarithms are constant multiples of each other.
- **Equations:** take logs to bring the unknown down from the exponent; check the roots of log equations.
- **Digits:** $N$ has $\lfloor\log_{10}N\rfloor+1$ digits, and $n$ needs $\lfloor\log_2 n\rfloor+1$ bits.
- **Scales:** pH, decibels and magnitudes are logarithms, so equal steps are equal factors.
- **Code:** use log10 and log2 for exact powers, and do not count digits from a floating-point log.`,
            T`- **Definisi:** $\log_b x=y$ berarti $b^y=x$, dengan $b>0$, $b\ne1$, dan $x>0$.
- **Nama:** $\log x$ berbasis $10$, $\ln x$ berbasis $e$, $\log_2 x$ berbasis $2$.
- **Sifat:** $\log(mn)=\log m+\log n$, $\log\frac mn=\log m-\log n$, $\log m^n=n\log m$; tidak ada untuk $\log(m+n)$.
- **Ganti basis:** $\log_a x=\frac{\log x}{\log a}$; semua logaritma adalah kelipatan konstan satu sama lain.
- **Persamaan:** ambil log untuk menurunkan variabel dari eksponen; periksa akar persamaan logaritma.
- **Digit:** $N$ memiliki $\lfloor\log_{10}N\rfloor+1$ digit, dan $n$ memerlukan $\lfloor\log_2 n\rfloor+1$ bit.
- **Skala:** pH, desibel, dan magnitudo adalah logaritma, sehingga langkah yang sama berarti faktor yang sama.
- **Kode:** pakai log10 dan log2 untuk pangkat eksak, dan jangan menghitung digit dari log floating-point.`,
          ),
        },
      ],
    },
  ],

  glossary: [
    { term: L('Logarithm', 'Logaritma'), definition: L('The logarithm of x to the base b is the exponent y with b to the power y equal to x.', 'Logaritma x dengan basis b adalah pangkat y yang membuat b pangkat y sama dengan x.') },
    { term: L('Base of a logarithm', 'Basis logaritma'), definition: L('The number that is raised to a power in a logarithm; it must be positive and different from 1.', 'Bilangan yang dipangkatkan dalam suatu logaritma; bilangan ini harus positif dan bukan 1.') },
    { term: L('Common logarithm', 'Logaritma biasa'), definition: L('The logarithm to base 10, written log x; the log key of a calculator computes it.', 'Logaritma dengan basis 10, ditulis log x; tombol log di kalkulator menghitungnya.') },
    { term: L('Binary logarithm', 'Logaritma biner'), definition: L('The logarithm to base 2, which counts how many times a number can be halved before it reaches 1.', 'Logaritma dengan basis 2, yang menghitung berapa kali suatu bilangan dapat dibagi dua sebelum mencapai 1.') },
    { term: L('Change of base formula', 'Rumus ganti basis'), definition: L('The log of x to base a equals the log of x divided by the log of a, both in any one base.', 'Log x dengan basis a sama dengan log x dibagi log a, keduanya dalam satu basis yang sama.') },
    { term: L('Logarithmic scale', 'Skala logaritma'), definition: L('A scale on which equal steps stand for equal factors, such as pH, decibels and earthquake magnitude.', 'Skala yang langkah-langkah samanya berarti faktor pengali yang sama, seperti pH, desibel, dan magnitudo gempa.') },
    { term: L('Slide rule', 'Mistar hitung'), definition: L('A ruler with logarithmic scales that multiplies two numbers by adding two lengths.', 'Penggaris dengan skala logaritma yang mengalikan dua bilangan dengan menjumlahkan dua panjang.') },
    { term: L('Benford’s law', 'Hukum Benford'), definition: L('In many data sets the first digit d appears with probability log of 1 plus 1 over d, so about 30 percent start with 1.', 'Pada banyak kumpulan data, digit pertama d muncul dengan peluang log dari 1 ditambah 1 per d, sehingga sekitar 30 persen diawali 1.') },
  ],

  howTo: [
    {
      name: L('How to solve an exponential equation with logarithms', 'Cara menyelesaikan persamaan eksponen dengan logaritma'),
      description: L('Isolate the power, take the logarithm of both sides, and solve the linear equation that is left.', 'Pisahkan bentuk pangkatnya, ambil logaritma kedua ruas, lalu selesaikan persamaan linear yang tersisa.'),
      steps: [
        { name: L('Isolate the power', 'Pisahkan bentuk pangkatnya'), text: L('Move the other terms away and divide by any factor, so one side is a single power such as 2 to the x.', 'Pindahkan suku-suku lain dan bagi dengan faktor yang ada, sehingga satu ruas berisi satu pangkat saja, misalnya 2 pangkat x.') },
        { name: L('Take logs of both sides', 'Ambil log kedua ruas'), text: L('Apply log or ln to both sides; any base works as long as both sides use the same one.', 'Kenakan log atau ln pada kedua ruas; basis apa pun boleh asalkan kedua ruas memakai basis yang sama.') },
        { name: L('Bring the exponent down', 'Turunkan pangkatnya'), text: L('Use the power rule: the log of b to the x is x times the log of b.', 'Pakai sifat pangkat: log dari b pangkat x sama dengan x dikali log b.') },
        { name: L('Solve for x', 'Selesaikan untuk x'), text: L('Divide by the log of the base, and solve the linear equation that remains.', 'Bagi dengan log basisnya, lalu selesaikan persamaan linear yang tersisa.') },
        { name: L('Check the answer', 'Periksa jawabannya'), text: L('Put the value back into the original equation, for example on a calculator.', 'Masukkan nilainya ke persamaan semula, misalnya dengan kalkulator.') },
      ],
    },
    {
      name: L('How to count the digits of a large power', 'Cara menghitung banyak digit suatu bilangan berpangkat besar'),
      description: L('Multiply the exponent by the common log of the base, take the whole part and add one.', 'Kalikan pangkatnya dengan log biasa basisnya, ambil bagian bulatnya, lalu tambahkan satu.'),
      steps: [
        { name: L('Find the common log', 'Cari log biasanya'), text: L('For b to the e, compute e times the base 10 logarithm of b.', 'Untuk b pangkat e, hitung e dikali logaritma basis 10 dari b.') },
        { name: L('Take the whole part', 'Ambil bagian bulatnya'), text: L('Round the result down to a whole number.', 'Bulatkan hasilnya ke bawah menjadi bilangan bulat.') },
        { name: L('Add one', 'Tambahkan satu'), text: L('The whole part plus one is the number of digits.', 'Bagian bulat ditambah satu adalah banyak digitnya.') },
        { name: L('Read the first digits', 'Baca digit-digit awalnya'), text: L('Raise 10 to the fractional part of the log to get the leading digits.', 'Pangkatkan 10 dengan bagian pecahan log itu untuk mendapatkan digit-digit awalnya.') },
      ],
    },
  ],

  faq: [
    {
      q: L('What is a logarithm in simple terms?', 'Apa itu logaritma secara sederhana?'),
      a: L(
        'A logarithm is an exponent. The log of x to base b is the power you raise b to in order to get x, so log base 2 of 8 is 3 because 2 cubed is 8.',
        'Logaritma adalah sebuah pangkat. Log x dengan basis b adalah pangkat yang dikenakan pada b agar hasilnya x, jadi log basis 2 dari 8 adalah 3 karena 2 pangkat 3 sama dengan 8.',
      ),
    },
    {
      q: L('What is the difference between log and ln?', 'Apa beda log dan ln?'),
      a: L(
        'Log usually means the common logarithm, base 10, and ln is the natural logarithm, base e, about 2.718. They differ only by a constant factor: ln x is about 2.303 times log x.',
        'Log biasanya berarti logaritma biasa, basis 10, dan ln adalah logaritma natural, basis e, sekitar 2,718. Keduanya hanya berbeda faktor konstan: ln x kira-kira 2,303 kali log x.',
      ),
    },
    {
      q: L('Why can you not take the logarithm of zero or a negative number?', 'Mengapa logaritma nol atau bilangan negatif tidak ada?'),
      a: L(
        'A positive base raised to any real power is always positive, so no exponent can give zero or a negative number. The logarithm of those numbers does not exist among the real numbers.',
        'Basis positif yang dipangkatkan bilangan real apa pun selalu positif, sehingga tidak ada pangkat yang menghasilkan nol atau bilangan negatif. Logaritma bilangan-bilangan itu tidak ada di antara bilangan real.',
      ),
    },
    {
      q: L('Is the log of a sum the sum of the logs?', 'Apakah log suatu jumlah sama dengan jumlah log-lognya?'),
      a: L(
        'No. The log of a product is the sum of the logs, but there is no simple rule for the log of a sum. For example, log of 2 plus 8 is 1, while log 2 plus log 8 is about 1.204.',
        'Tidak. Log suatu hasil kali adalah jumlah log-lognya, tetapi tidak ada sifat sederhana untuk log suatu jumlah. Misalnya, log dari 2 ditambah 8 adalah 1, sedangkan log 2 ditambah log 8 sekitar 1,204.',
      ),
    },
    {
      q: L('How do you calculate a logarithm with a different base on a calculator?', 'Bagaimana menghitung logaritma basis lain dengan kalkulator?'),
      a: L(
        'Use the change of base formula: divide the log of the number by the log of the base. For log base 2 of 10, compute log 10 divided by log 2, which is about 3.32.',
        'Pakai rumus ganti basis: bagi log bilangannya dengan log basisnya. Untuk log basis 2 dari 10, hitung log 10 dibagi log 2, hasilnya sekitar 3,32.',
      ),
    },
    {
      q: L('Why do pH, decibels and earthquake magnitudes use logarithms?', 'Mengapa pH, desibel, dan magnitudo gempa memakai logaritma?'),
      a: L(
        'Because the quantities they measure range over many powers of ten. A logarithm squeezes that range into small numbers, and each step on the scale stands for multiplying by a fixed factor.',
        'Karena besaran yang diukurnya membentang sampai banyak pangkat sepuluh. Logaritma memampatkan rentang itu menjadi bilangan-bilangan kecil, dan setiap langkah pada skala berarti mengalikan dengan faktor yang tetap.',
      ),
    },
    {
      q: L('How do you find the number of digits of 2 to the 100?', 'Bagaimana mencari banyak digit 2 pangkat 100?'),
      a: L(
        'Multiply 100 by log 2, about 0.30103, to get 30.103. Round down to 30 and add 1: 2 to the 100 has 31 digits, and it starts with 1.268.',
        'Kalikan 100 dengan log 2, sekitar 0,30103, sehingga diperoleh 30,103. Bulatkan ke bawah menjadi 30 lalu tambahkan 1: 2 pangkat 100 memiliki 31 digit, dan diawali 1,268.',
      ),
    },
  ],

  references: [
    { title: 'Mirifici Logarithmorum Canonis Descriptio', author: 'John Napier', year: 1614, source: 'Edinburgh' },
    { title: 'Arithmetica Logarithmica', author: 'Henry Briggs', year: 1624, source: 'London' },
    { title: 'e: The Story of a Number', author: 'Eli Maor', year: 1994, source: 'Princeton University Press' },
    { title: 'The law of anomalous numbers', author: 'Frank Benford', year: 1938, source: 'Proceedings of the American Philosophical Society 78(4), 551–572' },
    { title: 'A moment magnitude scale', author: 'Thomas C. Hanks, Hiroo Kanamori', year: 1979, source: 'Journal of Geophysical Research 84(B5), 2348–2350' },
  ],

  related: ['exponents-and-radicals', 'derivatives-of-inverse-functions-and-logarithms', 'geometric-sequences-and-series', 'big-o-notation'],
}
