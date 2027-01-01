import type { Loc } from './types'

/** The Games section: the list page, and each game's page text. Like `about.ts` and the articles, one source for what the running app shows and what the
 *  build writes into the static HTML. Text is "rich": `$math$`, `**bold**`, `- ` lists, `1. ` steps, `| a | b |` tables and `[words](article:id)` links. */

const L = (en: string, id: string): Loc => ({ en, id })

export type GameId = 'real-number-match' | 'number-fish' | 'code-maze' | 'number-line' | 'math-domino' | 'multiplication-house' | 'addition-house' | 'number-maze' | 'nurikabe' | 'hashi' | 'tic-tac-logic' | 'sudoku' | 'sum-sudoku' | 'triangles' | 'sumplete' | 'nonogram' | 'math-snake'

export interface GameMeta {
  id: GameId
  /** the address of the game page, per language: /games/real-number-match and /permainan/pasangkan-bilangan-real */
  slug: Record<'en' | 'id', string>
  icon: string
  title: Loc
  /** the <title>, with room for the site name to be left off */
  seoTitle: Loc
  description: Loc
  keywords: Loc
  /** one line for the card on the list page */
  tagline: Loc
  /** the opening answer, in the box under the title */
  answer: Loc
  published: string
  updated: string
  sections: { id: string; heading: Loc; text: Loc }[]
  faq: { q: Loc; a: Loc }[]
  /** what playing it practises, for the structured data */
  teaches: Loc[]
}

export const GAMES_PAGE = {
  title: L('Games', 'Permainan'),
  seoTitle: L('Free Learning Games: Math and Coding Games in English and Indonesian', 'Game Belajar Gratis: Permainan Matematika dan Coding dalam Dua Bahasa'),
  description: L(
    'Free math and coding games that train one skill at a time: pair the cards, swim among the numbers, put each number on the line, program a robot out of a maze. Play in English or Indonesian, on a phone or a computer.',
    'Permainan matematika dan coding gratis yang melatih satu keterampilan sekaligus: pasangkan kartu, berenang di antara bilangan, letakkan setiap bilangan pada garis, susun program agar robot keluar dari labirin. Mainkan dalam bahasa Indonesia atau Inggris.',
  ),
  keywords: L(
    'math games, free math card games, matching games for fractions and decimals, number line game, learn math by playing, bilingual math games, real number games',
    'permainan matematika, game kartu matematika gratis, game mencocokkan pecahan dan desimal, game garis bilangan, belajar matematika sambil bermain, permainan matematika dua bahasa, game bilangan real',
  ),
  intro: L(
    'Free math and logic games you can play in a few minutes. No account needed, and your best score stays in this browser.',
    'Game matematika dan logika gratis yang bisa dimainkan dalam beberapa menit. Tidak perlu akun, dan skor terbaikmu tersimpan di browser ini.',
  ),
}

export const GAMES: GameMeta[] = [
  {
    id: 'real-number-match',
    slug: { en: 'real-number-match', id: 'pasangkan-bilangan-real' },
    icon: '🃏',
    title: L('Real Number Match: Pair the Cards That Name the Same Number', 'Pasangkan Bilangan Real: Cocokkan Kartu yang Bernilai Sama'),
    seoTitle: L('Real Number Match: a Fraction, Decimal and Percent Game', 'Pasangkan Bilangan Real: Game Pecahan, Desimal, dan Persen'),
    description: L(
      'A free card game: pair the fractions, decimals, percents, repeating decimals, powers and square roots that are the same real number. Three levels.',
      'Permainan kartu gratis: pasangkan pecahan, desimal, persen, desimal berulang, pangkat, dan akar yang merupakan bilangan real yang sama. Tiga tingkat.',
    ),
    keywords: L(
      'real number match game, matching fractions and decimals game, equivalent fractions decimals and percents, repeating decimal matching game, scientific notation matching cards, square root matching game, rational and irrational number game, math memory game, is 0.999 equal to 1',
      'game pasangkan bilangan real, game mencocokkan pecahan dan desimal, pecahan desimal dan persen yang senilai, game mencocokkan desimal berulang, kartu notasi ilmiah, game mencocokkan bentuk akar, game bilangan rasional dan irasional, game memori matematika, apakah 0,999 sama dengan 1',
    ),
    tagline: L('Find the two cards that show the same number in different clothes.', 'Temukan dua kartu yang menunjukkan bilangan yang sama dengan rupa berbeda.'),
    answer: L(
      '**Find the two cards that show the same real number written in different ways, such as $\\frac{3}{4}$, $0.75$ and $75\\%$.** Every pair is checked exactly, not by rounding: $0.33$ never matches $\\frac13$, and $0.\\overline{9}$ does match $1$.',
      '**Temukan dua kartu yang menunjukkan bilangan real yang sama dengan cara penulisan berbeda, seperti $\\frac{3}{4}$, $0{,}75$, dan $75\\%$.** Setiap pasangan diperiksa secara eksak, tanpa pembulatan: $0{,}33$ tidak pernah cocok dengan $\\frac13$, dan $0{,}\\overline{9}$ justru cocok dengan $1$.',
    ),
    published: '2026-11-06',
    updated: '2026-11-06',
    sections: [
      {
        id: 'how-to-play',
        heading: L('How do you play Real Number Match?', 'Bagaimana cara memainkan Pasangkan Bilangan Real?'),
        text: L(
          `1. Pick a level and a mode, then look at the cards.
2. Tap one card, then tap the card you think is the same number. If they are equal they stay together and the pair is written out below the board. If not, they turn back and a mistake is counted.
3. Find every pair to finish. You earn one to three stars from the number of mistakes; your best game for each level and mode is kept in this browser.

There are two modes. In **open cards** everything is face up and the game is about telling numbers apart. In **memory** the cards are face down and you also have to remember where each one is.`,
          `1. Pilih tingkat dan mode, lalu perhatikan kartunya.
2. Ketuk satu kartu, lalu ketuk kartu yang menurutmu bilangannya sama. Bila sama, keduanya tetap bersama dan pasangannya dituliskan di bawah papan. Bila tidak, keduanya terbalik lagi dan satu kesalahan dihitung.
3. Temukan semua pasangan untuk menyelesaikan permainan. Kamu mendapat satu sampai tiga bintang dari banyaknya kesalahan; permainan terbaikmu untuk tiap tingkat dan mode disimpan di browser ini.

Ada dua mode. Pada **kartu terbuka** semua kartu menghadap ke atas dan permainannya adalah membedakan bilangan. Pada **memori** kartu menghadap ke bawah dan kamu juga harus mengingat letak tiap kartu.`,
        ),
      },
      {
        id: 'levels',
        heading: L('What is on the cards at each level?', 'Apa saja yang ada pada kartu di setiap tingkat?'),
        text: L(
          `| Level | Pairs | Forms on the cards |
|---|---|---|
| Easy | $6$ | fractions (also not in lowest terms), mixed numbers, decimals that end, percents |
| Medium | $8$ | adds repeating decimals, negative numbers, scientific notation and powers such as $2^{-3}$ |
| Hard | $10$ | adds square roots in several forms ($2\\sqrt{2}$, $\\sqrt{8}$, $\\frac{4}{\\sqrt{2}}$), products of roots, rational exponents such as $8^{\\frac23}$ and nines such as $0.\\overline{9}$ |

From the medium level on, the numbers on the board are chosen to look alike, such as $\\frac13$ and $0.33$ or $\\sqrt2$ and $\\sqrt3$, because telling near numbers apart is the whole point.`,
          `| Tingkat | Pasangan | Bentuk pada kartu |
|---|---|---|
| Mudah | $6$ | pecahan (juga yang belum sederhana), pecahan campuran, desimal berhingga, persen |
| Sedang | $8$ | ditambah desimal berulang, bilangan negatif, notasi ilmiah, dan pangkat seperti $2^{-3}$ |
| Sulit | $10$ | ditambah akar kuadrat dalam beberapa bentuk ($2\\sqrt{2}$, $\\sqrt{8}$, $\\frac{4}{\\sqrt{2}}$), hasil kali akar, pangkat rasional seperti $8^{\\frac23}$, dan angka sembilan seperti $0{,}\\overline{9}$ |

Mulai tingkat sedang, bilangan di papan dipilih agar mirip, seperti $\\frac13$ dan $0{,}33$ atau $\\sqrt2$ dan $\\sqrt3$, karena membedakan bilangan yang berdekatan adalah inti permainannya.`,
        ),
      },
      {
        id: 'why-many-names',
        heading: L('Why can one number be written in so many ways?', 'Mengapa satu bilangan dapat ditulis dengan begitu banyak cara?'),
        text: L(
          `A real number is a point on the number line, and a written form is only a way of pointing to it. $\\frac12$, $0.5$, $50\\%$ and $5\\times10^{-1}$ point to the same place. A fraction and a decimal that ends or repeats are the **rational numbers**, explained in [rational numbers](article:rational-numbers); a number such as $\\sqrt2$ never ends and never repeats, and belongs to the [irrational numbers](article:irrational-numbers). The forms with powers and roots come from [exponents and radicals](article:exponents-and-radicals), and the whole picture is in [real numbers](article:real-numbers).

Because a number can be written in many ways, two different-looking cards can be equal, and two similar-looking ones can differ: $0.\\overline{9}$ is not a little less than $1$, it is $1$.`,
          `Bilangan real adalah sebuah titik pada garis bilangan, dan bentuk tulisan hanyalah cara menunjuk titik itu. $\\frac12$, $0{,}5$, $50\\%$, dan $5\\times10^{-1}$ menunjuk tempat yang sama. Pecahan dan desimal yang berhenti atau berulang adalah **bilangan rasional**, yang dijelaskan di [bilangan rasional](article:rational-numbers); bilangan seperti $\\sqrt2$ tidak pernah berhenti dan tidak pernah berulang, dan termasuk [bilangan irasional](article:irrational-numbers). Bentuk dengan pangkat dan akar berasal dari [eksponen dan radikal](article:exponents-and-radicals), dan gambaran utuhnya ada di [bilangan real](article:real-numbers).

Karena sebuah bilangan dapat ditulis dengan banyak cara, dua kartu yang tampak berbeda dapat sama, dan dua kartu yang tampak mirip dapat berbeda: $0{,}\\overline{9}$ bukan sedikit kurang dari $1$, ia adalah $1$.`,
        ),
      },
    ],
    faq: [
      {
        q: L('How do I play Real Number Match?', 'Bagaimana cara bermain Pasangkan Bilangan Real?'),
        a: L(
          'Tap two cards that show the same real number written in different ways, for example one half as a fraction and as 50 percent. Equal cards stay together, unequal cards turn back and count as a mistake. Find all the pairs to finish.',
          'Ketuk dua kartu yang menunjukkan bilangan real yang sama dengan cara penulisan berbeda, misalnya setengah sebagai pecahan dan sebagai 50 persen. Kartu yang sama tetap bersama, kartu yang tidak sama terbalik lagi dan dihitung sebagai kesalahan. Temukan semua pasangan untuk menyelesaikannya.',
        ),
      },
      {
        q: L('How are the stars in the game decided?', 'Bagaimana bintang dalam permainan ditentukan?'),
        a: L(
          'By the number of mistakes. In the open game no mistakes earns three stars and a few earn two; in the memory game, where some wrong tries are how you find the cards, more mistakes are allowed for each star.',
          'Dari banyaknya kesalahan. Pada permainan terbuka tanpa kesalahan memberi tiga bintang dan beberapa kesalahan memberi dua; pada permainan memori, yang sebagian tebakan salahnya adalah cara menemukan kartu, kesalahan yang diizinkan untuk tiap bintang lebih banyak.',
        ),
      },
      {
        q: L('Does the game save my score?', 'Apakah permainan menyimpan skorku?'),
        a: L(
          'Your best result for each level and mode is kept in this browser only. There is no account and nothing is sent anywhere; clearing the site data in your browser clears the scores too.',
          'Hasil terbaikmu untuk tiap tingkat dan mode hanya disimpan di browser ini. Tidak ada akun dan tidak ada yang dikirim ke mana pun; menghapus data situs di browser juga menghapus skornya.',
        ),
      },
      {
        q: L('Which math topics does the game practice?', 'Topik matematika apa yang dilatih permainan ini?'),
        a: L(
          'Equivalent fractions, mixed numbers, converting between fractions, decimals and percents, repeating decimals, scientific notation, powers with negative and fractional exponents, and simplifying square roots, including rationalizing a denominator.',
          'Pecahan senilai, pecahan campuran, mengubah antara pecahan, desimal, dan persen, desimal berulang, notasi ilmiah, pangkat dengan eksponen negatif dan pecahan, serta menyederhanakan akar kuadrat, termasuk merasionalkan penyebut.',
        ),
      },
    ],
    teaches: [
      L('Equivalent fractions, decimals and percents', 'Pecahan, desimal, dan persen yang senilai'),
      L('Repeating decimals and scientific notation', 'Desimal berulang dan notasi ilmiah'),
      L('Exponents, roots and square roots', 'Eksponen, akar, dan akar kuadrat'),
    ],
  },
  {
    id: 'number-fish',
    slug: { en: 'number-fish', id: 'ikan-bilangan' },
    icon: '🐟',
    title: L('Number Fish: Eat the Smaller Numbers, Flee the Larger', 'Ikan Bilangan: Makan Bilangan yang Lebih Kecil, Hindari yang Lebih Besar'),
    seoTitle: L('Number Fish: a Real Number Comparing Game', 'Ikan Bilangan: Game Membandingkan Bilangan Real'),
    description: L(
      'A free fish game for comparing numbers: eat the fish with a smaller number and flee the larger. Natural numbers up to the thousands, then fractions, decimals, roots, π and e. Four levels.',
      'Permainan ikan gratis untuk membandingkan bilangan: makan ikan berbilangan lebih kecil dan hindari yang lebih besar. Bilangan asli sampai ribuan, lalu pecahan, desimal, akar, π, dan e. Empat tingkat.',
    ),
    keywords: L(
      'number fish game, comparing natural numbers game, comparing numbers up to thousands, comparing real numbers game, ordering fractions and decimals game, which number is larger game, compare fractions decimals and percents, compare square roots and pi, comparing negative numbers game, feeding frenzy math game, greater than and less than game, math game for ordering numbers',
      'game ikan bilangan, game membandingkan bilangan asli, game membandingkan bilangan sampai ribuan, game membandingkan bilangan real, game mengurutkan pecahan dan desimal, game bilangan mana yang lebih besar, membandingkan pecahan desimal dan persen, membandingkan akar dan pi, game membandingkan bilangan negatif, game matematika seperti feeding frenzy, game lebih besar dan lebih kecil, game matematika mengurutkan bilangan',
    ),
    tagline: L('Eat the fish with the smaller number; the larger ones eat you.', 'Makan ikan yang bilangannya lebih kecil; yang lebih besar akan memakanmu.'),
    answer: L(
      '**You swim a fish that carries a real number, and it eats every fish whose number is smaller than its own; a fish with a larger number eats you.** Equal numbers, such as $\\frac12$ and $0.5$, leave each other alone. Eat enough fish and yours grows into a larger number; reach your last size and you win.',
      '**Kamu menggerakkan seekor ikan yang membawa bilangan real, dan ia memakan setiap ikan yang bilangannya lebih kecil daripada miliknya; ikan yang bilangannya lebih besar akan memakanmu.** Bilangan yang sama, seperti $\\frac12$ dan $0{,}5$, saling membiarkan. Makan cukup banyak ikan dan ikanmu tumbuh menjadi bilangan yang lebih besar; capai ukuran terakhir dan kamu menang.',
    ),
    published: '2026-11-06',
    updated: '2026-11-25',
    sections: [
      {
        id: 'how-to-play',
        heading: L('How do you play Number Fish?', 'Bagaimana cara memainkan Ikan Bilangan?'),
        text: L(
          `1. Choose a level and press Start. Your fish is the gold one, with its number on its body.
2. Swim with the mouse, with a finger on a phone, or with the arrow keys or W A S D. Swim into a fish whose number is **smaller** than yours to eat it.
3. A fish with a **larger** number eats you: you lose one of your three lives and are safe for a moment. Fish with an **equal** number, written another way, do nothing.
4. Eat two fish and your fish grows and takes a larger number. The bigger it gets, the more it has to eat to grow again: three fish, then four, and so on, one more at every size. Grow to your last size to win. Space or P pauses.

You earn three stars if you never lose a life, two if you lose one and one if you lose two. Each time something is eaten the two numbers are shown as a comparison, such as $\\frac35<\\frac58$, at the top of the pond.`,
          `1. Pilih tingkat lalu tekan Mulai. Ikanmu yang berwarna emas, dengan bilangannya di badan.
2. Berenanglah dengan mouse, dengan jari di ponsel, atau dengan tombol panah atau W A S D. Berenanglah ke ikan yang bilangannya **lebih kecil** daripada milikmu untuk memakannya.
3. Ikan yang bilangannya **lebih besar** memakanmu: kamu kehilangan satu dari tiga nyawa dan aman sesaat. Ikan dengan bilangan yang **sama**, ditulis dengan cara lain, tidak berbuat apa-apa.
4. Makan dua ikan dan ikanmu tumbuh dan mengambil bilangan yang lebih besar. Makin besar ikanmu, makin banyak yang harus dimakan untuk tumbuh lagi: tiga ikan, lalu empat, dan seterusnya, satu lebih banyak pada setiap ukuran. Tumbuhlah sampai ukuran terakhir untuk menang. Spasi atau P menjeda.

Kamu mendapat tiga bintang bila tidak pernah kehilangan nyawa, dua bila kehilangan satu, dan satu bila kehilangan dua. Setiap ada yang termakan, kedua bilangan ditunjukkan sebagai perbandingan, seperti $\\frac35<\\frac58$, di bagian atas kolam.`,
        ),
      },
      {
        id: 'numbers-on-the-fish',
        heading: L('Which numbers are on the fish?', 'Bilangan apa saja yang ada pada ikan?'),
        text: L(
          `| Level | Numbers on the fish |
|---|---|
| Very easy | natural numbers up to the thousands, from $5$ to $9875$, written as digits; the other fish swim slower |
| Easy | fractions (also not in lowest terms), decimals that end and percents, from $\\frac1{20}$ up to $\\frac72$ |
| Medium | adds negative numbers, repeating decimals, scientific notation, powers such as $2^{-3}$, and one large number, $2500$ |
| Hard | adds square roots in several forms ($\\sqrt2$, $3\\sqrt2$, $\\frac{\\sqrt3}{3}$), roots and powers of whole numbers, and $\\pi$, $e$, $2\\pi$, $\\frac{\\pi}{2}$ |

Most of the time the fish that swim in have numbers close to yours, because telling near numbers apart is the whole game: $0.6$ against $\\frac58$, or $\\sqrt5$ against $\\frac94$.`,
          `| Tingkat | Bilangan pada ikan |
|---|---|
| Sangat mudah | bilangan asli sampai ribuan, dari $5$ sampai $9875$, ditulis dengan angka; ikan lain berenang lebih lambat |
| Mudah | pecahan (juga yang belum sederhana), desimal berhingga, dan persen, dari $\\frac1{20}$ sampai $\\frac72$ |
| Sedang | ditambah bilangan negatif, desimal berulang, notasi ilmiah, pangkat seperti $2^{-3}$, dan satu bilangan besar, $2500$ |
| Sulit | ditambah akar kuadrat dalam beberapa bentuk ($\\sqrt2$, $3\\sqrt2$, $\\frac{\\sqrt3}{3}$), akar dan pangkat bilangan bulat, serta $\\pi$, $e$, $2\\pi$, $\\frac{\\pi}{2}$ |

Sebagian besar ikan yang datang bilangannya dekat dengan milikmu, karena membedakan bilangan yang berdekatan adalah inti permainannya: $0{,}6$ melawan $\\frac58$, atau $\\sqrt5$ melawan $\\frac94$.`,
        ),
      },
      {
        id: 'how-to-compare',
        heading: L('How do you tell quickly which number is larger?', 'Bagaimana cara cepat mengetahui bilangan mana yang lebih besar?'),
        text: L(
          `- **Natural numbers:** the one with more digits is larger, $875<1250$. With the same number of digits, compare from the left, the thousands first: $3720>3375$ because the hundreds, $7$ and $3$, are the first digits that differ.
- **Turn both into decimals** when you can: $\\frac58=0.625$ is more than $0.6$, and $\\frac13=0.\\overline3$ is more than $0.33$.
- **Fractions:** put them over a common denominator, or cross-multiply: $\\frac35$ against $\\frac58$ is $3\\cdot8=24$ against $5\\cdot5=25$, so $\\frac58$ is the larger.
- **Negatives run backward:** $-\\frac34$ is less than $-\\frac12$, and every negative number is less than every positive one.
- **Roots:** compare the squares. $\\sqrt5$ against $\\frac94$ is $5$ against $\\frac{81}{16}=5.0625$, so $\\sqrt5$ is the smaller.
- **$\\pi$ and $e$:** $\\pi=3.14159\\ldots$ is a little less than $\\frac{22}{7}=3.142857\\ldots$, and $e=2.71828\\ldots$.

The numbers behind these forms are explained in [real numbers](article:real-numbers), [rational numbers](article:rational-numbers) and [irrational numbers](article:irrational-numbers), and the powers and roots in [exponents and radicals](article:exponents-and-radicals).`,
          `- **Bilangan asli:** yang angkanya lebih banyak lebih besar, $875<1250$. Bila banyak angkanya sama, bandingkan dari kiri, dari ribuan dulu: $3720>3375$ karena ratusan, $7$ dan $3$, adalah angka pertama yang berbeda.
- **Ubah keduanya menjadi desimal** bila bisa: $\\frac58=0{,}625$ lebih besar daripada $0{,}6$, dan $\\frac13=0{,}\\overline3$ lebih besar daripada $0{,}33$.
- **Pecahan:** samakan penyebutnya, atau kalikan silang: $\\frac35$ melawan $\\frac58$ adalah $3\\cdot8=24$ melawan $5\\cdot5=25$, jadi $\\frac58$ yang lebih besar.
- **Bilangan negatif terbalik:** $-\\frac34$ lebih kecil daripada $-\\frac12$, dan setiap bilangan negatif lebih kecil daripada setiap bilangan positif.
- **Akar:** bandingkan kuadratnya. $\\sqrt5$ melawan $\\frac94$ adalah $5$ melawan $\\frac{81}{16}=5{,}0625$, jadi $\\sqrt5$ yang lebih kecil.
- **$\\pi$ dan $e$:** $\\pi=3{,}14159\\ldots$ sedikit lebih kecil daripada $\\frac{22}{7}=3{,}142857\\ldots$, dan $e=2{,}71828\\ldots$.

Bilangan di balik bentuk-bentuk ini dijelaskan di [bilangan real](article:real-numbers), [bilangan rasional](article:rational-numbers), dan [bilangan irasional](article:irrational-numbers), sedangkan pangkat dan akar di [eksponen dan radikal](article:exponents-and-radicals).`,
        ),
      },
    ],
    faq: [
      {
        q: L('How do I play Number Fish?', 'Bagaimana cara bermain Ikan Bilangan?'),
        a: L(
          'Swim your fish with the mouse, a finger or the arrow keys. It eats any fish with a smaller number than its own, and a fish with a larger number eats you. Eat enough fish to grow (two at first, one more at every size), and grow to your last size to win.',
          'Gerakkan ikanmu dengan mouse, jari, atau tombol panah. Ia memakan ikan yang bilangannya lebih kecil daripada miliknya, dan ikan yang bilangannya lebih besar memakanmu. Makan cukup banyak ikan untuk tumbuh (dua pada awalnya, satu lebih banyak pada setiap ukuran), dan tumbuhlah sampai ukuran terakhir untuk menang.',
        ),
      },
      {
        q: L('What happens when two fish have equal numbers?', 'Apa yang terjadi bila dua ikan memiliki bilangan yang sama?'),
        a: L(
          'Nothing: neither eats the other. Equal numbers are equal however they are written, so one half as a fraction and 0.5 as a decimal, or 0.999… and 1, leave each other alone.',
          'Tidak terjadi apa-apa: tidak ada yang memakan yang lain. Bilangan yang sama tetap sama bagaimanapun penulisannya, jadi setengah sebagai pecahan dan 0,5 sebagai desimal, atau 0,999… dan 1, saling membiarkan.',
        ),
      },
      {
        q: L('How are the stars in Number Fish decided?', 'Bagaimana bintang dalam Ikan Bilangan ditentukan?'),
        a: L(
          'By the lives you have left when you win: all three lives earn three stars, two lives two stars, and one life one star. If you lose all three lives the game is lost, and you can play again.',
          'Dari nyawa yang tersisa saat kamu menang: tiga nyawa memberi tiga bintang, dua nyawa dua bintang, dan satu nyawa satu bintang. Bila ketiga nyawa habis, permainan kalah dan kamu bisa main lagi.',
        ),
      },
      {
        q: L('Can I play Number Fish on a phone or with a keyboard?', 'Bisakah memainkan Ikan Bilangan di ponsel atau dengan keyboard?'),
        a: L(
          'Yes: drag a finger across the pond on a phone, or use the arrow keys or W A S D on a computer. The Slow fish option makes the other fish swim slower, which gives more time to read the numbers, and Space or P pauses the game.',
          'Bisa: seret jari melintasi kolam di ponsel, atau pakai tombol panah atau W A S D di komputer. Pilihan Ikan lambat membuat ikan lain berenang lebih lambat sehingga ada lebih banyak waktu untuk membaca bilangan, dan Spasi atau P menjeda permainan.',
        ),
      },
      {
        q: L('Does Number Fish save my score?', 'Apakah Ikan Bilangan menyimpan skorku?'),
        a: L(
          'Your best score and stars for each level are kept in this browser only. There is no account and nothing is sent anywhere; clearing the site data in your browser clears the scores too.',
          'Skor dan bintang terbaikmu untuk tiap tingkat hanya disimpan di browser ini. Tidak ada akun dan tidak ada yang dikirim ke mana pun; menghapus data situs di browser juga menghapus skornya.',
        ),
      },
    ],
    teaches: [
      L('Comparing and ordering real numbers', 'Membandingkan dan mengurutkan bilangan real'),
      L('Fractions, decimals, percents and negative numbers', 'Pecahan, desimal, persen, dan bilangan negatif'),
      L('Comparing square roots, π and e', 'Membandingkan akar kuadrat, π, dan e'),
    ],
  },
  {
    id: 'code-maze',
    slug: { en: 'code-maze', id: 'labirin-kode' },
    icon: '🤖',
    title: L('Code Maze: Program a Robot Out of the Maze with Blocks', 'Labirin Kode: Susun Blok untuk Mengeluarkan Robot dari Labirin'),
    seoTitle: L('Code Maze: a Free Block Coding Game for Beginners', 'Labirin Kode: Game Coding Blok Gratis untuk Pemula'),
    description: L(
      'A free coding game: snap blocks together to guide a robot through mazes. Twenty levels in five tiers, from simple moves to loops, conditions and the right-hand rule.',
      'Game coding gratis: susun blok untuk memandu robot melewati labirin. Dua puluh level dalam lima tingkat, dari gerakan sederhana sampai perulangan, syarat, dan aturan tangan kanan.',
    ),
    keywords: L(
      'code maze game, block coding game, learn to code with blocks, programming game for beginners, robot maze game, loops and conditions for beginners, if else while loop game, right-hand rule maze, wall follower algorithm, coding puzzle game, visual programming for kids, algorithmic thinking game',
      'game labirin kode, game coding blok, belajar coding dengan blok, game pemrograman untuk pemula, game robot labirin, perulangan dan percabangan untuk pemula, game if else while, aturan tangan kanan labirin, algoritma pengikut dinding, game teka-teki coding, pemrograman visual untuk anak, game berpikir algoritmik',
    ),
    tagline: L('Build a program from blocks and watch the robot find its way out.', 'Susun program dari blok dan lihat robot menemukan jalan keluar.'),
    answer: L(
      '**You build a program out of blocks, press Run, and a robot carries it out on a map until it reaches the finish.** There are twenty levels in five tiers. The first only needs move and turn; later tiers add repeat, if and while, and the last asks for one short program that can find the way out of any maze.',
      '**Kamu menyusun program dari blok, menekan Jalankan, dan robot melaksanakannya di peta sampai tiba di finis.** Ada dua puluh level dalam lima tingkat. Tingkat pertama hanya memakai maju dan belok; tingkat berikutnya menambah ulangi, jika, dan selama, dan yang terakhir meminta satu program singkat yang dapat menemukan jalan keluar dari labirin mana pun.',
    ),
    published: '2026-11-12',
    updated: '2026-11-12',
    sections: [
      {
        id: 'how-to-play',
        heading: L('How do you play Code Maze?', 'Bagaimana cara memainkan Labirin Kode?'),
        text: L(
          `1. Pick a tier and a level. Read the goal above the map: usually to stop on the finish square, sometimes also to pick up every star.
2. Press a block in the palette to add it to your program. A block that holds others, such as **repeat**, **if** or **while**, opens ready to be filled; press a slot to choose where the next block goes.
3. Press **Run** to watch the robot, or **End** to jump to the result. The speed buttons make a long run quicker. When the program looks right, press **Check**: it is tried on every map of the level.
4. A solved level earns one to three stars from the number of blocks. Three stars need as few blocks as the model solution; looking at the solution caps the level at one star.

Some levels give several maps and one program has to work on all of them. Some limit the number of blocks, which is what makes a loop worth using. Your stars are kept in this browser.`,
          `1. Pilih tingkat dan level. Baca tujuannya di atas peta: biasanya berhenti di kotak finis, kadang juga mengambil semua bintang.
2. Tekan sebuah blok di palet untuk menambahkannya ke programmu. Blok yang menampung blok lain, seperti **ulangi**, **jika**, atau **selama**, terbuka siap diisi; tekan sebuah slot untuk memilih tempat blok berikutnya.
3. Tekan **Jalankan** untuk melihat robot, atau **Akhir** untuk langsung ke hasil. Tombol kecepatan membuat jalannya program yang panjang lebih cepat. Bila program tampak benar, tekan **Periksa**: program dicoba di setiap peta pada level itu.
4. Level yang selesai memberi satu sampai tiga bintang dari banyaknya blok. Tiga bintang memerlukan blok sesedikit solusi contoh; melihat solusi membatasi level itu pada satu bintang.

Beberapa level memberi beberapa peta dan satu program harus berhasil di semuanya. Beberapa membatasi jumlah blok, yang membuat perulangan layak dipakai. Bintangmu disimpan di browser ini.`,
        ),
      },
      {
        id: 'tiers',
        heading: L('What do the five tiers teach?', 'Apa yang diajarkan kelima tingkat?'),
        text: L(
          `| Tier | Blocks | The idea |
|---|---|---|
| 1 Sequence | move, turn, pick up | a program is a list of orders carried out in order |
| 2 Repeat | adds repeat | a pattern that comes back is written once |
| 3 If | adds if and while | the robot looks before it acts, so one program fits maps it has never seen |
| 4 Sensors | adds the left and right sensors | choosing a way at a corner and at a fork |
| 5 Mazes | the same blocks, bigger mazes with stars | the right-hand rule: a few blocks that solve any maze without loops |

A tier opens when you have solved three levels of the one before, so one stubborn level never blocks you.`,
          `| Tingkat | Blok | Gagasannya |
|---|---|---|
| 1 Urutan | maju, belok, ambil | program adalah daftar perintah yang dilaksanakan berurutan |
| 2 Ulangi | ditambah ulangi | pola yang kembali cukup ditulis sekali |
| 3 Jika | ditambah jika dan selama | robot melihat dulu sebelum bertindak, sehingga satu program cocok untuk peta yang belum pernah ia lihat |
| 4 Sensor | ditambah sensor kiri dan kanan | memilih jalan di tikungan dan di percabangan |
| 5 Labirin | blok yang sama, labirin lebih besar dengan bintang | aturan tangan kanan: beberapa blok yang menyelesaikan labirin mana pun yang tidak berputar |

Satu tingkat terbuka bila kamu sudah menyelesaikan tiga level pada tingkat sebelumnya, jadi satu level yang sulit tidak pernah menghalangimu.`,
        ),
      },
      {
        id: 'right-hand-rule',
        heading: L('What is the right-hand rule for mazes?', 'Apa itu aturan tangan kanan untuk labirin?'),
        text: L(
          `Walk through the maze with one hand always touching the wall on your right. At every step: **if the way on the right is open, turn right and step; otherwise, if the way ahead is open, step; otherwise turn left.** That is all, and it needs no map.

It works in any maze whose walls are all joined together, which means a maze with no loops and no rooms closed off. Every wall then connects to the outer wall, so a hand that follows the wall visits every corridor and must pass the exit. In the game this is a **while** block (until the robot is on the finish) with two **if** blocks inside. It is a small example of an **algorithm**: a fixed recipe that is correct for every input of its kind, not just for the one you tried. The same idea is explained for sorting and searching in [binary search and sorting](article:binary-search-and-sorting).`,
          `Jalanilah labirin dengan satu tangan selalu menyentuh tembok di sisi kananmu. Pada setiap langkah: **bila jalan di kanan terbuka, belok kanan lalu melangkah; bila tidak, dan jalan di depan terbuka, melangkah; bila tidak, belok kiri.** Hanya itu, dan tidak perlu peta.

Aturan ini berhasil di labirin mana pun yang seluruh temboknya tersambung, yaitu labirin tanpa putaran dan tanpa ruang yang tertutup. Setiap tembok lalu tersambung ke tembok luar, sehingga tangan yang mengikuti tembok melewati setiap lorong dan pasti melewati pintu keluar. Dalam game ini aturannya berupa blok **selama** (sampai robot di finis) dengan dua blok **jika** di dalamnya. Ini contoh kecil sebuah **algoritma**: resep tetap yang benar untuk setiap input sejenis, bukan hanya untuk yang kamu coba. Gagasan serupa untuk pengurutan dan pencarian dijelaskan di [pencarian biner dan pengurutan](article:binary-search-and-sorting).`,
        ),
      },
      {
        id: 'fewer-blocks',
        heading: L('Why do fewer blocks earn more stars?', 'Mengapa blok yang lebih sedikit memberi lebih banyak bintang?'),
        text: L(
          `A program that does the same job with fewer blocks has found the pattern in the problem. Walking a staircase one step at a time is sixteen orders, but it is one **repeat** of four. Following a corridor with any number of corners is four blocks if the robot looks before it moves. Short programs are also easier to read, to check and to change, which is why programmers prefer them. If you want to go on from here, the [Code Blocks course](/course/code-blocks) teaches the same blocks step by step, and its variables and your own blocks come next.`,
          `Program yang mengerjakan tugas yang sama dengan blok lebih sedikit telah menemukan pola dalam masalahnya. Menuruni tangga satu anak tangga demi satu anak tangga adalah enam belas perintah, tetapi hanya satu **ulangi** dengan empat blok di dalamnya. Menyusuri lorong dengan tikungan sebanyak apa pun cukup empat blok bila robot melihat sebelum melangkah. Program yang singkat juga lebih mudah dibaca, diperiksa, dan diubah, itulah sebabnya programmer menyukainya. Bila ingin melanjutkan, [kursus Code Blocks](/course/code-blocks) mengajarkan blok yang sama selangkah demi selangkah, dan variabel serta blok buatanmu sendiri menyusul sesudahnya.`,
        ),
      },
    ],
    faq: [
      {
        q: L('How do I play Code Maze?', 'Bagaimana cara bermain Labirin Kode?'),
        a: L(
          'Press blocks in the palette to build a program, press Run to watch the robot carry it out, and press Check to test it on every map of the level. Reach the finish, and pick up the stars when the level asks, to solve it.',
          'Tekan blok di palet untuk menyusun program, tekan Jalankan untuk melihat robot melaksanakannya, dan tekan Periksa untuk mengujinya di setiap peta pada level itu. Capai finis, dan ambil bintang bila level memintanya, untuk menyelesaikan level.',
        ),
      },
      {
        q: L('Do I need to know how to code?', 'Apakah saya harus bisa coding?'),
        a: L(
          'No. The first tier needs only two blocks, and each tier adds one idea at a time. The hints go from a small nudge to nearly the answer, and the game never types code: you only press blocks.',
          'Tidak. Tingkat pertama hanya memerlukan dua blok, dan setiap tingkat hanya menambah satu gagasan baru. Petunjuknya bergerak dari dorongan kecil sampai hampir jawaban, dan game ini tidak pernah meminta mengetik kode: kamu hanya menekan blok.',
        ),
      },
      {
        q: L('How are the stars decided?', 'Bagaimana bintang ditentukan?'),
        a: L(
          'By the number of blocks in your program. As few blocks as the model solution earns three stars, up to a few more earns two, and any working program earns one. A level solved after looking at the solution counts for one star.',
          'Dari banyaknya blok di programmu. Sesedikit blok pada solusi contoh memberi tiga bintang, sedikit lebih banyak memberi dua, dan program apa pun yang berhasil memberi satu. Level yang diselesaikan setelah melihat solusi dihitung satu bintang.',
        ),
      },
      {
        q: L('Why does my program work on one map but not another?', 'Mengapa programku berhasil di satu peta tetapi tidak di peta lain?'),
        a: L(
          'Because it relies on something true only on that map, such as an exact number of squares. When a level gives several maps, let the robot look with the sensors instead of counting. The report under the map says which map failed and why.',
          'Karena programmu bergantung pada sesuatu yang hanya benar di peta itu, seperti jumlah kotak yang pas. Bila sebuah level memberi beberapa peta, biarkan robot melihat dengan sensor, bukan menghitung. Laporan di bawah peta menyebut peta mana yang gagal dan sebabnya.',
        ),
      },
      {
        q: L('Does Code Maze save my progress?', 'Apakah Labirin Kode menyimpan kemajuanku?'),
        a: L(
          'Your stars for each level are kept in this browser only. There is no account and nothing is sent anywhere; clearing the site data in your browser clears the stars too.',
          'Bintangmu untuk tiap level hanya disimpan di browser ini. Tidak ada akun dan tidak ada yang dikirim ke mana pun; menghapus data situs di browser juga menghapus bintangnya.',
        ),
      },
    ],
    teaches: [
      L('Sequencing instructions and algorithmic thinking', 'Mengurutkan perintah dan berpikir algoritmik'),
      L('Loops (repeat and while) and conditions (if and else)', 'Perulangan (ulangi dan selama) dan percabangan (jika dan kalau tidak)'),
      L('The right-hand rule, an algorithm for solving mazes', 'Aturan tangan kanan, algoritma untuk menyelesaikan labirin'),
    ],
  },
  {
    id: 'number-line',
    slug: { en: 'number-line', id: 'garis-bilangan' },
    icon: '📏',
    title: L('Number Line: Put Each Number Where It Belongs', 'Garis Bilangan: Letakkan Setiap Bilangan di Tempatnya'),
    seoTitle: L('Number Line: a Free Game for Fractions, Decimals and Negatives', 'Garis Bilangan: Game Gratis untuk Pecahan, Desimal, dan Bilangan Negatif'),
    description: L(
      'A free number line game: place integers, fractions, decimals, percents, negative numbers, square roots, π and e at the right spot. Five levels, from counting ticks to zooming in.',
      'Game garis bilangan gratis: letakkan bilangan bulat, pecahan, desimal, persen, bilangan negatif, akar, π, dan e di tempat yang tepat. Lima tingkat, dari menghitung tanda sampai memperbesar.',
    ),
    keywords: L(
      'number line game, placing numbers on a number line, fractions on a number line, decimals on a number line, negative numbers on a number line, integers on a number line, plotting square roots and pi on a number line, number line practice, learn fractions by playing, zoomed number line',
      'game garis bilangan, meletakkan bilangan pada garis bilangan, pecahan pada garis bilangan, desimal pada garis bilangan, bilangan negatif pada garis bilangan, bilangan bulat pada garis bilangan, menempatkan akar dan pi pada garis bilangan, latihan garis bilangan, belajar pecahan sambil bermain, garis bilangan diperbesar',
    ),
    tagline: L('A number appears; you put it on the line.', 'Sebuah bilangan muncul; kamu meletakkannya pada garis.'),
    answer: L(
      '**A number appears, written as a fraction, a decimal, a percent, a root or $\\pi$, and you move a marker to where it belongs on a number line.** On the first four levels the number is exactly on a tick, so only one tick is right; on the last level it lies between ticks, and being within 3% of the line counts.',
      '**Sebuah bilangan muncul, ditulis sebagai pecahan, desimal, persen, akar, atau $\\pi$, dan kamu menggeser penanda ke tempatnya pada garis bilangan.** Pada empat tingkat pertama bilangan itu tepat berada di satu tanda, sehingga hanya satu tanda yang benar; pada tingkat terakhir ia berada di antara tanda, dan dalam 3% panjang garis dianggap tepat.',
    ),
    published: '2026-11-13',
    updated: '2026-11-13',
    sections: [
      {
        id: 'how-to-play',
        heading: L('How do you play Number Line?', 'Bagaimana cara memainkan Garis Bilangan?'),
        text: L(
          `1. Pick a level. Ten numbers wait for you, one at a time. Read the number in the box above the line.
2. Tap or drag on the line to put the marker where the number goes. On the first four levels the marker jumps from tick to tick; the arrow buttons and the arrow keys move it one tick at a time.
3. Press **Check**. If the marker is on the right spot the number is shown in its other forms, such as $\\frac34=0.75=75\\%$. If not, you are told which side of the number your marker is on and what number it stands for, and you try again.
4. After two wrong tries you may ask to be shown the place. That number counts as missed.

You earn three stars for at most one mistake in the ten numbers, two for up to four, and one for finishing. Your best result for each level is kept in this browser.`,
          `1. Pilih tingkat. Sepuluh bilangan menunggumu, satu per satu. Baca bilangan di kotak di atas garis.
2. Ketuk atau seret pada garis untuk meletakkan penanda di tempat bilangan itu. Pada empat tingkat pertama penanda melompat dari tanda ke tanda; tombol panah di layar dan tombol panah di keyboard menggesernya satu tanda sekali.
3. Tekan **Periksa**. Bila penanda ada di tempat yang benar, bilangan itu ditunjukkan dalam bentuk lainnya, seperti $\\frac34=0{,}75=75\\%$. Bila belum, kamu diberi tahu penandamu ada di sisi mana dari bilangan itu dan bilangan apa yang ditunjuk penandamu, lalu kamu mencoba lagi.
4. Setelah dua kali salah, kamu boleh meminta tempatnya ditunjukkan. Bilangan itu dihitung gagal.

Kamu mendapat tiga bintang untuk paling banyak satu kesalahan dalam sepuluh bilangan, dua bintang untuk sampai empat, dan satu bintang karena menyelesaikannya. Hasil terbaikmu untuk tiap tingkat disimpan di browser ini.`,
        ),
      },
      {
        id: 'levels',
        heading: L('What are the five levels?', 'Apa saja kelima tingkatnya?'),
        text: L(
          `| Level | The line | The numbers |
|---|---|---|
| 1 Integers | ticks of $1$, $2$ or $5$, some of the line below $0$ | integers, negative ones too |
| 2 Fractions and decimals | from $0$, with each unit cut into $2$, $4$, $5$, $8$ or $10$ parts | fractions (also not in lowest terms), mixed numbers, decimals that end, percents |
| 3 Below zero | also left of $0$, with units cut in $3$ or $6$ parts | adds negative numbers and repeating decimals such as $0.\\overline{3}$ |
| 4 Zoom in | only the two ends are labeled, such as $0.4$ and $0.5$ or $\\frac12$ and $\\frac34$ | decimals, fractions and percents that sit between two close numbers |
| 5 Roots, $\\pi$ and $e$ | ticks at every half or whole number; the number is not on a tick | $\\sqrt2$, $\\frac{\\sqrt3}{2}$, $-\\sqrt5$, $\\pi$, $\\frac{\\pi}{2}$, $e$ and similar |

Every number in a game is different, and the line changes from number to number, so you have to read the line each time instead of remembering where things were.`,
          `| Tingkat | Garisnya | Bilangannya |
|---|---|---|
| 1 Bilangan bulat | tanda $1$, $2$, atau $5$, sebagian garis ada di bawah $0$ | bilangan bulat, termasuk yang negatif |
| 2 Pecahan dan desimal | mulai dari $0$, dengan setiap satuan dibagi $2$, $4$, $5$, $8$, atau $10$ bagian | pecahan (juga yang belum sederhana), pecahan campuran, desimal berhingga, persen |
| 3 Di bawah nol | juga di kiri $0$, dengan satuan dibagi $3$ atau $6$ bagian | ditambah bilangan negatif dan desimal berulang seperti $0{,}\\overline{3}$ |
| 4 Perbesar | hanya kedua ujung yang diberi label, seperti $0{,}4$ dan $0{,}5$ atau $\\frac12$ dan $\\frac34$ | desimal, pecahan, dan persen yang berada di antara dua bilangan yang berdekatan |
| 5 Akar, $\\pi$, dan $e$ | tanda pada setiap setengah atau bilangan bulat; bilangannya tidak berada di satu tanda | $\\sqrt2$, $\\frac{\\sqrt3}{2}$, $-\\sqrt5$, $\\pi$, $\\frac{\\pi}{2}$, $e$, dan sejenisnya |

Setiap bilangan dalam satu permainan berbeda, dan garisnya berubah dari bilangan ke bilangan, jadi kamu harus membaca garisnya setiap kali, bukan mengingat letaknya.`,
        ),
      },
      {
        id: 'how-to-read',
        heading: L('How do you find where a number goes?', 'Bagaimana cara menemukan tempat sebuah bilangan?'),
        text: L(
          `- **Read the labels first.** The two ends tell you what one tick is worth: from $0$ to $2$ with $8$ ticks, each tick is $\\frac{2}{8}=\\frac14$.
- **A tick is a fraction of a unit.** If a unit has $4$ ticks, $0.75$ is $3$ ticks from $0$, and so are $\\frac34$ and $75\\%$. Several names, one place.
- **Negative numbers mirror the positive ones.** $-\\frac34$ is as far left of $0$ as $\\frac34$ is right of it, so it is $3$ ticks to the left.
- **A repeating decimal is a fraction.** $0.\\overline{3}=\\frac13$ and $0.\\overline{6}=\\frac23$, so they need a unit cut in three; see [rational numbers](article:rational-numbers).
- **On a zoomed line, the ends are the new $0$ and $1$.** Between $0.4$ and $0.5$ with ten ticks, each tick is $0.01$, so $0.47$ is the seventh.
- **A root has no tick, so squeeze it.** $\\sqrt5$ is between $2$ and $3$ because $4<5<9$, and nearer $2$ than $3$ because $5$ is nearer $4$ than $9$. For $\\pi$ and $e$, think of $3.14$ and $2.72$.

The whole picture of these numbers is in [real numbers](article:real-numbers), the negative ones in [integers](article:integers), and the roots in [irrational numbers](article:irrational-numbers) and [exponents and radicals](article:exponents-and-radicals).`,
          `- **Baca labelnya dulu.** Kedua ujung memberi tahu nilai satu tanda: dari $0$ sampai $2$ dengan $8$ tanda, setiap tanda bernilai $\\frac{2}{8}=\\frac14$.
- **Satu tanda adalah sebagian dari satu satuan.** Bila satu satuan punya $4$ tanda, $0{,}75$ berjarak $3$ tanda dari $0$, begitu pula $\\frac34$ dan $75\\%$. Banyak nama, satu tempat.
- **Bilangan negatif mencerminkan bilangan positif.** $-\\frac34$ sejauh $\\frac34$ di kiri $0$ seperti $\\frac34$ di kanannya, jadi letaknya $3$ tanda ke kiri.
- **Desimal berulang adalah pecahan.** $0{,}\\overline{3}=\\frac13$ dan $0{,}\\overline{6}=\\frac23$, jadi memerlukan satuan yang dibagi tiga; lihat [bilangan rasional](article:rational-numbers).
- **Pada garis yang diperbesar, kedua ujung adalah $0$ dan $1$ yang baru.** Antara $0{,}4$ dan $0{,}5$ dengan sepuluh tanda, setiap tanda bernilai $0{,}01$, jadi $0{,}47$ adalah tanda ketujuh.
- **Akar tidak punya tanda, jadi apitlah.** $\\sqrt5$ ada di antara $2$ dan $3$ karena $4<5<9$, dan lebih dekat ke $2$ daripada $3$ karena $5$ lebih dekat ke $4$ daripada $9$. Untuk $\\pi$ dan $e$, ingatlah $3{,}14$ dan $2{,}72$.

Gambaran utuh bilangan-bilangan ini ada di [bilangan real](article:real-numbers), bilangan negatifnya di [bilangan bulat](article:integers), dan akarnya di [bilangan irasional](article:irrational-numbers) dan [eksponen dan radikal](article:exponents-and-radicals).`,
        ),
      },
      {
        id: 'why-number-line',
        heading: L('Why put numbers on a line?', 'Mengapa bilangan diletakkan pada garis?'),
        text: L(
          `A number line turns *which is larger* and *how far apart* into something you can see. Every real number has exactly one place on it, and the many ways of writing a number are only many names for that one place. A fraction, a decimal and a percent that are equal land on the same tick; two numbers that look alike but differ, such as $0.33$ and $\\frac13$, land on different ones, and the zoomed levels show how close and yet apart they are. Learners who can place a number on a line can usually also compare, order and round it, which is why number lines are used from the first years of school to calculus. If you like comparing, [Number Fish](/games/number-fish) asks the same question while you swim.`,
          `Garis bilangan mengubah *mana yang lebih besar* dan *seberapa jauh jaraknya* menjadi sesuatu yang dapat dilihat. Setiap bilangan real punya tepat satu tempat pada garis itu, dan beragam cara menulis sebuah bilangan hanyalah banyak nama untuk satu tempat itu. Pecahan, desimal, dan persen yang sama jatuh pada tanda yang sama; dua bilangan yang tampak mirip tetapi berbeda, seperti $0{,}33$ dan $\\frac13$, jatuh pada tanda yang berlainan, dan tingkat yang diperbesar memperlihatkan betapa dekat namun terpisahnya mereka. Pembelajar yang bisa meletakkan bilangan pada garis biasanya juga bisa membandingkan, mengurutkan, dan membulatkannya, itulah sebabnya garis bilangan dipakai sejak tahun-tahun pertama sekolah sampai kalkulus. Bila kamu suka membandingkan, [Ikan Bilangan](/permainan/ikan-bilangan) mengajukan pertanyaan yang sama sambil kamu berenang.`,
        ),
      },
    ],
    faq: [
      {
        q: L('How do I play Number Line?', 'Bagaimana cara bermain Garis Bilangan?'),
        a: L(
          'Read the number in the box, then tap or drag on the line to put the marker where the number belongs, and press Check. Ten numbers make a game; the marker moves tick by tick on the first four levels, with the arrow buttons or the arrow keys.',
          'Baca bilangan di kotak, lalu ketuk atau seret pada garis untuk meletakkan penanda di tempat bilangan itu, dan tekan Periksa. Sepuluh bilangan membentuk satu permainan; penanda bergerak tanda demi tanda pada empat tingkat pertama, dengan tombol panah di layar atau di keyboard.',
        ),
      },
      {
        q: L('How exact does the marker have to be?', 'Seberapa tepat penanda harus diletakkan?'),
        a: L(
          'On the first four levels the number is exactly on a tick and the marker snaps to ticks, so the answer is that tick and no other: it is decided with exact fractions, never with pixels. On the last level, where a square root or π lies between ticks, a marker within 3% of the line from the number counts.',
          'Pada empat tingkat pertama bilangannya tepat berada di satu tanda dan penanda melekat pada tanda, sehingga jawabannya tanda itu dan bukan yang lain: ini diputuskan dengan pecahan eksak, bukan dengan piksel. Pada tingkat terakhir, saat akar atau π berada di antara tanda, penanda dalam 3% panjang garis dari bilangan itu dianggap benar.',
        ),
      },
      {
        q: L('How are the stars decided?', 'Bagaimana bintang ditentukan?'),
        a: L(
          'By the mistakes in a game of ten numbers: one mistake or none is three stars, two to four mistakes is two stars, more is one star. A mistake is a Check that was wrong; asking to be shown the place does not cost more.',
          'Dari banyaknya kesalahan dalam satu permainan sepuluh bilangan: satu kesalahan atau tanpa kesalahan adalah tiga bintang, dua sampai empat kesalahan dua bintang, lebih dari itu satu bintang. Kesalahan adalah Periksa yang salah; meminta tempatnya ditunjukkan tidak menambah kesalahan.',
        ),
      },
      {
        q: L('Does Number Line save my score?', 'Apakah Garis Bilangan menyimpan skorku?'),
        a: L(
          'Your best stars for each level are kept in this browser only. There is no account and nothing is sent anywhere; clearing the site data in your browser clears them too.',
          'Bintang terbaikmu untuk tiap tingkat hanya disimpan di browser ini. Tidak ada akun dan tidak ada yang dikirim ke mana pun; menghapus data situs di browser juga menghapusnya.',
        ),
      },
      {
        q: L('Which math topics does Number Line practice?', 'Topik matematika apa yang dilatih Garis Bilangan?'),
        a: L(
          'Reading and placing integers, fractions, mixed numbers, decimals, percents and repeating decimals on a number line, negative numbers, scale and zooming, and estimating square roots, π and e between whole numbers.',
          'Membaca dan meletakkan bilangan bulat, pecahan, pecahan campuran, desimal, persen, dan desimal berulang pada garis bilangan, bilangan negatif, skala dan memperbesar, serta memperkirakan akar, π, dan e di antara bilangan bulat.',
        ),
      },
    ],
    teaches: [
      L('Placing fractions, decimals and percents on a number line', 'Meletakkan pecahan, desimal, dan persen pada garis bilangan'),
      L('Negative numbers and the scale of a number line', 'Bilangan negatif dan skala garis bilangan'),
      L('Estimating square roots, π and e', 'Memperkirakan akar, π, dan e'),
    ],
  },
  {
    id: 'math-domino',
    slug: { en: 'math-domino', id: 'domino-matematika' },
    icon: '🎲',
    title: L('Math Domino: Match the Ends by Calculating', 'Domino Matematika: Cocokkan Ujungnya dengan Menghitung'),
    seoTitle: L('Math Domino: a Free Online Game for Integers, Fractions and More', 'Domino Matematika: Game Gratis Online untuk Bilangan Bulat, Pecahan, dan Lainnya'),
    description: L(
      'A free math domino game for one player against the computer or 2 to 8 players online. Each half of a tile is a calculation or a plain number, and tiles touch when the values are equal. Eleven kinds of calculation: natural numbers, integers, multiplication, fractions, order of operations, decimals, percents, powers and roots, and solving for x.',
      'Game domino matematika gratis untuk satu pemain melawan komputer atau 2 sampai 8 pemain online. Setiap sisi kartu berupa hitungan atau bilangan biasa, dan kartu bersentuhan bila nilainya sama. Sebelas jenis hitungan: bilangan asli, bilangan bulat, perkalian, pecahan, urutan operasi hitung, desimal, persen, pangkat dan akar, serta menyelesaikan x.',
    ),
    keywords: L(
      'math domino, math domino game online, domino game for kids, integer domino, fraction domino, multiplayer math game, play math games with friends, adding and subtracting integers game, order of operations game, equivalent fractions game, decimals game, percent game, powers and roots game, solve for x game, learn math by playing',
      'domino matematika, game domino matematika online, game domino untuk anak, domino bilangan bulat, domino pecahan, game matematika multiplayer, main game matematika bersama teman, game penjumlahan dan pengurangan bilangan bulat, game urutan operasi hitung, game pecahan senilai, game desimal, game persen, game pangkat dan akar, game persamaan linear, belajar matematika sambil bermain',
    ),
    tagline: L('Dominoes whose halves are calculations. Play the computer or friends.', 'Domino yang sisinya berupa hitungan. Lawan komputer atau teman.'),
    answer: L(
      '**Math Domino is a domino game in which each half of a tile is a calculation or a plain number, and two halves touch when their values are equal.** $3+4$ can sit next to $10-3$, because both are $7$. You can play alone against the computer or online with 2 to 8 players, with eleven kinds of calculation: natural numbers, integers, multiplication and division, fractions, decimals, percents, powers and roots, solving for $x$, or the order of operations.',
      '**Domino Matematika adalah game domino yang setiap sisi kartunya berupa hitungan atau bilangan biasa, dan dua sisi bersentuhan bila nilainya sama.** $3+4$ boleh bersebelahan dengan $10-3$, karena keduanya bernilai $7$. Kamu bisa bermain sendiri melawan komputer atau online dengan 2 sampai 8 pemain, dengan sebelas jenis hitungan: bilangan asli, bilangan bulat, perkalian dan pembagian, pecahan, desimal, persen, pangkat dan akar, menyelesaikan $x$, atau urutan operasi hitung.',
    ),
    published: '2026-11-18',
    updated: '2026-11-18',
    sections: [
      {
        id: 'how-to-play',
        heading: L('How do you play Math Domino?', 'Bagaimana cara memainkan Domino Matematika?'),
        text: L(
          `1. Choose the kind of calculation and a level. Then play against the computer, or make a room and share its code with friends.
2. Every tile has two halves, and each half is a calculation such as $3+4$ or $10-3$, or sometimes just a number such as $7$. You are dealt some tiles; the rest make the pile.
3. A tile goes at one end of the chain, with a half that has **the same value** as that end touching it. $3+4$ and $10-3$ are both $7$, so they can touch.
4. On your turn, tap one of your tiles, then tap the end where it goes, the **left end** or the **right end**. The first tile of the game can be any tile.
5. If none of your tiles fits, press **Draw a tile**, and go on drawing until one fits. When the pile is empty, press **Pass**.
6. The first player to play all their tiles wins. If nobody can move, the player with the fewest tiles left wins.

A tile put where its value does not equal the end is a miscalculation: the tile stays in your hand, you draw **three tiles** from the pile as a penalty (fewer if the pile has fewer) and your turn is over. Three tiles is a heavy price, so a wrong tile is never a cheap way to skip a turn. The game only says that the values are not equal; it never gives the answer.`,
          `1. Pilih jenis hitungan dan tingkatnya. Lalu main melawan komputer, atau buat ruangan dan bagikan kodenya ke teman.
2. Setiap kartu punya dua sisi, dan tiap sisi adalah hitungan seperti $3+4$ atau $10-3$, atau kadang hanya sebuah bilangan seperti $7$. Kamu dibagi beberapa kartu; sisanya menjadi tumpukan.
3. Sebuah kartu dipasang di salah satu ujung rantai, dengan sisi yang **bernilai sama** dengan ujung itu saling bersentuhan. $3+4$ dan $10-3$ sama-sama $7$, jadi boleh bersentuhan.
4. Pada gilirannya, ketuk salah satu kartumu, lalu ketuk ujung tempat memasangnya, **ujung kiri** atau **ujung kanan**. Kartu pertama dalam permainan boleh kartu mana saja.
5. Bila tidak ada kartumu yang cocok, tekan **Ambil kartu**, dan terus ambil sampai ada yang cocok. Bila tumpukan habis, tekan **Lewati**.
6. Pemain pertama yang menghabiskan semua kartunya menang. Bila tidak ada yang bisa jalan, pemain dengan kartu tersisa paling sedikit menang.

Kartu yang dipasang di tempat yang nilainya tidak sama dengan ujungnya dianggap salah hitung: kartu tetap di tanganmu, kamu mengambil **tiga kartu** dari tumpukan sebagai hukuman (lebih sedikit bila tumpukan lebih sedikit), dan gilirannya selesai. Tiga kartu adalah harga yang mahal, jadi kartu yang salah bukan cara murah untuk melewati giliran. Game hanya mengatakan bahwa nilainya tidak sama; ia tidak pernah memberi jawabannya.`,
        ),
      },
      {
        id: 'the-ends',
        heading: L('How do you tell the ends of the chain?', 'Bagaimana cara mengenali ujung-ujung rantai?'),
        text: L(
          `- **The left end is the left half of the first tile in the chain, and the right end is the right half of the last tile.** Everything in between is already joined and no longer counts.
- Two big boxes right below the chain always show the two ends, **green for the left end and gold for the right end**, even when the chain is long enough to scroll. The same two halves are outlined in the same colors inside the chain, with the words left and right above them.
- A tile fits an end when **one of its two halves** has the same value as that end. The half that touches the end is joined; the other half becomes the new end.
- When you pick a tile, the boxes light up and say **Put it here**; tap the one you want. On a keyboard, press Tab to move between your tiles and the two boxes, and Enter to choose.
- At the start the chain is empty and has no ends yet, so the first tile can be any tile.
- To check your work, switch on **Show the value of each end**. It writes what each end is worth, for example $3+4=7$. It is a help for beginners, and you can leave it off.`,
          `- **Ujung kiri adalah sisi kiri dari kartu pertama dalam rantai, dan ujung kanan adalah sisi kanan dari kartu terakhir.** Semua yang ada di antaranya sudah tersambung dan tidak dihitung lagi.
- Dua kotak besar tepat di bawah rantai selalu menunjukkan kedua ujung, **hijau untuk ujung kiri dan emas untuk ujung kanan**, bahkan ketika rantainya cukup panjang sampai harus digeser. Kedua sisi yang sama diberi garis tepi dengan warna yang sama di dalam rantai, dengan kata kiri dan kanan di atasnya.
- Sebuah kartu cocok dengan sebuah ujung bila **salah satu dari dua sisinya** bernilai sama dengan ujung itu. Sisi yang bersentuhan dengan ujung menjadi tersambung; sisi lainnya menjadi ujung yang baru.
- Saat kamu memilih kartu, kotak-kotak itu menyala dan bertuliskan **Pasang di sini**; ketuk yang kamu inginkan. Dengan keyboard, tekan Tab untuk berpindah antara kartumu dan kedua kotak, dan Enter untuk memilih.
- Di awal, rantainya kosong dan belum punya ujung, jadi kartu pertama boleh kartu mana saja.
- Untuk memeriksa pekerjaanmu, nyalakan **Tampilkan nilai tiap ujung**. Ia menuliskan nilai tiap ujung, misalnya $3+4=7$. Ini bantuan untuk pemula, dan boleh dibiarkan mati.`,
        ),
      },
      {
        id: 'modes',
        heading: L('What kinds of calculation can you play?', 'Hitungan jenis apa saja yang bisa dimainkan?'),
        text: L(
          `| Kind | What the halves look like | The nine values |
|---|---|---|
| Natural numbers: add and subtract | $3+4$, $10-3$, $15-8$ | $1$ to $9$ |
| Integers: add and subtract | $-3+5$, $4-(-2)$, $6-4$ | $-4$ to $4$ |
| Natural numbers: multiply and divide | $2\\times4$, $24\\div3$ | $2$ to $10$ |
| Integers: multiply and divide | $(-2)\\times3$, $12\\div(-4)$ | $-4$ to $4$ |
| Fractions: add, subtract and simplify | $\\frac12$, $\\frac36$, $\\frac14+\\frac14$, $\\frac32-\\frac12$ | $\\frac12$ to $4\\frac12$ in steps of $\\frac12$ |
| Order of operations | $2+3\\times4$, $(8-2)\\div3$ | $2$ to $10$ |
| Decimals: add and subtract | $0.4+0.3$, $1.2-0.5$, $2.75-1.5$ | $0.1$ to $0.9$ |
| Percentages of a number | $50\\%\\times8$, $10\\%\\times40$, $20\\times25\\%$ | $2$ to $10$ |
| Powers and roots | $3^{2}-2$, $\\sqrt{49}$, $\\sqrt[3]{27}+4$ | $2$ to $10$ |
| Solve for x | $x+3=7$, $2x=8$, $3(x+2)=15$ | $x=1$ to $x=9$ |
| Fractions, decimals and percents | $\\frac14$, $0.25$, $25\\%$, $\\frac12+25\\%$ | $\\frac{1}{10}$ to $\\frac{9}{10}$ |

**A half is usually a calculation, but about three halves in ten at level 1, one in four at level 2 and one in five at level 3 are just a number**, such as $7$, so the two halves of one tile are often of different kinds. Each kind has three levels. At level 1 the calculations are short and use small numbers. At level 2 they are longer. At level 3 the numbers are bigger, there are more steps, and fractions may have different denominators.

Every set has **nine different values and 45 tiles, one for each pair of values**, so a value shows up on ten halves, each written differently.`,
          `| Jenis | Bentuk sisi kartunya | Kesembilan nilai |
|---|---|---|
| Bilangan asli: tambah dan kurang | $3+4$, $10-3$, $15-8$ | $1$ sampai $9$ |
| Bilangan bulat: tambah dan kurang | $-3+5$, $4-(-2)$, $6-4$ | $-4$ sampai $4$ |
| Bilangan asli: kali dan bagi | $2\\times4$, $24\\div3$ | $2$ sampai $10$ |
| Bilangan bulat: kali dan bagi | $(-2)\\times3$, $12\\div(-4)$ | $-4$ sampai $4$ |
| Pecahan: tambah, kurang, dan sederhanakan | $\\frac12$, $\\frac36$, $\\frac14+\\frac14$, $\\frac32-\\frac12$ | $\\frac12$ sampai $4\\frac12$ dengan selisih $\\frac12$ |
| Urutan operasi hitung | $2+3\\times4$, $(8-2)\\div3$ | $2$ sampai $10$ |
| Desimal: tambah dan kurang | $0{,}4+0{,}3$, $1{,}2-0{,}5$, $2{,}75-1{,}5$ | $0{,}1$ sampai $0{,}9$ |
| Persen dari suatu bilangan | $50\\%\\times8$, $10\\%\\times40$, $20\\times25\\%$ | $2$ sampai $10$ |
| Pangkat dan akar | $3^{2}-2$, $\\sqrt{49}$, $\\sqrt[3]{27}+4$ | $2$ sampai $10$ |
| Selesaikan nilai x | $x+3=7$, $2x=8$, $3(x+2)=15$ | $x=1$ sampai $x=9$ |
| Pecahan, desimal, dan persen | $\\frac14$, $0{,}25$, $25\\%$, $\\frac12+25\\%$ | $\\frac{1}{10}$ sampai $\\frac{9}{10}$ |

**Sebuah sisi biasanya berupa hitungan, tetapi sekitar tiga dari sepuluh sisi pada tingkat 1, satu dari empat pada tingkat 2, dan satu dari lima pada tingkat 3 hanyalah bilangan**, seperti $7$, sehingga kedua sisi sebuah kartu sering berlainan jenis. Setiap jenis punya tiga tingkat. Pada tingkat 1 hitungannya pendek dan bilangannya kecil. Pada tingkat 2 hitungannya lebih panjang. Pada tingkat 3 bilangannya lebih besar, langkahnya lebih banyak, dan pecahan boleh berpenyebut berbeda.

Setiap set punya **sembilan nilai berbeda dan 45 kartu, satu untuk setiap pasangan nilai**, sehingga sebuah nilai muncul pada sepuluh sisi, masing-masing ditulis berbeda.`,
        ),
      },
      {
        id: 'online',
        heading: L('How do you play online with friends?', 'Bagaimana cara bermain online dengan teman?'),
        text: L(
          `1. Type a name and press **Make a room**. You get a code of four characters, such as K7QF, and a link you can copy.
2. Friends open the link, or type the code under **Join**. From 2 to 8 players can be in one room.
3. You, the host, choose the kind of calculation and the level, and press **Start the game** when everyone is in.
4. Everybody plays the same tiles on their own screen, and each player's turn shows to all.

| Players | Tiles for each | Tiles in the pile at the start |
|---|---|---|
| 2 | 7 | 31 |
| 3 | 7 | 24 |
| 4 | 7 | 17 |
| 5 | 6 | 15 |
| 6 | 5 | 15 |
| 7 | 5 | 10 |
| 8 | 5 | 5 |

The host's browser keeps the rules for the room, so if the host leaves, the room closes. Anyone who leaves, or is out of contact for about 13 seconds, has only stepped away: the seat and the tiles are kept, and they can come back (join again with the same code, in the same browser tab) until the turn comes to their seat. If the turn comes while they are away, they have missed it: they are out, their tiles go back to the pile, and the others play on. After a game the host can start another with the same players.`,
          `1. Ketik nama dan tekan **Buat ruangan**. Kamu mendapat kode empat karakter, seperti K7QF, dan sebuah link yang bisa disalin.
2. Teman membuka link itu, atau mengetik kodenya di bagian **Gabung**. Satu ruangan bisa diisi 2 sampai 8 pemain.
3. Kamu, sebagai tuan rumah, memilih jenis hitungan dan tingkatnya, lalu menekan **Mulai permainan** ketika semua sudah masuk.
4. Semua orang memainkan kartu yang sama di layarnya sendiri, dan giliran tiap pemain terlihat oleh semua.

| Pemain | Kartu per pemain | Kartu di tumpukan pada awal |
|---|---|---|
| 2 | 7 | 31 |
| 3 | 7 | 24 |
| 4 | 7 | 17 |
| 5 | 6 | 15 |
| 6 | 5 | 15 |
| 7 | 5 | 10 |
| 8 | 5 | 5 |

Browser tuan rumah menjaga aturan untuk ruangan itu, jadi bila tuan rumah keluar, ruangannya ditutup. Pemain yang keluar, atau putus hubungan sekitar 13 detik, hanya dianggap keluar dulu: kursi dan kartunya disimpan, dan ia bisa masuk lagi (gabung lagi dengan kode yang sama, di tab browser yang sama) sebelum gilirannya tiba. Kalau gilirannya tiba saat ia tidak ada, gilirannya terlewat: ia keluar dari permainan, kartunya kembali ke tumpukan, dan yang lain melanjutkan. Setelah satu permainan, tuan rumah bisa memulai permainan lagi dengan pemain yang sama.`,
        ),
      },
      {
        id: 'against-the-computer',
        heading: L('How does the computer play?', 'Bagaimana komputer bermain?'),
        text: L(
          `The computer sees only what you could see: its own tiles and the chain. It has three strengths:

| Strength | How it plays |
|---|---|
| Easy | puts down any tile that fits, and miscalculates about one time in five |
| Medium | keeps its hand flexible, so that more of its tiles still fit after its move, and miscalculates about one time in sixteen |
| Hard | does the same and also leaves ends that few tiles in the game can match, and never miscalculates |

A computer that miscalculates puts a tile where it does not fit, draws three tiles as a penalty and loses its turn, just as you would.`,
          `Komputer hanya melihat apa yang bisa kamu lihat: kartunya sendiri dan rantai. Ia punya tiga tingkat kekuatan:

| Tingkat | Cara bermainnya |
|---|---|
| Mudah | memasang kartu apa pun yang cocok, dan salah hitung sekitar satu kali dari lima |
| Sedang | menjaga tangannya tetap luwes, sehingga lebih banyak kartunya yang masih cocok setelah langkahnya, dan salah hitung sekitar satu kali dari enam belas |
| Sulit | melakukan hal yang sama dan juga meninggalkan ujung yang sedikit kartu dalam permainan bisa mencocokinya, dan tidak pernah salah hitung |

Komputer yang salah hitung memasang kartu di tempat yang tidak cocok, mengambil tiga kartu sebagai hukuman, dan kehilangan gilirannya, persis seperti kamu.`,
        ),
      },
      {
        id: 'why-domino',
        heading: L('Why practice math with dominoes?', 'Mengapa berlatih matematika dengan domino?'),
        text: L(
          `The one idea behind the game is that **one value has many names**. $3+4$, $10-3$ and $14\\div2$ all stand for $7$, and $\\frac12$, $\\frac36$ and $\\frac14+\\frac14$ all stand for the same number. To play, you have to work each half out and compare the results, which is how you check an equation, and a quick, correct answer is rewarded at once because it lets you play a tile.

The integer kinds practice the sign rules, such as $4-(-2)=6$ and $(-2)\\times(-3)=6$; see [integers](article:integers). The fraction kind practices equal fractions and sums over a common denominator; see [rational numbers](article:rational-numbers). The last kind practices doing multiplication and division before addition and subtraction.`,
          `Gagasan di balik game ini adalah bahwa **satu nilai punya banyak nama**. $3+4$, $10-3$, dan $14\\div2$ semuanya menyatakan $7$, dan $\\frac12$, $\\frac36$, dan $\\frac14+\\frac14$ semuanya menyatakan bilangan yang sama. Untuk bermain, kamu harus menghitung tiap sisi dan membandingkan hasilnya, seperti cara memeriksa sebuah persamaan, dan jawaban yang cepat dan benar langsung berbalas karena memungkinkanmu memasang kartu.

Jenis bilangan bulat melatih aturan tanda, seperti $4-(-2)=6$ dan $(-2)\\times(-3)=6$; lihat [bilangan bulat](article:integers). Jenis pecahan melatih pecahan senilai dan penjumlahan dengan penyebut sama; lihat [bilangan rasional](article:rational-numbers). Jenis terakhir melatih pengerjaan perkalian dan pembagian sebelum penjumlahan dan pengurangan.`,
        ),
      },
    ],
    faq: [
      {
        q: L('How do I play Math Domino?', 'Bagaimana cara bermain Domino Matematika?'),
        a: L(
          'Tap one of your tiles, then tap the left or the right end of the chain. A tile fits an end when one of its halves has the same value as that end, for example $3+4$ next to $10-3$. If no tile fits, draw from the pile.',
          'Ketuk salah satu kartumu, lalu ketuk ujung kiri atau ujung kanan rantai. Sebuah kartu cocok dengan ujung bila salah satu sisinya bernilai sama dengan ujung itu, misalnya $3+4$ di samping $10-3$. Bila tidak ada kartu yang cocok, ambil dari tumpukan.',
        ),
      },
      {
        q: L('How can I see which end is which?', 'Bagaimana cara melihat mana ujung yang mana?'),
        a: L(
          'The two big boxes right below the chain always show the ends: green is the left end and gold is the right end. The same two halves are outlined in those colors inside the chain. You can also switch on a help that shows what each end is worth.',
          'Dua kotak besar tepat di bawah rantai selalu menunjukkan ujungnya: hijau adalah ujung kiri dan emas adalah ujung kanan. Kedua sisi yang sama diberi garis tepi dengan warna itu di dalam rantai. Kamu juga bisa menyalakan bantuan yang menampilkan nilai tiap ujung.',
        ),
      },
      {
        q: L('What happens if I put a tile in the wrong place?', 'Apa yang terjadi bila aku memasang kartu di tempat yang salah?'),
        a: L(
          'It counts as a miscalculation: the tile stays in your hand, you draw three tiles from the pile as a penalty, and your turn is over. The game tells you only that the values were not equal, not what they are.',
          'Itu dihitung salah hitung: kartu tetap di tanganmu, kamu mengambil tiga kartu dari tumpukan sebagai hukuman, dan gilirannya selesai. Game hanya memberi tahu bahwa nilainya tidak sama, bukan berapa nilainya.',
        ),
      },
      {
        q: L('How many people can play online?', 'Berapa orang yang bisa bermain online?'),
        a: L(
          'From 2 to 8 players in one room. One player makes the room and gets a four-character code; the others join with that code or with the link. No account is needed.',
          'Dari 2 sampai 8 pemain dalam satu ruangan. Satu pemain membuat ruangan dan mendapat kode empat karakter; yang lain bergabung dengan kode itu atau dengan link-nya. Tidak perlu akun.',
        ),
      },
      {
        q: L('Is online play private and safe?', 'Apakah bermain online ini pribadi dan aman?'),
        a: L(
          'The only thing shared with the other players is the name you type, and nothing is stored on a server. A room is a channel named by its code, so anyone who has the code can join while the game has not started. A technically skilled player could also read the other players\' tiles from the network traffic, so play with friends and not for prizes.',
          'Satu-satunya yang dibagikan ke pemain lain adalah nama yang kamu ketik, dan tidak ada yang disimpan di server. Ruangan adalah saluran yang namanya adalah kodenya, jadi siapa pun yang punya kodenya bisa bergabung selama permainan belum dimulai. Pemain yang ahli teknis juga bisa membaca kartu pemain lain dari lalu lintas jaringan, jadi bermainlah dengan teman dan bukan untuk hadiah.',
        ),
      },
      {
        q: L('How strong is the computer?', 'Seberapa kuat komputernya?'),
        a: L(
          'You choose: easy, medium or hard. An easy computer miscalculates about one time in five; a hard one never does and plays to keep your options narrow.',
          'Kamu yang memilih: mudah, sedang, atau sulit. Komputer yang mudah salah hitung sekitar satu kali dari lima; yang sulit tidak pernah salah dan bermain untuk mempersempit pilihanmu.',
        ),
      },
      {
        q: L('Which math topics does Math Domino practice?', 'Topik matematika apa yang dilatih Domino Matematika?'),
        a: L(
          'Adding and subtracting natural numbers, integers and decimals, multiplying and dividing (also with negative numbers), equal fractions and adding fractions, percents of a number, powers and roots, solving simple equations for x, and the order of operations.',
          'Menjumlah dan mengurangi bilangan asli, bilangan bulat, dan desimal, mengalikan dan membagi (juga dengan bilangan negatif), pecahan senilai dan penjumlahan pecahan, persen dari suatu bilangan, pangkat dan akar, menyelesaikan persamaan sederhana untuk x, serta urutan operasi hitung.',
        ),
      },
      {
        q: L('Does Math Domino save my score?', 'Apakah Domino Matematika menyimpan skorku?'),
        a: L(
          'No. Only your choices (name, kind of calculation, level) are remembered in this browser, so you do not have to set them again. Nothing is sent to an account.',
          'Tidak. Hanya pilihanmu (nama, jenis hitungan, tingkat) yang diingat di browser ini, jadi kamu tidak perlu mengaturnya lagi. Tidak ada yang dikirim ke sebuah akun.',
        ),
      },
    ],
    teaches: [
      L('Adding and subtracting natural numbers and integers', 'Menjumlah dan mengurangi bilangan asli dan bilangan bulat'),
      L('Multiplying and dividing, with negative numbers too', 'Mengalikan dan membagi, juga dengan bilangan negatif'),
      L('Equal fractions and adding fractions', 'Pecahan senilai dan penjumlahan pecahan'),
      L('The order of operations', 'Urutan operasi hitung'),
      L('Adding and subtracting decimals, and moving between fractions, decimals and percents', 'Menjumlah dan mengurangi desimal, dan berpindah antara pecahan, desimal, dan persen'),
      L('Percents of a number, powers and roots, and solving for x', 'Persen dari suatu bilangan, pangkat dan akar, dan menyelesaikan x'),
    ],
  },
  {
    id: 'multiplication-house',
    slug: { en: 'multiplication-house', id: 'rumah-perkalian' },
    icon: '🏠',
    title: L('Multiplication House: Four in a Row With the Times Table', 'Rumah Perkalian: Empat Sejajar dengan Tabel Perkalian'),
    seoTitle: L('Multiplication House: a Free Times Table Game for Two', 'Rumah Perkalian: Game Tabel Perkalian Gratis untuk Dua Pemain'),
    description: L(
      'A free times table game: move your pawn on the numbers 1 to 9, multiply the two pawns, and take that product on a 9 by 9 board. Four in a row wins. Play the computer (six levels), a friend on one screen, or a friend online.',
      'Game tabel perkalian gratis: pindahkan pionmu di angka 1 sampai 9, kalikan kedua pion, lalu ambil hasil kalinya di papan 9 kali 9. Empat sejajar menang. Main melawan komputer (enam level), dengan teman di satu layar, atau dengan teman online.',
    ),
    keywords: L(
      'multiplication game, times table game, learn multiplication by playing, multiplication facts game, four in a row multiplication, product game, game for two players, multiplication practice for kids, play math games with friends, online math game, memorize the multiplication table',
      'game perkalian, game tabel perkalian, belajar perkalian sambil bermain, game hafalan perkalian, empat sejajar perkalian, game perkalian untuk anak, game dua pemain, latihan perkalian, main game matematika bersama teman, game matematika online, menghafal tabel perkalian',
    ),
    tagline: L('Multiply the two pawns and take the product on the board.', 'Kalikan kedua pion dan ambil hasil kalinya di papan.'),
    answer: L(
      '**Multiplication House is a board game for two in which you multiply the numbers under two pawns and take that product on a 9 by 9 board; four of your cells in a row win.** The board holds all 81 products from 1 × 1 to 9 × 9. You can play the computer (six levels), a friend on one screen, or a friend online.',
      '**Rumah Perkalian adalah permainan papan untuk dua pemain: kamu mengalikan angka di bawah dua pion lalu mengambil hasil kalinya di papan 9 kali 9; empat petakmu yang sejajar menang.** Papan berisi semua 81 hasil kali dari 1 × 1 sampai 9 × 9. Kamu bisa main melawan komputer (enam level), dengan teman di satu layar, atau dengan teman online.',
    ),
    published: '2026-11-20',
    updated: '2026-11-20',
    sections: [
      {
        id: 'how-to-play',
        heading: L('How do you play Multiplication House?', 'Bagaimana cara memainkan Rumah Perkalian?'),
        text: L(
          `1. Choose how to play: against the computer, two players on one screen, or online. A coin toss decides who starts.
2. The board holds the 81 products 1 × 1 to 9 × 9 (so 12 appears four times, 36 appears three times, and 1 only once). The cell in the middle is always 1, the one result that is on the board only once (1 × 1).
3. Under the board is a strip with the numbers 1 to 9. Each player has a pawn on it: **blue** (●) and **yellow** (◆). The player who starts puts both pawns on a number each, the same number if they like.
4. Then take a cell of the board that holds the product of the two pawns. For example, with the pawns on 3 and 4 the result is 12, because 3 × 4 = 12.
5. On every later turn you **must move your own pawn**, once, to a different number (the number it left is shut for the rest of the turn), work out the new product, and take a free cell that holds it.
6. The first player to have **four cells in a row**, across, down or diagonally, wins. If the board fills up first, it is a draw.

If every cell that holds the result is already taken, your turn passes without taking a cell.`,
          `1. Pilih cara bermain: melawan komputer, dua pemain di satu layar, atau online. Lemparan koin menentukan siapa yang mulai.
2. Papan berisi 81 hasil kali 1 × 1 sampai 9 × 9 (jadi 12 muncul empat kali, 36 muncul tiga kali, dan 1 hanya sekali). Petak di tengah selalu 1, satu-satunya hasil yang hanya sekali di papan (1 × 1).
3. Di bawah papan ada deret angka 1 sampai 9. Tiap pemain punya satu pion di situ: **biru** (●) dan **kuning** (◆). Pemain yang mulai menaruh kedua pion, masing-masing di satu angka, boleh angka yang sama.
4. Lalu ambil sebuah petak di papan yang berisi hasil kali kedua pion. Misalnya, dengan pion di 3 dan 4 hasilnya 12, karena 3 × 4 = 12.
5. Pada setiap giliran berikutnya kamu **wajib memindahkan pionmu sendiri**, satu kali, ke angka lain (angka yang ditinggalkan tertutup sampai giliran selesai), menghitung hasil kali yang baru, dan mengambil petak kosong yang berisinya.
6. Pemain pertama yang punya **empat petak sejajar**, mendatar, menurun, atau miring, menang. Bila papan penuh lebih dulu, hasilnya seri.

Bila semua petak yang berisi hasilnya sudah terisi, gilirannya dilewati tanpa mengambil petak.`,
        ),
      },
      {
        id: 'a-wrong-cell',
        heading: L('What if I pick a cell that is not the product?', 'Bagaimana kalau aku memilih petak yang bukan hasil kali?'),
        text: L(
          `After you click a cell you have **5 seconds** to look at it. Press **Undo** if you doubt, or **Sure** to go on at once. If the time runs out and the cell does not hold the product of the pawns, **you lose the game.** A cell that is already taken is refused straight away and costs nothing.

The game never tells you the right answer; it only says, at the end, that the cell was not the product. That is what makes it a game of knowing your times table, not of clicking until something works.

**Memorized mode** is on at first: it hides the product and the cells that hold it. Switch the help on to see them, for learning. At level 0 the help is always on.`,
          `Setelah kamu mengklik sebuah petak, kamu punya **5 detik** untuk memeriksanya. Tekan **Undo** bila ragu, atau **Yakin** untuk langsung lanjut. Bila waktunya habis dan petak itu bukan hasil kali kedua pion, **kamu kalah.** Petak yang sudah terisi langsung ditolak dan tidak merugikan apa-apa.

Game tidak pernah memberi tahu jawaban yang benar; ia hanya mengatakan, di akhir, bahwa petak itu bukan hasil kali. Itulah yang membuatnya permainan untuk mengetahui tabel perkalianmu, bukan permainan mengklik sampai ada yang cocok.

**Mode sudah hafal** menyala di awal: ia menyembunyikan hasil kali dan petak yang berisinya. Nyalakan bantuan untuk melihatnya, untuk belajar. Di level 0 bantuan selalu menyala.`,
        ),
      },
      {
        id: 'levels',
        heading: L('How strong is the computer?', 'Seberapa kuat komputernya?'),
        text: L(
          `There are six levels, from 0 to 5. Each keeps everything the level below it does and adds something, so a higher level is never weaker. **Win a level to open the next one**; a level that is open can be played again whenever you like.

| Level | How the computer plays |
|---|---|
| 0 | at random, and the help is always on: for learning the rules |
| 1 | at random, but the help follows your own setting |
| 2 | always takes a win that is free, and always blocks yours |
| 3 | as level 2, and half of the time also avoids leaving a pawn number that gives you a win |
| 4 | as level 3, and always avoids it |
| 5 | as level 4, and among the safe moves builds threats of its own |`,
          `Ada enam level, dari 0 sampai 5. Tiap level mempertahankan semua yang dilakukan level di bawahnya dan menambahkan sesuatu, jadi level yang lebih tinggi tidak pernah lebih lemah. **Menang di satu level membuka level berikutnya**; level yang sudah terbuka boleh dimainkan ulang kapan saja.

| Level | Cara komputer bermain |
|---|---|
| 0 | acak, dan bantuan selalu menyala: untuk belajar aturan |
| 1 | acak, tetapi bantuan mengikuti pengaturanmu sendiri |
| 2 | selalu mengambil kemenangan gratis, dan selalu memblokir kemenanganmu |
| 3 | seperti level 2, dan separuh waktu juga menghindari meninggalkan angka pion yang menguntungkanmu |
| 4 | seperti level 3, dan selalu menghindarinya |
| 5 | seperti level 4, dan di antara langkah aman ia membangun ancamannya sendiri |`,
        ),
      },
      {
        id: 'online',
        heading: L('How do you play online with a friend?', 'Bagaimana cara bermain online dengan teman?'),
        text: L(
          `1. Type a name and press **Make a room**. You get a code of four characters, such as K7QF, and a link you can copy.
2. Your friend opens the link, or types the code under **Join**. A room has two players: you are blue, your friend is yellow.
3. You may set a **time limit** for each turn (from 5 to 300 seconds; 60 is the usual one). When you press **Start the game**, a coin toss decides who goes first.

The host's browser keeps the rules, so if the host leaves, the room closes. **If your friend leaves** (or loses the connection for about 13 seconds), the game goes on: you keep playing as usual. Only when the turn comes to a friend who is still away do **30 seconds** start (or the time limit, if that is shorter). If they are back by then, the game goes on; if not, the turn is missed and you win. To come back, join again with the same code in the same browser tab.`,
          `1. Ketik nama dan tekan **Buat ruangan**. Kamu mendapat kode empat karakter, seperti K7QF, dan sebuah link yang bisa disalin.
2. Temanmu membuka link itu, atau mengetik kodenya di bagian **Gabung**. Satu ruangan berisi dua pemain: kamu biru, temanmu kuning.
3. Kamu boleh menetapkan **batas waktu** tiap giliran (dari 5 sampai 300 detik; 60 detik adalah yang biasa). Saat kamu menekan **Mulai permainan**, lemparan koin menentukan siapa yang mulai.

Browser tuan rumah menjaga aturan, jadi bila tuan rumah keluar, ruangannya ditutup. **Kalau temanmu keluar** (atau sambungannya putus sekitar 13 detik), permainan jalan terus: kamu tetap bermain seperti biasa. Baru ketika giliran tiba pada teman yang masih keluar, **30 detik** mulai berjalan (atau batas waktu, kalau lebih pendek). Bila ia sudah kembali, permainan lanjut; bila belum, gilirannya terlewat dan kamu menang. Untuk kembali, gabung lagi dengan kode yang sama di tab browser yang sama.`,
        ),
      },
      {
        id: 'why-multiplication-house',
        heading: L('What does Multiplication House practice?', 'Apa yang dilatih Rumah Perkalian?'),
        text: L(
          `It practices your times table, because every turn asks for a new product that you must find yourself. Only a few products appear more than once, so each pair of pawns points at a small set of cells: you have to know the products, or find them by counting in steps.

The move that wins is rarely the first one you see: you also look at what your pawn move leaves for your opponent. If you like this game, try **Addition House**, which has the same rules with the other operation.`,
          `Ia melatih tabel perkalianmu, karena setiap giliran meminta hasil kali baru yang harus kamu temukan sendiri. Hanya sedikit hasil kali yang muncul lebih dari sekali, jadi tiap pasangan pion menunjuk ke sekumpulan kecil petak: kamu harus tahu hasil kalinya, atau mencarinya dengan berhitung loncat.

Langkah yang menang jarang yang pertama kamu lihat: kamu juga memperhatikan apa yang ditinggalkan gerakan pionmu untuk lawan. Bila kamu suka game ini, coba **Rumah Penjumlahan**, yang aturannya sama dengan operasi yang lain.`,
        ),
      },
    ],
    faq: [
      {
        q: L('How do I play Multiplication House?', 'Bagaimana cara bermain Rumah Perkalian?'),
        a: L(
          'Move your pawn to a different number from 1 to 9, work out the product of the two pawns, and click a cell of the board that holds it. Four of your cells in a row win.',
          'Pindahkan pionmu ke angka lain dari 1 sampai 9, hitung hasil kali kedua pion, lalu klik petak di papan yang berisinya. Empat petakmu yang sejajar menang.',
        ),
      },
      {
        q: L('What happens if I click the wrong cell?', 'Apa yang terjadi bila aku mengklik petak yang salah?'),
        a: L(
          'You have 5 seconds to press Undo. If you do not, and the cell does not hold the product, you lose the game. The game does not say what the right answer was.',
          'Kamu punya 5 detik untuk menekan Undo. Bila tidak, dan petak itu bukan hasil kali, kamu kalah. Game tidak mengatakan apa jawaban yang benar.',
        ),
      },
      {
        q: L('Can two people play on one phone or computer?', 'Bisakah dua orang bermain di satu ponsel atau komputer?'),
        a: L(
          'Yes. Choose Two players, type two names and take turns. A coin toss decides who starts.',
          'Bisa. Pilih 2 Pemain, ketik dua nama, lalu bergantian. Lemparan koin menentukan siapa yang mulai.',
        ),
      },
      {
        q: L('Can I play a friend online?', 'Bisakah aku bermain dengan teman secara online?'),
        a: L(
          'Yes. One player makes a room and gets a four-character code; the other joins with the code or the link. No account is needed, and nothing is stored on a server.',
          'Bisa. Satu pemain membuat ruangan dan mendapat kode empat karakter; yang lain bergabung dengan kode atau link-nya. Tidak perlu akun, dan tidak ada yang disimpan di server.',
        ),
      },
      {
        q: L('Can a player who left come back?', 'Bisakah pemain yang keluar masuk lagi?'),
        a: L(
          'Yes, as long as they have not missed their turn. When the turn comes to a player who is away, 30 seconds start (or the time limit, if shorter); if they are not back by then, the turn is missed and the other player wins.',
          'Bisa, selama ia belum melewatkan gilirannya. Ketika giliran tiba pada pemain yang sedang keluar, 30 detik mulai berjalan (atau batas waktu, kalau lebih pendek); bila ia belum kembali, gilirannya terlewat dan pemain lain menang.',
        ),
      },
      {
        q: L('Does Multiplication House save my score?', 'Apakah Rumah Perkalian menyimpan skorku?'),
        a: L(
          'No. Only your choices (names, level, options) and the highest computer level you have opened are remembered in this browser. Nothing is sent to an account.',
          'Tidak. Hanya pilihanmu (nama, level, opsi) dan level komputer tertinggi yang sudah kamu buka yang diingat di browser ini. Tidak ada yang dikirim ke sebuah akun.',
        ),
      },
    ],
    teaches: [
      L('The times table, 1 × 1 to 9 × 9', 'Tabel perkalian, 1 × 1 sampai 9 × 9'),
      L('Finding a product in a table of results', 'Mencari hasil kali dalam tabel hasil'),
      L('Planning ahead and blocking an opponent', 'Merencanakan langkah dan menghalangi lawan'),
    ],
  },
  {
    id: 'addition-house',
    slug: { en: 'addition-house', id: 'rumah-penjumlahan' },
    icon: '🏡',
    title: L('Addition House: Four in a Row With Adding', 'Rumah Penjumlahan: Empat Sejajar dengan Penjumlahan'),
    seoTitle: L('Addition House: a Free Adding Game for Two Players', 'Rumah Penjumlahan: Game Penjumlahan Gratis untuk Dua Pemain'),
    description: L(
      'A free addition game: move your pawn on the numbers 1 to 9, add the two pawns, and take that sum on a 9 by 9 board. Four in a row wins. Play the computer (six levels), a friend on one screen, or a friend online.',
      'Game penjumlahan gratis: pindahkan pionmu di angka 1 sampai 9, jumlahkan kedua pion, lalu ambil hasil jumlahnya di papan 9 kali 9. Empat sejajar menang. Main melawan komputer (enam level), dengan teman di satu layar, atau dengan teman online.',
    ),
    keywords: L(
      'addition game, adding game for kids, learn addition by playing, addition facts game, four in a row addition, sum game, game for two players, addition practice for kids, play math games with friends, online math game, mental addition game',
      'game penjumlahan, game menjumlah untuk anak, belajar penjumlahan sambil bermain, game fakta penjumlahan, empat sejajar penjumlahan, game dua pemain, latihan penjumlahan, main game matematika bersama teman, game matematika online, game berhitung, game hitung cepat',
    ),
    tagline: L('Add the two pawns and take the sum on the board.', 'Jumlahkan kedua pion dan ambil hasil jumlahnya di papan.'),
    answer: L(
      '**Addition House is a board game for two in which you add the numbers under two pawns and take that sum on a 9 by 9 board; four of your cells in a row win.** The board holds all 81 sums from 1 + 1 to 9 + 9, which only run from 2 to 18, so every result appears on several cells. You can play the computer (six levels), a friend on one screen, or a friend online.',
      '**Rumah Penjumlahan adalah permainan papan untuk dua pemain: kamu menjumlahkan angka di bawah dua pion lalu mengambil hasil jumlahnya di papan 9 kali 9; empat petakmu yang sejajar menang.** Papan berisi semua 81 hasil jumlah dari 1 + 1 sampai 9 + 9, yang hanya berkisar dari 2 sampai 18, jadi setiap hasil muncul di beberapa petak. Kamu bisa main melawan komputer (enam level), dengan teman di satu layar, atau dengan teman online.',
    ),
    published: '2026-11-20',
    updated: '2026-11-20',
    sections: [
      {
        id: 'how-to-play',
        heading: L('How do you play Addition House?', 'Bagaimana cara memainkan Rumah Penjumlahan?'),
        text: L(
          `1. Choose how to play: against the computer, two players on one screen, or online. A coin toss decides who starts.
2. The board holds the 81 sums 1 + 1 to 9 + 9 (so 10 appears nine times, and 2 and 18 only once each). The cell in the middle is always 2, the one result that is on the board only once (1 + 1).
3. Under the board is a strip with the numbers 1 to 9. Each player has a pawn on it: **blue** (●) and **yellow** (◆). The player who starts puts both pawns on a number each, the same number if they like.
4. Then take a cell of the board that holds the sum of the two pawns. For example, with the pawns on 3 and 4 the result is 7, because 3 + 4 = 7.
5. On every later turn you **must move your own pawn**, once, to a different number (the number it left is shut for the rest of the turn), work out the new sum, and take a free cell that holds it.
6. The first player to have **four cells in a row**, across, down or diagonally, wins. If the board fills up first, it is a draw.

If every cell that holds the result is already taken, your turn passes without taking a cell.`,
          `1. Pilih cara bermain: melawan komputer, dua pemain di satu layar, atau online. Lemparan koin menentukan siapa yang mulai.
2. Papan berisi 81 hasil jumlah 1 + 1 sampai 9 + 9 (jadi 10 muncul sembilan kali, dan 2 serta 18 masing-masing hanya sekali). Petak di tengah selalu 2, satu-satunya hasil yang hanya sekali di papan (1 + 1).
3. Di bawah papan ada deret angka 1 sampai 9. Tiap pemain punya satu pion di situ: **biru** (●) dan **kuning** (◆). Pemain yang mulai menaruh kedua pion, masing-masing di satu angka, boleh angka yang sama.
4. Lalu ambil sebuah petak di papan yang berisi hasil jumlah kedua pion. Misalnya, dengan pion di 3 dan 4 hasilnya 7, karena 3 + 4 = 7.
5. Pada setiap giliran berikutnya kamu **wajib memindahkan pionmu sendiri**, satu kali, ke angka lain (angka yang ditinggalkan tertutup sampai giliran selesai), menghitung hasil jumlah yang baru, dan mengambil petak kosong yang berisinya.
6. Pemain pertama yang punya **empat petak sejajar**, mendatar, menurun, atau miring, menang. Bila papan penuh lebih dulu, hasilnya seri.

Bila semua petak yang berisi hasilnya sudah terisi, gilirannya dilewati tanpa mengambil petak.`,
        ),
      },
      {
        id: 'a-wrong-cell',
        heading: L('What if I pick a cell that is not the sum?', 'Bagaimana kalau aku memilih petak yang bukan hasil jumlah?'),
        text: L(
          `After you click a cell you have **5 seconds** to look at it. Press **Undo** if you doubt, or **Sure** to go on at once. If the time runs out and the cell does not hold the sum of the pawns, **you lose the game.** A cell that is already taken is refused straight away and costs nothing.

The game never tells you the right answer; it only says, at the end, that the cell was not the sum. That is what makes it a game of knowing your addition facts, not of clicking until something works.

**Memorized mode** is on at first: it hides the sum and the cells that hold it. Switch the help on to see them, for learning. At level 0 the help is always on.`,
          `Setelah kamu mengklik sebuah petak, kamu punya **5 detik** untuk memeriksanya. Tekan **Undo** bila ragu, atau **Yakin** untuk langsung lanjut. Bila waktunya habis dan petak itu bukan hasil jumlah kedua pion, **kamu kalah.** Petak yang sudah terisi langsung ditolak dan tidak merugikan apa-apa.

Game tidak pernah memberi tahu jawaban yang benar; ia hanya mengatakan, di akhir, bahwa petak itu bukan hasil jumlah. Itulah yang membuatnya permainan untuk mengetahui fakta penjumlahanmu, bukan permainan mengklik sampai ada yang cocok.

**Mode sudah hafal** menyala di awal: ia menyembunyikan hasil jumlah dan petak yang berisinya. Nyalakan bantuan untuk melihatnya, untuk belajar. Di level 0 bantuan selalu menyala.`,
        ),
      },
      {
        id: 'levels',
        heading: L('How strong is the computer?', 'Seberapa kuat komputernya?'),
        text: L(
          `There are six levels, from 0 to 5. Each keeps everything the level below it does and adds something, so a higher level is never weaker. **Win a level to open the next one**; a level that is open can be played again whenever you like.

| Level | How the computer plays |
|---|---|
| 0 | at random, and the help is always on: for learning the rules |
| 1 | at random, but the help follows your own setting |
| 2 | always takes a win that is free, and always blocks yours |
| 3 | as level 2, and half of the time also avoids leaving a pawn number that gives you a win |
| 4 | as level 3, and always avoids it |
| 5 | as level 4, and among the safe moves builds threats of its own |`,
          `Ada enam level, dari 0 sampai 5. Tiap level mempertahankan semua yang dilakukan level di bawahnya dan menambahkan sesuatu, jadi level yang lebih tinggi tidak pernah lebih lemah. **Menang di satu level membuka level berikutnya**; level yang sudah terbuka boleh dimainkan ulang kapan saja.

| Level | Cara komputer bermain |
|---|---|
| 0 | acak, dan bantuan selalu menyala: untuk belajar aturan |
| 1 | acak, tetapi bantuan mengikuti pengaturanmu sendiri |
| 2 | selalu mengambil kemenangan gratis, dan selalu memblokir kemenanganmu |
| 3 | seperti level 2, dan separuh waktu juga menghindari meninggalkan angka pion yang menguntungkanmu |
| 4 | seperti level 3, dan selalu menghindarinya |
| 5 | seperti level 4, dan di antara langkah aman ia membangun ancamannya sendiri |`,
        ),
      },
      {
        id: 'online',
        heading: L('How do you play online with a friend?', 'Bagaimana cara bermain online dengan teman?'),
        text: L(
          `1. Type a name and press **Make a room**. You get a code of four characters, such as K7QF, and a link you can copy.
2. Your friend opens the link, or types the code under **Join**. A room has two players: you are blue, your friend is yellow.
3. You may set a **time limit** for each turn (from 5 to 300 seconds; 60 is the usual one). When you press **Start the game**, a coin toss decides who goes first.

The host's browser keeps the rules, so if the host leaves, the room closes. **If your friend leaves** (or loses the connection for about 13 seconds), the game goes on: you keep playing as usual. Only when the turn comes to a friend who is still away do **30 seconds** start (or the time limit, if that is shorter). If they are back by then, the game goes on; if not, the turn is missed and you win. To come back, join again with the same code in the same browser tab.`,
          `1. Ketik nama dan tekan **Buat ruangan**. Kamu mendapat kode empat karakter, seperti K7QF, dan sebuah link yang bisa disalin.
2. Temanmu membuka link itu, atau mengetik kodenya di bagian **Gabung**. Satu ruangan berisi dua pemain: kamu biru, temanmu kuning.
3. Kamu boleh menetapkan **batas waktu** tiap giliran (dari 5 sampai 300 detik; 60 detik adalah yang biasa). Saat kamu menekan **Mulai permainan**, lemparan koin menentukan siapa yang mulai.

Browser tuan rumah menjaga aturan, jadi bila tuan rumah keluar, ruangannya ditutup. **Kalau temanmu keluar** (atau sambungannya putus sekitar 13 detik), permainan jalan terus: kamu tetap bermain seperti biasa. Baru ketika giliran tiba pada teman yang masih keluar, **30 detik** mulai berjalan (atau batas waktu, kalau lebih pendek). Bila ia sudah kembali, permainan lanjut; bila belum, gilirannya terlewat dan kamu menang. Untuk kembali, gabung lagi dengan kode yang sama di tab browser yang sama.`,
        ),
      },
      {
        id: 'why-addition-house',
        heading: L('What does Addition House practice?', 'Apa yang dilatih Rumah Penjumlahan?'),
        text: L(
          `It practices your addition facts, because every turn asks for a new sum that you must find yourself. Sums only run from 2 to 18, so every result sits on many cells and the board is quick and friendly for younger players; the game is about seeing which pawn move keeps your options open and blocks your opponent.

The move that wins is rarely the first one you see: you also look at what your pawn move leaves for your opponent. If you like this game, try **Multiplication House**, which has the same rules with the other operation.`,
          `Ia melatih fakta penjumlahanmu, karena setiap giliran meminta hasil jumlah baru yang harus kamu temukan sendiri. Hasil jumlah hanya berkisar dari 2 sampai 18, jadi setiap hasil ada di banyak petak dan papannya cepat dan ramah untuk pemain yang lebih muda; yang dilatih adalah melihat gerakan pion mana yang menjaga pilihanmu tetap terbuka dan menghalangi lawan.

Langkah yang menang jarang yang pertama kamu lihat: kamu juga memperhatikan apa yang ditinggalkan gerakan pionmu untuk lawan. Bila kamu suka game ini, coba **Rumah Perkalian**, yang aturannya sama dengan operasi yang lain.`,
        ),
      },
    ],
    faq: [
      {
        q: L('How do I play Addition House?', 'Bagaimana cara bermain Rumah Penjumlahan?'),
        a: L(
          'Move your pawn to a different number from 1 to 9, work out the sum of the two pawns, and click a cell of the board that holds it. Four of your cells in a row win.',
          'Pindahkan pionmu ke angka lain dari 1 sampai 9, hitung hasil jumlah kedua pion, lalu klik petak di papan yang berisinya. Empat petakmu yang sejajar menang.',
        ),
      },
      {
        q: L('What happens if I click the wrong cell?', 'Apa yang terjadi bila aku mengklik petak yang salah?'),
        a: L(
          'You have 5 seconds to press Undo. If you do not, and the cell does not hold the sum, you lose the game. The game does not say what the right answer was.',
          'Kamu punya 5 detik untuk menekan Undo. Bila tidak, dan petak itu bukan hasil jumlah, kamu kalah. Game tidak mengatakan apa jawaban yang benar.',
        ),
      },
      {
        q: L('Can two people play on one phone or computer?', 'Bisakah dua orang bermain di satu ponsel atau komputer?'),
        a: L(
          'Yes. Choose Two players, type two names and take turns. A coin toss decides who starts.',
          'Bisa. Pilih 2 Pemain, ketik dua nama, lalu bergantian. Lemparan koin menentukan siapa yang mulai.',
        ),
      },
      {
        q: L('Can I play a friend online?', 'Bisakah aku bermain dengan teman secara online?'),
        a: L(
          'Yes. One player makes a room and gets a four-character code; the other joins with the code or the link. No account is needed, and nothing is stored on a server.',
          'Bisa. Satu pemain membuat ruangan dan mendapat kode empat karakter; yang lain bergabung dengan kode atau link-nya. Tidak perlu akun, dan tidak ada yang disimpan di server.',
        ),
      },
      {
        q: L('Can a player who left come back?', 'Bisakah pemain yang keluar masuk lagi?'),
        a: L(
          'Yes, as long as they have not missed their turn. When the turn comes to a player who is away, 30 seconds start (or the time limit, if shorter); if they are not back by then, the turn is missed and the other player wins.',
          'Bisa, selama ia belum melewatkan gilirannya. Ketika giliran tiba pada pemain yang sedang keluar, 30 detik mulai berjalan (atau batas waktu, kalau lebih pendek); bila ia belum kembali, gilirannya terlewat dan pemain lain menang.',
        ),
      },
      {
        q: L('Does Addition House save my score?', 'Apakah Rumah Penjumlahan menyimpan skorku?'),
        a: L(
          'No. Only your choices (names, level, options) and the highest computer level you have opened are remembered in this browser. Nothing is sent to an account.',
          'Tidak. Hanya pilihanmu (nama, level, opsi) dan level komputer tertinggi yang sudah kamu buka yang diingat di browser ini. Tidak ada yang dikirim ke sebuah akun.',
        ),
      },
    ],
    teaches: [
      L('Addition facts, 1 + 1 to 9 + 9', 'Fakta penjumlahan, 1 + 1 sampai 9 + 9'),
      L('Finding a sum in a table of results', 'Mencari hasil jumlah dalam tabel hasil'),
      L('Planning ahead and blocking an opponent', 'Merencanakan langkah dan menghalangi lawan'),
    ],
  },
  {
    id: 'number-maze',
    slug: { en: 'number-maze', id: 'labirin-angka' },
    icon: '🧮',
    title: L('Number Maze: Walk a Number Through the Gates', 'Labirin Angka: Antar Sebuah Bilangan Melewati Gerbang'),
    seoTitle: L('Number Maze: a Free Math Maze Puzzle Game', 'Labirin Angka: Game Teka-teki Labirin Matematika Gratis'),
    description: L(
      'A free math puzzle: you are a number walking through a maze. Operator tiles change your value, gates open only for the right values, and the exit wants an exact number. 100 hard levels in seven chapters: arithmetic, negatives, powers, inequalities and remainders, logarithms, primes with keys and locks, and the final rooms.',
      'Teka-teki matematika gratis: kamu adalah sebuah bilangan yang berjalan di labirin. Petak operator mengubah nilaimu, gerbang hanya terbuka untuk nilai yang tepat, dan pintu keluar menuntut angka yang pas. 100 level yang sulit dalam tujuh bab: aritmetika, negatif, pangkat, pertidaksamaan dan sisa bagi, logaritma, bilangan prima dengan kunci dan gembok, dan ruang pamungkas.',
    ),
    keywords: L(
      'number maze, math maze game, math puzzle game, arithmetic puzzle, order of operations puzzle, inequalities game, absolute value game, prime numbers game, logic puzzle for kids, brain teaser with numbers, free math puzzle, learn math by playing',
      'labirin angka, game labirin matematika, game teka-teki matematika, teka-teki aritmetika, game urutan operasi, game pertidaksamaan, game nilai mutlak, game bilangan prima, game logika untuk anak, teka-teki angka, game matematika gratis, belajar matematika sambil bermain',
    ),
    tagline: L('Walk a number through gates and operators to the exit.', 'Antar sebuah bilangan melewati gerbang dan operator ke pintu keluar.'),
    answer: L(
      '**Number Maze is a math puzzle in which you are a number walking through a maze: operator tiles change your value, gates let you through only when your value fits, and the exit often wants one exact number.** Some tiles are used up once, so the puzzle is which ones to spend and in what order. There are 100 levels in seven chapters, and you play with the arrow keys, a swipe or the buttons.',
      '**Labirin Angka adalah teka-teki matematika di mana kamu adalah sebuah bilangan yang berjalan di labirin: petak operator mengubah nilaimu, gerbang hanya meloloskanmu bila nilaimu cocok, dan pintu keluar sering menuntut satu angka yang tepat.** Sebagian petak habis sekali pakai, jadi teka-tekinya adalah petak mana yang dibelanjakan dan urutannya. Ada 100 level dalam tujuh bab, dan kamu bermain dengan tombol panah, geseran layar, atau tombol di layar.',
    ),
    published: '2026-11-20',
    updated: '2027-01-01',
    sections: [
      {
        id: 'how-to-play',
        heading: L('How do you play Number Maze?', 'Bagaimana cara memainkan Labirin Angka?'),
        text: L(
          `1. Pick a level. You start on the tile marked by your number, with the value shown at the top.
2. Move one tile at a time with the **arrow keys** (or W A S D), by **swiping**, or with the **buttons** under the maze. On a phone you can swipe anywhere on the screen.
3. Every tile you step on can change your number: an operator such as $+3$ or $\\times2$ does its sum, a gate checks your value, and a wall stops you.
4. Reach the **exit** (the flag). Many exits only open for one exact value, for example 12.
5. If you go wrong, press **Undo** (Z) to take back a step or **Restart** (R) to start the level again. **Idea** shows a thought about the level, and **Show next step** points to the next move toward the exit from where you are.

A step that is not allowed is simply not taken, and a short message says why: a wall, a locked gate, a division that does not come out even, or a one-way tile.`,
          `1. Pilih sebuah level. Kamu mulai di petak awal dengan nilai yang tertulis di atas.
2. Bergerak satu petak setiap kali dengan **tombol panah** (atau W A S D), dengan **menggeser** jari, atau dengan **tombol** di bawah labirin. Di HP kamu bisa menggeser di mana saja di layar.
3. Setiap petak yang kamu injak bisa mengubah angkamu: operator seperti $+3$ atau $\\times2$ menghitung, gerbang memeriksa nilaimu, dan tembok menghentikanmu.
4. Capai **pintu keluar** (bendera). Banyak pintu keluar hanya terbuka untuk satu nilai yang tepat, misalnya 12.
5. Kalau salah langkah, tekan **Undo** (Z) untuk menarik satu langkah atau **Ulang** (R) untuk memulai level dari awal. **Ide** menampilkan pikiran tentang level itu, dan **Lihat langkah berikutnya** menunjuk langkah berikutnya menuju pintu keluar dari tempatmu berada.

Langkah yang tidak boleh tidak diambil, dan sebuah pesan singkat menjelaskan sebabnya: tembok, gerbang terkunci, pembagian yang tidak habis, atau petak satu arah.`,
        ),
      },
      {
        id: 'the-tiles',
        heading: L('What do the tiles do?', 'Apa yang dilakukan tiap petak?'),
        text: L(
          `| Tile | What it looks like | What it does |
|---|---|---|
| Operator that never runs out | **blue**, solid border, such as $+1$ | works every time you step on it, so you can go back and forth to tune your number |
| Operator used up once | **gold**, dashed border, such as $\\times7$ | works once; afterward it is just empty floor |
| Gate | **green**, with a condition such as $\\ge 6$, odd or prime | lets you through only if your value fits the condition; it never changes your value |
| Exit | a flag, dark green | ends the level; with a condition it needs exactly that kind of value |
| One-way tile | an arrow | you may step onto it from anywhere, but leave it only the way the arrow points |
| Key and lock | a key and a lock with the **same number** | a key you step on is picked up, and a lock of the same number uses it up |
| Wall | dark | stops you |

The operators are $+$, $-$, $\\times$, $\\div$, remainder, powers ($x^2$, $x^3$, $2^x$, $3^x$), logarithms ($\\log_2$, $\\log_3$), $\\pm$ (change the sign) and $|x|$ (absolute value). Gates and exits ask for things such as at least, less than, between, odd, a multiple of, a remainder, a perfect square, prime and **not** prime. **All values are whole numbers:** a division only works when it comes out even, a logarithm only when it is exact, and a gate or an exit is judged on your value at that moment. Some levels also limit how high or how low your value may go.`,
          `| Petak | Tampilannya | Fungsinya |
|---|---|---|
| Operator yang tidak pernah habis | **biru**, bergaris tepi utuh, seperti $+1$ | bekerja setiap kali kamu menginjaknya, jadi kamu bisa mondar-mandir untuk menyetel angkamu |
| Operator habis sekali pakai | **emas**, bergaris tepi putus-putus, seperti $\\times7$ | bekerja sekali; sesudahnya ia hanya lantai kosong |
| Gerbang | **hijau**, dengan syarat seperti $\\ge 6$, ganjil, atau prima | meloloskanmu hanya bila nilaimu memenuhi syarat; ia tidak pernah mengubah nilaimu |
| Pintu keluar | bendera, hijau tua | mengakhiri level; bila bersyarat, ia butuh nilai yang tepat itu |
| Petak satu arah | anak panah | boleh diinjak dari mana saja, tetapi keluarnya hanya searah panah |
| Kunci dan gembok | kunci dan gembok dengan **nomor yang sama** | kunci yang kamu injak dipungut, dan gembok bernomor sama memakainya sampai habis |
| Tembok | gelap | menghentikanmu |

Operatornya adalah $+$, $-$, $\\times$, $\\div$, sisa bagi, pangkat ($x^2$, $x^3$, $2^x$, $3^x$), logaritma ($\\log_2$, $\\log_3$), $\\pm$ (ubah tanda) dan $|x|$ (nilai mutlak). Gerbang dan pintu keluar meminta hal seperti minimal, kurang dari, antara, ganjil, kelipatan, sisa bagi, kuadrat sempurna, prima, dan **bukan** prima. **Semua nilai bilangan bulat:** pembagian hanya jalan bila habis, logaritma hanya bila tepat, dan gerbang atau pintu keluar dinilai dari nilaimu saat itu. Sebagian level juga membatasi seberapa tinggi atau rendah nilaimu boleh.`,
        ),
      },
      {
        id: 'progress',
        heading: L('Are steps counted?', 'Apakah langkah dihitung?'),
        text: L(
          `No. A level is **solved or not solved**: there is no step counter, no score and no stars, so you can wander, try a path and take it back for as long as you like. What counts is only that you reach the exit with a value it accepts.

A level opens when the one before it is solved. All the chapters are open from the start, so you can choose the topic you are learning.`,
          `Tidak. Sebuah level **selesai atau belum selesai**: tidak ada penghitung langkah, skor, atau bintang, jadi kamu boleh berkeliling, mencoba sebuah jalan lalu menariknya kembali selama kamu mau. Yang penting hanyalah sampai di pintu keluar dengan nilai yang diterimanya.

Sebuah level terbuka bila level sebelumnya sudah selesai. Semua bab terbuka sejak awal, jadi kamu bisa memilih topik yang sedang kamu pelajari.`,
        ),
      },
      {
        id: 'chapters',
        heading: L('What do the chapters practice?', 'Apa yang dilatih tiap bab?'),
        text: L(
          `| Chapter | Levels | What you practice |
|---|---|---|
| Arithmetic | 14 | adding, subtracting, multiplying and dividing in the right order, with tiles that are used up once |
| Negatives | 14 | going below zero, flipping and folding the sign, and the cost of climbing back up |
| Powers | 14 | squares, cubes and the powers of two and three, and the order of squaring and adding |
| Inequalities and Remainders | 14 | limits and ranges, remainders, and the absolute value |
| Logarithms | 14 | making a power and taking its logarithm, which only works on an exact power |
| Numbers | 14 | primes and numbers that are not prime, squares, multiples, keys and locks |
| Final Rooms | 16 | everything at once, in the biggest rooms |

The first levels are gentle: nothing can be spoiled. Then they become real puzzles: the way can be 20, 30 or 40 steps long, and a tile you have already used up can make the exit impossible. When you ask for the next step the game tells you if there is no way from here, and you can undo or restart.`,
          `| Bab | Level | Yang dilatih |
|---|---|---|
| Aritmetika | 14 | menjumlah, mengurangi, mengalikan, dan membagi dalam urutan yang tepat, dengan petak yang habis sekali pakai |
| Negatif | 14 | turun di bawah nol, membalik dan melipat tanda, dan ongkos naik kembali |
| Pangkat | 14 | kuadrat, pangkat tiga, dan pangkat dari dua dan tiga, serta urutan memangkatkan dan menambah |
| Pertidaksamaan dan Sisa Bagi | 14 | batas dan rentang, sisa bagi, dan nilai mutlak |
| Logaritma | 14 | membuat sebuah pangkat lalu mengambil logaritmanya, yang hanya jalan pada pangkat yang tepat |
| Bilangan | 14 | bilangan prima dan yang bukan prima, kuadrat, kelipatan, kunci, dan gembok |
| Ruang Pamungkas | 16 | semuanya sekaligus, di ruangan terbesar |

Level-level awal ramah: tidak ada yang bisa dirusak. Lalu level menjadi teka-teki sungguhan: jalannya bisa 20, 30, atau 40 langkah, dan petak yang sudah kamu pakai sampai habis bisa membuat pintu keluar mustahil. Saat kamu meminta langkah berikutnya, game memberi tahu bila tidak ada jalan dari sini, dan kamu bisa Undo atau Ulang.`,
        ),
      },
      {
        id: 'think-backwards',
        heading: L('How do you solve a level?', 'Bagaimana cara menyelesaikan sebuah level?'),
        text: L(
          `- **Start from the exit.** If the exit wants exactly 12, which tiles could give 12? Work backward, gate by gate, to the number you start with.
- **Ask which tiles are used up once.** Spending a $\\times3$ early or late gives different numbers: $(2+1)\\times3 = 9$ but $2\\times3+1 = 7$.
- **Look at parity.** If you start on an odd number and only add 2 and multiply by 3, you stay odd; an even exit means a tile that changes parity must be used.
- **Use the tiles that never run out to tune.** A $+1$ and a $-1$ on blue let you walk back and forth to land on the exact value.
- **Do not fear Undo.** Trying a path and taking it back costs nothing: no step is counted.`,
          `- **Mulailah dari pintu keluar.** Bila pintu keluar menuntut tepat 12, petak mana yang bisa menghasilkan 12? Bekerjalah mundur, gerbang demi gerbang, sampai ke angka awalmu.
- **Tanyakan petak mana yang habis sekali pakai.** Membelanjakan $\\times3$ lebih awal atau lebih lambat memberi angka berbeda: $(2+1)\\times3 = 9$ tetapi $2\\times3+1 = 7$.
- **Perhatikan genap dan ganjil.** Bila kamu mulai dari bilangan ganjil dan hanya menambah 2 dan mengalikan 3, kamu tetap ganjil; pintu keluar genap berarti harus ada petak yang mengubah paritas.
- **Pakai petak yang tidak pernah habis untuk menyetel.** $+1$ dan $-1$ biru memungkinkan kamu mondar-mandir sampai tepat di nilai yang diminta.
- **Jangan takut Undo.** Mencoba sebuah jalan lalu menariknya kembali tidak merugikan: tidak ada langkah yang dihitung.`,
        ),
      },
    ],
    faq: [
      {
        q: L('What is the goal of Number Maze?', 'Apa tujuan Labirin Angka?'),
        a: L(
          'Walk your number to the exit. Tiles on the way change your value, and gates and the exit only let you through when your value fits. Many exits need one exact value.',
          'Antarkan angkamu ke pintu keluar. Petak di sepanjang jalan mengubah nilaimu, dan gerbang serta pintu keluar hanya meloloskanmu bila nilaimu cocok. Banyak pintu keluar butuh satu nilai yang tepat.',
        ),
      },
      {
        q: L('What is the difference between blue and gold tiles?', 'Apa beda petak biru dan emas?'),
        a: L(
          'A blue tile never runs out: it works every time you step on it. A gold tile with a dashed border works once and then it is only floor, so the puzzle is which gold tiles to spend and in what order.',
          'Petak biru tidak pernah habis: ia bekerja setiap kali diinjak. Petak emas bergaris putus-putus bekerja sekali lalu hanya lantai, jadi teka-tekinya adalah petak emas mana yang dibelanjakan dan urutannya.',
        ),
      },
      {
        q: L('Why does a division sometimes not work?', 'Mengapa pembagian kadang tidak jalan?'),
        a: L(
          'All values in Number Maze are whole numbers. A division tile only works when your value divides evenly, so 12 ÷ 4 works and 13 ÷ 4 does not.',
          'Semua nilai di Labirin Angka adalah bilangan bulat. Petak pembagian hanya jalan bila nilaimu habis dibagi, jadi 12 ÷ 4 jalan dan 13 ÷ 4 tidak.',
        ),
      },
      {
        q: L('What if I get stuck?', 'Bagaimana kalau aku buntu?'),
        a: L(
          'Press Undo to take back steps, or Restart. Idea gives a thought about the level. Show next step points at the next move of a way out from where you are, and says so if no way is left.',
          'Tekan Undo untuk menarik langkah, atau Ulang. Ide memberi pikiran tentang level itu. Lihat langkah berikutnya menunjuk langkah berikutnya menuju pintu keluar dari tempatmu, dan memberi tahu bila tidak ada jalan lagi.',
        ),
      },
      {
        q: L('Can I play it on a phone?', 'Bisakah dimainkan di ponsel?'),
        a: L(
          'Yes. Swipe up, down, left or right anywhere on the screen, or use the buttons under the maze. On a computer you can also use the arrow keys or W A S D, Z to undo and R to restart.',
          'Bisa. Geser jari ke atas, bawah, kiri, atau kanan di mana saja di layar, atau pakai tombol di bawah labirin. Di komputer kamu juga bisa memakai tombol panah atau W A S D, Z untuk Undo dan R untuk Ulang.',
        ),
      },
      {
        q: L('Does it save my progress?', 'Apakah progresku disimpan?'),
        a: L(
          'Yes, in this browser: which levels you have solved. Nothing is sent to an account.',
          'Ya, di browser ini: level mana yang sudah selesai. Tidak ada yang dikirim ke sebuah akun.',
        ),
      },
    ],
    teaches: [
      L('Planning the order of arithmetic operations', 'Merencanakan urutan operasi hitung'),
      L('Inequalities, ranges and negative numbers', 'Pertidaksamaan, rentang, dan bilangan negatif'),
      L('Absolute value and changing the sign', 'Nilai mutlak dan mengubah tanda'),
      L('Primes, even and odd numbers, and multiples', 'Bilangan prima, genap, ganjil, dan kelipatan'),
      L('Working backward from a goal', 'Bekerja mundur dari sebuah tujuan'),
    ],
  },
  {
    id: 'nurikabe',
    slug: { en: 'nurikabe', id: 'nurikabe' },
    icon: '🏝️',
    title: L('Nurikabe: Shade the Sea Around the Islands', 'Nurikabe: Warnai Laut di Sekitar Pulau'),
    seoTitle: L('Nurikabe: a Free Logic Puzzle Game', 'Nurikabe: Game Teka-teki Logika Gratis'),
    description: L(
      'A free Nurikabe logic puzzle with 64 puzzles: five square sizes, 5×5 to 9×9, and three rectangles up to 7×11. Each number is an island of that many cells; shade the sea around them so the sea stays in one piece with no 2×2 block. Every puzzle has exactly one answer, found by reasoning alone.',
      'Teka-teki logika Nurikabe gratis dengan 64 teka-teki: lima ukuran persegi, 5×5 sampai 9×9, dan tiga persegi panjang sampai 7×11. Setiap angka adalah pulau dengan sebanyak itu petak; warnai laut di sekitarnya sehingga laut tetap satu bagian tanpa blok 2×2. Setiap teka-teki punya tepat satu jawaban, yang ditemukan dengan penalaran saja.',
    ),
    keywords: L(
      'nurikabe, nurikabe puzzle, free nurikabe online, logic puzzle game, japanese logic puzzle, islands and sea puzzle, grid logic puzzle, deduction puzzle, brain teaser, puzzle with one solution, learn logic by playing',
      'nurikabe, teka-teki nurikabe, nurikabe online gratis, game teka-teki logika, teka-teki logika jepang, teka-teki pulau dan laut, teka-teki kotak logika, teka-teki deduksi, asah otak, teka-teki dengan satu jawaban, belajar logika sambil bermain',
    ),
    tagline: L('Shade the sea so every number is an island of that size.', 'Warnai laut sehingga setiap angka menjadi pulau seukuran itu.'),
    answer: L(
      '**Nurikabe is a logic puzzle on a grid: each number is an island of that many cells, and you shade all the other cells as sea so that the sea is one connected piece and has no 2×2 block.** Every puzzle here has exactly one answer, and you can always reach it by reasoning, without guessing. There are 64 puzzles in eight sizes, five square and three rectangular, and you play with a tap, a drag or the keyboard.',
      '**Nurikabe adalah teka-teki logika di atas kotak: setiap angka adalah pulau dengan sebanyak itu petak, dan kamu mewarnai semua petak lain sebagai laut sehingga laut menjadi satu bagian yang tersambung dan tidak punya blok 2×2.** Setiap teka-teki di sini punya tepat satu jawaban, dan kamu selalu bisa mencapainya dengan penalaran, tanpa menebak. Ada 64 teka-teki dalam delapan ukuran, lima persegi dan tiga persegi panjang, dan kamu bermain dengan ketukan, geseran, atau keyboard.',
    ),
    published: '2026-11-20',
    updated: '2026-11-30',
    sections: [
      {
        id: 'how-to-play',
        heading: L('How do you play Nurikabe?', 'Bagaimana cara memainkan Nurikabe?'),
        text: L(
          `1. Pick a puzzle. Some cells hold a number; the others are empty.
2. **Press an empty cell** to shade it as **sea**. Press it again to put a **dot** on it (a dot says "this one is land"), and once more to clear it. You can also **drag** across cells to mark several at once.
3. With the keyboard, move with the **arrow keys** (or W A S D) and press **Space** or **Enter** to change the cell. **B** shades, **.** puts a dot, **C** clears.
4. Keep going until every rule below is kept. The game notices by itself and shows **Solved!**
5. **Undo** (Z) takes back a move, **Restart** (R) clears the grid, **Check** tells you which rule is broken (if any), and **Hint** (H) points at a cell: first a mark that is not right, otherwise a cell that the rules decide.

A ring around cells means they break a rule: a 2×2 block of sea, an island with too many cells, or two numbers in one island. The cells you have not marked count as land when the game decides whether you are done, so dots are only there to help you think.

**Time and records.** The board stays covered until you press **Start**, and the clock starts then. **Pause** (P) stops the clock and covers the board again until you press **Resume**; the clock also stops while the page is hidden. Your fastest time for each puzzle is shown on its button. A puzzle solved with **Hint** counts as solved, but that time is not a record. **Restart** clears the board while the clock goes on; **Play it again** after solving starts a new clock.`,
          `1. Pilih sebuah teka-teki. Beberapa petak berisi angka; yang lain kosong.
2. **Tekan petak kosong** untuk mewarnainya sebagai **laut**. Tekan lagi untuk memberi **titik** (titik berarti "petak ini daratan"), dan sekali lagi untuk menghapusnya. Kamu juga bisa **menggeser** melintasi petak untuk menandai beberapa sekaligus.
3. Dengan keyboard, berpindah dengan **tombol panah** (atau W A S D) dan tekan **Spasi** atau **Enter** untuk mengubah petak. **B** mewarnai, **.** memberi titik, **C** menghapus.
4. Teruskan sampai semua aturan di bawah terpenuhi. Game menyadarinya sendiri dan menampilkan **Selesai!**
5. **Undo** (Z) menarik satu langkah, **Ulang** (R) mengosongkan kotak, **Periksa** memberi tahu aturan mana yang dilanggar (kalau ada), dan **Petunjuk** (H) menunjuk sebuah petak: pertama tanda yang belum benar, kalau tidak ada maka petak yang ditentukan oleh aturan.

Lingkaran di sekeliling petak berarti petak-petak itu melanggar aturan: blok laut 2×2, pulau dengan terlalu banyak petak, atau dua angka dalam satu pulau. Petak yang belum kamu tandai dianggap daratan saat game memutuskan kamu sudah selesai, jadi titik hanya membantumu berpikir.

**Waktu dan rekor.** Papan tertutup sampai kamu menekan **Mulai**, dan jam berjalan sejak saat itu. **Jeda** (P) menghentikan jam dan menutup papan lagi sampai kamu menekan **Lanjut**; jam juga berhenti saat halaman tidak terlihat. Waktu tercepatmu untuk tiap teka-teki tampil di tombolnya. Teka-teki yang diselesaikan dengan **Petunjuk** tetap dianggap selesai, tetapi waktunya tidak menjadi rekor. **Ulang** mengosongkan kotak sementara jam tetap berjalan; **Main lagi** setelah selesai memulai jam baru.`,
        ),
      },
      {
        id: 'the-rules',
        heading: L('What are the rules of Nurikabe?', 'Apa aturan Nurikabe?'),
        text: L(
          `| Rule | What it means |
|---|---|
| Every number is an island | the cells that are not sea and touch along an edge form an island; it holds **exactly one** number, and has **exactly that many cells** |
| The sea is one piece | all the sea cells are joined, cell to cell along edges (touching only at a corner does not count) |
| No pools | no 2×2 block of the grid is all sea |
| Islands do not touch | two islands never share an edge; sea always lies between them |

Only the cells that touch along an edge count as neighbors, never the ones that touch at a corner. A good Nurikabe puzzle has **exactly one answer**, and every puzzle in this game was checked by two different solvers to be so: you never have to guess, there is always a cell that the rules force.`,
          `| Aturan | Artinya |
|---|---|
| Setiap angka adalah pulau | petak yang bukan laut dan bersisian membentuk sebuah pulau; di dalamnya ada **tepat satu** angka, dan petaknya **tepat sebanyak angka itu** |
| Laut satu bagian | semua petak laut tersambung, petak ke petak lewat sisinya (yang bersentuhan hanya di sudut tidak dihitung) |
| Tidak ada kolam | tidak ada blok 2×2 di kotak yang semuanya laut |
| Pulau tidak bersentuhan | dua pulau tidak pernah berbagi sisi; di antaranya selalu ada laut |

Hanya petak yang bersisian yang dihitung bertetangga, tidak pernah yang bersentuhan di sudut. Teka-teki Nurikabe yang baik punya **tepat satu jawaban**, dan setiap teka-teki di game ini sudah diperiksa oleh dua solver berbeda bahwa memang begitu: kamu tidak perlu menebak, selalu ada petak yang dipaksa oleh aturan.`,
        ),
      },
      {
        id: 'how-to-solve',
        heading: L('How do you solve a Nurikabe puzzle?', 'Bagaimana cara menyelesaikan teka-teki Nurikabe?'),
        text: L(
          `- **A 1 is alone.** All four cells around a 1 are sea.
- **A cell between two numbers is sea.** If a cell touches two different islands, it cannot be land: it would join them.
- **A finished island is walled in.** When an island already has as many cells as its number, shade every cell around it.
- **Far away means sea.** A cell that no number can reach (the island would need more cells than its number allows) must be sea.
- **No pools.** If three cells of a 2×2 block are sea, the fourth is land, and it has to belong to some island.
- **The sea cannot be cut.** If shading a cell would split the sea in two, that cell is land, and if the only way to join two sea cells runs through one cell, that cell is sea.
- **An island with one way out grows that way.** If an island is too small and has one open cell next to it, that cell is land.

Work with the biggest numbers last, and look for places where two rules together leave only one choice. When you are stuck, press **Hint**: it never fills a cell for you, it only points at one.`,
          `- **Angka 1 sendirian.** Keempat petak di sekeliling angka 1 adalah laut.
- **Petak di antara dua angka adalah laut.** Kalau sebuah petak bersisian dengan dua pulau berbeda, ia tidak boleh daratan: ia akan menggabungkan keduanya.
- **Pulau yang selesai dikelilingi laut.** Bila sebuah pulau sudah punya petak sebanyak angkanya, warnai semua petak di sekelilingnya.
- **Yang jauh adalah laut.** Petak yang tidak terjangkau angka mana pun (pulaunya akan butuh petak lebih banyak daripada angkanya) pasti laut.
- **Tidak ada kolam.** Bila tiga petak dari blok 2×2 adalah laut, petak keempat adalah daratan, dan ia harus termasuk ke sebuah pulau.
- **Laut tidak boleh terpotong.** Bila mewarnai sebuah petak akan membelah laut menjadi dua, petak itu daratan, dan bila satu-satunya cara menyambung dua petak laut lewat satu petak, petak itu laut.
- **Pulau dengan satu jalan keluar tumbuh ke sana.** Bila sebuah pulau masih terlalu kecil dan hanya ada satu petak kosong di sebelahnya, petak itu daratan.

Kerjakan angka terbesar paling akhir, dan cari tempat di mana dua aturan bersama hanya menyisakan satu pilihan. Bila buntu, tekan **Petunjuk**: ia tidak pernah mengisi petak untukmu, hanya menunjuknya.`,
        ),
      },
      {
        id: 'sizes',
        heading: L('How big are the puzzles?', 'Seberapa besar teka-tekinya?'),
        text: L(
          `| Size | Puzzles | What it is like |
|---|---|---|
| 5×5 Tiny | 8 | learn the rules; a few cells settle the rest |
| 6×6 Small | 8 | islands begin to compete for room |
| 7×7 Medium | 8 | the sea has to stay in one piece |
| 8×8 Large | 8 | long chains of reasoning |
| 9×9 Huge | 8 | the big ones |
| 5×7 or 7×5, small rectangle | 8 | upright on a phone, on its side on a computer |
| 6×9 or 9×6, medium rectangle | 8 | more room for the sea to be cut |
| 7×11 or 11×7, large rectangle | 8 | the longest grids |

The three rectangles stand upright on a narrow screen such as a phone held upright (5 columns and 7 rows for the small one), and lie on their side on a wider one such as a computer or a tablet (7 columns and 5 rows). It is the same puzzle turned over its diagonal, so turning the phone or resizing the window keeps your marks.

Inside each size the puzzles climb: the first needs only the simplest rules, the last needs several rules working together. All sizes are open from the start. A puzzle is solved or not, and your fastest time for it is kept; your moves and your mistakes are not counted.`,
          `| Ukuran | Teka-teki | Rasanya |
|---|---|---|
| 5×5 Mungil | 8 | belajar aturannya; beberapa petak menentukan sisanya |
| 6×6 Kecil | 8 | pulau-pulau mulai berebut tempat |
| 7×7 Sedang | 8 | laut harus tetap satu bagian |
| 8×8 Besar | 8 | rantai penalaran yang panjang |
| 9×9 Raksasa | 8 | yang besar |
| 5×7 atau 7×5, persegi panjang kecil | 8 | tegak di HP, melebar di komputer |
| 6×9 atau 9×6, persegi panjang sedang | 8 | lebih banyak tempat laut bisa terpotong |
| 7×11 atau 11×7, persegi panjang besar | 8 | kotak yang paling panjang |

Tiga persegi panjang berdiri tegak di layar sempit, misalnya HP yang dipegang tegak (5 kolom dan 7 baris untuk yang kecil), dan rebah melebar di layar yang lebih lebar, misalnya komputer atau tablet (7 kolom dan 5 baris). Teka-tekinya sama, hanya dibalik pada diagonalnya, jadi memutar HP atau mengubah ukuran jendela tidak menghapus tandamu.

Di dalam tiap ukuran teka-tekinya menanjak: yang pertama hanya butuh aturan paling sederhana, yang terakhir butuh beberapa aturan bekerja bersama. Semua ukuran terbuka sejak awal. Sebuah teka-teki selesai atau belum, dan waktu tercepatmu dicatat; langkah dan kesalahanmu tidak dihitung.`,
        ),
      },
    ],
    faq: [
      {
        q: L('What is Nurikabe?', 'Apa itu Nurikabe?'),
        a: L(
          'Nurikabe is a logic puzzle that began in Japan, and its name means "painted wall". Numbers on a grid are islands, and you paint the rest as a wall of sea around them, following three rules about size, connection and 2×2 blocks.',
          'Nurikabe adalah teka-teki logika yang berawal di Jepang, dan namanya berarti "dinding yang dicat". Angka-angka di kotak adalah pulau, dan kamu mengecat sisanya sebagai dinding laut di sekeliling mereka, mengikuti tiga aturan tentang ukuran, sambungan, dan blok 2×2.',
        ),
      },
      {
        q: L('Do I have to guess?', 'Apakah aku harus menebak?'),
        a: L(
          'No. Every puzzle has exactly one answer and can be solved by reasoning. A solver written for this game checked that each puzzle has one answer, and a second, different solver checked it again.',
          'Tidak. Setiap teka-teki punya tepat satu jawaban dan bisa diselesaikan dengan penalaran. Sebuah solver yang ditulis untuk game ini memeriksa bahwa tiap teka-teki punya satu jawaban, dan solver kedua yang berbeda memeriksanya lagi.',
        ),
      },
      {
        q: L('What do the dots mean?', 'Apa arti titik-titik itu?'),
        a: L(
          'A dot says "this cell is land". It changes nothing for the rules: the cells you leave empty are counted as land when the game decides if you are done. Dots only help you remember what you have worked out.',
          'Titik berarti "petak ini daratan". Ia tidak mengubah apa pun bagi aturan: petak yang kamu biarkan kosong dihitung sebagai daratan saat game memutuskan kamu sudah selesai. Titik hanya membantumu mengingat apa yang sudah kamu simpulkan.',
        ),
      },
      {
        q: L('What do Check and Hint do?', 'Apa fungsi Periksa dan Petunjuk?'),
        a: L(
          'Check says which rule is broken right now, without telling you where the answer is. Hint points at one cell: first a mark of yours that is not right, then a cell that the rules decide, so you still have to work out what goes in it.',
          'Periksa memberi tahu aturan mana yang sedang dilanggar, tanpa memberi tahu di mana jawabannya. Petunjuk menunjuk satu petak: pertama tanda milikmu yang belum benar, lalu petak yang ditentukan oleh aturan, sehingga kamu tetap harus mencari apa isinya.',
        ),
      },
      {
        q: L('Can I play it on a phone?', 'Bisakah dimainkan di ponsel?'),
        a: L(
          'Yes. Tap a cell to shade it and drag across cells to mark several. The rectangle puzzles stand upright there. On a computer you can also use the arrow keys, Space, Z to undo, R to restart and H for a hint.',
          'Bisa. Ketuk sebuah petak untuk mewarnainya dan geser melintasi petak untuk menandai beberapa sekaligus. Teka-teki persegi panjang tampil tegak di sana. Di komputer kamu juga bisa memakai tombol panah, Spasi, Z untuk Undo, R untuk Ulang, dan H untuk petunjuk.',
        ),
      },
      {
        q: L('Does it save my progress?', 'Apakah progresku disimpan?'),
        a: L(
          'Yes. Solved puzzles and fastest times are kept in this browser. If you sign in, they are kept in your account too, so you find them on another device; what you solved before signing in is added to the account. The fastest times also appear, with the name of the account, on the leaderboard that signed-in users see.',
          'Ya. Teka-teki yang selesai dan waktu tercepat disimpan di browser ini. Kalau kamu masuk, semuanya juga disimpan di akunmu, jadi bisa dibuka di perangkat lain; yang kamu selesaikan sebelum masuk ikut ditambahkan ke akun. Waktu tercepat juga tampil, beserta nama akunnya, di papan peringkat yang dilihat pengguna yang sudah masuk.',
        ),
      },
    ],
    teaches: [
      L('Logical deduction without guessing', 'Deduksi logis tanpa menebak'),
      L('Reasoning about connected regions', 'Bernalar tentang daerah yang tersambung'),
      L('Counting cells and spatial reasoning', 'Menghitung petak dan penalaran ruang'),
      L('Combining several rules to find one forced move', 'Menggabungkan beberapa aturan untuk menemukan satu langkah yang dipaksa'),
    ],
  },
  {
    id: 'hashi',
    slug: { en: 'hashi', id: 'hashi' },
    icon: '🌉',
    title: L('Hashi: Connect the Islands with Bridges', 'Hashi: Hubungkan Pulau dengan Jembatan'),
    seoTitle: L('Hashi (Bridges): a Free Logic Puzzle Game', 'Hashi (Jembatan): Game Teka-teki Logika Gratis'),
    description: L(
      'A free Hashi (Hashiwokakero, bridges) logic puzzle with 64 puzzles: five square sizes, 5×5 to 13×13, and three rectangles up to 11×16. Each number says how many bridges end at its island; join all the islands into one network without crossing bridges. Every puzzle has exactly one answer, found by reasoning alone.',
      'Teka-teki logika Hashi (Hashiwokakero, jembatan) gratis dengan 64 teka-teki: lima ukuran persegi, 5×5 sampai 13×13, dan tiga persegi panjang sampai 11×16. Setiap angka menyatakan berapa jembatan yang berujung di pulaunya; sambungkan semua pulau menjadi satu jaringan tanpa jembatan yang bersilang. Setiap teka-teki punya tepat satu jawaban, yang ditemukan dengan penalaran saja.',
    ),
    keywords: L(
      'hashi, hashiwokakero, bridges puzzle, hashi puzzle online, free hashi game, logic puzzle game, japanese logic puzzle, connect the islands, deduction puzzle, brain teaser, puzzle with one solution, learn logic by playing',
      'hashi, hashiwokakero, teka-teki jembatan, hashi online gratis, game hashi, game teka-teki logika, teka-teki logika jepang, hubungkan pulau, teka-teki deduksi, asah otak, teka-teki dengan satu jawaban, belajar logika sambil bermain',
    ),
    tagline: L('Join the islands with bridges so every number is met.', 'Sambungkan pulau dengan jembatan sehingga setiap angka terpenuhi.'),
    answer: L(
      '**Hashi is a logic puzzle on a map of islands: each number says how many bridges end at that island, and you build bridges along rows and columns, at most two between a pair of islands and never crossing, until all the islands are one connected network.** Every puzzle here has exactly one answer, and you can always reach it by reasoning, without guessing. There are 64 puzzles in eight sizes, five square and three rectangular, and you play with a tap or the keyboard.',
      '**Hashi adalah teka-teki logika di atas peta pulau: setiap angka menyatakan berapa jembatan yang berujung di pulau itu, dan kamu membangun jembatan sepanjang baris dan kolom, paling banyak dua di antara sepasang pulau dan tidak pernah bersilang, sampai semua pulau menjadi satu jaringan yang tersambung.** Setiap teka-teki di sini punya tepat satu jawaban, dan kamu selalu bisa mencapainya dengan penalaran, tanpa menebak. Ada 64 teka-teki dalam delapan ukuran, lima persegi dan tiga persegi panjang, dan kamu bermain dengan ketukan atau keyboard.',
    ),
    published: '2026-11-23',
    updated: '2026-11-30',
    sections: [
      {
        id: 'how-to-play',
        heading: L('How do you play Hashi?', 'Bagaimana cara memainkan Hashi?'),
        text: L(
          `1. Pick a puzzle. The circles are islands, and the number in each is how many bridges must end there.
2. **Press the space between two islands** that see each other along a row or a column: once builds a **single bridge**, twice a **double bridge**, a third time takes it away. You can also press one island and then the other.
3. With the keyboard, the **arrow keys** move to the next island, **Space** picks an island (a second Space on another island in line with it builds the bridge), and **Shift with an arrow** builds a bridge from the island you are on in that direction.
4. Keep going until every rule below is kept. The game notices by itself and shows **Solved!**
5. **Undo** (Z) takes back a move, **Restart** (R) removes all the bridges, **Check** tells you which rule is broken (if any), and **Hint** (H) points at a place for a bridge: first a bridge that is not right, otherwise a bridge that the rules decide.

An island is drawn filled when it has all its bridges. A ring around an island means a rule is broken: it has too many bridges, or it belongs to a group that is complete but cut off from the others.

**Time and records.** The board stays covered until you press **Start**, and the clock starts then. **Pause** (P) stops the clock and covers the board again until you press **Resume**; the clock also stops while the page is hidden. Your fastest time for each puzzle is shown on its button. A puzzle solved with **Hint** counts as solved, but that time is not a record. **Restart** clears the board while the clock goes on; **Play it again** after solving starts a new clock.`,
          `1. Pilih sebuah teka-teki. Lingkaran adalah pulau, dan angka di dalamnya adalah berapa jembatan yang harus berujung di sana.
2. **Tekan ruang di antara dua pulau** yang saling melihat sepanjang baris atau kolom: sekali membangun **jembatan tunggal**, dua kali **jembatan ganda**, tiga kali menghapusnya. Kamu juga bisa menekan sebuah pulau lalu pulau yang lain.
3. Dengan keyboard, **tombol panah** berpindah ke pulau berikutnya, **Spasi** memilih sebuah pulau (Spasi kedua di pulau lain yang sebaris membangun jembatannya), dan **Shift dengan panah** membangun jembatan dari pulau tempatmu berada ke arah itu.
4. Teruskan sampai semua aturan di bawah terpenuhi. Game menyadarinya sendiri dan menampilkan **Selesai!**
5. **Undo** (Z) menarik satu langkah, **Ulang** (R) menghapus semua jembatan, **Periksa** memberi tahu aturan mana yang dilanggar (kalau ada), dan **Petunjuk** (H) menunjuk tempat sebuah jembatan: pertama jembatan yang belum benar, kalau tidak ada maka jembatan yang ditentukan oleh aturan.

Pulau digambar terisi bila sudah punya semua jembatannya. Lingkaran merah di sekeliling pulau berarti aturan dilanggar: jembatannya kebanyakan, atau ia termasuk kelompok yang sudah lengkap tetapi terpisah dari yang lain.

**Waktu dan rekor.** Papan tertutup sampai kamu menekan **Mulai**, dan jam berjalan sejak saat itu. **Jeda** (P) menghentikan jam dan menutup papan lagi sampai kamu menekan **Lanjut**; jam juga berhenti saat halaman tidak terlihat. Waktu tercepatmu untuk tiap teka-teki tampil di tombolnya. Teka-teki yang diselesaikan dengan **Petunjuk** tetap dianggap selesai, tetapi waktunya tidak menjadi rekor. **Ulang** mengosongkan kotak sementara jam tetap berjalan; **Main lagi** setelah selesai memulai jam baru.`,
        ),
      },
      {
        id: 'the-rules',
        heading: L('What are the rules of Hashi?', 'Apa aturan Hashi?'),
        text: L(
          `| Rule | What it means |
|---|---|
| The number is the count | an island with a 3 has **exactly three bridges** ending at it, a double bridge counting as two |
| At most two | between two islands there is no bridge, a single one, or a double one, never more |
| Straight and clear | a bridge runs along a row or a column, never turns, and never passes over another island |
| No crossing | two bridges never cross each other |
| One network | from any island you can reach every other island by walking over bridges |

A good Hashi puzzle has **exactly one answer**, and every puzzle in this game was checked by two different solvers to be so: you never have to guess, there is always a bridge that the rules force.`,
          `| Aturan | Artinya |
|---|---|
| Angka adalah jumlahnya | pulau dengan angka 3 punya **tepat tiga jembatan** yang berujung di sana, dan jembatan ganda dihitung dua |
| Paling banyak dua | di antara dua pulau tidak ada jembatan, satu jembatan tunggal, atau satu jembatan ganda, tidak pernah lebih |
| Lurus dan bebas | jembatan berjalan sepanjang baris atau kolom, tidak pernah berbelok, dan tidak pernah melewati pulau lain |
| Tidak bersilang | dua jembatan tidak pernah bersilang |
| Satu jaringan | dari pulau mana pun kamu bisa mencapai semua pulau lain dengan berjalan di atas jembatan |

Teka-teki Hashi yang baik punya **tepat satu jawaban**, dan setiap teka-teki di game ini sudah diperiksa oleh dua solver berbeda bahwa memang begitu: kamu tidak perlu menebak, selalu ada jembatan yang dipaksa oleh aturan.`,
        ),
      },
      {
        id: 'how-to-solve',
        heading: L('How do you solve a Hashi puzzle?', 'Bagaimana cara menyelesaikan teka-teki Hashi?'),
        text: L(
          `- **Count the neighbors.** An island can only have bridges toward the islands it sees (at most four). If its number is twice the count of those neighbors, every bridge is double: a 4 in a corner, a 6 on an edge with three neighbors, an 8 in the middle.
- **More than the rest can take.** If an island's number is more than twice the count of its neighbors minus one, every neighbor gets at least one bridge: leave one neighbor out and the others can take at most two bridges each, which is not enough. Examples: a 3 with two neighbors, a 5 with three.
- **A 1 has one bridge.** Once it is built, the island is full and nothing else can end there.
- **Full islands close doors.** When an island has all its bridges, the places toward it are shut, and bridges that would cross a finished bridge are impossible.
- **Do not close a group.** Two islands that are both full with a bridge between them, with nothing else joined to them, would make a closed pair: if there are more islands, that bridge is wrong. Two 1s side by side can never be joined to each other.
- **Count what is left.** An island that needs two more bridges and has one open neighbor must send a double bridge there.

Work from the corners and edges first, and when you are stuck, look for an island whose number leaves only one choice. If you are still stuck, press **Hint**: it never builds a bridge for you, it only points at a place.`,
          `- **Hitung tetangganya.** Sebuah pulau hanya bisa punya jembatan ke pulau yang ia lihat (paling banyak empat). Bila angkanya dua kali jumlah tetangga itu, semua jembatannya ganda: angka 4 di sudut, angka 6 di tepi dengan tiga tetangga, angka 8 di tengah.
- **Lebih dari yang bisa ditampung sisanya.** Bila angka sebuah pulau lebih dari dua kali jumlah tetangganya dikurangi satu, setiap tetangga mendapat setidaknya satu jembatan: kalau satu tetangga dilewati, tetangga lainnya paling banyak menampung dua jembatan masing-masing, dan itu tidak cukup. Contoh: angka 3 dengan dua tetangga, angka 5 dengan tiga.
- **Angka 1 punya satu jembatan.** Begitu dibangun, pulau itu penuh dan tidak ada lagi yang bisa berujung di sana.
- **Pulau penuh menutup pintu.** Bila sebuah pulau punya semua jembatannya, tempat-tempat menuju ke sana tertutup, dan jembatan yang akan bersilang dengan jembatan yang sudah jadi tidak mungkin.
- **Jangan menutup sebuah kelompok.** Dua pulau yang sama-sama penuh dengan satu jembatan di antaranya, tanpa ada yang lain tersambung, akan menjadi pasangan tertutup: bila masih ada pulau lain, jembatan itu salah. Dua angka 1 yang bersebelahan tidak pernah bisa disambung satu sama lain.
- **Hitung sisanya.** Pulau yang butuh dua jembatan lagi dan hanya punya satu tetangga terbuka harus mengirim jembatan ganda ke sana.

Kerjakan dari sudut dan tepi dulu, dan bila buntu, cari pulau yang angkanya hanya menyisakan satu pilihan. Bila masih buntu, tekan **Petunjuk**: ia tidak pernah membangun jembatan untukmu, hanya menunjuk sebuah tempat.`,
        ),
      },
      {
        id: 'sizes',
        heading: L('How big are the puzzles?', 'Seberapa besar teka-tekinya?'),
        text: L(
          `| Size | Puzzles | What it is like |
|---|---|---|
| 5×5 Tiny | 8 | learn the rules on a small map |
| 7×7 Small | 8 | bridges start to get in each other's way |
| 9×9 Medium | 8 | every island must join the network |
| 11×11 Large | 8 | long chains of reasoning |
| 13×13 Huge | 8 | the big ones |
| 7×10 or 10×7, small rectangle | 8 | upright on a phone, on its side on a computer |
| 9×13 or 13×9, medium rectangle | 8 | a longer map, longer chains |
| 11×16 or 16×11, large rectangle | 8 | the widest maps |

The three rectangles stand upright on a narrow screen such as a phone held upright (7 columns and 10 rows for the small one), and lie on their side on a wider one such as a computer or a tablet (10 columns and 7 rows). It is the same puzzle turned over its diagonal, so turning the phone or resizing the window keeps your bridges.

Inside each size the puzzles climb: the first needs only the simplest rules, the last needs several rules working together. All sizes are open from the start. A puzzle is solved or not, and your fastest time for it is kept; your moves and your mistakes are not counted.`,
          `| Ukuran | Teka-teki | Rasanya |
|---|---|---|
| 5×5 Mungil | 8 | belajar aturan di peta kecil |
| 7×7 Kecil | 8 | jembatan mulai saling menghalangi |
| 9×9 Sedang | 8 | setiap pulau harus tersambung ke jaringan |
| 11×11 Besar | 8 | rantai penalaran yang panjang |
| 13×13 Raksasa | 8 | yang besar |
| 7×10 atau 10×7, persegi panjang kecil | 8 | tegak di HP, melebar di komputer |
| 9×13 atau 13×9, persegi panjang sedang | 8 | peta lebih panjang, rantai lebih panjang |
| 11×16 atau 16×11, persegi panjang besar | 8 | peta yang paling luas |

Tiga persegi panjang berdiri tegak di layar sempit, misalnya HP yang dipegang tegak (7 kolom dan 10 baris untuk yang kecil), dan rebah melebar di layar yang lebih lebar, misalnya komputer atau tablet (10 kolom dan 7 baris). Teka-tekinya sama, hanya dibalik pada diagonalnya, jadi memutar HP atau mengubah ukuran jendela tidak menghapus jembatanmu.

Di dalam tiap ukuran teka-tekinya menanjak: yang pertama hanya butuh aturan paling sederhana, yang terakhir butuh beberapa aturan bekerja bersama. Semua ukuran terbuka sejak awal. Sebuah teka-teki selesai atau belum, dan waktu tercepatmu dicatat; langkah dan kesalahanmu tidak dihitung.`,
        ),
      },
    ],
    faq: [
      {
        q: L('What is Hashi?', 'Apa itu Hashi?'),
        a: L(
          'Hashi is short for Hashiwokakero, a logic puzzle from Japan whose name means roughly "build bridges". Numbers in circles are islands, and you join them with bridges following the rules about counts, crossings and one connected network.',
          'Hashi adalah singkatan dari Hashiwokakero, teka-teki logika dari Jepang yang namanya kurang lebih berarti "bangunlah jembatan". Angka di dalam lingkaran adalah pulau, dan kamu menyambungnya dengan jembatan mengikuti aturan tentang jumlah, persilangan, dan satu jaringan yang tersambung.',
        ),
      },
      {
        q: L('Do I have to guess?', 'Apakah aku harus menebak?'),
        a: L(
          'No. Every puzzle has exactly one answer and can be solved by reasoning. A solver written for this game checked that each puzzle has one answer, and a second, different solver checked it again.',
          'Tidak. Setiap teka-teki punya tepat satu jawaban dan bisa diselesaikan dengan penalaran. Sebuah solver yang ditulis untuk game ini memeriksa bahwa tiap teka-teki punya satu jawaban, dan solver kedua yang berbeda memeriksanya lagi.',
        ),
      },
      {
        q: L('How do I build a double bridge?', 'Bagaimana membangun jembatan ganda?'),
        a: L(
          'Press the space between the two islands twice. The first press builds a single bridge, the second makes it double, and a third press removes it.',
          'Tekan ruang di antara kedua pulau dua kali. Tekanan pertama membangun jembatan tunggal, yang kedua membuatnya ganda, dan tekanan ketiga menghapusnya.',
        ),
      },
      {
        q: L('What do Check and Hint do?', 'Apa fungsi Periksa dan Petunjuk?'),
        a: L(
          'Check says which rule is broken right now, without telling you where the answer is. Hint points at one place for a bridge: first a bridge of yours that is not right, then a bridge that the rules decide, so you still have to work out how many bridges go there.',
          'Periksa memberi tahu aturan mana yang sedang dilanggar, tanpa memberi tahu di mana jawabannya. Petunjuk menunjuk satu tempat jembatan: pertama jembatan milikmu yang belum benar, lalu jembatan yang ditentukan oleh aturan, sehingga kamu tetap harus mencari berapa jembatan yang ada di sana.',
        ),
      },
      {
        q: L('Can I play it on a phone?', 'Bisakah dimainkan di ponsel?'),
        a: L(
          'Yes. Tap the space between two islands to build a bridge. The rectangle puzzles stand upright there. On a computer you can also use the arrow keys, Space, Shift with an arrow, Z to undo, R to restart and H for a hint.',
          'Bisa. Ketuk ruang di antara dua pulau untuk membangun jembatan. Teka-teki persegi panjang tampil tegak di sana. Di komputer kamu juga bisa memakai tombol panah, Spasi, Shift dengan panah, Z untuk Undo, R untuk Ulang, dan H untuk petunjuk.',
        ),
      },
      {
        q: L('Does it save my progress?', 'Apakah progresku disimpan?'),
        a: L(
          'Yes. Solved puzzles and fastest times are kept in this browser. If you sign in, they are kept in your account too, so you find them on another device; what you solved before signing in is added to the account. The fastest times also appear, with the name of the account, on the leaderboard that signed-in users see.',
          'Ya. Teka-teki yang selesai dan waktu tercepat disimpan di browser ini. Kalau kamu masuk, semuanya juga disimpan di akunmu, jadi bisa dibuka di perangkat lain; yang kamu selesaikan sebelum masuk ikut ditambahkan ke akun. Waktu tercepat juga tampil, beserta nama akunnya, di papan peringkat yang dilihat pengguna yang sudah masuk.',
        ),
      },
    ],
    teaches: [
      L('Logical deduction without guessing', 'Deduksi logis tanpa menebak'),
      L('Counting and satisfying several constraints at once', 'Menghitung dan memenuhi beberapa syarat sekaligus'),
      L('Reasoning about connected networks', 'Bernalar tentang jaringan yang tersambung'),
      L('Spatial reasoning on a grid', 'Penalaran ruang pada kotak'),
    ],
  },
  {
    id: 'tic-tac-logic',
    slug: { en: 'tic-tac-logic', id: 'tic-tac-logic' },
    icon: '❌',
    title: L('Tic-Tac-Logic: Fill the Grid with X and O', 'Tic-Tac-Logic: Isi Kotak dengan X dan O'),
    seoTitle: L('Tic-Tac-Logic: a Free X and O Logic Puzzle', 'Tic-Tac-Logic: Teka-teki Logika X dan O Gratis'),
    description: L(
      'A free Tic-Tac-Logic puzzle with 64 puzzles: five square sizes, 4×4 to 12×12, and three rectangles up to 10×14. Fill the grid with X and O so that no three of a kind sit in a row, every row and column has as many X as O, and no two rows or columns are the same. Every puzzle has exactly one answer, found by reasoning alone.',
      'Teka-teki Tic-Tac-Logic gratis dengan 64 teka-teki: lima ukuran persegi, 4×4 sampai 12×12, dan tiga persegi panjang sampai 10×14. Isi kotak dengan X dan O sehingga tidak ada tiga yang sama berurutan, setiap baris dan kolom punya X dan O sama banyak, dan tidak ada dua baris atau kolom yang sama. Setiap teka-teki punya tepat satu jawaban, yang ditemukan dengan penalaran saja.',
    ),
    keywords: L(
      'tic-tac-logic, tic tac logic puzzle, x and o puzzle, binary puzzle, takuzu, binairo, logic puzzle game, free logic puzzle online, deduction puzzle, brain teaser, puzzle with one solution, learn logic by playing',
      'tic-tac-logic, teka-teki tic tac logic, teka-teki x dan o, teka-teki biner, takuzu, binairo, game teka-teki logika, teka-teki logika online gratis, teka-teki deduksi, asah otak, teka-teki dengan satu jawaban, belajar logika sambil bermain',
    ),
    tagline: L('Fill the grid with X and O without three in a row.', 'Isi kotak dengan X dan O tanpa tiga berurutan.'),
    answer: L(
      '**Tic-Tac-Logic is a logic puzzle on a grid: some X and O are given, and you fill every other cell with X or O so that no three of a kind are next to each other, every row and column has as many X as O, and no two rows or two columns are the same.** Every puzzle here has exactly one answer, and you can always reach it by reasoning, without guessing. There are 64 puzzles in eight sizes, five square and three rectangular, and you play with a tap, a drag or the keyboard.',
      '**Tic-Tac-Logic adalah teka-teki logika di atas kotak: beberapa X dan O sudah diberikan, dan kamu mengisi setiap petak lain dengan X atau O sehingga tidak ada tiga yang sama berdampingan, setiap baris dan kolom punya X dan O sama banyak, dan tidak ada dua baris atau dua kolom yang sama.** Setiap teka-teki di sini punya tepat satu jawaban, dan kamu selalu bisa mencapainya dengan penalaran, tanpa menebak. Ada 64 teka-teki dalam delapan ukuran, lima persegi dan tiga persegi panjang, dan kamu bermain dengan ketukan, geseran, atau keyboard.',
    ),
    published: '2026-11-23',
    updated: '2026-11-30',
    sections: [
      {
        id: 'how-to-play',
        heading: L('How do you play Tic-Tac-Logic?', 'Bagaimana cara memainkan Tic-Tac-Logic?'),
        text: L(
          `1. Pick a puzzle. Some cells already hold an X or an O, in a lighter box; they cannot be changed.
2. **Press an empty cell** to put an **X**. Press it again for an **O**, and once more to clear it. You can also **drag** across cells to mark several at once.
3. With the keyboard, move with the **arrow keys** and press **Space** or **Enter** to change the cell. **X** and **O** put that symbol, **C** clears.
4. Keep going until every cell is filled and every rule below is kept. The game notices by itself and shows **Solved!**
5. **Undo** (Z) takes back a move, **Restart** (R) clears your marks, **Check** tells you which rule is broken (if any), and **Hint** (H) points at a cell: first a mark that is not right, otherwise a cell that the rules decide.

A ring around cells means they break a rule: three of a kind in a row, more than half of a row or column with one symbol, or two rows (or columns) that are the same.

Above each column and left of each row stand two numbers: how many **X** (the upper one) and how many **O** (the lower one) are there now. A number gets a colored background when it reaches half of the line, so no more of that symbol fits, and a ring when it is more than half.

**Time and records.** The board stays covered until you press **Start**, and the clock starts then. **Pause** (P) stops the clock and covers the board again until you press **Resume**; the clock also stops while the page is hidden. Your fastest time for each puzzle is shown on its button. A puzzle solved with **Hint** counts as solved, but that time is not a record. **Restart** clears the board while the clock goes on; **Play it again** after solving starts a new clock.`,
          `1. Pilih sebuah teka-teki. Beberapa petak sudah berisi X atau O, dalam kotak yang lebih terang; petak itu tidak bisa diubah.
2. **Tekan petak kosong** untuk menaruh **X**. Tekan lagi untuk **O**, dan sekali lagi untuk menghapusnya. Kamu juga bisa **menggeser** melintasi petak untuk menandai beberapa sekaligus.
3. Dengan keyboard, berpindah dengan **tombol panah** dan tekan **Spasi** atau **Enter** untuk mengubah petak. **X** dan **O** menaruh simbol itu, **C** menghapus.
4. Teruskan sampai setiap petak terisi dan semua aturan di bawah terpenuhi. Game menyadarinya sendiri dan menampilkan **Selesai!**
5. **Undo** (Z) menarik satu langkah, **Ulang** (R) menghapus tandamu, **Periksa** memberi tahu aturan mana yang dilanggar (kalau ada), dan **Petunjuk** (H) menunjuk sebuah petak: pertama tanda yang belum benar, kalau tidak ada maka petak yang ditentukan oleh aturan.

Lingkaran di sekeliling petak berarti petak-petak itu melanggar aturan: tiga yang sama berurutan, satu simbol lebih dari separuh baris atau kolom, atau dua baris (atau kolom) yang sama.

Di atas setiap kolom dan di kiri setiap baris ada dua angka: berapa **X** (angka atas) dan berapa **O** (angka bawah) yang sekarang ada di sana. Sebuah angka diberi latar berwarna bila sudah mencapai separuh baris atau kolom, artinya simbol itu tidak boleh ditambah lagi, dan diberi lingkaran bila lebih dari separuh.

**Waktu dan rekor.** Papan tertutup sampai kamu menekan **Mulai**, dan jam berjalan sejak saat itu. **Jeda** (P) menghentikan jam dan menutup papan lagi sampai kamu menekan **Lanjut**; jam juga berhenti saat halaman tidak terlihat. Waktu tercepatmu untuk tiap teka-teki tampil di tombolnya. Teka-teki yang diselesaikan dengan **Petunjuk** tetap dianggap selesai, tetapi waktunya tidak menjadi rekor. **Ulang** mengosongkan kotak sementara jam tetap berjalan; **Main lagi** setelah selesai memulai jam baru.`,
        ),
      },
      {
        id: 'the-rules',
        heading: L('What are the rules of Tic-Tac-Logic?', 'Apa aturan Tic-Tac-Logic?'),
        text: L(
          `| Rule | What it means |
|---|---|
| No three in a row | no row and no column has three X, or three O, next to each other |
| Equal numbers | every row and every column has **as many X as O**, so half each |
| No twins | no two rows are exactly the same, and no two columns are exactly the same |

A good Tic-Tac-Logic puzzle has **exactly one answer**, and every puzzle in this game was checked by two different solvers to be so: you never have to guess, there is always a cell that the rules force.`,
          `| Aturan | Artinya |
|---|---|
| Tidak ada tiga berurutan | tidak ada baris dan kolom yang punya tiga X, atau tiga O, berdampingan |
| Sama banyak | setiap baris dan kolom punya **X sebanyak O**, jadi masing-masing separuh |
| Tidak ada kembar | tidak ada dua baris yang persis sama, dan tidak ada dua kolom yang persis sama |

Teka-teki Tic-Tac-Logic yang baik punya **tepat satu jawaban**, dan setiap teka-teki di game ini sudah diperiksa oleh dua solver berbeda bahwa memang begitu: kamu tidak perlu menebak, selalu ada petak yang dipaksa oleh aturan.`,
        ),
      },
      {
        id: 'how-to-solve',
        heading: L('How do you solve a Tic-Tac-Logic puzzle?', 'Bagaimana cara menyelesaikan teka-teki Tic-Tac-Logic?'),
        text: L(
          `- **A pair shuts both ends.** Two X next to each other cannot have a third X beside them, so the cells on both sides are O. The same for two O.
- **A gap between two of a kind is the other symbol.** In X _ X the middle cell must be O, or the three would be X X X.
- **Count a whole line.** When a row already has half of its cells as X, every empty cell in it is O. The same goes for O, and for columns.
- **Count what is left to place.** If a row needs three more O and has exactly three empty cells, they are all O. Look at which cells can hold an X without making three in a row.
- **Rows must differ.** When one row is complete and another matches it in every cell filled so far, the last empty cell of the other row has to be different from it.
- **Work on rows and columns together.** A cell that you settle in a row is a new clue for its column.

If you are stuck, press **Hint**: it never fills a cell for you, it only points at one.`,
          `- **Sepasang menutup kedua ujung.** Dua X yang berdampingan tidak boleh punya X ketiga di sebelahnya, jadi petak di kedua sisinya adalah O. Begitu juga untuk dua O.
- **Celah di antara dua yang sama adalah simbol lain.** Pada X _ X petak tengah harus O, kalau tidak, ketiganya menjadi X X X.
- **Hitung satu baris penuh.** Bila sebuah baris sudah punya separuh petaknya berupa X, setiap petak kosong di dalamnya adalah O. Begitu juga untuk O, dan untuk kolom.
- **Hitung yang masih harus ditaruh.** Bila sebuah baris butuh tiga O lagi dan punya tepat tiga petak kosong, ketiganya O. Lihat petak mana yang bisa berisi X tanpa membuat tiga berurutan.
- **Baris harus berbeda.** Bila satu baris sudah lengkap dan baris lain sama dengannya di semua petak yang terisi sejauh ini, petak kosong terakhir di baris lain itu harus berbeda darinya.
- **Kerjakan baris dan kolom bersama.** Petak yang kamu tentukan di sebuah baris adalah petunjuk baru bagi kolomnya.

Bila buntu, tekan **Petunjuk**: ia tidak pernah mengisi petak untukmu, hanya menunjuknya.`,
        ),
      },
      {
        id: 'sizes',
        heading: L('How big are the puzzles?', 'Seberapa besar teka-tekinya?'),
        text: L(
          `| Size | Puzzles | What it is like |
|---|---|---|
| 4×4 Tiny | 8 | learn the three rules on a small grid |
| 6×6 Small | 8 | pairs and gaps start to decide cells |
| 8×8 Medium | 8 | counting a whole row or column |
| 10×10 Large | 8 | rows that must not be the same |
| 12×12 Huge | 8 | the big ones |
| 6×8 or 8×6, small rectangle | 8 | upright on a phone, on its side on a computer |
| 8×12 or 12×8, medium rectangle | 8 | rows and columns of different lengths |
| 10×14 or 14×10, large rectangle | 8 | the most cells |

The three rectangles stand upright on a narrow screen such as a phone held upright (6 columns and 8 rows for the small one), and lie on their side on a wider one such as a computer or a tablet (8 columns and 6 rows). It is the same puzzle turned over its diagonal, so turning the phone or resizing the window keeps your marks. In a rectangle every row and every column still holds half X and half O, so a row and a column need different counts.

Inside each size the puzzles climb: the first has many given cells and needs only the simplest rules, the last has few and needs several rules working together. All sizes are open from the start. A puzzle is solved or not, and your fastest time for it is kept; your moves and your mistakes are not counted.`,
          `| Ukuran | Teka-teki | Rasanya |
|---|---|---|
| 4×4 Mungil | 8 | belajar tiga aturan di kotak kecil |
| 6×6 Kecil | 8 | pasangan dan celah mulai menentukan petak |
| 8×8 Sedang | 8 | menghitung satu baris atau kolom penuh |
| 10×10 Besar | 8 | baris yang tidak boleh sama |
| 12×12 Raksasa | 8 | yang besar |
| 6×8 atau 8×6, persegi panjang kecil | 8 | tegak di HP, melebar di komputer |
| 8×12 atau 12×8, persegi panjang sedang | 8 | panjang baris dan kolom berbeda |
| 10×14 atau 14×10, persegi panjang besar | 8 | petak yang paling banyak |

Tiga persegi panjang berdiri tegak di layar sempit, misalnya HP yang dipegang tegak (6 kolom dan 8 baris untuk yang kecil), dan rebah melebar di layar yang lebih lebar, misalnya komputer atau tablet (8 kolom dan 6 baris). Teka-tekinya sama, hanya dibalik pada diagonalnya, jadi memutar HP atau mengubah ukuran jendela tidak menghapus tandamu. Di persegi panjang setiap baris dan kolom tetap berisi separuh X dan separuh O, jadi jumlah untuk baris dan untuk kolom berbeda.

Di dalam tiap ukuran teka-tekinya menanjak: yang pertama punya banyak petak yang diberikan dan hanya butuh aturan paling sederhana, yang terakhir punya sedikit dan butuh beberapa aturan bekerja bersama. Semua ukuran terbuka sejak awal. Sebuah teka-teki selesai atau belum, dan waktu tercepatmu dicatat; langkah dan kesalahanmu tidak dihitung.`,
        ),
      },
    ],
    faq: [
      {
        q: L('What is Tic-Tac-Logic?', 'Apa itu Tic-Tac-Logic?'),
        a: L(
          'Tic-Tac-Logic is a logic puzzle played on a grid with X and O. You fill in the empty cells using three rules: no three of a kind in a row, equal numbers of X and O in every row and column, and no two identical rows or columns. Similar puzzles go by the names Takuzu and Binairo.',
          'Tic-Tac-Logic adalah teka-teki logika yang dimainkan di kotak dengan X dan O. Kamu mengisi petak kosong dengan tiga aturan: tidak ada tiga yang sama berurutan, X dan O sama banyak di setiap baris dan kolom, dan tidak ada dua baris atau kolom yang identik. Teka-teki serupa dikenal dengan nama Takuzu dan Binairo.',
        ),
      },
      {
        q: L('Do I have to guess?', 'Apakah aku harus menebak?'),
        a: L(
          'No. Every puzzle has exactly one answer and can be solved by reasoning. A solver written for this game checked that each puzzle has one answer, and a second, different solver checked it again.',
          'Tidak. Setiap teka-teki punya tepat satu jawaban dan bisa diselesaikan dengan penalaran. Sebuah solver yang ditulis untuk game ini memeriksa bahwa tiap teka-teki punya satu jawaban, dan solver kedua yang berbeda memeriksanya lagi.',
        ),
      },
      {
        q: L('Why can I not change some cells?', 'Mengapa beberapa petak tidak bisa diubah?'),
        a: L(
          'The cells in a lighter box are given: they are the clues of the puzzle. Everything else is for you to fill in.',
          'Petak dalam kotak yang lebih terang adalah petak yang diberikan: itulah petunjuk teka-teki. Selebihnya untuk kamu isi.',
        ),
      },
      {
        q: L('What do Check and Hint do?', 'Apa fungsi Periksa dan Petunjuk?'),
        a: L(
          'Check says which rule is broken right now, without telling you where the answer is. Hint points at one cell: first a mark of yours that is not right, then a cell that the rules decide, so you still have to work out what goes in it.',
          'Periksa memberi tahu aturan mana yang sedang dilanggar, tanpa memberi tahu di mana jawabannya. Petunjuk menunjuk satu petak: pertama tanda milikmu yang belum benar, lalu petak yang ditentukan oleh aturan, sehingga kamu tetap harus mencari apa isinya.',
        ),
      },
      {
        q: L('Can I play it on a phone?', 'Bisakah dimainkan di ponsel?'),
        a: L(
          'Yes. Tap a cell to put an X, tap again for an O, and drag across cells to mark several. The rectangle puzzles stand upright there. On a computer you can also use the arrow keys, Space, X, O, Z to undo, R to restart and H for a hint.',
          'Bisa. Ketuk sebuah petak untuk menaruh X, ketuk lagi untuk O, dan geser melintasi petak untuk menandai beberapa sekaligus. Teka-teki persegi panjang tampil tegak di sana. Di komputer kamu juga bisa memakai tombol panah, Spasi, X, O, Z untuk Undo, R untuk Ulang, dan H untuk petunjuk.',
        ),
      },
      {
        q: L('Does it save my progress?', 'Apakah progresku disimpan?'),
        a: L(
          'Yes. Solved puzzles and fastest times are kept in this browser. If you sign in, they are kept in your account too, so you find them on another device; what you solved before signing in is added to the account. The fastest times also appear, with the name of the account, on the leaderboard that signed-in users see.',
          'Ya. Teka-teki yang selesai dan waktu tercepat disimpan di browser ini. Kalau kamu masuk, semuanya juga disimpan di akunmu, jadi bisa dibuka di perangkat lain; yang kamu selesaikan sebelum masuk ikut ditambahkan ke akun. Waktu tercepat juga tampil, beserta nama akunnya, di papan peringkat yang dilihat pengguna yang sudah masuk.',
        ),
      },
    ],
    teaches: [
      L('Logical deduction without guessing', 'Deduksi logis tanpa menebak'),
      L('Counting and balance (as many of each in every line)', 'Menghitung dan keseimbangan (sama banyak di setiap baris)'),
      L('Spotting patterns in rows and columns', 'Mengenali pola di baris dan kolom'),
      L('Combining several rules to find one forced move', 'Menggabungkan beberapa aturan untuk menemukan satu langkah yang dipaksa'),
    ],
  },
  {
    id: 'sudoku',
    slug: { en: 'sudoku', id: 'sudoku' },
    icon: '🔢',
    title: L('Sudoku: Fill the Grid with Digits', 'Sudoku: Isi Kotak dengan Angka'),
    seoTitle: L('Sudoku: Free Online Sudoku, 4×4 to 9×9', 'Sudoku Gratis: Teka-teki Angka 4×4 sampai 9×9'),
    description: L(
      'A free Sudoku game with 40 puzzles in five sizes, from a small 4×4 to the classic 9×9. Fill the grid so that no digit appears twice in a row, a column or a box. Every puzzle has exactly one answer, there are notes, and a hint that points at a cell without filling it.',
      'Game Sudoku gratis dengan 40 teka-teki dalam lima ukuran, dari 4×4 yang kecil sampai 9×9 yang klasik. Isi kotak sehingga tidak ada angka yang muncul dua kali dalam satu baris, kolom, atau kotak kecil. Setiap teka-teki punya tepat satu jawaban, ada catatan, dan petunjuk yang menunjuk sebuah petak tanpa mengisinya.',
    ),
    keywords: L(
      'sudoku, free sudoku online, sudoku game, sudoku 9x9, easy sudoku, hard sudoku, mini sudoku 4x4, sudoku 6x6, number puzzle, logic puzzle, sudoku with notes, learn sudoku, sudoku for kids',
      'sudoku, sudoku gratis online, game sudoku, sudoku 9x9, sudoku mudah, sudoku sulit, sudoku mini 4x4, sudoku 6x6, teka-teki angka, teka-teki logika, sudoku dengan catatan, belajar sudoku, sudoku untuk anak',
    ),
    tagline: L('Every digit once in every row, column and box.', 'Setiap angka sekali di setiap baris, kolom, dan kotak.'),
    answer: L(
      '**Sudoku is a number puzzle on a grid: you fill every cell with a digit so that no digit appears twice in a row, in a column or in a box.** Some digits are given, and every puzzle here has exactly one answer that you can reach by reasoning, with no blind guessing. There are 40 puzzles in five sizes, from a small 4×4 to the classic 9×9, and you play with a tap, a keyboard, notes, a check and a hint.',
      '**Sudoku adalah teka-teki angka di atas kotak: kamu mengisi setiap petak dengan satu angka sehingga tidak ada angka yang muncul dua kali dalam satu baris, satu kolom, atau satu kotak kecil.** Beberapa angka sudah diberikan, dan setiap teka-teki di sini punya tepat satu jawaban yang bisa dicapai dengan penalaran, tanpa menebak buta. Ada 40 teka-teki dalam lima ukuran, dari 4×4 yang kecil sampai 9×9 yang klasik, dan kamu bermain dengan ketukan, keyboard, catatan, pemeriksaan, dan petunjuk.',
    ),
    published: '2026-11-23',
    updated: '2026-11-30',
    sections: [
      {
        id: 'how-to-play',
        heading: L('How do you play Sudoku?', 'Bagaimana cara memainkan Sudoku?'),
        text: L(
          `1. Pick a puzzle. Some cells already hold a digit, in a shaded cell; they cannot be changed.
2. **Tap a cell** to select it, then tap a **digit** below the grid (or press the digit on the keyboard) to put it there. Tap the same digit again to take it out.
3. Switch **Notes** on to write a digit small in a cell, as a candidate that may still go there. **Fill notes** writes every candidate for you; a digit that you place is taken out of the notes of the cells that see it.
4. With the keyboard, move with the **arrow keys**, type a digit to place it, **Delete** clears, **N** switches notes, **Z** undoes, **R** restarts, **C** checks and **H** gives a hint.
5. Keep going until every cell is filled and every rule below is kept. The game notices by itself and shows **Solved!**

A red ring and a red digit mean that digit is twice in a row, a column or a box. **Check** tells you which of those it is, and **Hint** points at a cell: first a digit of yours that is not right, then a cell that the rules decide.

**Time and records.** The board stays covered until you press **Start**, and the clock starts then. **Pause** (P) stops the clock and covers the board again until you press **Resume**; the clock also stops while the page is hidden. Your fastest time for each puzzle is shown on its button. A puzzle solved with **Hint** counts as solved, but that time is not a record. **Restart** clears the board while the clock goes on; **Play it again** after solving starts a new clock.`,
          `1. Pilih sebuah teka-teki. Beberapa petak sudah berisi angka, dalam petak yang diarsir; petak itu tidak bisa diubah.
2. **Ketuk sebuah petak** untuk memilihnya, lalu ketuk sebuah **angka** di bawah kotak (atau tekan angkanya di keyboard) untuk menaruhnya. Ketuk angka yang sama sekali lagi untuk mencabutnya.
3. Nyalakan **Catatan** untuk menulis angka kecil di sebuah petak, sebagai calon yang mungkin masih masuk ke situ. **Isi catatan** menuliskan semua calon untukmu; angka yang kamu taruh dicabut dari catatan petak-petak yang melihatnya.
4. Dengan keyboard, berpindah dengan **tombol panah**, ketik angka untuk menaruhnya, **Delete** menghapus, **N** mengganti catatan, **Z** membatalkan, **R** mengulang, **C** memeriksa, dan **H** memberi petunjuk.
5. Teruskan sampai setiap petak terisi dan semua aturan di bawah terpenuhi. Game menyadarinya sendiri dan menampilkan **Selesai!**

Lingkaran merah dan angka merah berarti angka itu muncul dua kali dalam satu baris, kolom, atau kotak kecil. **Periksa** memberi tahu yang mana, dan **Petunjuk** menunjuk sebuah petak: pertama angka milikmu yang belum benar, lalu petak yang ditentukan oleh aturan.

**Waktu dan rekor.** Papan tertutup sampai kamu menekan **Mulai**, dan jam berjalan sejak saat itu. **Jeda** (P) menghentikan jam dan menutup papan lagi sampai kamu menekan **Lanjut**; jam juga berhenti saat halaman tidak terlihat. Waktu tercepatmu untuk tiap teka-teki tampil di tombolnya. Teka-teki yang diselesaikan dengan **Petunjuk** tetap dianggap selesai, tetapi waktunya tidak menjadi rekor. **Ulang** mengosongkan kotak sementara jam tetap berjalan; **Main lagi** setelah selesai memulai jam baru.`,
        ),
      },
      {
        id: 'the-rules',
        heading: L('What are the rules of Sudoku?', 'Apa aturan Sudoku?'),
        text: L(
          `| Rule | What it means |
|---|---|
| Rows | every row has each digit from 1 up to the size of the grid **once** |
| Columns | every column has each digit **once** |
| Boxes | every box has each digit **once**: 2×2 boxes on the 4×4 grid, 2 rows by 3 columns on the 6×6 grid, 3×3 on the 9×9 grid |

So on a 9×9 grid the digits are 1 to 9, on a 6×6 grid 1 to 6, and on a 4×4 grid 1 to 4. A good Sudoku puzzle has **exactly one answer**, and every puzzle in this game was checked by two different solvers to be so.`,
          `| Aturan | Artinya |
|---|---|
| Baris | setiap baris memuat setiap angka dari 1 sampai ukuran kotak **sekali** |
| Kolom | setiap kolom memuat setiap angka **sekali** |
| Kotak kecil | setiap kotak kecil memuat setiap angka **sekali**: 2×2 di kotak 4×4, 2 baris kali 3 kolom di kotak 6×6, 3×3 di kotak 9×9 |

Jadi di kotak 9×9 angkanya 1 sampai 9, di kotak 6×6 angkanya 1 sampai 6, dan di kotak 4×4 angkanya 1 sampai 4. Teka-teki Sudoku yang baik punya **tepat satu jawaban**, dan setiap teka-teki di game ini sudah diperiksa oleh dua solver berbeda bahwa memang begitu.`,
        ),
      },
      {
        id: 'how-to-solve',
        heading: L('How do you solve a Sudoku?', 'Bagaimana cara menyelesaikan Sudoku?'),
        text: L(
          `- **Only one digit fits.** Look at a cell and the digits already in its row, its column and its box. If eight of the nine digits are taken, the ninth goes there. (The hint calls this the last candidate.)
- **Only one place is left.** Pick a digit and a row, a column or a box. If every cell but one is shut for that digit, the digit goes in that cell.
- **Use notes.** Write the candidates small. Each digit you place removes that digit from the notes of the 20 cells that see it, and a cell with a single note left is decided.
- **Work around the grid.** Pick the digit that is already there most often and see where it still fits; then the next one.
- **Try and follow.** In the hard puzzles the rules alone stop for a moment. Take a cell with only two candidates, try one, and follow what it forces: if it leads to a digit twice in a row, the other candidate is the one. This is reasoning, not luck, because the puzzle has only one answer.

If you are stuck, press **Hint**: it never fills a cell for you, it only points at one.`,
          `- **Hanya satu angka yang cocok.** Lihat sebuah petak dan angka yang sudah ada di baris, kolom, dan kotak kecilnya. Kalau delapan dari sembilan angka sudah terpakai, angka kesembilan masuk ke situ. (Petunjuk menyebutnya calon terakhir.)
- **Hanya satu tempat tersisa.** Pilih sebuah angka dan sebuah baris, kolom, atau kotak kecil. Kalau semua petak kecuali satu tertutup untuk angka itu, angka itu masuk ke petak tersebut.
- **Pakai catatan.** Tulis para calon dengan kecil. Setiap angka yang kamu taruh mencabut angka itu dari catatan 20 petak yang melihatnya, dan petak yang tinggal satu catatan sudah tertentu.
- **Berkelilinglah di kotak.** Pilih angka yang paling sering sudah muncul dan lihat di mana ia masih muat; lalu angka berikutnya.
- **Coba dan ikuti.** Pada teka-teki sulit, aturan saja berhenti sejenak. Ambil petak yang hanya punya dua calon, coba satu, dan ikuti apa yang dipaksakannya: kalau berakhir dengan angka kembar dalam satu baris, calon yang lain adalah jawabannya. Ini penalaran, bukan untung-untungan, karena teka-teki hanya punya satu jawaban.

Bila buntu, tekan **Petunjuk**: ia tidak pernah mengisi petak untukmu, hanya menunjuknya.`,
        ),
      },
      {
        id: 'sizes',
        heading: L('How big are the puzzles?', 'Seberapa besar teka-tekinya?'),
        text: L(
          `| Size | Puzzles | What it is like |
|---|---|---|
| 4×4 Tiny | 8 | digits 1 to 4, boxes of 2×2: learn the rules |
| 6×6 Small | 8 | digits 1 to 6, boxes of 2 rows by 3 columns |
| 9×9 Easy | 8 | the classic grid with many digits given |
| 9×9 Medium | 8 | fewer digits given, still no trying needed |
| 9×9 Hard | 8 | singles are not enough: try a digit and follow it |

Inside each size the puzzles climb, the first being the easiest. All sizes are open from the start. A puzzle is solved or not, and your fastest time for it is kept; your moves and your mistakes are not counted.`,
          `| Ukuran | Teka-teki | Rasanya |
|---|---|---|
| 4×4 Mungil | 8 | angka 1 sampai 4, kotak kecil 2×2: pelajari aturannya |
| 6×6 Kecil | 8 | angka 1 sampai 6, kotak kecil 2 baris kali 3 kolom |
| 9×9 Mudah | 8 | kotak klasik dengan banyak angka diberikan |
| 9×9 Sedang | 8 | angka diberikan lebih sedikit, tetap tanpa mencoba-coba |
| 9×9 Sulit | 8 | satu-satunya tempat tidak cukup: coba satu angka dan ikuti akibatnya |

Di dalam tiap ukuran teka-tekinya menanjak, yang pertama paling mudah. Semua ukuran terbuka sejak awal. Sebuah teka-teki selesai atau belum, dan waktu tercepatmu dicatat; langkah dan kesalahanmu tidak dihitung.`,
        ),
      },
    ],
    faq: [
      {
        q: L('What is Sudoku?', 'Apa itu Sudoku?'),
        a: L(
          'Sudoku is a logic puzzle played on a grid. You put a digit in every empty cell so that no digit is repeated in a row, a column or a box. No arithmetic is needed: the digits could be letters or colors, and the puzzle would be the same.',
          'Sudoku adalah teka-teki logika yang dimainkan di kotak. Kamu menaruh angka di setiap petak kosong sehingga tidak ada angka yang berulang dalam satu baris, kolom, atau kotak kecil. Tidak ada hitung-hitungan: angkanya bisa diganti huruf atau warna, dan teka-tekinya tetap sama.',
        ),
      },
      {
        q: L('Do I have to guess?', 'Apakah aku harus menebak?'),
        a: L(
          'Not blindly. Every puzzle has exactly one answer. In the easy and medium puzzles each next digit follows from the rules alone. In the hard ones you may have to try a digit and follow what it forces, which is reasoning and not luck. A solver written for this game checked that each puzzle has one answer, and a second, different solver checked it again.',
          'Tidak secara buta. Setiap teka-teki punya tepat satu jawaban. Pada teka-teki mudah dan sedang, setiap angka berikutnya mengikuti dari aturan saja. Pada yang sulit, kamu mungkin harus mencoba satu angka dan mengikuti apa yang dipaksakannya, yaitu penalaran dan bukan untung-untungan. Sebuah solver yang ditulis untuk game ini memeriksa bahwa tiap teka-teki punya satu jawaban, dan solver kedua yang berbeda memeriksanya lagi.',
        ),
      },
      {
        q: L('What are notes for?', 'Untuk apa catatan?'),
        a: L(
          'Notes are small digits in a cell: the digits that could still go there. They keep track of what you have worked out, so you do not have to hold it in your head. Fill notes writes all of them for you, and placing a digit clears it from the notes of the cells that see it.',
          'Catatan adalah angka kecil di sebuah petak: angka yang masih mungkin masuk ke situ. Catatan menyimpan apa yang sudah kamu temukan, jadi kamu tidak perlu mengingatnya di kepala. Isi catatan menuliskan semuanya untukmu, dan menaruh sebuah angka akan mencabutnya dari catatan petak-petak yang melihatnya.',
        ),
      },
      {
        q: L('What do Check and Hint do?', 'Apa fungsi Periksa dan Petunjuk?'),
        a: L(
          'Check says which rule is broken right now (a digit twice in a row, a column or a box), without telling you where the answer is. Hint points at one cell: first a digit of yours that is not right, then a cell that the rules decide, and it tells you the kind of reason, so you still have to work out the digit.',
          'Periksa memberi tahu aturan mana yang sedang dilanggar (angka kembar dalam satu baris, kolom, atau kotak kecil), tanpa memberi tahu di mana jawabannya. Petunjuk menunjuk satu petak: pertama angka milikmu yang belum benar, lalu petak yang ditentukan oleh aturan, dengan menyebut jenis alasannya, sehingga kamu tetap harus mencari angkanya.',
        ),
      },
      {
        q: L('Can I play it on a phone?', 'Bisakah dimainkan di ponsel?'),
        a: L(
          'Yes. Tap a cell, then a digit under the grid. On a computer you can also use the arrow keys, the digit keys, N for notes, Z to undo, R to restart, C to check and H for a hint.',
          'Bisa. Ketuk sebuah petak, lalu sebuah angka di bawah kotak. Di komputer kamu juga bisa memakai tombol panah, tombol angka, N untuk catatan, Z untuk Undo, R untuk Ulang, C untuk Periksa, dan H untuk petunjuk.',
        ),
      },
      {
        q: L('Does it save my progress?', 'Apakah progresku disimpan?'),
        a: L(
          'Yes. Solved puzzles and fastest times are kept in this browser. If you sign in, they are kept in your account too, so you find them on another device; what you solved before signing in is added to the account. The fastest times also appear, with the name of the account, on the leaderboard that signed-in users see.',
          'Ya. Teka-teki yang selesai dan waktu tercepat disimpan di browser ini. Kalau kamu masuk, semuanya juga disimpan di akunmu, jadi bisa dibuka di perangkat lain; yang kamu selesaikan sebelum masuk ikut ditambahkan ke akun. Waktu tercepat juga tampil, beserta nama akunnya, di papan peringkat yang dilihat pengguna yang sudah masuk.',
        ),
      },
    ],
    teaches: [
      L('Logical deduction without blind guessing', 'Deduksi logis tanpa menebak buta'),
      L('Keeping track of possibilities (candidates and notes)', 'Melacak kemungkinan (calon dan catatan)'),
      L('Reasoning by elimination', 'Bernalar dengan menyingkirkan kemungkinan'),
      L('Trying a case and following what it forces', 'Mencoba satu kasus dan mengikuti akibatnya'),
    ],
  },
  {
    id: 'sum-sudoku',
    slug: { en: 'sum-sudoku', id: 'sum-sudoku' },
    icon: '➕',
    title: L('Sum Sudoku: Sudoku with Cages and Sums', 'Sum Sudoku: Sudoku dengan Kandang dan Jumlah'),
    seoTitle: L('Sum Sudoku: a Free Sudoku with Cage Sums', 'Sum Sudoku: Sudoku Gratis dengan Jumlah Kandang'),
    description: L(
      'A free Sum Sudoku game (also called Killer Sudoku) with 40 puzzles in five sizes, from 4×4 to 9×9. The grid is cut into dashed cages that each show a sum: the digits in a cage are all different and add up to it, on top of the usual Sudoku rules. Every puzzle has exactly one answer.',
      'Game Sum Sudoku gratis (juga disebut Killer Sudoku) dengan 40 teka-teki dalam lima ukuran, dari 4×4 sampai 9×9. Kotak dibagi menjadi kandang bergaris putus-putus yang masing-masing menunjukkan jumlah: angka dalam satu kandang semuanya berbeda dan berjumlah sesuai angkanya, di atas aturan Sudoku yang biasa. Setiap teka-teki punya tepat satu jawaban.',
    ),
    keywords: L(
      'sum sudoku, sumsudoku, killer sudoku, sudoku with sums, cage sudoku, sudoku with cages, sum puzzle, free killer sudoku online, number puzzle, logic puzzle, addition puzzle, math puzzle game',
      'sum sudoku, sumsudoku, killer sudoku, sudoku dengan jumlah, sudoku kandang, sudoku dengan kandang, teka-teki jumlah, killer sudoku gratis online, teka-teki angka, teka-teki logika, teka-teki penjumlahan, game teka-teki matematika',
    ),
    tagline: L('Sudoku where cages tell you the sum.', 'Sudoku di mana kandang memberi tahu jumlahnya.'),
    answer: L(
      '**Sum Sudoku is a Sudoku in which the grid is cut into cages, each showing a number: the digits in a cage are all different and add up to that number.** The usual rules still hold, so no digit appears twice in a row, a column or a box. Often there are few or no digits given at all, and the sums do the work. There are 40 puzzles in five sizes, each with exactly one answer that you can reach by reasoning.',
      '**Sum Sudoku adalah Sudoku di mana kotak dibagi menjadi kandang, masing-masing menunjukkan sebuah angka: angka-angka dalam satu kandang semuanya berbeda dan berjumlah angka itu.** Aturan yang biasa tetap berlaku, jadi tidak ada angka yang muncul dua kali dalam satu baris, kolom, atau kotak kecil. Sering kali hanya sedikit angka yang diberikan, atau tidak sama sekali, dan jumlah-jumlah itulah yang bekerja. Ada 40 teka-teki dalam lima ukuran, masing-masing dengan tepat satu jawaban yang bisa dicapai dengan penalaran.',
    ),
    published: '2026-11-23',
    updated: '2026-11-30',
    sections: [
      {
        id: 'how-to-play',
        heading: L('How do you play Sum Sudoku?', 'Bagaimana cara memainkan Sum Sudoku?'),
        text: L(
          `1. Pick a puzzle. The grid is cut into **cages**, drawn with a dashed line inside their cells; the small number in the corner of a cage is its **sum**. A cage of one cell is a digit that is given.
2. **Tap a cell** to select it, then tap a **digit** below the grid (or press the digit on the keyboard) to put it there. Tap the same digit again to take it out.
3. Switch **Notes** on to write a digit small in a cell, as a candidate that may still go there. **Fill notes** writes the candidates that the rows, columns and boxes leave; the cage sums are for you to use.
4. With the keyboard, move with the **arrow keys**, type a digit to place it, **Delete** clears, **N** switches notes, **Z** undoes, **R** restarts, **C** checks and **H** gives a hint.
5. Keep going until every cell is filled and every rule below is kept. The game notices by itself and shows **Solved!**

A red ring and a red digit mean a digit twice in a row, a column, a box or a cage. A cage whose number turns red can no longer add up to its sum. **Check** says which rule is broken, and **Hint** points at a cell.

**Time and records.** The board stays covered until you press **Start**, and the clock starts then. **Pause** (P) stops the clock and covers the board again until you press **Resume**; the clock also stops while the page is hidden. Your fastest time for each puzzle is shown on its button. A puzzle solved with **Hint** counts as solved, but that time is not a record. **Restart** clears the board while the clock goes on; **Play it again** after solving starts a new clock.`,
          `1. Pilih sebuah teka-teki. Kotak dibagi menjadi **kandang**, digambar dengan garis putus-putus di dalam petak-petaknya; angka kecil di pojok sebuah kandang adalah **jumlahnya**. Kandang satu petak adalah angka yang diberikan.
2. **Ketuk sebuah petak** untuk memilihnya, lalu ketuk sebuah **angka** di bawah kotak (atau tekan angkanya di keyboard) untuk menaruhnya. Ketuk angka yang sama sekali lagi untuk mencabutnya.
3. Nyalakan **Catatan** untuk menulis angka kecil di sebuah petak, sebagai calon yang mungkin masih masuk ke situ. **Isi catatan** menuliskan calon yang tersisa dari baris, kolom, dan kotak kecil; jumlah kandang untuk kamu pakai sendiri.
4. Dengan keyboard, berpindah dengan **tombol panah**, ketik angka untuk menaruhnya, **Delete** menghapus, **N** mengganti catatan, **Z** membatalkan, **R** mengulang, **C** memeriksa, dan **H** memberi petunjuk.
5. Teruskan sampai setiap petak terisi dan semua aturan di bawah terpenuhi. Game menyadarinya sendiri dan menampilkan **Selesai!**

Lingkaran merah dan angka merah berarti angka kembar dalam satu baris, kolom, kotak kecil, atau kandang. Kandang yang angkanya menjadi merah tidak mungkin lagi berjumlah sesuai angkanya. **Periksa** memberi tahu aturan mana yang dilanggar, dan **Petunjuk** menunjuk sebuah petak.

**Waktu dan rekor.** Papan tertutup sampai kamu menekan **Mulai**, dan jam berjalan sejak saat itu. **Jeda** (P) menghentikan jam dan menutup papan lagi sampai kamu menekan **Lanjut**; jam juga berhenti saat halaman tidak terlihat. Waktu tercepatmu untuk tiap teka-teki tampil di tombolnya. Teka-teki yang diselesaikan dengan **Petunjuk** tetap dianggap selesai, tetapi waktunya tidak menjadi rekor. **Ulang** mengosongkan kotak sementara jam tetap berjalan; **Main lagi** setelah selesai memulai jam baru.`,
        ),
      },
      {
        id: 'the-rules',
        heading: L('What are the rules of Sum Sudoku?', 'Apa aturan Sum Sudoku?'),
        text: L(
          `| Rule | What it means |
|---|---|
| Rows, columns, boxes | each has every digit from 1 up to the size of the grid **once**, as in Sudoku |
| Cage sum | the digits in a cage **add up** to the small number in its corner |
| Cage digits | a digit is used **only once** in a cage, even if the cage bends |

For example, a cage of two cells with the sum 3 can only hold 1 and 2, in some order, because 3 + 0 is not possible and 1 + 1 would repeat a digit. A cage of two cells with the sum 17 holds 8 and 9. Good Sum Sudoku puzzles have **exactly one answer**, and every puzzle in this game was checked by two different solvers to be so.`,
          `| Aturan | Artinya |
|---|---|
| Baris, kolom, kotak kecil | masing-masing memuat setiap angka dari 1 sampai ukuran kotak **sekali**, seperti di Sudoku |
| Jumlah kandang | angka-angka dalam satu kandang **berjumlah** angka kecil di pojoknya |
| Angka dalam kandang | sebuah angka dipakai **hanya sekali** dalam satu kandang, walaupun kandangnya berbelok |

Misalnya, kandang dua petak dengan jumlah 3 hanya bisa berisi 1 dan 2, dalam urutan apa pun, karena 3 + 0 tidak mungkin dan 1 + 1 mengulang angka. Kandang dua petak dengan jumlah 17 berisi 8 dan 9. Teka-teki Sum Sudoku yang baik punya **tepat satu jawaban**, dan setiap teka-teki di game ini sudah diperiksa oleh dua solver berbeda bahwa memang begitu.`,
        ),
      },
      {
        id: 'how-to-solve',
        heading: L('How do you solve a Sum Sudoku?', 'Bagaimana cara menyelesaikan Sum Sudoku?'),
        text: L(
          `- **Small and big sums.** Few sets of digits make a very small or a very big sum. In a cage of two cells, 3 is {1, 2} and 4 is {1, 3}, and on a 9×9 grid 16 is {7, 9} and 17 is {8, 9}. A cage of three cells with the sum 6 can only be {1, 2, 3}.
- **List the sets.** For a cage, write down the sets of different digits that give its sum. A digit that is in none of the sets cannot go in the cage.
- **Use the rest of the cage.** If a cage has the sum 10 with two cells and one of them is 4, the other is 6. Subtract what is placed from the sum.
- **Cages inside a row.** When a cage lies in one row, its digits cannot appear anywhere else in that row; the same for a column and a box.
- **Then the usual Sudoku ways.** Only one digit fits a cell, or only one place is left for a digit in a row, a column or a box.
- **Try and follow.** In the hard puzzles, try a digit in a cell with two candidates and follow what it forces; a digit twice in a row or a cage that cannot add up ends that try.

If you are stuck, press **Hint**: it never fills a cell for you, it only points at one, and says whether the cage sums are needed.`,
          `- **Jumlah kecil dan besar.** Hanya sedikit himpunan angka yang menghasilkan jumlah yang sangat kecil atau sangat besar. Pada kandang dua petak, 3 adalah {1, 2} dan 4 adalah {1, 3}, dan di kotak 9×9 jumlah 16 adalah {7, 9} dan 17 adalah {8, 9}. Kandang tiga petak dengan jumlah 6 hanya bisa {1, 2, 3}.
- **Daftar himpunannya.** Untuk sebuah kandang, tuliskan himpunan angka berbeda yang menghasilkan jumlahnya. Angka yang tidak ada di himpunan mana pun tidak bisa masuk kandang itu.
- **Pakai sisa kandang.** Bila kandang dua petak berjumlah 10 dan salah satunya 4, yang lain 6. Kurangkan yang sudah terisi dari jumlahnya.
- **Kandang di dalam satu baris.** Bila sebuah kandang terletak dalam satu baris, angkanya tidak boleh muncul di tempat lain pada baris itu; begitu juga untuk kolom dan kotak kecil.
- **Lalu cara Sudoku biasa.** Hanya satu angka yang cocok untuk sebuah petak, atau hanya satu tempat tersisa untuk sebuah angka di baris, kolom, atau kotak kecil.
- **Coba dan ikuti.** Pada teka-teki sulit, coba satu angka di petak yang punya dua calon dan ikuti apa yang dipaksakannya; angka kembar dalam satu baris atau kandang yang tidak mungkin berjumlah sesuai angkanya mengakhiri percobaan itu.

Bila buntu, tekan **Petunjuk**: ia tidak pernah mengisi petak untukmu, hanya menunjuknya, dan menyebut apakah jumlah kandang dibutuhkan.`,
        ),
      },
      {
        id: 'sizes',
        heading: L('How big are the puzzles?', 'Seberapa besar teka-tekinya?'),
        text: L(
          `| Size | Puzzles | What it is like |
|---|---|---|
| 4×4 Tiny | 8 | meet the cages on a small grid |
| 6×6 Small | 8 | boxes of 2 rows by 3 columns, cages of two to five cells |
| 9×9 Easy | 8 | small cages: many of them are one, two or three cells |
| 9×9 Medium | 8 | bigger cages and fewer one-cell cages |
| 9×9 Hard | 8 | few cages: try a digit and follow what it forces |

Inside each size the puzzles climb, the first being the easiest. All sizes are open from the start. A puzzle is solved or not, and your fastest time for it is kept; your moves and your mistakes are not counted.`,
          `| Ukuran | Teka-teki | Rasanya |
|---|---|---|
| 4×4 Mungil | 8 | berkenalan dengan kandang di kotak kecil |
| 6×6 Kecil | 8 | kotak kecil 2 baris kali 3 kolom, kandang dua sampai lima petak |
| 9×9 Mudah | 8 | kandang kecil: banyak yang hanya satu, dua, atau tiga petak |
| 9×9 Sedang | 8 | kandang lebih besar dan lebih sedikit kandang satu petak |
| 9×9 Sulit | 8 | sedikit kandang: coba satu angka dan ikuti akibatnya |

Di dalam tiap ukuran teka-tekinya menanjak, yang pertama paling mudah. Semua ukuran terbuka sejak awal. Sebuah teka-teki selesai atau belum, dan waktu tercepatmu dicatat; langkah dan kesalahanmu tidak dihitung.`,
        ),
      },
    ],
    faq: [
      {
        q: L('What is Sum Sudoku?', 'Apa itu Sum Sudoku?'),
        a: L(
          'Sum Sudoku is a Sudoku with an extra rule: the grid is cut into cages, and the digits of a cage are different and add up to the number shown in its corner. It is also known as Killer Sudoku. You still keep the Sudoku rules for rows, columns and boxes.',
          'Sum Sudoku adalah Sudoku dengan satu aturan tambahan: kotak dibagi menjadi kandang, dan angka-angka dalam sebuah kandang berbeda satu sama lain dan berjumlah angka yang tertulis di pojoknya. Ia juga dikenal sebagai Killer Sudoku. Aturan Sudoku untuk baris, kolom, dan kotak kecil tetap berlaku.',
        ),
      },
      {
        q: L('How is it different from Sudoku?', 'Apa bedanya dengan Sudoku?'),
        a: L(
          'In Sudoku the clues are digits. In Sum Sudoku the clues are sums, so you add and subtract as you reason, and there are often only a few given digits, or none. The grid and the rules for rows, columns and boxes are the same.',
          'Di Sudoku petunjuknya adalah angka. Di Sum Sudoku petunjuknya adalah jumlah, jadi kamu menjumlah dan mengurang saat bernalar, dan angka yang diberikan sering kali hanya sedikit atau tidak ada. Kotak serta aturan baris, kolom, dan kotak kecil sama saja.',
        ),
      },
      {
        q: L('Do I have to guess?', 'Apakah aku harus menebak?'),
        a: L(
          'Not blindly. Every puzzle has exactly one answer. In the easy and medium puzzles the rules and the cage sums decide each next digit. In the hard ones you may have to try a digit and follow what it forces, which is reasoning and not luck. A solver written for this game checked that each puzzle has one answer, and a second, different solver checked it again.',
          'Tidak secara buta. Setiap teka-teki punya tepat satu jawaban. Pada teka-teki mudah dan sedang, aturan dan jumlah kandang menentukan setiap angka berikutnya. Pada yang sulit, kamu mungkin harus mencoba satu angka dan mengikuti apa yang dipaksakannya, yaitu penalaran dan bukan untung-untungan. Sebuah solver yang ditulis untuk game ini memeriksa bahwa tiap teka-teki punya satu jawaban, dan solver kedua yang berbeda memeriksanya lagi.',
        ),
      },
      {
        q: L('What do Check and Hint do?', 'Apa fungsi Periksa dan Petunjuk?'),
        a: L(
          'Check says which rule is broken right now (a digit twice in a row, a column, a box or a cage, or a cage that cannot add up to its sum), without telling you where the answer is. Hint points at one cell: first a digit of yours that is not right, then a cell that the rules and the sums decide, so you still have to work out the digit.',
          'Periksa memberi tahu aturan mana yang sedang dilanggar (angka kembar dalam satu baris, kolom, kotak kecil, atau kandang, atau kandang yang tidak mungkin berjumlah sesuai angkanya), tanpa memberi tahu di mana jawabannya. Petunjuk menunjuk satu petak: pertama angka milikmu yang belum benar, lalu petak yang ditentukan oleh aturan dan jumlah, sehingga kamu tetap harus mencari angkanya.',
        ),
      },
      {
        q: L('Can I play it on a phone?', 'Bisakah dimainkan di ponsel?'),
        a: L(
          'Yes. Tap a cell, then a digit under the grid. On a computer you can also use the arrow keys, the digit keys, N for notes, Z to undo, R to restart, C to check and H for a hint.',
          'Bisa. Ketuk sebuah petak, lalu sebuah angka di bawah kotak. Di komputer kamu juga bisa memakai tombol panah, tombol angka, N untuk catatan, Z untuk Undo, R untuk Ulang, C untuk Periksa, dan H untuk petunjuk.',
        ),
      },
      {
        q: L('Does it save my progress?', 'Apakah progresku disimpan?'),
        a: L(
          'Yes. Solved puzzles and fastest times are kept in this browser. If you sign in, they are kept in your account too, so you find them on another device; what you solved before signing in is added to the account. The fastest times also appear, with the name of the account, on the leaderboard that signed-in users see.',
          'Ya. Teka-teki yang selesai dan waktu tercepat disimpan di browser ini. Kalau kamu masuk, semuanya juga disimpan di akunmu, jadi bisa dibuka di perangkat lain; yang kamu selesaikan sebelum masuk ikut ditambahkan ke akun. Waktu tercepat juga tampil, beserta nama akunnya, di papan peringkat yang dilihat pengguna yang sudah masuk.',
        ),
      },
    ],
    teaches: [
      L('Addition and subtraction used as a tool for reasoning', 'Penjumlahan dan pengurangan sebagai alat bernalar'),
      L('Splitting a number into different parts (which digits make 10?)', 'Memecah bilangan menjadi bagian-bagian berbeda (angka apa yang berjumlah 10?)'),
      L('Combining several constraints at once', 'Menggabungkan beberapa syarat sekaligus'),
      L('Logical deduction without blind guessing', 'Deduksi logis tanpa menebak buta'),
    ],
  },
  {
    id: 'triangles',
    slug: { en: 'triangles', id: 'segitiga-garis' },
    icon: '🔺',
    title: L('Triangles: Draw Lines and Close Triangles', 'Triangles: Tarik Garis dan Tutup Segitiga'),
    seoTitle: L('Triangles: a Free Dots and Lines Game, Online', 'Triangles: Game Titik dan Garis Gratis, Online'),
    description: L(
      'A free game of dots and lines for 2 to 4 players. Take turns to draw one straight line between two dots, and score a triangle each time your line closes one with no dot inside. Play the computer, share one screen, or play online with friends.',
      'Game titik dan garis gratis untuk 2 sampai 4 pemain. Bergiliran menarik satu garis lurus di antara dua titik, dan dapatkan satu segitiga setiap kali garismu menutup segitiga yang tidak berisi titik. Lawan komputer, mainkan bergiliran di satu layar, atau main online dengan teman.',
    ),
    keywords: L(
      'triangles game, dots and lines game, draw triangles, connect the dots game, triangle game online, pencil and paper game online, multiplayer puzzle game, two player game, free strategy game, geometry game, triangulation, game with dots',
      'game triangles, game titik dan garis, game menarik garis, game segitiga, menghubungkan titik, game segitiga online, game kertas dan pensil online, game multiplayer, game dua pemain, game strategi gratis, game geometri, triangulasi',
    ),
    tagline: L('Draw lines between dots and close triangles before your friends do.', 'Tarik garis di antara titik dan tutup segitiga sebelum temanmu.'),
    answer: L(
      '**Triangles is a game of dots and lines for two to four players: take turns to draw one straight line between two dots, and score a point each time your line closes a triangle with no dot inside it.** Lines may not cross each other or pass through a dot. When no line can be drawn any more, the player with the most points wins; the very last line costs one point. Play the computer, share one screen, or play online with friends.',
      '**Triangles adalah game titik dan garis untuk dua sampai empat pemain: bergiliran menarik satu garis lurus di antara dua titik, dan dapat satu poin setiap kali garismu menutup sebuah segitiga yang tidak berisi titik di dalamnya.** Garis tidak boleh saling memotong atau melewati sebuah titik. Bila tidak ada garis lagi yang bisa ditarik, pemain dengan poin terbanyak menang; garis yang paling akhir dikurangi satu poin. Lawan komputer, mainkan bergiliran di satu layar, atau main online dengan teman.',
    ),
    published: '2026-12-02',
    updated: '2027-01-01',
    sections: [
      {
        id: 'how-to-play',
        heading: L('How do you play Triangles?', 'Bagaimana cara memainkan Triangles?'),
        text: L(
          `1. Choose the **field** (9, 12 or 15 dots) and how to play: against the computer, on one screen with 2 to 4 players, or online.
2. When it is your turn, **drag a line** from one dot to another with the mouse or a finger. Or **tap a dot**, then tap the dot where the line should end: the dots you can reach are ringed.
3. With the keyboard, move between dots with **Tab**, press **Enter** on the first dot and then on the second, and **Escape** lets go of a chosen dot.
4. If your line closes a triangle, the triangle is filled with your color and you score it. **Your turn still ends**: one line a turn, whether or not it scores.
5. The game ends when no line can be drawn. Whoever drew the last line loses one point, and the player with the most points wins.

Every player has a color, a shape and a number (blue ●1, gold ■2, green ▲3, purple ◆4), and the number is written inside the triangles that player closed, so the colors are not the only thing that tells them apart. A line that would break a rule is not drawn: the game says why, and a line it crosses blinks red. Dots that no line can start from any more are dimmed.`,
          `1. Pilih **bidang** (9, 12, atau 15 titik) dan cara bermain: melawan komputer, di satu layar dengan 2 sampai 4 pemain, atau online.
2. Saat giliranmu, **seret garis** dari satu titik ke titik lain dengan mouse atau jari. Atau **ketuk sebuah titik**, lalu ketuk titik tempat garis berakhir: titik yang bisa dijangkau diberi lingkaran.
3. Dengan keyboard, berpindah antartitik dengan **Tab**, tekan **Enter** pada titik pertama lalu pada titik kedua, dan **Escape** melepaskan titik yang dipilih.
4. Bila garismu menutup sebuah segitiga, segitiga itu diisi dengan warnamu dan kamu mendapat poinnya. **Gilirannya tetap berakhir**: satu garis per giliran, mendapat poin atau tidak.
5. Permainan berakhir bila tidak ada garis lagi yang bisa ditarik. Penarik garis terakhir dikurangi satu poin, lalu pemain dengan poin terbanyak menang.

Setiap pemain punya warna, bentuk, dan nomor (biru ●1, emas ■2, hijau ▲3, ungu ◆4), dan nomornya tertulis di dalam segitiga yang ditutup pemain itu, jadi warna bukan satu-satunya pembeda. Garis yang melanggar aturan tidak digambar: game menyebutkan alasannya, dan garis yang dipotongnya berkedip merah. Titik yang tidak bisa lagi menjadi awal garis apa pun diredupkan.`,
        ),
      },
      {
        id: 'the-rules',
        heading: L('What are the rules of Triangles?', 'Apa aturan Triangles?'),
        text: L(
          `| Rule | What it means |
|---|---|
| One line a turn | you must draw exactly one straight line between two dots |
| No crossing | a new line may not cross a line that is already there; it may share a dot with it |
| No touching | a line may not pass through a dot it does not end in |
| Three in a row | every field has three dots on one straight line: the long line from end to end would pass through the middle dot, so only the two short lines can be drawn, and those three dots make no triangle |
| A triangle scores | a triangle is three lines between three dots; it scores for the player whose line closes it, if **no dot is inside** |
| Two at once | one line can close two triangles, one on each side, and then it scores both |
| The last line | the line that ends the game costs one point: if it closes one triangle it scores 0, if it closes two it scores 1 |
| The end | the game is over when no line can be drawn; most points wins, and equal numbers are a tie |

A triangle with a dot inside it is allowed, it just scores nothing. But the dot inside can then be joined to the corners, and the small triangles that makes do score.`,
          `| Aturan | Artinya |
|---|---|
| Satu garis per giliran | kamu harus menarik tepat satu garis lurus di antara dua titik |
| Tidak boleh memotong | garis baru tidak boleh memotong garis yang sudah ada; boleh berbagi satu titik dengannya |
| Tidak boleh menyentuh | garis tidak boleh melewati titik yang bukan ujungnya |
| Tiga titik segaris | setiap bidang punya tiga titik pada satu garis lurus: garis panjang dari ujung ke ujung akan melewati titik tengah, jadi hanya dua garis pendeknya yang bisa ditarik, dan ketiga titik itu tidak membentuk segitiga |
| Segitiga mendapat poin | segitiga adalah tiga garis di antara tiga titik; poinnya untuk pemain yang garisnya menutupnya, bila **tidak ada titik di dalamnya** |
| Dua sekaligus | satu garis bisa menutup dua segitiga, satu di tiap sisi, dan kemudian mendapat kedua poinnya |
| Garis terakhir | garis yang mengakhiri permainan dikurangi satu poin: bila menutup satu segitiga nilainya 0, bila menutup dua nilainya 1 |
| Akhir | permainan selesai bila tidak ada garis lagi yang bisa ditarik; poin terbanyak menang, dan jumlah yang sama berarti seri |

Segitiga yang berisi sebuah titik diperbolehkan, hanya saja tidak memberi poin. Tetapi titik di dalamnya kemudian bisa dihubungkan ke sudut-sudutnya, dan segitiga-segitiga kecil yang terbentuk memberi poin.`,
        ),
      },
      {
        id: 'strategy',
        heading: L('How do you win at Triangles?', 'Bagaimana cara menang di Triangles?'),
        text: L(
          `- **Do not draw the second side.** When two sides of an empty triangle are drawn, the third side closes it, and the next player takes the point. Before you draw, look at the triangles your line will half-finish.
- **Take what is free.** If a triangle is missing only one side, close it, unless that line gives the next player a new triangle to take.
- **Count the safe lines.** A safe line gives nothing away. Early on there are plenty. The player who has to draw the first line that is **not** safe usually loses points, so count who will run out first and try to leave the other player with the last safe line.
- **Give a little to get a lot.** Sometimes it pays to hand over one triangle so that the turn comes back to you with a better choice. A line that closes two triangles at once is worth two.
- **Use the counters.** Under the field the game shows how many **lines** and how many **triangles** are still to come. When the lines left are few, you can count who draws the last ones. Remember that the very last line costs one point.

The computer on **Easy** plays almost at random, on **Medium** takes triangles and tries not to give any away, and on **Hard** also plays the last 16 lines or so perfectly, by trying every possibility.`,
          `- **Jangan tarik sisi kedua.** Bila dua sisi sebuah segitiga kosong sudah ada, sisi ketiga menutupnya, dan pemain berikutnya mengambil poinnya. Sebelum menarik garis, perhatikan segitiga yang akan kamu setengah-jadikan.
- **Ambil yang gratis.** Bila sebuah segitiga tinggal kurang satu sisi, tutup saja, kecuali garis itu memberi pemain berikutnya segitiga baru untuk diambil.
- **Hitung garis yang aman.** Garis aman tidak memberi apa-apa. Di awal permainan jumlahnya banyak. Pemain yang harus menarik garis pertama yang **tidak** aman biasanya kehilangan poin, jadi hitung siapa yang kehabisan lebih dulu dan usahakan meninggalkan garis aman terakhir untuk lawanmu.
- **Beri sedikit untuk mendapat banyak.** Kadang menguntungkan menyerahkan satu segitiga supaya giliran kembali kepadamu dengan pilihan yang lebih baik. Garis yang menutup dua segitiga sekaligus bernilai dua.
- **Pakai penghitungnya.** Di bawah bidang, game menunjukkan berapa **garis** dan berapa **segitiga** yang masih akan datang. Bila garis yang tersisa sudah sedikit, kamu bisa menghitung siapa yang menarik yang terakhir. Ingat, garis yang paling akhir dikurangi satu poin.

Komputer pada **Mudah** bermain hampir acak, pada **Sedang** mengambil segitiga dan berusaha tidak memberikannya, dan pada **Sulit** juga bermain sempurna untuk sekitar 16 garis terakhir, dengan mencoba semua kemungkinan.`,
        ),
      },
      {
        id: 'the-maths',
        heading: L('Why does every game end with the same number of triangles?', 'Mengapa setiap permainan berakhir dengan jumlah segitiga yang sama?'),
        text: L(
          `A line may never pass through a dot, and the fields are made so that, apart from the long line along the three dots in a row, no line even comes near a dot it does not end in. Then something nice happens: however the players play, a finished game always has the same number of lines and triangles. With $n$ dots, of which $h$ lie on the outside (on the edge of the smallest convex shape that holds all the dots, including a dot in the middle of a straight side), the finished picture has

- $3n-3-h$ **lines**, and
- $2n-2-h$ **triangles**.

For example, a field of 12 dots with 6 on the outside ends with $3\\cdot12-3-6=27$ lines and $2\\cdot12-2-6=16$ triangles. Nobody can change that: a game is a way of cutting the area into triangles, and a different cut changes who scores, not how many triangles there are.

The reason is Euler's formula for flat drawings, which says that the corners, the lines and the faces of a connected drawing are tied by one equation. Every inner face of a finished game is a triangle, because as long as a face has more than three sides, a line can still be drawn across it. Counting the faces, the sides and the corners then gives the two numbers above. This is also why the game can show **how many lines and triangles are left**, and why, with two players, an even number of triangles means nobody can tie: the last line costs one point, so the points add up to an odd number.

The shape on the outside is the **convex hull** of the dots; it is what $h$ counts. You can read more about the pieces of this in the article on [triangles](article:triangles).`,
          `Garis tidak pernah boleh melewati sebuah titik, dan bidang dibuat sedemikian rupa sehingga, selain garis panjang sepanjang tiga titik segaris, tidak ada garis yang bahkan dekat dengan titik yang bukan ujungnya. Lalu terjadi hal yang menarik: bagaimanapun para pemain bermain, permainan yang selesai selalu punya jumlah garis dan segitiga yang sama. Dengan $n$ titik, di mana $h$ di antaranya terletak di sisi luar (pada tepi bangun cembung terkecil yang memuat semua titik, termasuk titik di tengah sisi yang lurus), gambar yang selesai punya

- $3n-3-h$ **garis**, dan
- $2n-2-h$ **segitiga**.

Misalnya, bidang dengan 12 titik dan 6 di sisi luar berakhir dengan $3\\cdot12-3-6=27$ garis dan $2\\cdot12-2-6=16$ segitiga. Tidak ada yang bisa mengubahnya: permainan adalah cara memotong daerah menjadi segitiga, dan potongan yang berbeda mengubah siapa yang mendapat poin, bukan banyaknya segitiga.

Alasannya adalah rumus Euler untuk gambar datar, yang mengatakan bahwa titik sudut, garis, dan bidang dari sebuah gambar yang terhubung terikat oleh satu persamaan. Setiap bidang dalam dari permainan yang selesai adalah segitiga, karena selama sebuah bidang punya lebih dari tiga sisi, masih bisa ditarik garis melintasinya. Menghitung bidang, sisi, dan titik sudutnya menghasilkan dua bilangan di atas. Inilah sebabnya game bisa menunjukkan **berapa garis dan segitiga yang tersisa**, dan mengapa, dengan dua pemain, jumlah segitiga yang genap berarti tidak ada yang bisa seri: garis terakhir dikurangi satu poin, jadi jumlah seluruh poinnya ganjil.

Bangun di sisi luar adalah **selubung cembung** dari titik-titik itu; itulah yang dihitung $h$. Kamu bisa membaca lebih lanjut tentang bagian-bagiannya di artikel tentang [segitiga](article:triangles).`,
        ),
      },
      {
        id: 'ways-to-play',
        heading: L('How can I play with other people?', 'Bagaimana cara bermain dengan orang lain?'),
        text: L(
          `| Way | What it is |
|---|---|
| Against the computer | you are blue and the computer is gold; choose Easy, Medium or Hard. Who starts changes every game |
| One screen | 2, 3 or 4 players share one screen and pass the mouse or the phone; the game says whose turn it is |
| Online | one player **makes a room** and shares the 4-letter code or the link; 2 to 4 players join, and the host starts the game |

An online room works like the one in Math Domino. The host's browser keeps the game and is the referee, so a line that breaks a rule is refused. If you close the page by accident, join again with the same code before your turn comes: the seat is kept until it does. A player who is away when the turn reaches them is out of that game. Only the name you type is shared with the others, and nothing is saved on a server; the room is a public channel, so share the code with friends only.`,
          `| Cara | Apa itu |
|---|---|
| Melawan komputer | kamu biru dan komputer emas; pilih Mudah, Sedang, atau Sulit. Siapa yang mulai berganti tiap permainan |
| Satu layar | 2, 3, atau 4 pemain berbagi satu layar dan bergantian memegang mouse atau ponsel; game menyebutkan giliran siapa |
| Online | satu pemain **membuat ruangan** dan membagikan kode 4 huruf atau link-nya; 2 sampai 4 pemain bergabung, dan tuan rumah memulai permainan |

Ruangan online bekerja seperti di Domino Matematika. Browser tuan rumah menyimpan permainan dan menjadi wasit, jadi garis yang melanggar aturan ditolak. Bila kamu menutup halaman tanpa sengaja, bergabunglah lagi dengan kode yang sama sebelum gilirannya tiba: kursimu disimpan sampai saat itu. Pemain yang tidak ada ketika giliran sampai kepadanya keluar dari permainan itu. Hanya nama yang kamu ketik yang dibagikan ke pemain lain, dan tidak ada yang disimpan di server; ruangannya adalah kanal publik, jadi bagikan kodenya hanya ke teman.`,
        ),
      },
    ],
    faq: [
      {
        q: L('What is Triangles?', 'Apa itu Triangles?'),
        a: L(
          'Triangles is a game of dots and lines. Players take turns to draw one straight line between two dots, and a player who closes a triangle with no dot inside scores it. When no line can be drawn, the most points wins. It is a version of a pencil-and-paper game that many people have played on a sheet of dots.',
          'Triangles adalah game titik dan garis. Pemain bergiliran menarik satu garis lurus di antara dua titik, dan pemain yang menutup sebuah segitiga tanpa titik di dalamnya mendapat poinnya. Bila tidak ada garis lagi yang bisa ditarik, poin terbanyak menang. Ini versi dari permainan kertas dan pensil yang dimainkan banyak orang di selembar kertas bertitik.',
        ),
      },
      {
        q: L('Can I play Triangles online with friends?', 'Bisakah memainkan Triangles online dengan teman?'),
        a: L(
          'Yes, with 2 to 4 players. One player makes a room and shares the 4-letter code or the link, the others join, and the host starts the game. You do not need an account. You can also play the computer, or take turns with friends on one screen.',
          'Bisa, dengan 2 sampai 4 pemain. Satu pemain membuat ruangan dan membagikan kode 4 huruf atau link-nya, yang lain bergabung, dan tuan rumah memulai permainan. Kamu tidak perlu akun. Kamu juga bisa melawan komputer, atau bergiliran dengan teman di satu layar.',
        ),
      },
      {
        q: L('Does a triangle with a dot inside score?', 'Apakah segitiga yang berisi titik mendapat poin?'),
        a: L(
          'No. A triangle scores only if there is no dot inside it. You may still draw one; it just gives nothing. The dot inside can then be joined to the corners, and the smaller triangles that makes score as usual.',
          'Tidak. Segitiga hanya mendapat poin bila tidak ada titik di dalamnya. Kamu tetap boleh menggambarnya; hanya saja tidak memberi apa-apa. Titik di dalamnya kemudian bisa dihubungkan ke sudut-sudutnya, dan segitiga yang lebih kecil yang terbentuk mendapat poin seperti biasa.',
        ),
      },
      {
        q: L('Can three dots in a straight line make a triangle?', 'Bisakah tiga titik yang segaris membentuk segitiga?'),
        a: L(
          'No. Three dots on one straight line enclose no area. Every field has one such row: the long line between its two ends would pass through the middle dot, so it cannot be drawn. Draw the two short lines instead, and use them as sides of triangles with other dots.',
          'Tidak. Tiga titik pada satu garis lurus tidak membatasi daerah apa pun. Setiap bidang punya satu deret seperti itu: garis panjang di antara kedua ujungnya akan melewati titik tengah, jadi tidak bisa ditarik. Tarik saja dua garis pendeknya, lalu jadikan sisi segitiga bersama titik-titik lain.',
        ),
      },
      {
        q: L('Do I get another turn after closing a triangle?', 'Apakah aku mendapat giliran lagi setelah menutup segitiga?'),
        a: L(
          'No. Every turn is exactly one line, whether it scores or not. That is why it matters not to give away the third side of a triangle: the next player takes it.',
          'Tidak. Setiap giliran tepat satu garis, mendapat poin atau tidak. Karena itu penting untuk tidak memberikan sisi ketiga sebuah segitiga: pemain berikutnya yang mengambilnya.',
        ),
      },
      {
        q: L('Why does the last line cost one point?', 'Mengapa garis terakhir dikurangi satu poin?'),
        a: L(
          'To make the game fair. The number of lines on a field is fixed, so the dots and the starting player already decide who draws the last one, and near the end almost every line closes a triangle. When two equal computer players played thousands of games without this rule, the one with the last line won about 7 in 10. With one point off, it is about half.',
          'Supaya permainannya adil. Banyaknya garis di sebuah bidang sudah tetap, jadi letak titik dan pemain yang mulai sudah menentukan siapa yang menarik garis terakhir, dan menjelang akhir hampir setiap garis menutup segitiga. Saat dua pemain komputer yang sama kuat memainkan ribuan permainan tanpa aturan ini, penarik garis terakhir menang sekitar 7 dari 10 kali. Dengan dikurangi satu poin, menjadi sekitar separuhnya.',
        ),
      },
      {
        q: L('Can a game end in a tie?', 'Bisakah permainan berakhir seri?'),
        a: L(
          'Yes, when the players have the same number of points. Every game on a field ends with the same total (shown as "triangles left" while you play), and the last line costs one point. So with two players, an even number of triangles can never tie, and an odd number can.',
          'Bisa, bila poin para pemain sama. Setiap permainan di sebuah bidang berakhir dengan total yang sama (ditampilkan sebagai "segitiga tersisa" saat bermain), dan garis terakhir dikurangi satu poin. Jadi dengan dua pemain, jumlah segitiga yang genap tidak mungkin seri, dan yang ganjil mungkin.',
        ),
      },
      {
        q: L('How does the computer play?', 'Bagaimana komputer bermain?'),
        a: L(
          'On Easy it mostly draws at random, though it often takes a triangle that is there. On Medium it takes triangles and looks one move ahead so as not to give any away. On Hard it does that too and, for the last 16 lines or so, tries every possible game to the end and plays the best line.',
          'Pada Mudah, komputer kebanyakan menarik garis secara acak, walau sering mengambil segitiga yang tersedia. Pada Sedang, ia mengambil segitiga dan melihat satu langkah ke depan supaya tidak memberikannya. Pada Sulit, ia juga begitu dan, untuk sekitar 16 garis terakhir, mencoba semua kemungkinan permainan sampai akhir dan memainkan garis terbaik.',
        ),
      },
      {
        q: L('Can I play it on a phone?', 'Bisakah dimainkan di ponsel?'),
        a: L(
          'Yes. On a phone the field stands upright to use the whole screen. Drag from one dot to another, or tap the first dot and then the second. On a computer you can use the mouse, or the keyboard: Tab between the dots and Enter to choose one.',
          'Bisa. Di ponsel bidang berdiri tegak supaya memakai seluruh layar. Seret dari satu titik ke titik lain, atau ketuk titik pertama lalu titik kedua. Di komputer kamu bisa memakai mouse, atau keyboard: Tab di antara titik dan Enter untuk memilihnya.',
        ),
      },
    ],
    teaches: [
      L('Triangles, and what makes three lines a triangle', 'Segitiga, dan apa yang membuat tiga garis menjadi segitiga'),
      L('Spatial reasoning: which lines cross and which do not', 'Penalaran ruang: garis mana yang berpotongan dan mana yang tidak'),
      L('Planning ahead and thinking about what an opponent can do', 'Merencanakan ke depan dan memikirkan apa yang bisa dilakukan lawan'),
      L('Counting with a formula (Euler\'s formula for flat drawings)', 'Menghitung dengan sebuah rumus (rumus Euler untuk gambar datar)'),
    ],
  },
  {
    id: 'sumplete',
    slug: { en: 'sumplete', id: 'sumplete' },
    icon: '➕',
    title: L('Sumplete: Cross Out Digits to Reach the Sums', 'Sumplete: Coret Angka sampai Jumlahnya Pas'),
    seoTitle: L('Sumplete: a Free Number Sum Puzzle', 'Sumplete: Teka-teki Jumlah Angka Gratis'),
    description: L(
      'A free Sumplete puzzle with 72 puzzles: six square sizes, 4×4 to 9×9, and three rectangles up to 7×10. Cross out digits from the grid so that what is left in every row and every column adds up to the number beside it. Every puzzle has exactly one answer, found by adding and subtracting alone, with no guessing.',
      'Teka-teki Sumplete gratis dengan 72 teka-teki: enam ukuran persegi, 4×4 sampai 9×9, dan tiga persegi panjang sampai 7×10. Coret angka dari kotak sehingga angka yang tersisa di setiap baris dan kolom berjumlah sama dengan angka di sampingnya. Setiap teka-teki punya tepat satu jawaban, yang ditemukan hanya dengan menambah dan mengurangi, tanpa menebak.',
    ),
    keywords: L(
      'sumplete, sumplete puzzle, number sum puzzle, cross out numbers puzzle, sum puzzle game, free logic puzzle online, arithmetic puzzle, addition puzzle game, mental math puzzle, puzzle with one solution, learn addition by playing',
      'sumplete, teka-teki sumplete, teka-teki jumlah angka, game mencoret angka, game teka-teki penjumlahan, teka-teki logika online gratis, teka-teki aritmetika, latihan penjumlahan, hitung cepat, teka-teki dengan satu jawaban, belajar penjumlahan sambil bermain',
    ),
    tagline: L('Cross out digits until every row and column adds up.', 'Coret angka sampai setiap baris dan kolom berjumlah pas.'),
    answer: L(
      '**Sumplete is a number puzzle on a grid: every cell holds a digit from 1 to 9, and every row and every column has a number beside it. You cross out digits until the digits that are left in each row and each column add up to that number.** Every puzzle here has exactly one answer, and you can always reach it with addition and subtraction alone, without guessing. There are 72 puzzles in nine sizes, six square and three rectangular, and you play with a tap, a drag or the keyboard.',
      '**Sumplete adalah teka-teki angka di atas kotak: setiap petak berisi satu angka dari 1 sampai 9, dan setiap baris serta kolom punya angka di sampingnya. Kamu mencoret angka sampai angka yang tersisa di tiap baris dan kolom berjumlah sama dengan angka itu.** Setiap teka-teki di sini punya tepat satu jawaban, dan kamu selalu bisa mencapainya hanya dengan menambah dan mengurangi, tanpa menebak. Ada 72 teka-teki dalam sembilan ukuran, enam persegi dan tiga persegi panjang, dan kamu bermain dengan ketukan, geseran, atau keyboard.',
    ),
    published: '2026-12-03',
    updated: '2026-12-03',
    sections: [
      {
        id: 'how-to-play',
        heading: L('How do you play Sumplete?', 'Bagaimana cara memainkan Sumplete?'),
        text: L(
          `1. Pick a puzzle. Beside every row and above every column stands a big number: the sum its digits must make. Under it, a small number shows what the digits add up to **right now**, counting every digit that is not crossed out.
2. **Press a digit** to cross it out. Press it again to **circle** it, a way to remember a digit you are sure must stay, and once more to clear the mark. You can also **drag** across digits to mark several at once.
3. With the keyboard, move with the **arrow keys** and press **Space** or **Enter** to change the digit. **D** crosses out, **K** circles, **C** clears.
4. Keep going until every row and every column adds up. The game notices by itself and shows **Solved!**
5. **Undo** (Z) takes back a move, **Restart** (R) clears your marks, **Check** tells you what is wrong (if anything), and **Hint** (H) points at a digit: first a mark that is not right, otherwise a digit that one row or one column decides.

A big number gets a colored background when its line adds up, and a ring when you have made a mistake: the circled digits alone are already more than the number, or so much is crossed out that what is left is less than the number.

**Time and records.** The board stays covered until you press **Start**, and the clock starts then. **Pause** (P) stops the clock and covers the board again until you press **Resume**; the clock also stops while the page is hidden. Your fastest time for each puzzle is shown on its button. A puzzle solved with **Hint** counts as solved, but that time is not a record. **Restart** clears the board while the clock goes on; **Play it again** after solving starts a new clock.`,
          `1. Pilih sebuah teka-teki. Di samping setiap baris dan di atas setiap kolom ada angka besar: jumlah yang harus dibuat oleh angka-angkanya. Di bawahnya, angka kecil menunjukkan jumlah angka-angka itu **saat ini**, dengan semua angka yang tidak dicoret.
2. **Tekan sebuah angka** untuk mencoretnya. Tekan lagi untuk **melingkarinya**, cara mengingat angka yang kamu yakini harus tetap, dan sekali lagi untuk menghapus tanda. Kamu juga bisa **menggeser** melintasi angka untuk menandai beberapa sekaligus.
3. Dengan keyboard, berpindah dengan **tombol panah** dan tekan **Spasi** atau **Enter** untuk mengubah angka. **D** mencoret, **K** melingkari, **C** menghapus tanda.
4. Teruskan sampai setiap baris dan kolom berjumlah pas. Game menyadarinya sendiri dan menampilkan **Selesai!**
5. **Undo** (Z) menarik satu langkah, **Ulang** (R) menghapus tandamu, **Periksa** memberi tahu apa yang salah (kalau ada), dan **Petunjuk** (H) menunjuk sebuah angka: pertama tanda yang belum benar, kalau tidak ada maka angka yang ditentukan oleh satu baris atau satu kolom.

Angka besar diberi latar berwarna bila garisnya sudah berjumlah pas, dan diberi lingkaran bila kamu membuat kesalahan: angka yang dilingkari saja sudah lebih besar dari angkanya, atau begitu banyak yang dicoret sehingga sisanya kurang dari angkanya.

**Waktu dan rekor.** Papan tertutup sampai kamu menekan **Mulai**, dan jam berjalan sejak saat itu. **Jeda** (P) menghentikan jam dan menutup papan lagi sampai kamu menekan **Lanjut**; jam juga berhenti saat halaman tidak terlihat. Waktu tercepatmu untuk tiap teka-teki tampil di tombolnya. Teka-teki yang diselesaikan dengan **Petunjuk** tetap dianggap selesai, tetapi waktunya tidak menjadi rekor. **Ulang** mengosongkan kotak sementara jam tetap berjalan; **Main lagi** setelah selesai memulai jam baru.`,
        ),
      },
      {
        id: 'the-rules',
        heading: L('What are the rules of Sumplete?', 'Apa aturan Sumplete?'),
        text: L(
          `| Rule | What it means |
|---|---|
| Cross out digits | a digit is either crossed out or it stays; nothing is written in, and no digit changes |
| Rows add up | the digits that stay in a row add up to the number beside it |
| Columns add up | the digits that stay in a column add up to the number above it |

A good Sumplete puzzle has **exactly one answer**. In this game every puzzle was checked by two different solvers to have one answer, and more: the first solver needs no guess at all, so looking at one row or one column at a time is always enough to find the next digit.`,
          `| Aturan | Artinya |
|---|---|
| Coret angka | sebuah angka dicoret atau tetap; tidak ada yang ditulis, dan tidak ada angka yang berubah |
| Baris berjumlah pas | angka yang tetap di sebuah baris berjumlah sama dengan angka di sampingnya |
| Kolom berjumlah pas | angka yang tetap di sebuah kolom berjumlah sama dengan angka di atasnya |

Teka-teki Sumplete yang baik punya **tepat satu jawaban**. Di game ini setiap teka-teki sudah diperiksa oleh dua solver berbeda bahwa jawabannya satu, dan lebih dari itu: solver pertama sama sekali tidak perlu menebak, jadi melihat satu baris atau satu kolom pada satu waktu selalu cukup untuk menemukan angka berikutnya.`,
        ),
      },
      {
        id: 'how-to-solve',
        heading: L('How do you solve a Sumplete puzzle?', 'Bagaimana cara menyelesaikan teka-teki Sumplete?'),
        text: L(
          `- **Find how much must go.** Add all the digits of a line and subtract its number. That is the total of the digits you have to cross out in that line. If it is 0, nothing is crossed out there.
- **A digit that is too big stays out.** If the number of a line is 6, a 9 in it cannot stay.
- **One digit has to go.** When the amount to remove equals a digit of the line, and no two or more digits can make that amount instead, that digit goes.
- **A line that adds up on its own.** When the number of a line equals the sum of all its digits, none of them is crossed out.
- **Use rows and columns together.** A digit you settle in a row is a clue for its column. Circle the digits you are sure of, so that you can see what is left to decide.
- **Check the totals.** All the amounts to remove in the rows together equal all the amounts to remove in the columns together, since both count the same crossed-out digits.

If you are stuck, press **Hint**: it never marks a digit for you, it only points at one.`,
          `- **Cari berapa yang harus hilang.** Jumlahkan semua angka sebuah garis lalu kurangi dengan angkanya. Itulah jumlah angka yang harus kamu coret di garis itu. Kalau hasilnya 0, tidak ada yang dicoret di sana.
- **Angka yang terlalu besar harus keluar.** Kalau angka sebuah garis adalah 6, angka 9 di dalamnya tidak bisa tetap.
- **Satu angka harus pergi.** Kalau jumlah yang harus dibuang sama dengan satu angka di garis itu, dan tidak ada dua angka atau lebih yang bisa membuat jumlah itu, angka tersebut dicoret.
- **Garis yang pas dengan sendirinya.** Kalau angka sebuah garis sama dengan jumlah semua angkanya, tidak ada yang dicoret.
- **Pakai baris dan kolom bersama.** Angka yang kamu tentukan di sebuah baris adalah petunjuk bagi kolomnya. Lingkari angka yang kamu yakini, agar terlihat apa yang masih harus diputuskan.
- **Periksa totalnya.** Semua jumlah yang harus dibuang di baris-baris sama dengan semua jumlah yang harus dibuang di kolom-kolom, karena keduanya menghitung angka tercoret yang sama.

Bila buntu, tekan **Petunjuk**: ia tidak pernah menandai angka untukmu, hanya menunjuknya.`,
        ),
      },
      {
        id: 'sizes',
        heading: L('How big are the puzzles?', 'Seberapa besar teka-tekinya?'),
        text: L(
          `| Size | Puzzles | What it is like |
|---|---|---|
| 4×4 Tiny | 8 | learn the idea on a small grid |
| 5×5 Small | 8 | big digits and small numbers decide a lot |
| 6×6 Medium | 8 | rows and columns help each other |
| 7×7 Large | 8 | longer lines, more ways to reach a number |
| 8×8 Big | 8 | keep track of what is still to cross out |
| 9×9 Huge | 8 | the big ones |
| 4×6 or 6×4, small rectangle | 8 | upright on a phone, on its side on a computer |
| 6×9 or 9×6, medium rectangle | 8 | rows and columns of different lengths |
| 7×10 or 10×7, large rectangle | 8 | the most cells |

The three rectangles stand upright on a narrow screen such as a phone held upright (4 columns and 6 rows for the small one), and lie on their side on a wider one such as a computer or a tablet (6 columns and 4 rows). It is the same puzzle turned over its diagonal, so turning the phone or resizing the window keeps your marks.

Inside each size the puzzles climb: the first has the fewest ways to reach its numbers, the last the most. All sizes are open from the start. A puzzle is solved or not, and your fastest time for it is kept; your moves and your mistakes are not counted.`,
          `| Ukuran | Teka-teki | Rasanya |
|---|---|---|
| 4×4 Mungil | 8 | pelajari idenya di kotak kecil |
| 5×5 Kecil | 8 | angka besar dan jumlah kecil menentukan banyak hal |
| 6×6 Sedang | 8 | baris dan kolom saling membantu |
| 7×7 Besar | 8 | garis lebih panjang, lebih banyak cara mencapai sebuah angka |
| 8×8 Lebar | 8 | catat apa yang masih harus dicoret |
| 9×9 Raksasa | 8 | yang besar |
| 4×6 atau 6×4, persegi panjang kecil | 8 | tegak di HP, melebar di komputer |
| 6×9 atau 9×6, persegi panjang sedang | 8 | panjang baris dan kolom berbeda |
| 7×10 atau 10×7, persegi panjang besar | 8 | petak yang paling banyak |

Tiga persegi panjang berdiri tegak di layar sempit, misalnya HP yang dipegang tegak (4 kolom dan 6 baris untuk yang kecil), dan rebah melebar di layar yang lebih lebar, misalnya komputer atau tablet (6 kolom dan 4 baris). Teka-tekinya sama, hanya dibalik pada diagonalnya, jadi memutar HP atau mengubah ukuran jendela tidak menghapus tandamu.

Di dalam tiap ukuran teka-tekinya menanjak: yang pertama punya paling sedikit cara untuk mencapai angkanya, yang terakhir paling banyak. Semua ukuran terbuka sejak awal. Sebuah teka-teki selesai atau belum, dan waktu tercepatmu dicatat; langkah dan kesalahanmu tidak dihitung.`,
        ),
      },
    ],
    faq: [
      {
        q: L('What is Sumplete?', 'Apa itu Sumplete?'),
        a: L(
          'Sumplete is a number puzzle played on a grid of digits. Every row and every column has a target sum, and you cross out digits until what is left in each line adds up to its target.',
          'Sumplete adalah teka-teki angka yang dimainkan di kotak berisi angka. Setiap baris dan kolom punya jumlah target, dan kamu mencoret angka sampai sisanya di tiap garis berjumlah sama dengan targetnya.',
        ),
      },
      {
        q: L('Do I have to guess?', 'Apakah aku harus menebak?'),
        a: L(
          'No. Every puzzle has exactly one answer and can be solved by adding and subtracting. A solver written for this game checked that each puzzle has one answer and needs no guess, and a second, different solver checked the answer again.',
          'Tidak. Setiap teka-teki punya tepat satu jawaban dan bisa diselesaikan dengan menambah dan mengurangi. Sebuah solver yang ditulis untuk game ini memeriksa bahwa tiap teka-teki punya satu jawaban dan tidak perlu menebak, dan solver kedua yang berbeda memeriksa jawabannya lagi.',
        ),
      },
      {
        q: L('What does circling a digit do?', 'Apa gunanya melingkari angka?'),
        a: L(
          'Nothing for the answer: a digit that is not crossed out counts either way. A circle is only your own note that you are sure the digit stays, and the game warns you when the circled digits of a line already add up to more than its number.',
          'Tidak mengubah jawaban: angka yang tidak dicoret dihitung baik dilingkari maupun tidak. Lingkaran hanya catatanmu sendiri bahwa angka itu pasti tetap, dan game memperingatkan bila angka yang dilingkari di sebuah garis sudah berjumlah lebih dari angkanya.',
        ),
      },
      {
        q: L('What do Check and Hint do?', 'Apa fungsi Periksa dan Petunjuk?'),
        a: L(
          'Check says what is wrong right now, without telling you where the answer is. Hint points at one digit: first a mark of yours that is not right, then a digit that one row or one column decides, so you still have to work out whether it stays or goes.',
          'Periksa memberi tahu apa yang sedang salah, tanpa memberi tahu di mana jawabannya. Petunjuk menunjuk satu angka: pertama tanda milikmu yang belum benar, lalu angka yang ditentukan oleh satu baris atau satu kolom, sehingga kamu tetap harus mencari apakah angka itu tetap atau dicoret.',
        ),
      },
      {
        q: L('Can I play it on a phone?', 'Bisakah dimainkan di ponsel?'),
        a: L(
          'Yes. Tap a digit to cross it out, tap again to circle it, and drag across digits to mark several. The rectangle puzzles stand upright there. On a computer you can also use the arrow keys, Space, D, K, Z to undo, R to restart and H for a hint.',
          'Bisa. Ketuk sebuah angka untuk mencoretnya, ketuk lagi untuk melingkarinya, dan geser melintasi angka untuk menandai beberapa sekaligus. Teka-teki persegi panjang tampil tegak di sana. Di komputer kamu juga bisa memakai tombol panah, Spasi, D, K, Z untuk Undo, R untuk Ulang, dan H untuk petunjuk.',
        ),
      },
      {
        q: L('Does it save my progress?', 'Apakah progresku disimpan?'),
        a: L(
          'Yes. Solved puzzles and fastest times are kept in this browser. If you sign in, they are kept in your account too, so you find them on another device; what you solved before signing in is added to the account. The fastest times also appear, with the name of the account, on the leaderboard that signed-in users see.',
          'Ya. Teka-teki yang selesai dan waktu tercepat disimpan di browser ini. Kalau kamu masuk, semuanya juga disimpan di akunmu, jadi bisa dibuka di perangkat lain; yang kamu selesaikan sebelum masuk ikut ditambahkan ke akun. Waktu tercepat juga tampil, beserta nama akunnya, di papan peringkat yang dilihat pengguna yang sudah masuk.',
        ),
      },
    ],
    teaches: [
      L('Mental addition and subtraction', 'Penjumlahan dan pengurangan di dalam kepala'),
      L('Finding which numbers make a given sum', 'Mencari angka-angka yang membuat jumlah tertentu'),
      L('Logical deduction without guessing', 'Deduksi logis tanpa menebak'),
      L('Using rows and columns together', 'Memakai baris dan kolom bersama-sama'),
    ],
  },
  {
    id: 'nonogram',
    slug: { en: 'nonograms', id: 'nonogram' },
    icon: '🖼️',
    title: L('Nonograms: Fill the Grid by the Numbers', 'Nonogram: Isi Kotak Menurut Angka'),
    seoTitle: L('Nonograms: a Free Picross-Style Logic Puzzle', 'Nonogram: Teka-teki Logika Gambar Angka Gratis'),
    description: L(
      'A free Nonogram puzzle (also called Picross, Griddlers or Hanjie) with 64 puzzles: five square sizes, 5×5 to 12×12, and three rectangles up to 10×15. Fill cells so that every row and column shows its numbers. Every puzzle has exactly one answer, found by reasoning on one line at a time, with no guessing.',
      'Teka-teki Nonogram gratis (juga dikenal sebagai Picross, Griddlers, atau Hanjie) dengan 64 teka-teki: lima ukuran persegi, 5×5 sampai 12×12, dan tiga persegi panjang sampai 10×15. Isi petak sehingga setiap baris dan kolom menunjukkan angkanya. Setiap teka-teki punya tepat satu jawaban, yang ditemukan dengan bernalar satu garis pada satu waktu, tanpa menebak.',
    ),
    keywords: L(
      'nonogram, nonograms, picross, griddlers, hanjie, paint by numbers puzzle, logic puzzle game, free logic puzzle online, picture logic puzzle, deduction puzzle, puzzle with one solution, learn logic by playing',
      'nonogram, teka-teki nonogram, picross, griddlers, hanjie, teka-teki mewarnai menurut angka, game teka-teki logika, teka-teki logika online gratis, teka-teki gambar angka, teka-teki deduksi, teka-teki dengan satu jawaban, belajar logika sambil bermain',
    ),
    tagline: L('Fill the cells that the numbers ask for.', 'Isi petak sesuai angka yang diminta.'),
    answer: L(
      '**A Nonogram is a logic puzzle on a grid: beside every row and above every column stand numbers, and each number is the length of a run of filled cells in that line, in that order, with at least one empty cell between two runs.** You fill the cells so that every line shows its numbers, and a picture appears. Every puzzle here has exactly one answer, and you can always reach it by reasoning on one row or one column at a time, without guessing. There are 64 puzzles in eight sizes, five square and three rectangular, and you play with a tap, a drag or the keyboard.',
      '**Nonogram adalah teka-teki logika di atas kotak: di samping setiap baris dan di atas setiap kolom ada angka, dan setiap angka adalah panjang satu barisan petak terisi di garis itu, berurutan, dengan paling sedikit satu petak kosong di antara dua barisan.** Kamu mengisi petak sehingga setiap garis menunjukkan angkanya, lalu sebuah gambar muncul. Setiap teka-teki di sini punya tepat satu jawaban, dan kamu selalu bisa mencapainya dengan bernalar pada satu baris atau satu kolom pada satu waktu, tanpa menebak. Ada 64 teka-teki dalam delapan ukuran, lima persegi dan tiga persegi panjang, dan kamu bermain dengan ketukan, geseran, atau keyboard.',
    ),
    published: '2026-12-03',
    updated: '2026-12-03',
    sections: [
      {
        id: 'how-to-play',
        heading: L('How do you play Nonograms?', 'Bagaimana cara memainkan Nonogram?'),
        text: L(
          `1. Pick a puzzle. Beside every row and above every column stand numbers. A line with "3 1" has a run of three filled cells, then at least one empty cell, then one filled cell.
2. **Press a cell** to fill it. Press it again to **cross** it (a cell you know is empty), and once more to clear it. You can also **drag** across cells to mark several at once.
3. With the keyboard, move with the **arrow keys** and press **Space** or **Enter** to change the cell. **F** fills, **X** crosses, **C** clears.
4. Keep going until every row and every column shows its numbers. The game notices by itself and shows **Solved!**
5. **Undo** (Z) takes back a move, **Restart** (R) clears your marks, **Check** tells you whether a line can not be completed (if any), and **Hint** (H) points at a cell: first a mark that is not right, otherwise a cell that one row or one column decides.

The numbers of a line fade when the line shows them, and get a ring when the marks on the line can not be completed with its numbers.

**Time and records.** The board stays covered until you press **Start**, and the clock starts then. **Pause** (P) stops the clock and covers the board again until you press **Resume**; the clock also stops while the page is hidden. Your fastest time for each puzzle is shown on its button. A puzzle solved with **Hint** counts as solved, but that time is not a record. **Restart** clears the board while the clock goes on; **Play it again** after solving starts a new clock.`,
          `1. Pilih sebuah teka-teki. Di samping setiap baris dan di atas setiap kolom ada angka. Garis dengan "3 1" punya satu barisan tiga petak terisi, lalu paling sedikit satu petak kosong, lalu satu petak terisi.
2. **Tekan sebuah petak** untuk mengisinya. Tekan lagi untuk **menyilangnya** (petak yang kamu tahu kosong), dan sekali lagi untuk menghapus tanda. Kamu juga bisa **menggeser** melintasi petak untuk menandai beberapa sekaligus.
3. Dengan keyboard, berpindah dengan **tombol panah** dan tekan **Spasi** atau **Enter** untuk mengubah petak. **F** mengisi, **X** menyilang, **C** menghapus tanda.
4. Teruskan sampai setiap baris dan kolom menunjukkan angkanya. Game menyadarinya sendiri dan menampilkan **Selesai!**
5. **Undo** (Z) menarik satu langkah, **Ulang** (R) menghapus tandamu, **Periksa** memberi tahu apakah ada garis yang tidak mungkin dilengkapi, dan **Petunjuk** (H) menunjuk sebuah petak: pertama tanda yang belum benar, kalau tidak ada maka petak yang ditentukan oleh satu baris atau satu kolom.

Angka sebuah garis memudar saat garis itu sudah menunjukkannya, dan diberi lingkaran bila tanda pada garis itu tidak mungkin dilengkapi dengan angkanya.

**Waktu dan rekor.** Papan tertutup sampai kamu menekan **Mulai**, dan jam berjalan sejak saat itu. **Jeda** (P) menghentikan jam dan menutup papan lagi sampai kamu menekan **Lanjut**; jam juga berhenti saat halaman tidak terlihat. Waktu tercepatmu untuk tiap teka-teki tampil di tombolnya. Teka-teki yang diselesaikan dengan **Petunjuk** tetap dianggap selesai, tetapi waktunya tidak menjadi rekor. **Ulang** mengosongkan kotak sementara jam tetap berjalan; **Main lagi** setelah selesai memulai jam baru.`,
        ),
      },
      {
        id: 'the-rules',
        heading: L('What are the rules of Nonograms?', 'Apa aturan Nonogram?'),
        text: L(
          `| Rule | What it means |
|---|---|
| Numbers are runs | each number is the length of one run of filled cells in its line |
| Same order | the runs come in the order of the numbers, from left to right in a row and from top to bottom in a column |
| A gap between runs | two runs are never next to each other: at least one empty cell lies between them |
| Nothing else is filled | every filled cell belongs to one of the runs |

A good Nonogram has **exactly one answer**. In this game every puzzle was checked by two different solvers to have one answer, and more: the first solver needs no guess at all, so looking at one row or one column at a time is always enough to find the next cell.`,
          `| Aturan | Artinya |
|---|---|
| Angka adalah barisan | setiap angka adalah panjang satu barisan petak terisi di garisnya |
| Urutan sama | barisan muncul dalam urutan angka, dari kiri ke kanan di baris dan dari atas ke bawah di kolom |
| Ada celah antarbarisan | dua barisan tidak pernah berdampingan: paling sedikit satu petak kosong ada di antaranya |
| Tidak ada yang lain | setiap petak terisi termasuk salah satu barisan |

Nonogram yang baik punya **tepat satu jawaban**. Di game ini setiap teka-teki sudah diperiksa oleh dua solver berbeda bahwa jawabannya satu, dan lebih dari itu: solver pertama sama sekali tidak perlu menebak, jadi melihat satu baris atau satu kolom pada satu waktu selalu cukup untuk menemukan petak berikutnya.`,
        ),
      },
      {
        id: 'how-to-solve',
        heading: L('How do you solve a Nonogram?', 'Bagaimana cara menyelesaikan Nonogram?'),
        text: L(
          `- **Big numbers fix cells.** In a line of 10 with the number 7, the run can slide only 3 cells, so the middle 4 cells are filled whichever way it lies. In general a number $n$ in a line of length $L$ fixes $2n-L$ cells when that is positive.
- **A line that is full.** When the numbers and the gaps between them add up to the length of the line, there is only one way to place them: fill the runs and cross the gaps.
- **Empty lines and complete lines.** A line with no number has nothing filled. A line whose runs are all placed gets its other cells crossed.
- **Start at the edge.** If the first cell of a row is filled and its first number is 3, the first three cells are filled and the fourth is crossed.
- **Cross what can not be reached.** A cell that no run can cover, because the runs are too long or too many to leave it, is empty. Cross it.
- **Use rows and columns together.** A cell you settle in a row is a clue for its column. Go back and forth between them.

If you are stuck, press **Hint**: it never marks a cell for you, it only points at one.`,
          `- **Angka besar menentukan petak.** Di garis sepanjang 10 dengan angka 7, barisan itu hanya bisa bergeser 3 petak, jadi 4 petak di tengah pasti terisi ke mana pun barisan itu berada. Secara umum angka $n$ di garis sepanjang $L$ menentukan $2n-L$ petak bila nilainya positif.
- **Garis yang penuh.** Bila angka-angka dan celah di antaranya berjumlah sama dengan panjang garis, hanya ada satu cara menaruhnya: isi barisannya dan silang celahnya.
- **Garis kosong dan garis lengkap.** Garis tanpa angka tidak punya petak terisi. Garis yang semua barisannya sudah terpasang, petak lainnya disilang.
- **Mulai dari tepi.** Kalau petak pertama sebuah baris terisi dan angka pertamanya 3, tiga petak pertama terisi dan petak keempat disilang.
- **Silang yang tidak terjangkau.** Petak yang tidak bisa ditutupi barisan mana pun, karena barisannya terlalu panjang atau terlalu banyak untuk menyisakannya, adalah kosong. Silang saja.
- **Pakai baris dan kolom bersama.** Petak yang kamu tentukan di sebuah baris adalah petunjuk bagi kolomnya. Bolak-baliklah di antara keduanya.

Bila buntu, tekan **Petunjuk**: ia tidak pernah menandai petak untukmu, hanya menunjuknya.`,
        ),
      },
      {
        id: 'sizes',
        heading: L('How big are the puzzles?', 'Seberapa besar teka-tekinya?'),
        text: L(
          `| Size | Puzzles | What it is like |
|---|---|---|
| 5×5 Tiny | 8 | learn what the numbers mean |
| 6×6 Small | 8 | long runs fix their cells at once |
| 8×8 Medium | 8 | rows and columns start to help each other |
| 10×10 Large | 8 | cross out what can not be filled |
| 12×12 Huge | 8 | the big ones |
| 5×8 or 8×5, small rectangle | 8 | upright on a phone, on its side on a computer |
| 7×10 or 10×7, medium rectangle | 8 | rows and columns of different lengths |
| 10×15 or 15×10, large rectangle | 8 | the most cells |

The three rectangles stand upright on a narrow screen such as a phone held upright (5 columns and 8 rows for the small one), and lie on their side on a wider one such as a computer or a tablet (8 columns and 5 rows). It is the same puzzle turned over its diagonal, with the numbers of the rows and of the columns swapping places, so turning the phone or resizing the window keeps your marks.

Inside each size the puzzles climb: the first needs the fewest rounds of looking at every line, the last the most. All sizes are open from the start. A puzzle is solved or not, and your fastest time for it is kept; your moves and your mistakes are not counted.`,
          `| Ukuran | Teka-teki | Rasanya |
|---|---|---|
| 5×5 Mungil | 8 | pelajari arti angka-angkanya |
| 6×6 Kecil | 8 | barisan panjang langsung menentukan petaknya |
| 8×8 Sedang | 8 | baris dan kolom mulai saling membantu |
| 10×10 Besar | 8 | silang petak yang tidak mungkin diisi |
| 12×12 Raksasa | 8 | yang besar |
| 5×8 atau 8×5, persegi panjang kecil | 8 | tegak di HP, melebar di komputer |
| 7×10 atau 10×7, persegi panjang sedang | 8 | panjang baris dan kolom berbeda |
| 10×15 atau 15×10, persegi panjang besar | 8 | petak yang paling banyak |

Tiga persegi panjang berdiri tegak di layar sempit, misalnya HP yang dipegang tegak (5 kolom dan 8 baris untuk yang kecil), dan rebah melebar di layar yang lebih lebar, misalnya komputer atau tablet (8 kolom dan 5 baris). Teka-tekinya sama, hanya dibalik pada diagonalnya, dengan angka baris dan angka kolom bertukar tempat, jadi memutar HP atau mengubah ukuran jendela tidak menghapus tandamu.

Di dalam tiap ukuran teka-tekinya menanjak: yang pertama butuh putaran paling sedikit untuk melihat setiap garis, yang terakhir paling banyak. Semua ukuran terbuka sejak awal. Sebuah teka-teki selesai atau belum, dan waktu tercepatmu dicatat; langkah dan kesalahanmu tidak dihitung.`,
        ),
      },
    ],
    faq: [
      {
        q: L('What is a Nonogram?', 'Apa itu Nonogram?'),
        a: L(
          'A Nonogram is a logic puzzle played on a grid. The numbers beside every row and above every column tell the lengths of the runs of filled cells in that line, and you fill the grid until every line matches. The same puzzle is also called Picross, Griddlers or Hanjie.',
          'Nonogram adalah teka-teki logika yang dimainkan di kotak. Angka di samping setiap baris dan di atas setiap kolom menyebut panjang barisan petak terisi di garis itu, dan kamu mengisi kotak sampai setiap garis cocok. Teka-teki yang sama juga dikenal sebagai Picross, Griddlers, atau Hanjie.',
        ),
      },
      {
        q: L('Do I have to guess?', 'Apakah aku harus menebak?'),
        a: L(
          'No. Every puzzle has exactly one answer and can be solved by reasoning on one row or one column at a time. A solver written for this game checked that each puzzle has one answer and needs no guess, and a second, different solver checked the answer again.',
          'Tidak. Setiap teka-teki punya tepat satu jawaban dan bisa diselesaikan dengan bernalar pada satu baris atau satu kolom pada satu waktu. Sebuah solver yang ditulis untuk game ini memeriksa bahwa tiap teka-teki punya satu jawaban dan tidak perlu menebak, dan solver kedua yang berbeda memeriksa jawabannya lagi.',
        ),
      },
      {
        q: L('What is the cross for?', 'Untuk apa silang?'),
        a: L(
          'A crossed cell is a cell you know is empty. It changes nothing in the answer, because only the filled cells count, but it helps you remember what you have worked out, and the game uses it: a line whose marks can not be completed gets a ring.',
          'Petak yang disilang adalah petak yang kamu tahu kosong. Silang tidak mengubah jawaban, karena hanya petak terisi yang dihitung, tetapi membantumu mengingat apa yang sudah kamu simpulkan, dan game memakainya: garis yang tandanya tidak mungkin dilengkapi diberi lingkaran.',
        ),
      },
      {
        q: L('What do Check and Hint do?', 'Apa fungsi Periksa dan Petunjuk?'),
        a: L(
          'Check says whether a row or a column can no longer show its numbers with the marks you made, without telling you where the answer is. Hint points at one cell: first a mark of yours that is not right, then a cell that one row or one column decides, so you still have to work out whether it is filled or empty.',
          'Periksa memberi tahu apakah ada baris atau kolom yang tidak mungkin lagi menunjukkan angkanya dengan tanda yang kamu buat, tanpa memberi tahu di mana jawabannya. Petunjuk menunjuk satu petak: pertama tanda milikmu yang belum benar, lalu petak yang ditentukan oleh satu baris atau satu kolom, sehingga kamu tetap harus mencari apakah petak itu terisi atau kosong.',
        ),
      },
      {
        q: L('Can I play it on a phone?', 'Bisakah dimainkan di ponsel?'),
        a: L(
          'Yes. Tap a cell to fill it, tap again to cross it, and drag across cells to mark several. The rectangle puzzles stand upright there. On a computer you can also use the arrow keys, Space, F, X, Z to undo, R to restart and H for a hint.',
          'Bisa. Ketuk sebuah petak untuk mengisinya, ketuk lagi untuk menyilangnya, dan geser melintasi petak untuk menandai beberapa sekaligus. Teka-teki persegi panjang tampil tegak di sana. Di komputer kamu juga bisa memakai tombol panah, Spasi, F, X, Z untuk Undo, R untuk Ulang, dan H untuk petunjuk.',
        ),
      },
      {
        q: L('Does it save my progress?', 'Apakah progresku disimpan?'),
        a: L(
          'Yes. Solved puzzles and fastest times are kept in this browser. If you sign in, they are kept in your account too, so you find them on another device; what you solved before signing in is added to the account. The fastest times also appear, with the name of the account, on the leaderboard that signed-in users see.',
          'Ya. Teka-teki yang selesai dan waktu tercepat disimpan di browser ini. Kalau kamu masuk, semuanya juga disimpan di akunmu, jadi bisa dibuka di perangkat lain; yang kamu selesaikan sebelum masuk ikut ditambahkan ke akun. Waktu tercepat juga tampil, beserta nama akunnya, di papan peringkat yang dilihat pengguna yang sudah masuk.',
        ),
      },
    ],
    teaches: [
      L('Logical deduction without guessing', 'Deduksi logis tanpa menebak'),
      L('Counting and overlap: how far a run can slide', 'Menghitung dan irisan: seberapa jauh sebuah barisan bisa bergeser'),
      L('Combining rows and columns', 'Menggabungkan baris dan kolom'),
      L('Reading numbers as a code for a picture', 'Membaca angka sebagai kode untuk sebuah gambar'),
    ],
  },
  {
    id: 'math-snake',
    slug: { en: 'math-snake', id: 'ular-matematika' },
    icon: '🐍',
    title: L('Math Snake: Eat the Right Answer', 'Ular Matematika: Makan Jawaban yang Benar'),
    seoTitle: L('Math Snake: Free Snake Game with Math Questions', 'Ular Matematika: Game Snake Matematika Gratis'),
    description: L(
      'A free snake game for mental math: steer the snake to the number that answers the question. Times tables, division, negative numbers, powers, roots, fractions and percents, on a phone or a computer.',
      'Game snake matematika gratis untuk melatih hitung cepat: arahkan ular ke bilangan yang menjawab soal. Perkalian, pembagian, bilangan negatif, pangkat, akar, pecahan, dan persen, di HP atau komputer.',
    ),
    keywords: L(
      'math snake, snake math game, snake game with math questions, times table snake game, multiplication snake, mental math game, division snake game, negative numbers snake, math snake on a phone, free snake game for students',
      'game snake matematika, ular matematika, game ular perkalian, snake perkalian, game ular berhitung, game hitung cepat, game ular pembagian, game ular bilangan negatif, snake matematika di HP, game ular untuk siswa',
    ),
    tagline: L('Steer the snake to the number that answers the question.', 'Arahkan ular ke bilangan yang menjawab soal.'),
    answer: L(
      '**Math Snake is the classic snake game with a question above the board: the snake has to eat the number that answers it.** For $7\\times8$ you steer to $56$ and stay away from $49$, $54$ and $63$. Every right answer makes the snake longer and brings a new question; three mistakes end the game.',
      '**Ular Matematika adalah game snake klasik dengan soal di atas papannya: ular harus memakan bilangan yang menjawab soal itu.** Untuk $7\\times8$, arahkan ular ke $56$ dan hindari $49$, $54$, dan $63$. Setiap jawaban benar membuat ular lebih panjang dan mendatangkan soal baru; tiga kesalahan mengakhiri permainan.',
    ),
    published: '2027-01-01',
    updated: '2027-01-01',
    sections: [
      {
        id: 'how-to-play',
        heading: L('How do you play Math Snake?', 'Bagaimana cara memainkan Ular Matematika?'),
        text: L(
          `1. Choose the questions, the level and the speed, then press Start.
2. Read the question above the board. The snake stands still until you give it a direction, so take your time with the first one.
3. Steer with a finger anywhere on the screen, with the arrow keys or W A S D, or by clicking the board. The snake turns toward the place you click.
4. Eat the number that answers the question. The snake grows by two cells and the next question appears with new numbers.
5. Keep away from the wrong numbers and from your own body. Space or P pauses.

On a phone you do not have to lift your finger between turns: keep it on the screen and draw the way.`,
          `1. Pilih soal, tingkat, dan kecepatannya, lalu tekan Mulai.
2. Baca soal di atas papan. Ular diam sampai kamu memberinya arah, jadi soal pertama bisa dipikirkan dengan tenang.
3. Kemudikan dengan menggeser jari di mana saja di layar, dengan tombol panah atau W A S D, atau dengan mengklik papannya. Ular berbelok ke arah tempat yang kamu klik.
4. Makan bilangan yang menjawab soal. Ular bertambah panjang dua petak, lalu soal berikutnya muncul dengan bilangan-bilangan baru.
5. Hindari bilangan yang salah dan badanmu sendiri. Spasi atau P menjeda.

Di HP kamu tidak perlu mengangkat jari di antara dua belokan: biarkan jari di layar dan gambarlah jalannya.`,
        ),
      },
      {
        id: 'mistakes',
        heading: L('What happens when you make a mistake?', 'Apa yang terjadi bila kamu salah?'),
        text: L(
          `You begin with three lives, and a mistake costs one.

- **A wrong number.** It disappears, the snake stops, and you get a hint for the same question, such as $7\\times7=49$ for $7\\times8$. The hint does not say the answer. The snake moves again when you give it a direction, so you can think as long as you like.
- **Your own body.** The snake becomes short again, and the question stays.
- **The edge.** With **Pass through**, a snake that leaves on one side comes back on the other. With **Walls**, running into the edge costs a life too.

When the lives are gone, the questions you missed are listed with their answers.`,
          `Kamu mulai dengan tiga nyawa, dan satu kesalahan mengurangi satu nyawa.

- **Bilangan yang salah.** Bilangan itu hilang, ular berhenti, dan kamu mendapat petunjuk untuk soal yang sama, misalnya $7\\times7=49$ untuk $7\\times8$. Petunjuknya tidak menyebut jawaban. Ular bergerak lagi setelah kamu memberi arah, jadi kamu bebas berpikir selama yang kamu mau.
- **Badan sendiri.** Ular menjadi pendek lagi, dan soalnya tetap.
- **Tepi papan.** Dengan **Tembus**, ular yang keluar di satu sisi muncul lagi di sisi seberangnya. Dengan **Dinding**, menabrak tepi juga mengurangi nyawa.

Saat nyawa habis, soal yang tadi salah ditampilkan beserta jawabannya.`,
        ),
      },
      {
        id: 'questions',
        heading: L('Which questions can you practice?', 'Soal apa saja yang bisa dilatih?'),
        text: L(
          `| Questions | Easy | Medium | Hard |
|---|---|---|---|
| Add and subtract | up to $20$ | two-digit numbers, such as $47+36$ | three-digit numbers, such as $412-158$ |
| Multiply | tables of $2$ to $5$ | tables of $3$ to $10$ | $11$ to $19$ times one digit, such as $14\\times6$ |
| Divide | by $2$ to $5$ | by $3$ to $10$ | answers from $11$ to $25$, such as $96\\div6$ |
| Negative numbers | sums such as $-3+8$ | larger sums, and products | also quotients, such as $-48\\div(-6)$ |
| Powers and roots | squares up to $10^2$ | squares, square roots, small cubes | also cube roots, powers of $2$ and $n^0$ |
| Fractions and percents | $\\frac14$ of $20$, $25\\%$ of $80$ | $\\frac34$ of $20$, $30\\%$ of $50$ | $\\frac58$ of $40$, $35\\%$ of $60$ |

**Everything** mixes the six kinds. The answer is always a whole number. There are four numbers on the board, five on Hard, and the wrong ones are the results of usual slips: one row too far in the times table, a lost minus sign, $5^2$ read as $5\\times2$.`,
          `| Soal | Mudah | Sedang | Sulit |
|---|---|---|---|
| Tambah dan kurang | sampai $20$ | bilangan dua angka, seperti $47+36$ | bilangan tiga angka, seperti $412-158$ |
| Perkalian | tabel $2$ sampai $5$ | tabel $3$ sampai $10$ | $11$ sampai $19$ kali satu angka, seperti $14\\times6$ |
| Pembagian | dibagi $2$ sampai $5$ | dibagi $3$ sampai $10$ | hasilnya $11$ sampai $25$, seperti $96\\div6$ |
| Bilangan negatif | jumlah seperti $-3+8$ | jumlah yang lebih besar, dan perkalian | juga pembagian, seperti $-48\\div(-6)$ |
| Pangkat dan akar | kuadrat sampai $10^2$ | kuadrat, akar kuadrat, pangkat tiga kecil | juga akar pangkat tiga, pangkat dari $2$, dan $n^0$ |
| Pecahan dan persen | $\\frac14$ dari $20$, $25\\%$ dari $80$ | $\\frac34$ dari $20$, $30\\%$ dari $50$ | $\\frac58$ dari $40$, $35\\%$ dari $60$ |

**Campuran** mencampur keenam jenis itu. Jawabannya selalu bilangan bulat. Ada empat bilangan di papan, lima pada tingkat Sulit, dan yang salah adalah hasil kekeliruan yang biasa terjadi: meleset satu baris di tabel perkalian, tanda minus yang hilang, $5^2$ dibaca $5\\times2$.`,
        ),
      },
      {
        id: 'tips',
        heading: L('How do you get a long snake?', 'Bagaimana cara mendapat ular yang panjang?'),
        text: L(
          `- **Answer first, steer second.** Work out the answer while the snake crosses an empty part of the board, then look for it.
- **Cross out.** You may not know $14\\times6$ at once, but its last digit is $4$, because $4\\times6=24$. That often leaves one number.
- **Mind the sign.** With negative numbers, decide first whether the answer is positive or negative. The rules are in [integers](article:integers).
- **Use the edges.** With Pass through, the short way to a number may lead off the board.
- **Begin slowly.** Choose Slow for a table you are still learning and Fast for one you know. After every five right answers the snake gets a little faster by itself.

For powers and roots, see [exponents and radicals](article:exponents-and-radicals); for fractions, see [rational numbers](article:rational-numbers).`,
          `- **Jawab dulu, baru belok.** Hitung jawabannya saat ular melintasi bagian papan yang kosong, lalu cari bilangannya.
- **Coret yang tidak mungkin.** Kamu mungkin tidak langsung tahu $14\\times6$, tetapi angka terakhirnya $4$, karena $4\\times6=24$. Sering kali tinggal satu bilangan yang tersisa.
- **Perhatikan tanda.** Pada bilangan negatif, tentukan dulu apakah jawabannya positif atau negatif. Aturannya ada di [bilangan bulat](article:integers).
- **Manfaatkan tepi.** Dengan Tembus, jalan terpendek ke sebuah bilangan bisa lewat luar papan.
- **Mulai pelan.** Pilih Lambat untuk tabel yang masih kamu pelajari dan Cepat untuk yang sudah hafal. Setiap lima jawaban benar, ular bergerak sedikit lebih cepat dengan sendirinya.

Untuk pangkat dan akar, baca [eksponen dan radikal](article:exponents-and-radicals); untuk pecahan, baca [bilangan rasional](article:rational-numbers).`,
        ),
      },
    ],
    faq: [
      {
        q: L('Can I play Math Snake on a phone?', 'Bisakah memainkan Ular Matematika di HP?'),
        a: L(
          'Yes. The game fills the screen, and you swipe anywhere on it to steer. You can keep turning without lifting your finger. Turned on its side, the phone shows the board with the question beside it.',
          'Bisa. Permainannya memenuhi layar, dan kamu menggeser jari di mana saja untuk berbelok. Kamu bisa terus berbelok tanpa mengangkat jari. Bila HP dimiringkan, soalnya tampil di samping papan.',
        ),
      },
      {
        q: L('Does the snake keep moving while I work out the answer?', 'Apakah ular terus bergerak saat aku menghitung?'),
        a: L(
          'Yes, but it stands still at the start and after every mistake until you give a direction. If you want more time, choose the slow speed, or keep Pass through, where the edges cost nothing and the snake can circle while you think.',
          'Ya, tetapi ular diam di awal permainan dan setelah setiap kesalahan sampai kamu memberi arah. Kalau ingin waktu lebih banyak, pilih kecepatan lambat, atau tetap pakai Tembus: tepi papan tidak mengurangi nyawa, dan ular bisa berputar-putar selagi kamu berpikir.',
        ),
      },
      {
        q: L('Is there an end to the game?', 'Apakah permainannya ada akhirnya?'),
        a: L(
          'The game goes on until the three lives are gone, and the score is the number of right answers. The snake stops growing at 40 cells, so there is always room for the numbers.',
          'Permainan berlanjut sampai tiga nyawa habis, dan skornya adalah banyaknya jawaban benar. Ular berhenti memanjang pada 40 petak, jadi selalu ada tempat untuk bilangannya.',
        ),
      },
      {
        q: L('Does Math Snake save my score?', 'Apakah Ular Matematika menyimpan skorku?'),
        a: L(
          'The best score for each kind of question and level is kept in this browser. So is the game you are playing: if the phone turns its screen off, the game waits, paused. You need no account and nothing is sent anywhere.',
          'Skor terbaik untuk setiap jenis soal dan tingkat disimpan di browser ini. Begitu juga permainan yang sedang berjalan: bila layar HP mati, permainannya menunggu dalam keadaan jeda. Tidak perlu akun dan tidak ada yang dikirim ke mana pun.',
        ),
      },
    ],
    teaches: [
      L('Fluency with the times tables and division facts', 'Kelancaran perkalian dan pembagian dasar'),
      L('Mental addition and subtraction', 'Penjumlahan dan pengurangan di luar kepala'),
      L('Sign rules for negative numbers', 'Aturan tanda pada bilangan negatif'),
      L('Squares, cubes, roots, fractions and percents of a number', 'Kuadrat, pangkat tiga, akar, pecahan, dan persen dari suatu bilangan'),
    ],
  },
]

/** The games the home page recommends, in this order: the newest first, then a few that show what the section holds (a puzzle, a math game, a game for two or more). */
export const HOME_GAMES: GameId[] = ['math-snake', 'nonogram', 'sumplete', 'triangles', 'math-domino', 'number-fish', 'sudoku', 'hashi', 'nurikabe']

export const gameById = (id: string): GameMeta | undefined => GAMES.find((g) => g.id === id)
