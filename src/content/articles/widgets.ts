import type { Loc } from '../types'
import type { WidgetName } from './types'

/** What each interactive widget is. The page shows the title above the widget;
 *  the pre-rendered HTML (which has no JavaScript to run the widget with) shows
 *  the description in its place, so a crawler reads what the activity does. */
export const WIDGETS: Record<WidgetName, { title: Loc; description: Loc }> = {
  sets: {
    title: { en: 'Interactive: where does a number live?', id: 'Interaktif: di mana sebuah bilangan berada?' },
    description: {
      en: 'Tap a number to drop it into the diagram of nested number sets and see every set it belongs to.',
      id: 'Pilih sebuah bilangan untuk melihat posisinya dalam diagram himpunan bilangan dan himpunan-himpunan yang memuatnya.',
    },
  },
  classify: {
    title: { en: 'Interactive: classify the number', id: 'Interaktif: golongkan bilangannya' },
    description: {
      en: 'Ten numbers, one at a time: choose the smallest set each one belongs to and get an explanation straight away.',
      id: 'Klasifikasikan sepuluh bilangan dengan memilih himpunan terkecil yang memuat masing-masing bilangan. Kamu akan memperoleh penjelasan setelah menjawab.',
    },
  },
  decimal: {
    title: { en: 'Interactive: fraction to decimal', id: 'Interaktif: pecahan ke desimal' },
    description: {
      en: 'Type a fraction and see its decimal expansion, whether it ends or repeats, the repeating block, and the prime-factor rule that decides it.',
      id: 'Masukkan sebuah pecahan untuk melihat bentuk desimalnya, menentukan apakah desimal tersebut berakhir atau berulang, dan memahami kaitannya dengan faktor prima penyebut.',
    },
  },
  repeat: {
    title: { en: 'Interactive: repeating decimal to fraction', id: 'Interaktif: desimal berulang ke pecahan' },
    description: {
      en: 'Enter the digits of a repeating decimal and get the fraction it equals, with the working shown step by step.',
      id: 'Masukkan bilangan desimal berulang untuk mengubahnya menjadi pecahan senilai beserta langkah-langkah penyelesaiannya.',
    },
  },
  sqrt2: {
    title: { en: 'Interactive: close in on √2', id: 'Interaktif: dekati √2' },
    description: {
      en: 'Find the decimal digits of the square root of 2 one at a time by choosing each digit and checking its square.',
      id: 'Tentukan angka-angka desimal √2 secara bertahap dengan memilih angka yang memenuhi syarat pada setiap langkah.',
    },
  },
  density: {
    title: { en: 'Interactive: always another number in between', id: 'Interaktif: selalu ada bilangan lain di antaranya' },
    description: {
      en: 'Pick two numbers and keep taking the midpoint: there is always another rational number between them.',
      id: 'Pilih dua bilangan lalu terus ambil titik tengahnya: selalu ada bilangan rasional lain di antara keduanya.',
    },
  },
  interval: {
    title: { en: 'Interactive: interval builder', id: 'Interaktif: pembuat interval' },
    description: {
      en: 'Set two endpoints and open or closed ends and see the interval notation, the set-builder form and the number line together.',
      id: 'Tentukan kedua ujung interval beserta jenis ujungnya (terbuka atau tertutup). Hasilnya akan ditampilkan dalam notasi interval, notasi pembentuk himpunan, dan garis bilangan.',
    },
  },
  floats: {
    title: { en: 'Interactive: how a computer stores reals', id: 'Interaktif: cara komputer menyimpan bilangan real' },
    description: {
      en: 'Compare two expressions the way a computer does, with 64-bit floating point, and see why 0.1 + 0.2 is not exactly 0.3.',
      id: 'Bandingkan dua ekspresi menggunakan representasi bilangan titik-mengambang 64-bit untuk memahami mengapa hasil 0,1 + 0,2 tidak selalu sama persis dengan 0,3.',
    },
  },
  cnconvert: {
    title: { en: 'Interactive: write any number in Chinese', id: 'Interaktif: tulis bilangan apa pun dalam bahasa China' },
    description: {
      en: 'Type a number up to 999,999,999,999 and see it written in Chinese characters with pinyin, split into groups of four digits, in simplified, traditional or formal numerals.',
      id: 'Ketik bilangan hingga 999.999.999.999 dan lihat penulisannya dalam aksara China beserta pinyin, dibagi menjadi kelompok empat angka, dalam angka sederhana, tradisional, atau formal.',
    },
  },
  cnread: {
    title: { en: 'Interactive: read the Chinese number', id: 'Interaktif: baca bilangan China-nya' },
    description: {
      en: 'Eight Chinese numbers of growing size: read each one and choose its value, with pinyin on request and an explanation after every answer.',
      id: 'Delapan bilangan China dengan ukuran yang makin besar: baca masing-masing dan pilih nilainya, dengan pinyin bila diminta dan penjelasan setelah tiap jawaban.',
    },
  },
  grouping: {
    title: { en: 'Interactive: groups of three or groups of four?', id: 'Interaktif: kelompok tiga atau kelompok empat?' },
    description: {
      en: 'Type a number and see it grouped in threes, as English and Indonesian do, beside the same number grouped in fours with 万 and 亿, as Chinese does.',
      id: 'Ketik sebuah bilangan dan lihat ia dikelompokkan tiga-tiga seperti bahasa Inggris dan Indonesia, di samping bilangan yang sama dikelompokkan empat-empat dengan 万 dan 亿 seperti bahasa China.',
    },
  },
  explaws: {
    title: { en: 'Interactive: test the laws of exponents', id: 'Interaktif: uji hukum-hukum eksponen' },
    description: {
      en: 'Pick one of the five laws of exponents, choose numbers, and see both sides of the law calculated exactly, as whole numbers and fractions, so you can check that they are equal.',
      id: 'Pilih salah satu dari lima hukum eksponen, tentukan bilangannya, dan lihat kedua ruas hukum itu dihitung secara eksak, sebagai bilangan bulat dan pecahan, sehingga kamu dapat memeriksa bahwa keduanya sama.',
    },
  },
  exppattern: {
    title: { en: 'Interactive: why a⁰ = 1 and a⁻ⁿ = 1/aⁿ', id: 'Interaktif: mengapa a⁰ = 1 dan a⁻ⁿ = 1/aⁿ' },
    description: {
      en: 'A column of powers of one base, each step dividing by the base, which carries on past the exponent 0 into negative exponents.',
      id: 'Satu kolom pangkat dari sebuah basis, setiap langkah membagi dengan basis, dilanjutkan melewati eksponen 0 ke eksponen negatif.',
    },
  },
  simplifyroot: {
    title: { en: 'Interactive: simplify a root', id: 'Interaktif: sederhanakan sebuah akar' },
    description: {
      en: 'Type a number and choose a square root, cube root or higher root: see its prime factors, the groups taken out of the root, and the simplest form.',
      id: 'Ketik sebuah bilangan dan pilih akar kuadrat, akar pangkat tiga, atau akar yang lebih tinggi: lihat faktor primanya, kelompok yang dikeluarkan dari akar, dan bentuk paling sederhananya.',
    },
  },
  rationalise: {
    title: { en: 'Interactive: rationalize the denominator', id: 'Interaktif: rasionalkan penyebutnya' },
    description: {
      en: 'Rationalize a fraction such as 6/√3 or 1/(1+√2), step by step, with the conjugate and the difference of squares shown.',
      id: 'Rasionalkan pecahan seperti 6/√3 atau 1/(1+√2), langkah demi langkah, dengan bentuk sekawan dan selisih kuadrat ditunjukkan.',
    },
  },
  rootexp: {
    title: { en: 'Interactive: radicals and fractional exponents', id: 'Interaktif: akar dan eksponen pecahan' },
    description: {
      en: 'Write a to the power m over n as a radical, evaluate it exactly, and compare with a decimal approximation.',
      id: 'Tulis a pangkat m per n sebagai bentuk akar, hitung nilainya secara eksak, dan bandingkan dengan hampiran desimal.',
    },
  },
  scinot: {
    title: { en: 'Interactive: scientific notation', id: 'Interaktif: notasi ilmiah' },
    description: {
      en: 'Convert a number to scientific notation a × 10 to the power k and back, with the number of places the decimal point moves.',
      id: 'Ubah bilangan ke notasi ilmiah a × 10 pangkat k dan sebaliknya, beserta banyaknya tempat koma desimal berpindah.',
    },
  },
  terms: {
    title: { en: 'Interactive: take an expression apart', id: 'Interaktif: uraikan sebuah ekspresi' },
    description: {
      en: 'Type an expression and see each term split into its coefficient, variable part and degree, with like terms shown in the same color.',
      id: 'Ketik sebuah ekspresi dan lihat tiap suku diuraikan menjadi koefisien, bagian variabel, dan derajatnya, dengan suku sejenis diberi warna yang sama.',
    },
  },
  expand: {
    title: { en: 'Interactive: expand and simplify', id: 'Interaktif: jabarkan dan sederhanakan' },
    description: {
      en: 'Type an expression with brackets and powers and see it multiplied out and its like terms combined, with its number of terms and degree.',
      id: 'Ketik ekspresi dengan tanda kurung dan pangkat dan lihat ia dijabarkan dan suku-suku sejenisnya digabung, beserta jumlah suku dan derajatnya.',
    },
  },
  evalexpr: {
    title: { en: 'Interactive: evaluate an expression', id: 'Interaktif: hitung nilai sebuah ekspresi' },
    description: {
      en: 'Give each letter a value and see the expression with the values substituted and its exact result, plus a table of values for one letter.',
      id: 'Beri tiap huruf sebuah nilai dan lihat ekspresi dengan nilai yang disubstitusikan beserta hasil eksaknya, ditambah tabel nilai untuk satu huruf.',
    },
  },
  areamodel: {
    title: { en: 'Interactive: the area model of multiplying', id: 'Interaktif: model luas untuk perkalian' },
    description: {
      en: 'Move four sliders to cut a rectangle into four smaller ones and see that the product of two sums is the sum of four products.',
      id: 'Geser empat penggeser untuk memotong persegi panjang menjadi empat bagian dan lihat bahwa hasil kali dua jumlah adalah jumlah dari empat hasil kali.',
    },
  },
  factor: {
    title: { en: 'Interactive: factor an expression', id: 'Interaktif: faktorkan sebuah ekspresi' },
    description: {
      en: 'Type a polynomial in one letter and see it factored, with the pattern used named and the factors multiplied back to check.',
      id: 'Ketik polinomial dengan satu huruf dan lihat ia difaktorkan, dengan pola yang dipakai disebut dan faktornya dikalikan kembali sebagai pemeriksaan.',
    },
  },
  intline: {
    title: { en: 'Interactive: add and subtract on the number line', id: 'Interaktif: jumlah dan selisih pada garis bilangan' },
    description: {
      en: 'Move two sliders and watch the sum or difference of two integers drawn as two jumps on a number line, with the rule that applies.',
      id: 'Geser dua penggeser dan lihat jumlah atau selisih dua bilangan bulat digambar sebagai dua lompatan pada garis bilangan, beserta aturan yang berlaku.',
    },
  },
  intops: {
    title: { en: 'Interactive: the four operations on integers', id: 'Interaktif: empat operasi pada bilangan bulat' },
    description: {
      en: 'Type two integers, even very large ones, pick an operation and see the exact result and the sign rule behind it.',
      id: 'Ketik dua bilangan bulat, bahkan yang sangat besar, pilih operasi, dan lihat hasil eksak beserta aturan tanda di baliknya.',
    },
  },
  divmod: {
    title: { en: 'Interactive: division with remainder', id: 'Interaktif: pembagian bersisa' },
    description: {
      en: 'Divide one integer by another and compare the quotient and remainder that mathematics, Python and JavaScript each give, including for negative numbers.',
      id: 'Bagi satu bilangan bulat dengan yang lain dan bandingkan hasil bagi dan sisa menurut matematika, Python, dan JavaScript, termasuk untuk bilangan negatif.',
    },
  },
  divrules: {
    title: { en: 'Interactive: divisibility rules', id: 'Interaktif: aturan habis dibagi' },
    description: {
      en: 'Type any integer and see which of 2, 3, 4, 5, 6, 8, 9, 10 and 11 divide it, what each rule looks at, and the real remainder as a check.',
      id: 'Ketik bilangan bulat apa pun dan lihat mana dari 2, 3, 4, 5, 6, 8, 9, 10, dan 11 yang membaginya, apa yang dilihat tiap aturan, dan sisa sebenarnya sebagai pemeriksaan.',
    },
  },
  primefactor: {
    title: { en: 'Interactive: prime factorization', id: 'Interaktif: faktorisasi prima' },
    description: {
      en: 'Type a whole number up to a trillion and see whether it is prime, its prime factorization step by step, and how many divisors it has.',
      id: 'Ketik bilangan bulat sampai satu triliun dan lihat apakah ia prima, faktorisasi primanya langkah demi langkah, dan berapa banyak pembaginya.',
    },
  },
  gcdlcm: {
    title: { en: 'Interactive: GCD and LCM with Euclid’s algorithm', id: 'Interaktif: FPB dan KPK dengan algoritma Euclid' },
    description: {
      en: 'Enter two positive integers and see Euclid’s algorithm run row by row, then the gcd, the lcm and the prime exponents behind them.',
      id: 'Masukkan dua bilangan bulat positif dan lihat algoritma Euclid berjalan baris demi baris, lalu FPB, KPK, dan eksponen prima di baliknya.',
    },
  },
  fracbars: {
    title: { en: 'Interactive: equivalent fractions as bars', id: 'Interaktif: pecahan senilai sebagai batang' },
    description: {
      en: 'Move three sliders to cut a bar into more equal parts and see that the shaded amount, and so the fraction, does not change.',
      id: 'Geser tiga penggeser untuk memotong batang menjadi lebih banyak bagian sama besar dan lihat bahwa bagian yang diarsir, sehingga pecahannya, tidak berubah.',
    },
  },
  simplify: {
    title: { en: 'Interactive: simplify a fraction', id: 'Interaktif: sederhanakan pecahan' },
    description: {
      en: 'Type a fraction and see the greatest common divisor, the lowest terms, the prime factors, the mixed number and the decimal.',
      id: 'Ketik pecahan dan lihat faktor persekutuan terbesar, bentuk paling sederhana, faktor primanya, bilangan campuran, dan desimalnya.',
    },
  },
  ratcompare: {
    title: { en: 'Interactive: compare two fractions', id: 'Interaktif: bandingkan dua pecahan' },
    description: {
      en: 'Enter two fractions and see which is greater by cross-multiplying, their places on a number line, and a fraction that lies between them.',
      id: 'Masukkan dua pecahan dan lihat mana yang lebih besar dengan perkalian silang, letaknya pada garis bilangan, dan sebuah pecahan di antara keduanya.',
    },
  },
  ratops: {
    title: { en: 'Interactive: the four operations on fractions', id: 'Interaktif: empat operasi pada pecahan' },
    description: {
      en: 'Add, subtract, multiply or divide two fractions and read the working line by line, down to the simplified answer and its mixed number.',
      id: 'Jumlahkan, kurangkan, kalikan, atau bagi dua pecahan dan baca langkah-langkahnya baris demi baris, sampai jawaban sederhana dan bilangan campurannya.',
    },
  },
  ratdecimal: {
    title: { en: 'Interactive: from fraction to decimal and percent', id: 'Interaktif: dari pecahan ke desimal dan persen' },
    description: {
      en: 'Type a fraction and see its decimal, whether it ends or repeats and why, the length of the repeating block, and the percentage.',
      id: 'Ketik pecahan dan lihat desimalnya, apakah ia berakhir atau berulang dan mengapa, panjang blok yang berulang, dan persennya.',
    },
  },
  rootcheck: {
    title: { en: 'Interactive: is this root rational?', id: 'Interaktif: apakah akar ini rasional?' },
    description: {
      en: 'Type a whole number and a root index and see its prime factors, whether the root is a whole number or irrational, the simplified radical and 30 decimals.',
      id: 'Ketik bilangan bulat dan indeks akar dan lihat faktor primanya, apakah akarnya bilangan bulat atau irasional, bentuk akar yang disederhanakan, dan 30 desimal.',
    },
  },
  surdcalc: {
    title: { en: 'Interactive: add and multiply numbers with a square root', id: 'Interaktif: jumlahkan dan kalikan bilangan berakar' },
    description: {
      en: 'Combine two numbers of the form a + b√m exactly and see when the sum, product or quotient of irrational numbers turns out to be rational.',
      id: 'Gabungkan dua bilangan berbentuk a + b√m secara eksak dan lihat kapan jumlah, hasil kali, atau hasil bagi bilangan irasional ternyata rasional.',
    },
  },
  convergents: {
    title: { en: 'Interactive: rational approximations of π, e, √2 and φ', id: 'Interaktif: hampiran rasional untuk π, e, √2, dan φ' },
    description: {
      en: 'Pick a constant and see the fractions from its continued fraction, such as 22/7 and 355/113 for π, with their decimals and errors.',
      id: 'Pilih sebuah konstanta dan lihat pecahan dari pecahan berantainya, seperti 22/7 dan 355/113 untuk π, beserta desimal dan galatnya.',
    },
  },
  baseconv: {
    title: { en: 'Interactive: convert between binary, octal, decimal and hexadecimal', id: 'Interaktif: ubah antara biner, oktal, desimal, dan heksadesimal' },
    description: {
      en: 'Type a whole number in any of the four bases and see it in all of them, with the division ladder that produces its binary digits.',
      id: 'Ketik bilangan bulat dalam salah satu dari empat basis dan lihat dalam semuanya, beserta tangga pembagian yang menghasilkan angka bitnya.',
    },
  },
  binarith: {
    title: { en: 'Interactive: add, subtract and multiply in binary', id: 'Interaktif: jumlah, kurang, dan kali dalam biner' },
    description: {
      en: 'Enter two binary numbers and watch the column working, with its carries and borrows or its shifted partial products, checked against decimal.',
      id: 'Masukkan dua bilangan biner dan perhatikan langkah per kolom, beserta bawaan dan pinjaman atau hasil kali parsial yang digeser, diperiksa dengan desimal.',
    },
  },
  bitedit: {
    title: { en: 'Interactive: flip the bits of a byte', id: 'Interaktif: balik bit-bit satu byte' },
    description: {
      en: 'Click individual bits and read the number as unsigned, as signed two’s complement, in hexadecimal and octal, and as an ASCII character.',
      id: 'Klik bit satu per satu dan baca bilangannya sebagai tanpa tanda, sebagai komplemen dua bertanda, dalam heksadesimal dan oktal, dan sebagai karakter ASCII.',
    },
  },
  bitops: {
    title: { en: 'Interactive: AND, OR, XOR, NOT and shifts', id: 'Interaktif: AND, OR, XOR, NOT, dan geseran' },
    description: {
      en: 'Apply a bitwise operator to two bytes and see the bits line up, with the result in binary and in decimal.',
      id: 'Terapkan operator bitwise pada dua byte dan lihat bit-bitnya sejajar, dengan hasil dalam biner dan desimal.',
    },
  },
  binfrac: {
    title: { en: 'Interactive: fractions in binary', id: 'Interaktif: pecahan dalam biner' },
    description: {
      en: 'Write a number such as 0.1 in binary, octal or hexadecimal and see whether it terminates or repeats, and the long multiplication that gives the digits.',
      id: 'Tulis bilangan seperti 0,1 dalam biner, oktal, atau heksadesimal dan lihat apakah ia berakhir atau berulang, beserta perkalian bersusun yang memberi angkanya.',
    },
  },
  arithseq: {
    title: { en: 'Interactive: build an arithmetic sequence', id: 'Interaktif: susun barisan aritmetika' },
    description: {
      en: 'Choose a first term, a common difference and a length and see the terms, the formula for the n-th term, the sum and a plot of points on a straight line.',
      id: 'Pilih suku pertama, beda, dan panjang lalu lihat suku-sukunya, rumus suku ke-n, jumlahnya, dan plot titik pada garis lurus.',
    },
  },
  arithdetect: {
    title: { en: 'Interactive: is this list an arithmetic sequence?', id: 'Interaktif: apakah daftar ini barisan aritmetika?' },
    description: {
      en: 'Type a list of numbers and see the differences between neighbors, whether they agree, the formula and next terms, or where the pattern breaks.',
      id: 'Ketik daftar bilangan dan lihat selisih antartetangga, apakah sama, rumus dan suku berikutnya, atau di mana pola itu patah.',
    },
  },
  gauss: {
    title: { en: 'Interactive: Gauss’s pairing trick', id: 'Interaktif: trik pasangan Gauss' },
    description: {
      en: 'List the terms forward and backward and see every column add to the same number, which is why S = n/2 times first plus last.',
      id: 'Daftarkan suku-sukunya maju dan mundur dan lihat setiap kolom berjumlah sama, itulah sebabnya S = n/2 kali pertama ditambah terakhir.',
    },
  },
  twoterms: {
    title: { en: 'Interactive: find a sequence from two terms', id: 'Interaktif: temukan barisan dari dua suku' },
    description: {
      en: 'Give any two terms and their positions and get the common difference, the first term, the formula, any later term and its sum, with the working.',
      id: 'Berikan dua suku dan posisinya lalu dapatkan beda, suku pertama, rumus, suku selanjutnya dan jumlahnya, beserta langkahnya.',
    },
  },
  geodetect: {
    title: { en: 'Interactive: is this list a geometric sequence?', id: 'Interaktif: apakah daftar ini barisan geometri?' },
    description: {
      en: 'Type a list of numbers and see the ratios between neighbors, whether they agree, the formula and next terms, or where the pattern breaks.',
      id: 'Ketik daftar bilangan dan lihat rasio antartetangga, apakah sama, rumus dan suku berikutnya, atau di mana pola itu patah.',
    },
  },
  geoseq: {
    title: { en: 'Interactive: build a geometric sequence', id: 'Interaktif: susun barisan geometri' },
    description: {
      en: 'Choose a first term, a common ratio and a length and see the terms, the formula for the n-th term and bars showing growth, decay or alternation.',
      id: 'Pilih suku pertama, rasio, dan panjang lalu lihat suku-sukunya, rumus suku ke-n, dan batang yang menunjukkan pertumbuhan, peluruhan, atau pergantian tanda.',
    },
  },
  geotwo: {
    title: { en: 'Interactive: find a geometric sequence from two terms', id: 'Interaktif: temukan barisan geometri dari dua suku' },
    description: {
      en: 'Give two terms and their positions and get the ratio (or both ratios), the first term and the formula, or see why no fraction fits.',
      id: 'Berikan dua suku dan posisinya lalu dapatkan rasio (atau kedua rasio), suku pertama, dan rumus, atau lihat mengapa tidak ada pecahan yang cocok.',
    },
  },
  geosum: {
    title: { en: 'Interactive: sums of a geometric series', id: 'Interaktif: jumlah deret geometri' },
    description: {
      en: 'See the subtract-and-multiply derivation of the sum formula, the exact sum, and the partial sums closing in on the infinite sum when the ratio is small enough.',
      id: 'Lihat penurunan rumus jumlah dengan mengalikan dan mengurangkan, jumlah eksaknya, dan jumlah parsial yang mendekati jumlah tak hingga bila rasionya cukup kecil.',
    },
  },
  quadclassify: {
    title: { en: 'Interactive: classify four points', id: 'Interaktif: klasifikasikan empat titik' },
    description: {
      en: 'Type the coordinates of four vertices and see which quadrilateral they make, with side and diagonal lengths, angles, symmetry and every name that applies.',
      id: 'Ketik koordinat empat titik sudut dan lihat segiempat apa yang terbentuk, lengkap dengan panjang sisi dan diagonal, sudut, simetri, dan semua nama yang berlaku.',
    },
  },
  quadprops: {
    title: { en: 'Interactive: properties of each quadrilateral', id: 'Interaktif: sifat tiap segiempat' },
    description: {
      en: 'Pick a square, rectangle, rhombus, parallelogram, kite or trapezoid and see its diagonals and a checklist of sides, angles, diagonals, symmetry, area and perimeter.',
      id: 'Pilih persegi, persegi panjang, belah ketupat, jajargenjang, layang-layang, atau trapesium dan lihat diagonalnya serta daftar sisi, sudut, diagonal, simetri, luas, dan keliling.',
    },
  },
  quadarea: {
    title: { en: 'Interactive: area and perimeter from coordinates', id: 'Interaktif: luas dan keliling dari koordinat' },
    description: {
      en: 'Give four vertices and see the shoelace terms, their sum, the exact area, the exact side lengths and the perimeter, and a warning when the shape crosses itself.',
      id: 'Berikan empat titik sudut dan lihat suku-suku tali sepatu, jumlahnya, luas eksak, panjang sisi eksak, dan keliling, serta peringatan bila bangunnya memotong dirinya sendiri.',
    },
  },
  tricheck: {
    title: { en: 'Interactive: can three lengths make a triangle?', id: 'Interaktif: dapatkah tiga panjang membentuk segitiga?' },
    description: {
      en: 'Type three side lengths and see whether they make a triangle, its type by sides and angles, area from Heron\'s formula, inradius, circumradius and angles.',
      id: 'Ketik tiga panjang sisi dan lihat apakah membentuk segitiga, jenisnya menurut sisi dan sudut, luas dari rumus Heron, jari-jari lingkaran dalam dan luar, serta sudutnya.',
    },
  },
  tripoints: {
    title: { en: 'Interactive: the centers of a triangle', id: 'Interaktif: titik-titik penting segitiga' },
    description: {
      en: 'Type three vertices and see the exact centroid, circumcenter and orthocenter, the incenter, both circles and the Euler line through O, G and H.',
      id: 'Ketik tiga titik sudut dan lihat titik berat, pusat lingkaran luar, dan titik tinggi secara eksak, pusat lingkaran dalam, kedua lingkaran, dan garis Euler melalui O, G, dan H.',
    },
  },
  trisolve: {
    title: { en: 'Interactive: solve a triangle', id: 'Interaktif: pecahkan segitiga' },
    description: {
      en: 'Give three measurements (SSS, SAS, ASA, AAS or SSA) and get every side and angle by the law of sines and cosines, including the two-triangle ambiguous case.',
      id: 'Berikan tiga ukuran (SSS, SAS, ASA, AAS, atau SSA) dan dapatkan semua sisi dan sudut dengan aturan sinus dan kosinus, termasuk kasus ambigu dengan dua segitiga.',
    },
  },
  circlecalc: {
    title: { en: 'Interactive: circumference, area, arcs and sectors', id: 'Interaktif: keliling, luas, busur, dan juring' },
    description: {
      en: 'Give a radius, diameter, circumference or area, then slide the central angle to see the arc length, sector, chord and segment, with exact multiples of pi.',
      id: 'Berikan jari-jari, diameter, keliling, atau luas, lalu geser sudut pusat untuk melihat panjang busur, juring, tali busur, dan tembereng, dengan kelipatan pi yang eksak.',
    },
  },
  circangle: {
    title: { en: 'Interactive: angles in a circle', id: 'Interaktif: sudut dalam lingkaran' },
    description: {
      en: 'Slide four points around a circle and watch the central angle, the inscribed angles, Thales\' right angle and the opposite angles of a cyclic quadrilateral.',
      id: 'Geser empat titik mengelilingi lingkaran dan amati sudut pusat, sudut keliling, sudut siku-siku Thales, dan sudut berhadapan segiempat tali busur.',
    },
  },
  circlerel: {
    title: { en: 'Interactive: lines, points and circles', id: 'Interaktif: garis, titik, dan lingkaran' },
    description: {
      en: 'Place a line, a point or a second circle against a circle and get the exact answer: miss, tangent or secant, the tangent points, and how two circles lie.',
      id: 'Letakkan garis, titik, atau lingkaran kedua terhadap sebuah lingkaran dan dapatkan jawaban eksak: tidak memotong, menyinggung, atau memotong, titik singgung, dan letak dua lingkaran.',
    },
  },
  pibound: {
    title: { en: 'Interactive: trapping pi with polygons', id: 'Interaktif: menjebak pi dengan segibanyak' },
    description: {
      en: 'Double the sides of a polygon inside and outside a circle, as Archimedes did, and watch the two bounds close in on pi.',
      id: 'Gandakan sisi segibanyak di dalam dan di luar lingkaran, seperti Archimedes, dan amati kedua batas menyempit ke pi.',
    },
  },
  pythsolve: {
    title: { en: 'Interactive: find the missing side', id: 'Interaktif: cari sisi yang hilang' },
    description: {
      en: 'Give two sides of a right triangle and get the third exactly, as a whole number or a root, with a square drawn on every side so you can see a² + b² = c².',
      id: 'Berikan dua sisi segitiga siku-siku dan dapatkan sisi ketiga secara eksak, sebagai bilangan bulat atau akar, dengan persegi pada setiap sisi agar a² + b² = c² terlihat.',
    },
  },
  pythproof: {
    title: { en: 'Interactive: a proof by rearranging', id: 'Interaktif: bukti dengan menata ulang' },
    description: {
      en: 'Slide the legs a and b and switch between a tilted square on four triangles and two squares on the same four triangles: the empty area is c² or a² + b².',
      id: 'Geser sisi tegak a dan b lalu beralih antara satu persegi miring di sekitar empat segitiga dan dua persegi dengan keempat segitiga yang sama: luas kosongnya c² atau a² + b².',
    },
  },
  pythtriples: {
    title: { en: 'Interactive: Pythagorean triples', id: 'Interaktif: tripel Pythagoras' },
    description: {
      en: 'List every triple up to a hypotenuse, find all whole-number right triangles that share a leg, or build a triple from m and n with Euclid\'s formula.',
      id: 'Daftar setiap tripel sampai suatu hipotenusa, cari semua segitiga siku-siku bersisi bilangan bulat yang berbagi sisi tegak, atau bentuk tripel dari m dan n dengan rumus Euclid.',
    },
  },
  pythtree: {
    title: { en: 'Interactive: the tree of primitive triples', id: 'Interaktif: pohon tripel primitif' },
    description: {
      en: 'Start at (3, 4, 5) and walk down Berggren\'s tree, where every primitive Pythagorean triple appears exactly once and each triple has three children.',
      id: 'Mulai dari (3, 4, 5) dan telusuri pohon Berggren, tempat setiap tripel Pythagoras primitif muncul tepat sekali dan setiap tripel punya tiga anak.',
    },
  },
  tanzoom: {
    title: { en: 'Interactive: zoom in on a curve', id: 'Interaktif: perbesar sebuah kurva' },
    description: {
      en: 'Pick a function and a point and zoom in: the curve straightens out until it is indistinguishable from its tangent line, and the gap between them shrinks faster than the window.',
      id: 'Pilih sebuah fungsi dan titik lalu perbesar: kurva makin lurus sampai tak dapat dibedakan dari garis singgungnya, dan selisih keduanya mengecil lebih cepat daripada jendelanya.',
    },
  },
  tansecant: {
    title: { en: 'Interactive: from a secant to the tangent', id: 'Interaktif: dari garis potong ke garis singgung' },
    description: {
      en: 'Move a second point toward the first from either side and watch the slope of the secant line settle on the slope of the tangent, with a table of the slopes for h = 2 down to 0.0001.',
      id: 'Gerakkan titik kedua mendekati titik pertama dari kedua sisi dan lihat gradien garis potong menuju gradien garis singgung, dengan tabel gradien untuk h = 2 sampai 0,0001.',
    },
  },
  tanline: {
    title: { en: 'Interactive: the tangent line calculator', id: 'Interaktif: kalkulator garis singgung' },
    description: {
      en: 'Type a polynomial and a point and get the difference quotient, the exact slope, the tangent and normal lines and where the tangent meets the curve again, or find the tangents through an outside point.',
      id: 'Ketik sebuah polinomial dan titik lalu dapatkan hasil bagi selisih, gradien eksak, garis singgung dan garis normal serta tempat garis singgung bertemu kurva lagi, atau cari garis singgung melalui titik di luar.',
    },
  },
  tannodiff: {
    title: { en: 'Interactive: where there is no derivative', id: 'Interaktif: ketika turunan tidak ada' },
    description: {
      en: 'Six graphs at x = 0: a corner, a smooth look-alike, a jump, a vertical tangent, a cusp and endless wiggling, each with its one-sided secant slopes and a zoom that shows what never straightens out.',
      id: 'Enam grafik di x = 0: sudut tajam, yang mirip tetapi mulus, lompatan, garis singgung tegak, cusp, dan osilasi tanpa henti, masing-masing dengan gradien garis potong dari tiap sisi dan perbesaran yang menunjukkan apa yang tidak pernah menjadi lurus.',
    },
  },
  derivgraph: {
    title: { en: 'Interactive: the graph of f and the graph of f′', id: 'Interaktif: grafik f dan grafik f′' },
    description: {
      en: 'Slide a point along a graph and watch the height of the second graph follow the slope of the first: nine functions, from a parabola to a corner, a vertical tangent and a derivative that is not continuous.',
      id: 'Geser sebuah titik sepanjang grafik dan lihat tinggi grafik kedua mengikuti gradien grafik pertama: sembilan fungsi, dari parabola sampai sudut tajam, garis singgung tegak, dan turunan yang tidak kontinu.',
    },
  },
  derivdef: {
    title: { en: 'Interactive: a derivative function, exactly', id: 'Interaktif: fungsi turunan, secara eksak' },
    description: {
      en: 'Type a polynomial or a quotient such as x/(x-1) and get the difference quotient expanded in h, the derivative function f′, where it is undefined, both graphs, and a table of secant slopes at a point.',
      id: 'Ketik polinomial atau hasil bagi seperti x/(x-1) dan dapatkan hasil bagi selisih yang dijabarkan dalam h, fungsi turunan f′, tempat ia tak terdefinisi, kedua grafik, dan tabel gradien garis potong di suatu titik.',
    },
  },
  derivsteps: {
    title: { en: 'Interactive: the derivative of a graph made of segments', id: 'Interaktif: turunan grafik yang tersusun dari ruas garis' },
    description: {
      en: 'Enter the corners of a graph made of line segments and get its derivative, a step function with no value at a corner; or go the other way and rebuild the graph from the steps.',
      id: 'Masukkan titik-titik sudut grafik yang tersusun dari ruas garis dan dapatkan turunannya, sebuah fungsi tangga tanpa nilai di sudut tajam; atau sebaliknya, bangun kembali grafik dari anak tangganya.',
    },
  },
  diffsteps: {
    title: { en: 'Interactive: differentiate step by step', id: 'Interaktif: menurunkan langkah demi langkah' },
    description: {
      en: 'Type a function made of powers of x, sqrt(x), e^x, sums, products and quotients, and see every rule applied in order, the derivative, its multiplied-out form, and higher derivatives up to the fourth.',
      id: 'Ketik fungsi yang tersusun dari pangkat x, sqrt(x), e^x, jumlah, hasil kali, dan hasil bagi, lalu lihat setiap aturan yang dipakai berurutan, turunannya, bentuk terjabarnya, dan turunan tingkat tinggi sampai keempat.',
    },
  },
  expbase: {
    title: { en: 'Interactive: the base that makes a^x its own slope', id: 'Interaktif: basis yang membuat a^x menjadi gradiennya sendiri' },
    description: {
      en: 'Slide the base a and watch the slope of a^x where it crosses the y-axis change: it is 0.69 for a = 2, 1.10 for a = 3, and exactly 1 for the number e.',
      id: 'Geser basis a dan lihat gradien a^x di tempat ia memotong sumbu y berubah: 0,69 untuk a = 2, 1,10 untuk a = 3, dan tepat 1 untuk bilangan e.',
    },
  },
  prodbox: {
    title: { en: 'Interactive: the picture of the product rule', id: 'Interaktif: gambar aturan hasil kali' },
    description: {
      en: 'Grow a rectangle u by v by small steps and see the extra area split into two strips and a tiny corner, which vanishes faster than the strips as the steps shrink.',
      id: 'Perbesar persegi panjang u kali v dengan langkah kecil dan lihat luas tambahannya terbagi menjadi dua pita dan satu pojok kecil, yang menghilang lebih cepat daripada pita saat langkahnya mengecil.',
    },
  },
  motionline: {
    title: { en: 'Interactive: motion along a line', id: 'Interaktif: gerak sepanjang garis lurus' },
    description: {
      en: 'Type a position function s(t) and see its velocity, acceleration and jerk, the graphs of position, velocity and acceleration, when the body moves forward or backward and speeds up or slows down, and its total distance.',
      id: 'Ketik fungsi posisi s(t) dan lihat kecepatan, percepatan, dan sentakannya, grafik posisi, kecepatan, dan percepatan, kapan benda maju atau mundur serta makin cepat atau makin lambat, dan jarak totalnya.',
    },
  },
  marginals: {
    title: { en: 'Interactive: marginal cost, revenue and profit', id: 'Interaktif: biaya, pendapatan, dan laba marjinal' },
    description: {
      en: 'Type a cost and a revenue function and compare each marginal value, the derivative, with the exact cost or revenue of one more unit, and find where marginal revenue equals marginal cost.',
      id: 'Ketik fungsi biaya dan pendapatan dan bandingkan setiap nilai marjinal, yaitu turunannya, dengan biaya atau pendapatan eksak untuk satu satuan lagi, serta cari tempat pendapatan marjinal sama dengan biaya marjinal.',
    },
  },
  georates: {
    title: { en: 'Interactive: rates of area and volume', id: 'Interaktif: laju luas dan volume' },
    description: {
      en: 'Grow a circle, a sphere, a cube or a square and see that the rate of its area or volume is a length or an area you already know: the circumference, the surface area, three faces, half the perimeter.',
      id: 'Perbesar lingkaran, bola, kubus, atau persegi dan lihat bahwa laju luas atau volumenya adalah panjang atau luas yang sudah kamu kenal: keliling, luas permukaan, tiga sisi, setengah keliling.',
    },
  },
  trigsteps: {
    title: { en: 'Interactive: differentiate with sine, cosine and the rest', id: 'Interaktif: menurunkan dengan sinus, kosinus, dan lainnya' },
    description: {
      en: 'Type a function made of sin x, cos x, tan x, cot x, sec x, csc x, powers of x, e^x, sums, products and quotients, and see each rule applied, the derivative and higher derivatives, checked against a difference quotient.',
      id: 'Ketik fungsi yang tersusun dari sin x, cos x, tan x, cot x, sec x, csc x, pangkat x, e^x, jumlah, hasil kali, dan hasil bagi, lalu lihat tiap aturan yang dipakai, turunan dan turunan tingkat tingginya, dicocokkan dengan hasil bagi selisih.',
    },
  },
  trigslope: {
    title: { en: 'Interactive: a trigonometric graph and its slopes', id: 'Interaktif: grafik trigonometri dan gradiennya' },
    description: {
      en: 'Slide a point along the graph of sin, cos, tan, cot, sec or csc and watch the slope of its tangent trace out the graph of the derivative underneath.',
      id: 'Geser sebuah titik sepanjang grafik sin, cos, tan, cot, sec, atau csc dan lihat gradien garis singgungnya menggambar grafik turunan di bawahnya.',
    },
  },
  limitsin: {
    title: { en: 'Interactive: the limit behind sine and cosine', id: 'Interaktif: limit di balik sinus dan kosinus' },
    description: {
      en: 'See sin h < h < tan h on a unit circle and the table of sin h / h and (cos h − 1) / h as h shrinks, then switch to degrees to see why calculus insists on radians.',
      id: 'Lihat sin h < h < tan h pada lingkaran satuan dan tabel sin h / h dan (cos h − 1) / h saat h mengecil, lalu ganti ke derajat untuk melihat mengapa kalkulus berkeras memakai radian.',
    },
  },
  springmotion: {
    title: { en: 'Interactive: a weight on a spring', id: 'Interaktif: beban pada pegas' },
    description: {
      en: 'Pull a weight down A units and let it go: its position A cos t, velocity −A sin t and acceleration −A cos t, with the weight bobbing on its spring and the graphs of position and velocity.',
      id: 'Tarik beban ke bawah A satuan lalu lepaskan: posisinya A cos t, kecepatannya −A sin t, dan percepatannya −A cos t, dengan beban yang naik turun pada pegasnya dan grafik posisi dan kecepatan.',
    },
  },
  chainsteps: {
    title: { en: 'Interactive: differentiate a composite function', id: 'Interaktif: menurunkan fungsi komposit' },
    description: {
      en: 'Type a function built from powers, e^u, sin, cos, tan, cot, sec, csc and square roots of other functions, and see each chain rule step with its outside and inside function, the derivative and higher derivatives, checked against a difference quotient.',
      id: 'Ketik fungsi yang dibangun dari pangkat, e^u, sin, cos, tan, cot, sec, csc, dan akar kuadrat dari fungsi lain, lalu lihat tiap langkah aturan rantai dengan fungsi luar dan fungsi dalamnya, turunan dan turunan tingkat tingginya, dicocokkan dengan hasil bagi selisih.',
    },
  },
  chainrates: {
    title: { en: 'Interactive: rates multiply', id: 'Interaktif: laju saling dikalikan' },
    description: {
      en: 'Pick an outside function and an inside function, slide x, and see that the rate of the inside times the rate of the outside is the slope of the composite graph.',
      id: 'Pilih fungsi luar dan fungsi dalam, geser x, dan lihat bahwa laju bagian dalam dikali laju bagian luar adalah gradien grafik komposit.',
    },
  },
  sinscale: {
    title: { en: 'Interactive: the constant inside a sine', id: 'Interaktif: konstanta di dalam sinus' },
    description: {
      en: 'Change k in A sin(kx) and see the slope grow by the factor k, switch to degrees to see the factor π/180, or double the frequency of a piston and watch its velocity, acceleration and jerk grow by 2, 4 and 8.',
      id: 'Ubah k pada A sin(kx) dan lihat gradien membesar dengan faktor k, ganti ke derajat untuk melihat faktor π/180, atau gandakan frekuensi piston dan lihat kecepatan, percepatan, dan sentakannya membesar 2, 4, dan 8 kali.',
    },
  },
  implicitsteps: {
    title: { en: 'Interactive: differentiate an equation implicitly', id: 'Interaktif: menurunkan persamaan secara implisit' },
    description: {
      en: 'Type an equation in x and y, and see both sides differentiated, the terms with y′ collected and solved, the slope, tangent line and normal line at a point of the curve, and the second derivative, with the curve drawn and the slope checked numerically.',
      id: 'Ketik persamaan dalam x dan y, lalu lihat kedua ruas diturunkan, suku-suku dengan y′ dikumpulkan dan diselesaikan, gradien, garis singgung, dan garis normal di suatu titik kurva, serta turunan kedua, dengan kurva yang digambar dan gradien yang diperiksa secara numerik.',
    },
  },
  implicitslide: {
    title: { en: 'Interactive: a point round a curve', id: 'Interaktif: titik mengelilingi kurva' },
    description: {
      en: 'Move a point round a circle, an ellipse or a rounded square and watch its tangent and normal lines turn, with the slope from y′ = −x/y and its relatives, horizontal where the numerator is 0 and vertical where the denominator is 0.',
      id: 'Gerakkan titik mengelilingi lingkaran, elips, atau persegi bulat dan lihat garis singgung dan garis normalnya berputar, dengan gradien dari y′ = −x/y dan kerabatnya, mendatar di tempat pembilang 0 dan tegak di tempat penyebut 0.',
    },
  },
  inverseslope: {
    title: { en: 'Interactive: the slopes of a function and its inverse', id: 'Interaktif: gradien suatu fungsi dan inversnya' },
    description: {
      en: 'Slide a point along a function and see its inverse, the mirror image in the line y = x, with the two tangent lines at corresponding points: their slopes are reciprocals, checked against a numerical inverse.',
      id: 'Geser sebuah titik sepanjang suatu fungsi dan lihat inversnya, bayangan cermin dalam garis y = x, dengan kedua garis singgung di titik-titik yang bersesuaian: gradiennya saling berkebalikan, diperiksa dengan invers numerik.',
    },
  },
  logsteps: {
    title: { en: 'Interactive: differentiate with logarithms and general powers', id: 'Interaktif: menurunkan dengan logaritma dan pangkat umum' },
    description: {
      en: 'Type a function with ln, log, a^x, x^x or x^π, built from the functions of the earlier articles, and see each rule applied, logarithmic differentiation when the base and the exponent both change, and the derivative checked against a difference quotient.',
      id: 'Ketik fungsi dengan ln, log, a^x, x^x, atau x^π, yang dibangun dari fungsi-fungsi artikel terdahulu, lalu lihat tiap aturan yang dipakai, diferensiasi logaritmik bila basis dan pangkatnya sama-sama berubah, dan turunan yang dicocokkan dengan hasil bagi selisih.',
    },
  },
  loglimits: {
    title: { en: 'Interactive: the limits behind e and ln a', id: 'Interaktif: limit di balik e dan ln a' },
    description: {
      en: 'Shrink h and watch (1 + h)^(1/h) settle at e, ln(1 + h)/h at 1 and (a^h − 1)/h at ln a, the slope of a^x at the y-axis.',
      id: 'Kecilkan h dan lihat (1 + h)^(1/h) menetap di e, ln(1 + h)/h di 1, dan (a^h − 1)/h di ln a, gradien a^x di sumbu-y.',
    },
  },
  invtrigslope: {
    title: { en: 'Interactive: an inverse trigonometric function and its slope', id: 'Interaktif: fungsi trigonometri invers dan gradiennya' },
    description: {
      en: 'Slide a point along the graph of arcsin, arccos, arctan, arccot, arcsec or arccsc and watch the slope of its tangent line trace out the graph of the derivative, with the domain and range of each.',
      id: 'Geser sebuah titik sepanjang grafik arcsin, arccos, arctan, arccot, arcsec, atau arccsc dan lihat gradien garis singgungnya menggambar grafik turunan, dengan domain dan jangkauan masing-masing.',
    },
  },
  reftriangle: {
    title: { en: 'Interactive: the reference triangle of an inverse trigonometric function', id: 'Interaktif: segitiga acuan fungsi trigonometri invers' },
    description: {
      en: 'Move x and see the right triangle whose angle is arcsin x, arctan x or arcsec x, its third side from Pythagoras, and the derivative read straight off the triangle.',
      id: 'Geser x dan lihat segitiga siku-siku yang sudutnya arcsin x, arctan x, atau arcsec x, sisi ketiganya dari Pythagoras, dan turunan yang dibaca langsung dari segitiga itu.',
    },
  },
  viewangle: {
    title: { en: 'Interactive: the best place to look at a picture', id: 'Interaktif: tempat terbaik untuk memandang sebuah lukisan' },
    description: {
      en: 'Choose how high the lower and upper edges of a picture hang above your eye and move away from the wall: the viewing angle is arctan(q/x) − arctan(p/x), and it is largest where its derivative is zero, at the geometric mean of the two heights.',
      id: 'Pilih setinggi apa tepi bawah dan tepi atas lukisan menggantung di atas matamu dan menjauhlah dari dinding: sudut pandangnya arctan(q/x) − arctan(p/x), dan ia terbesar di tempat turunannya nol, yaitu di rata-rata geometri kedua tinggi.',
    },
  },
  invsteps: {
    title: { en: 'Interactive: differentiate with inverse trigonometric functions', id: 'Interaktif: menurunkan dengan fungsi trigonometri invers' },
    description: {
      en: 'Type a function with arcsin, arccos, arctan, arccot, arcsec, arccsc or abs of other functions, and see each rule applied, with the outside and inside function at every chain step, the derivative checked against a difference quotient.',
      id: 'Ketik fungsi dengan arcsin, arccos, arctan, arccot, arcsec, arccsc, atau abs dari fungsi lain, lalu lihat tiap aturan yang dipakai, dengan fungsi luar dan dalam pada setiap langkah rantai, turunan yang dicocokkan dengan hasil bagi selisih.',
    },
  },
  ratestool: {
    title: { en: 'Interactive: solve a related rates problem', id: 'Interaktif: selesaikan soal laju terkait' },
    description: {
      en: 'Pick one of the textbook problems or type your own equation, give the values and rates of one moment, choose the rate to find, and see the equation differentiated in time, the numbers put in, and the unknown rate solved.',
      id: 'Pilih salah satu soal buku atau ketik persamaanmu sendiri, isi nilai dan laju pada satu saat, pilih laju yang dicari, lalu lihat persamaan diturunkan terhadap waktu, bilangan dimasukkan, dan laju yang dicari diselesaikan.',
    },
  },
  ladder: {
    title: { en: 'Interactive: a ladder sliding down a wall', id: 'Interaktif: tangga yang meluncur turun dari dinding' },
    description: {
      en: 'Pull the foot of a ladder away from a wall at a steady speed and watch the top slide down, faster and faster, with x dx/dt + y dy/dt = 0 giving its speed at every position.',
      id: 'Tarik kaki tangga menjauhi dinding dengan kecepatan tetap dan lihat ujung atasnya meluncur turun, makin lama makin cepat, dengan x dx/dt + y dy/dt = 0 yang memberi kecepatannya di setiap posisi.',
    },
  },
  conefill: {
    title: { en: 'Interactive: water filling a conical tank', id: 'Interaktif: air mengisi tangki kerucut' },
    description: {
      en: 'Pour water into a cone at a steady rate and watch the level rise more and more slowly, with dy/dt = 4 (dV/dt) / (π y²) and the tangent line to the depth-against-time curve.',
      id: 'Tuang air ke kerucut dengan laju tetap dan lihat permukaan naik makin lambat, dengan dy/dt = 4 (dV/dt) / (π y²) dan garis singgung pada kurva kedalaman terhadap waktu.',
    },
  },
  linearize: {
    title: { en: 'Interactive: a function and its linearization', id: 'Interaktif: sebuah fungsi dan linearisasinya' },
    description: {
      en: 'Type a function and a center a, or pick one of the textbook examples, and see the tangent-line approximation L(x) = f(a) + f′(a)(x − a) with its formula, its values and the error, which is zero at a and flat there.',
      id: 'Ketik sebuah fungsi dan pusat a, atau pilih salah satu contoh buku, dan lihat hampiran garis singgung L(x) = f(a) + f′(a)(x − a) dengan rumus, nilai, dan galatnya, yang nol di a dan mendatar di sana.',
    },
  },
  zoomin: {
    title: { en: 'Interactive: zoom in on a curve until it is a line', id: 'Interaktif: perbesar sebuah kurva sampai menjadi garis' },
    description: {
      en: 'Magnify the graph of a differentiable function around a point and watch it flatten into its tangent line, with a table showing the gap between curve and line shrinking a hundredfold for every tenfold magnification.',
      id: 'Perbesar grafik fungsi terdiferensialkan di sekitar sebuah titik dan lihat ia mendatar menjadi garis singgungnya, dengan tabel yang menunjukkan selisih kurva dan garis mengecil seratus kali untuk setiap pembesaran sepuluh kali.',
    },
  },
  diffgap: {
    title: { en: 'Interactive: the differential df and the true change Δf', id: 'Interaktif: diferensial df dan perubahan sebenarnya Δf' },
    description: {
      en: 'Change x by dx and see the rise of the tangent line, df = f′(a) dx, next to the true change Δf of the function, with the error and the number ε that goes to 0 as dx does.',
      id: 'Ubah x sebesar dx dan lihat kenaikan garis singgung, df = f′(a) dx, di samping perubahan sebenarnya Δf pada fungsi, dengan galat dan bilangan ε yang menuju 0 saat dx menuju 0.',
    },
  },
  errpercent: {
    title: { en: 'Interactive: how a measuring error spreads', id: 'Interaktif: bagaimana galat pengukuran menyebar' },
    description: {
      en: 'Choose a formula such as the area of a circle, the volume of a cube or the flow in an artery, and see that a p% error in the measured radius or edge becomes about n·p% in the result, exactly and by the estimate.',
      id: 'Pilih rumus seperti luas lingkaran, volume kubus, atau aliran dalam arteri, dan lihat bahwa galat p% pada jari-jari atau rusuk yang diukur menjadi sekitar n·p% pada hasilnya, secara tepat dan menurut perkiraan.',
    },
  },
  extremetool: {
    title: { en: 'Interactive: the closed interval method', id: 'Interaktif: metode selang tertutup' },
    description: {
      en: 'Type a function and the ends of a closed interval, or pick a textbook example, and see its critical points and endpoints, the value of the function at each, and the absolute maximum and minimum marked on the graph.',
      id: 'Ketik fungsi dan ujung selang tertutup, atau pilih salah satu contoh buku, dan lihat titik kritis dan ujungnya, nilai fungsi di masing-masing, serta maksimum dan minimum mutlak yang ditandai pada grafik.',
    },
  },
  evtcases: {
    title: { en: 'Interactive: when a function has a maximum and a minimum', id: 'Interaktif: kapan fungsi memiliki maksimum dan minimum' },
    description: {
      en: 'The same function y = x² on four different domains, e^x on the whole line and a function with a jump: see which of them has a maximum and a minimum, and which of the three conditions of the Extreme Value Theorem each one breaks.',
      id: 'Fungsi y = x² yang sama pada empat domain berbeda, e^x pada seluruh garis, dan fungsi dengan lompatan: lihat mana yang punya maksimum dan minimum, dan syarat mana dari Teorema Nilai Ekstrem yang dilanggar masing-masing.',
    },
  },
  boxvolume: {
    title: { en: 'Interactive: the biggest box from a sheet of card', id: 'Interaktif: kotak terbesar dari selembar karton' },
    description: {
      en: 'Cut a square from each corner of a rectangular sheet and fold up the sides: change the sheet and the cut and watch the volume, whose largest value is at the one critical point V′(x) = 0 inside the interval.',
      id: 'Potong sebuah persegi dari setiap sudut karton persegi panjang dan lipat sisinya: ubah karton dan potongannya dan lihat volumenya, yang nilai terbesarnya ada di satu titik kritis V′(x) = 0 di dalam selang.',
    },
  },
  mvtexplorer: {
    title: { en: 'Interactive: the Mean Value Theorem', id: 'Interaktif: Teorema Nilai Rata-rata' },
    description: {
      en: 'Type a function and the ends of an interval, or pick a textbook example, and see the secant through the two ends, every tangent line parallel to it, and whether the two hypotheses (continuous, differentiable inside) hold.',
      id: 'Ketik fungsi dan ujung selang, atau pilih salah satu contoh buku, dan lihat tali busur melalui kedua ujung, setiap garis singgung yang sejajar dengannya, serta apakah kedua syarat (kontinu, terdiferensialkan di dalam) terpenuhi.',
    },
  },
  rollecases: {
    title: { en: 'Interactive: Rolle’s Theorem, case by case', id: 'Interaktif: Teorema Rolle, kasus demi kasus' },
    description: {
      en: 'Seven functions with f(a) = f(b): three where the theorem gives horizontal tangents, and four where a jump, a corner or a cusp breaks a hypothesis and no tangent is horizontal.',
      id: 'Tujuh fungsi dengan f(a) = f(b): tiga yang memberi garis singgung mendatar menurut teorema, dan empat yang lompatan, sudut, atau titik puncaknya melanggar syarat sehingga tidak ada garis singgung mendatar.',
    },
  },
  rolleroots: {
    title: { en: 'Interactive: between two zeros, a zero of the derivative', id: 'Interaktif: di antara dua nol, ada nol turunan' },
    description: {
      en: 'Choose the zeros of a polynomial and see its graph, its derivative and the point with a horizontal tangent that Rolle’s Theorem puts between every two consecutive zeros.',
      id: 'Pilih nol-nol sebuah polinom dan lihat grafiknya, turunannya, serta titik dengan garis singgung mendatar yang menurut teorema Rolle berada di antara setiap dua nol berurutan.',
    },
  },
  shiftcurves: {
    title: { en: 'Interactive: functions with the same derivative', id: 'Interaktif: fungsi dengan turunan yang sama' },
    description: {
      en: 'Pick a derivative and see that every function with that derivative is one curve shifted up or down by a constant C; move the point the graph must pass through and watch C change.',
      id: 'Pilih sebuah turunan dan lihat bahwa setiap fungsi dengan turunan itu adalah satu kurva yang digeser naik atau turun sebesar konstanta C; geser titik yang harus dilalui grafik dan lihat C berubah.',
    },
  },
  monotool: {
    title: { en: 'Interactive: where a function rises and falls', id: 'Interaktif: di mana fungsi naik dan turun' },
    description: {
      en: 'Type a function and a window, or pick a textbook example, and see the graph coloured by what it does, the graph of its derivative, the table of signs between the critical points, and the local and absolute extreme values.',
      id: 'Ketik fungsi dan jendela, atau pilih salah satu contoh buku, dan lihat grafik yang diwarnai menurut perilakunya, grafik turunannya, tabel tanda di antara titik kritis, serta nilai ekstrem lokal dan mutlak.',
    },
  },
  firsttest: {
    title: { en: 'Interactive: the First Derivative Test, case by case', id: 'Interaktif: Uji Turunan Pertama, kasus demi kasus' },
    description: {
      en: 'Eight critical points: a minimum, a maximum, two that are not extreme values, a corner, a cusp, a vertical tangent and a very flat maximum. See the sign of f′ on each side and the verdict of the test.',
      id: 'Delapan titik kritis: minimum, maksimum, dua yang bukan nilai ekstrem, sudut, titik puncak, garis singgung tegak, dan maksimum yang sangat datar. Lihat tanda f′ di setiap sisi dan putusan ujinya.',
    },
  },
  signchart: {
    title: { en: 'Interactive: from the derivative to the function', id: 'Interaktif: dari turunan ke fungsi' },
    description: {
      en: 'Type the derivative f′ (the textbook gives it in Exercises 1 to 14) and see the sign chart, where f rises and falls, and which critical points are local extremes, including double factors that do not change the sign.',
      id: 'Ketik turunan f′ (buku memberikannya di Latihan 1 sampai 14) dan lihat bagan tanda, di mana f naik dan turun, serta titik kritis mana yang ekstrem lokal, termasuk faktor ganda yang tidak mengubah tanda.',
    },
  },
  inequality: {
    title: { en: 'Interactive: proving an inequality by monotonicity', id: 'Interaktif: membuktikan pertidaksamaan dengan kemonotonan' },
    description: {
      en: 'Pick two functions and an interval, such as e^x and 1 + x on [0, 3], and see the difference h = f − g: if h(a) ≥ 0 and h never decreases, then f ≥ g everywhere on the interval.',
      id: 'Pilih dua fungsi dan selang, seperti e^x dan 1 + x pada [0, 3], dan lihat selisih h = f − g: jika h(a) ≥ 0 dan h tidak pernah turun, maka f ≥ g di seluruh selang.',
    },
  },
  concavitytool: {
    title: { en: 'Interactive: how a graph bends', id: 'Interaktif: bagaimana grafik melengkung' },
    description: {
      en: 'Type a function and a window, or pick an example, and see the graph coloured by its concavity, the graph of f″, the table of signs, and every point where f″ is zero or does not exist with the verdict on whether it is a point of inflection.',
      id: 'Ketik fungsi dan jendela, atau pilih contoh, dan lihat grafik yang diwarnai menurut kecekungannya, grafik f″, tabel tanda, serta setiap titik tempat f″ nol atau tidak ada dengan putusan apakah itu titik belok.',
    },
  },
  inflectioncases: {
    title: { en: 'Interactive: points of inflection, case by case', id: 'Interaktif: titik belok, kasus demi kasus' },
    description: {
      en: 'Seven graphs: inflection points where f″ = 0, where f″ does not exist, at a vertical tangent, and at a corner of the second derivative, and two points that look like inflection points and are not (x⁴ and a cusp).',
      id: 'Tujuh grafik: titik belok tempat f″ = 0, tempat f″ tidak ada, pada garis singgung tegak, dan di sudut turunan kedua, serta dua titik yang tampak seperti titik belok padahal bukan (x⁴ dan titik puncak).',
    },
  },
  secondtest: {
    title: { en: 'Interactive: the Second Derivative Test and where it fails', id: 'Interaktif: Uji Turunan Kedua dan di mana ia gagal' },
    description: {
      en: 'Eight critical points read by the Second Derivative Test and by the First side by side: where one derivative value decides, and where f″ = 0 or does not exist and the First Derivative Test has to take over.',
      id: 'Delapan titik kritis dibaca oleh Uji Turunan Kedua dan Uji Turunan Pertama berdampingan: di mana satu nilai turunan memutuskan, dan di mana f″ = 0 atau tidak ada sehingga Uji Turunan Pertama harus mengambil alih.',
    },
  },
  sketchtool: {
    title: { en: 'Interactive: sketch a curve step by step', id: 'Interaktif: sketsa kurva langkah demi langkah' },
    description: {
      en: 'Type a function and a window, or pick one of the five graphed examples of the textbook, and get the seven steps of curve sketching: domain and symmetry, derivatives, critical points, rising and falling, inflection points, asymptotes and intercepts.',
      id: 'Ketik fungsi dan jendela, atau pilih salah satu dari lima contoh grafik di buku, dan dapatkan tujuh langkah penggambaran kurva: domain dan simetri, turunan, titik kritis, naik dan turun, titik belok, asimtot, dan perpotongan.',
    },
  },
  lhopitaltool: {
    title: { en: 'Interactive: l’Hôpital’s Rule, round by round', id: 'Interaktif: Aturan l’Hôpital, putaran demi putaran' },
    description: {
      en: 'Type a numerator, a denominator and the point (a number, inf or -inf), or pick a textbook example, and watch the rule applied round by round: the form at each step, the quotient of derivatives, and the limit where it stops.',
      id: 'Ketik pembilang, penyebut, dan titiknya (bilangan, inf, atau -inf), atau pilih contoh buku, dan lihat aturan diterapkan putaran demi putaran: bentuk di tiap langkah, hasil bagi turunan, dan limit di tempat ia berhenti.',
    },
  },
  formstool: {
    title: { en: 'Interactive: the other indeterminate forms', id: 'Interaktif: bentuk tak tentu lainnya' },
    description: {
      en: 'Products 0·∞, differences ∞−∞ and powers 1^∞, 0^0, ∞^0: see each one rewritten as a quotient (or through a logarithm) and the rule applied to it.',
      id: 'Hasil kali 0·∞, selisih ∞−∞, dan pangkat 1^∞, 0^0, ∞^0: lihat masing-masing ditulis ulang sebagai hasil bagi (atau lewat logaritma) dan aturan diterapkan padanya.',
    },
  },
  lhopitalfail: {
    title: { en: 'Interactive: when the rule does not help', id: 'Interaktif: ketika aturan tidak membantu' },
    description: {
      en: 'A quotient that is not indeterminate (where the rule gives a wrong number), one that cycles, one whose derivatives have no limit, and one-sided limits that differ: see what the stepper reports and what to do instead.',
      id: 'Hasil bagi yang bukan bentuk tak tentu (tempat aturan memberi bilangan yang salah), yang berputar-putar, yang turunannya tidak punya limit, dan limit satu sisi yang berbeda: lihat apa yang dilaporkan dan apa yang dilakukan sebagai gantinya.',
    },
  },
  cauchytool: {
    title: { en: 'Interactive: Cauchy’s Mean Value Theorem', id: 'Interaktif: Teorema Nilai Rata-rata Cauchy' },
    description: {
      en: 'Two functions f and g on an interval give a curve (g(t), f(t)): see the secant through its ends and every tangent parallel to it, where f′(c)/g′(c) equals the secant slope, the fact behind l’Hôpital’s Rule.',
      id: 'Dua fungsi f dan g pada suatu selang memberi kurva (g(t), f(t)): lihat tali busur melalui ujungnya dan setiap garis singgung yang sejajar dengannya, tempat f′(c)/g′(c) sama dengan gradien tali busur, fakta di balik Aturan l’Hôpital.',
    },
  },
  optproblems: {
    title: { en: 'Interactive: fifteen textbook optimization problems', id: 'Interaktif: lima belas soal optimisasi dari buku' },
    description: {
      en: 'Pick a textbook problem and see the four steps: what x stands for, the relations that reduce the problem to one variable, the domain, the graph, a table of the critical points and ends with the best marked, and the answer in the words of the problem.',
      id: 'Pilih satu soal dari buku dan lihat empat langkahnya: arti x, hubungan yang mengubah soal menjadi satu peubah, domain, grafik, tabel titik kritis dan ujung dengan yang terbaik ditandai, dan jawaban dalam kata-kata soal.',
    },
  },
  optcan: {
    title: { en: 'Interactive: the can that uses the least metal', id: 'Interaktif: kaleng yang memakai logam paling sedikit' },
    description: {
      en: 'Choose a closed can, an open one or one cut with waste, set the volume and drag the radius: see the can, the metal used as a function of the radius, and the best radius and height, which keep the same ratio at every volume.',
      id: 'Pilih kaleng tertutup, tanpa tutup, atau dengan sisa potongan, atur volumenya, dan geser jari-jarinya: lihat kalengnya, logam yang terpakai sebagai fungsi jari-jari, serta jari-jari dan tinggi terbaik, yang perbandingannya sama untuk setiap volume.',
    },
  },
  snell: {
    title: { en: 'Interactive: the quickest path of light', id: 'Interaktif: jalur tercepat cahaya' },
    description: {
      en: 'Move the point where a ray crosses a surface and watch the travel time; the minimum of t(x) is where sin θ₁ / c₁ = sin θ₂ / c₂ (Snell’s law), and with one medium and a mirror the angles of incidence and reflection are equal.',
      id: 'Geser titik tempat sinar memotong permukaan dan amati waktu tempuhnya; minimum t(x) ada di tempat sin θ₁ / c₁ = sin θ₂ / c₂ (hukum Snell), dan dengan satu medium dan cermin sudut datang sama dengan sudut pantul.',
    },
  },
  profittool: {
    title: { en: 'Interactive: marginal revenue equals marginal cost', id: 'Interaktif: pendapatan marjinal sama dengan biaya marjinal' },
    description: {
      en: 'With revenue px and the textbook cost curve, change the price and the production level: the profit peaks where marginal cost equals marginal revenue, there is a maximum loss at the other solution, and below a price of 3 there is none.',
      id: 'Dengan pendapatan px dan kurva biaya dari buku, ubah harga dan tingkat produksi: laba mencapai puncak di tempat biaya marjinal sama dengan pendapatan marjinal, rugi terbesar ada di penyelesaian lainnya, dan di bawah harga 3 tidak ada keduanya.',
    },
  },
  deliverytool: {
    title: { en: 'Interactive: how often to order', id: 'Interaktif: seberapa sering memesan' },
    description: {
      en: 'The average daily cost of a delivery every x days is a hyperbola plus a line: change the delivery and storage costs and see that the best cycle is where the two parts are equal, with the Wilson lot size formula as the same result.',
      id: 'Biaya harian rata-rata pengiriman setiap x hari adalah hiperbola ditambah garis: ubah biaya pengiriman dan penyimpanan dan lihat bahwa siklus terbaik ada di tempat kedua bagian sama besar, dengan rumus ukuran lot Wilson sebagai hasil yang sama.',
    },
  },
  newtontool: {
    title: { en: 'Interactive: Newton’s method, step by step', id: 'Interaktif: metode Newton, langkah demi langkah' },
    description: {
      en: 'Type a function and a starting value, or pick a textbook example, and watch the tangent lines: from each approximation up to the curve, along the tangent down to the x-axis, with the table of xₙ, f(xₙ), f′(xₙ) and xₙ₊₁.',
      id: 'Ketik sebuah fungsi dan nilai awal, atau pilih contoh buku, dan amati garis singgungnya: dari setiap hampiran naik ke kurva, menyusuri garis singgung ke sumbu-x, dengan tabel xₙ, f(xₙ), f′(xₙ), dan xₙ₊₁.',
    },
  },
  newtonspeed: {
    title: { en: 'Interactive: how fast does it converge?', id: 'Interaktif: seberapa cepat konvergensinya?' },
    description: {
      en: 'See the error at each step, the number of correct digits (it doubles for a simple root), the ratio e(n+1)/e(n)² against f″/(2f′), the slow constant factor for a multiple root, and bisection for comparison.',
      id: 'Lihat galat di setiap langkah, banyaknya angka benar (berlipat dua untuk akar sederhana), perbandingan e(n+1)/e(n)² terhadap f″/(2f′), faktor tetap yang lambat untuk akar ganda, dan bisection sebagai pembanding.',
    },
  },
  newtonfail: {
    title: { en: 'Interactive: when Newton’s method fails', id: 'Interaktif: ketika metode Newton gagal' },
    description: {
      en: 'Seven starting points that go wrong in different ways: a cycle, an escape to infinity, a start that is too far out, a horizontal tangent, the wrong root and a root that is too flat, each with its steps and picture.',
      id: 'Tujuh titik awal yang gagal dengan cara berbeda: siklus, lari ke tak hingga, awal yang terlalu jauh, garis singgung mendatar, akar yang keliru, dan akar yang terlalu datar, masing-masing dengan langkah dan gambarnya.',
    },
  },
  newtonbasin: {
    title: { en: 'Interactive: which root do you reach?', id: 'Interaktif: akar mana yang kamu capai?' },
    description: {
      en: 'A strip of 480 starting values, each coloured by the root that Newton’s method reaches, with the share of each root and the starts that reach none: the boundaries between colours are where tiny changes in the start matter.',
      id: 'Pita 480 nilai awal, masing-masing diwarnai oleh akar yang dicapai metode Newton, dengan bagian tiap akar dan awal yang tidak mencapai akar mana pun: batas antarwarna adalah tempat perubahan kecil pada awal berpengaruh.',
    },
  },
  newtonroots: {
    title: { en: 'Interactive: square roots and reciprocals by hand', id: 'Interaktif: akar kuadrat dan kebalikan dengan tangan' },
    description: {
      en: 'Newton’s method for xⁿ − a = 0 needs no derivative: x ← ((n − 1)x + a/xⁿ⁻¹)/n, the Babylonian rule for n = 2; and for 1/x − a = 0 it gives x(2 − a x), a way to divide without dividing.',
      id: 'Metode Newton untuk xⁿ − a = 0 tidak memerlukan turunan: x ← ((n − 1)x + a/xⁿ⁻¹)/n, aturan Babilonia untuk n = 2; dan untuk 1/x − a = 0 ia memberi x(2 − a x), cara membagi tanpa membagi.',
    },
  },
  antisteps: {
    title: { en: 'Interactive: an antiderivative, term by term', id: 'Interaktif: antiturunan, suku demi suku' },
    description: {
      en: 'Type a function and see it split into terms, the formula of the table used for each (with the slope k of a linear inside), the general antiderivative with + C, and the check by differentiating it back; products and functions of functions are refused with the reason.',
      id: 'Ketik sebuah fungsi dan lihat fungsi itu dipecah menjadi suku-suku, rumus tabel yang dipakai untuk masing-masing (dengan gradien k bagian dalam yang linear), antiturunan umum dengan + C, dan pemeriksaan dengan menurunkannya kembali; hasil kali dan fungsi dari fungsi ditolak beserta alasannya.',
    },
  },
  antiguess: {
    title: { en: 'Interactive: right or wrong? Check by differentiating', id: 'Interaktif: benar atau salah? Periksa dengan menurunkan' },
    description: {
      en: 'Type a function f and a guess F for its antiderivative. The widget differentiates F and says whether F′ equals f, is a constant multiple of it (divide by that number), or is off by a constant, or wrong.',
      id: 'Ketik fungsi f dan tebakan F untuk antiturunannya. Widget menurunkan F dan menyatakan apakah F′ sama dengan f, kelipatan konstannya (bagi dengan bilangan itu), berbeda sebuah konstanta, atau salah.',
    },
  },
  antifield: {
    title: { en: 'Interactive: an initial value problem on a slope field', id: 'Interaktif: masalah nilai awal pada medan arah' },
    description: {
      en: 'Pick a differential equation dy/dx = f(x) and see its slope field; move the starting point (x0, y0) and see the one solution through it, y = F(x) + C, with C worked out from the initial condition.',
      id: 'Pilih persamaan diferensial dy/dx = f(x) dan lihat medan arahnya; geser titik awal (x0, y0) dan lihat satu-satunya penyelesaian yang melaluinya, y = F(x) + C, dengan C dihitung dari syarat awal.',
    },
  },
  antifall: {
    title: { en: 'Interactive: from acceleration to height', id: 'Interaktif: dari percepatan ke ketinggian' },
    description: {
      en: 'An object released with speed v0 at height s0 falls with acceleration g: two antiderivatives give v(t) and s(t). Change v0, s0 and g (the book’s balloon, a dropped stone, a thrown ball, the Moon) and read the highest point and the landing time.',
      id: 'Benda yang dilepas dengan kecepatan v0 pada ketinggian s0 jatuh dengan percepatan g: dua antiturunan memberi v(t) dan s(t). Ubah v0, s0, dan g (balon di buku, batu yang dijatuhkan, bola yang dilempar, Bulan) dan baca titik tertinggi serta waktu mendaratnya.',
    },
  },
  fpbits: {
    title: { en: 'Interactive: the bits of a floating-point number', id: 'Interaktif: bit sebuah bilangan floating-point' },
    description: {
      en: 'Type a number and a format (float16, bfloat16, float32, float64) and see its sign, exponent and fraction bits, the formula they stand for, the exact value stored, the rounding error and the gap to its neighbours.',
      id: 'Ketik sebuah bilangan dan format (float16, bfloat16, float32, float64) dan lihat bit tanda, eksponen, dan pecahannya, rumus yang diwakilinya, nilai tepat yang tersimpan, galat pembulatan, dan jarak ke tetangganya.',
    },
  },
  fptoy: {
    title: { en: 'Interactive: every number of a tiny format', id: 'Interaktif: semua bilangan pada format mini' },
    description: {
      en: 'Choose a format with 2 to 4 exponent bits and 1 to 4 fraction bits and see all of its numbers on a line: crowded near zero, twice as far apart at each power of two, with the subnormal numbers filling the gap next to zero.',
      id: 'Pilih format dengan 2 sampai 4 bit eksponen dan 1 sampai 4 bit pecahan dan lihat semua bilangannya pada satu garis: rapat di dekat nol, dua kali lebih renggang di setiap pangkat dua, dengan bilangan subnormal mengisi celah di sebelah nol.',
    },
  },
  fpsum: {
    title: { en: 'Interactive: errors that add up', id: 'Interaktif: galat yang menumpuk' },
    description: {
      en: 'Add a value n times, one at a time, with Kahan’s compensation and exactly, in float32 or float64, and see the error grow with n; or add ones to 2^53 and watch them being absorbed.',
      id: 'Jumlahkan satu nilai n kali, satu per satu, dengan kompensasi Kahan, dan secara tepat, dalam float32 atau float64, dan lihat galat tumbuh bersama n; atau tambahkan satu-satu pada 2^53 dan perhatikan mereka terserap.',
    },
  },
  fpcancel: {
    title: { en: 'Interactive: when subtraction destroys digits', id: 'Interaktif: ketika pengurangan menghancurkan angka' },
    description: {
      en: 'Four expressions written in two ways, the obvious one and a stable one: move x and see how many correct digits each form keeps when the subtraction cancels the leading digits.',
      id: 'Empat ungkapan yang ditulis dengan dua cara, yang lazim dan yang stabil: geser x dan lihat berapa angka benar yang dipertahankan tiap bentuk ketika pengurangan menghapus angka terdepan.',
    },
  },
  bigowitness: {
    title: { en: 'Interactive: the definition of O(g), with c and n₀', id: 'Interaktif: definisi O(g), dengan c dan n₀' },
    description: {
      en: 'Type two functions f(n) and g(n) and a constant c, and find the threshold n₀ from which f(n) ≤ c·g(n): see the two curves, the crossing and the ratio f/g at the end of the scan.',
      id: 'Ketik dua fungsi f(n) dan g(n) dan sebuah konstanta c, dan cari ambang n₀ yang membuat f(n) ≤ c·g(n): lihat kedua kurva, titik potongnya, dan rasio f/g di ujung pemindaian.',
    },
  },
  bigogrowth: {
    title: { en: 'Interactive: how long do the growth classes take?', id: 'Interaktif: berapa lama tiap kelas pertumbuhan?' },
    description: {
      en: 'Slide the input size n from 1 to ten million and read the number of steps and the time of every class from 1 to n!, at the speed you choose, and the largest n that finishes in a second, a minute, an hour or a day.',
      id: 'Geser ukuran input n dari 1 sampai sepuluh juta dan baca banyaknya langkah dan waktu setiap kelas dari 1 sampai n!, pada kecepatan yang kamu pilih, dan n terbesar yang selesai dalam satu detik, menit, jam, atau hari.',
    },
  },
  bigocounter: {
    title: { en: 'Interactive: count the steps of an algorithm', id: 'Interaktif: hitung langkah sebuah algoritma' },
    description: {
      en: 'Twelve algorithms run on inputs of size 1, 2, 4, 8, …: see the counted steps, the ratio each time n doubles, and the steps divided by the growth class that fits, which settles on a constant.',
      id: 'Dua belas algoritma dijalankan pada input berukuran 1, 2, 4, 8, …: lihat langkah yang dihitung, rasio setiap n berlipat dua, dan langkah dibagi kelas pertumbuhan yang cocok, yang menuju konstanta.',
    },
  },
  bigorecur: {
    title: { en: 'Interactive: solve T(n) = a·T(n/b) + nᵈ', id: 'Interaktif: selesaikan T(n) = a·T(n/b) + nᵈ' },
    description: {
      en: 'Choose a, b and d, or a famous algorithm (merge sort, binary search, Karatsuba, Strassen), and see the case of the Master theorem, the solution, and the table of T(n) divided by the predicted growth.',
      id: 'Pilih a, b, dan d, atau sebuah algoritma terkenal (merge sort, pencarian biner, Karatsuba, Strassen), dan lihat kasus teorema Master, solusinya, dan tabel T(n) dibagi pertumbuhan yang diramalkan.',
    },
  },
  bsearch: {
    title: { en: 'Interactive: watch a binary search halve the list', id: 'Interaktif: lihat pencarian biner membelah daftar' },
    description: {
      en: 'Type a list and a target x and step through the search: the open interval lo to hi, the middle element looked at, and the answer for finding x, the first index with a[i] ≥ x, or the first with a[i] > x.',
      id: 'Ketik sebuah daftar dan target x lalu telusuri pencariannya langkah demi langkah: selang terbuka lo sampai hi, elemen tengah yang dilihat, dan jawaban untuk mencari x, indeks pertama dengan a[i] ≥ x, atau yang pertama dengan a[i] > x.',
    },
  },
  sortviz: {
    title: { en: 'Interactive: six sorting algorithms, move by move', id: 'Interaktif: enam algoritma pengurutan, gerakan demi gerakan' },
    description: {
      en: 'Pick selection, insertion, bubble, merge, quick or heap sort and an input (random, sorted, reversed, few values, nearly sorted), then play the bars and read the comparisons and moves it needs.',
      id: 'Pilih selection, insertion, bubble, merge, quick, atau heap sort dan sebuah input (acak, terurut, terbalik, sedikit nilai, hampir terurut), lalu putar batangnya dan baca perbandingan serta perpindahan yang dibutuhkan.',
    },
  },
  sortrace: {
    title: { en: 'Interactive: the sorting race', id: 'Interaktif: balapan pengurutan' },
    description: {
      en: 'Run all six algorithms on the same input of 16 to 1024 numbers and compare the counted comparisons and moves, to see why the best choice depends on the input, not only on the Big-O class.',
      id: 'Jalankan keenam algoritma pada input yang sama berukuran 16 sampai 1024 bilangan dan bandingkan perbandingan serta perpindahan yang dihitung, untuk melihat mengapa pilihan terbaik bergantung pada input, bukan hanya kelas Big-O.',
    },
  },
  bisectanswer: {
    title: { en: 'Interactive: binary search on the answer', id: 'Interaktif: pencarian biner pada jawaban' },
    description: {
      en: 'Halve an interval to trap a root of f(x) = 0 digit by digit, or find the integer square root of a number up to a trillion with about forty tests, and see what makes a question suitable for binary search.',
      id: 'Bagi dua sebuah selang untuk menjebak akar f(x) = 0 angka demi angka, atau cari akar kuadrat bulat sebuah bilangan sampai satu triliun dengan sekitar empat puluh pengujian, dan lihat apa yang membuat suatu pertanyaan cocok untuk pencarian biner.',
    },
  },
  fibexplore: {
    title: { en: 'Interactive: Fibonacci numbers and their ratios', id: 'Interaktif: bilangan Fibonacci dan perbandingannya' },
    description: {
      en: 'Slide n up to 120 and read the exact Fibonacci number, the ratio of neighbors with the decimals of the golden ratio it gets right, and the point where the Binet formula in floating point first goes wrong.',
      id: 'Geser n sampai 120 dan baca bilangan Fibonacci yang eksak, perbandingan tetangga dengan desimal rasio emas yang sudah benar, dan titik ketika rumus Binet dalam titik mengambang mulai salah.',
    },
  },
  fibcompute: {
    title: { en: 'Interactive: four ways to compute F(n)', id: 'Interaktif: empat cara menghitung F(n)' },
    description: {
      en: 'Slide n from 1 to 100 000 and compare the steps of the plain recursion, the memo, the loop and fast doubling, with the number of digits and the first and last digits of the exact answer.',
      id: 'Geser n dari 1 sampai 100.000 dan bandingkan langkah rekursi biasa, memo, perulangan, dan penggandaan cepat, dengan banyak angka serta angka pertama dan terakhir dari jawaban eksak.',
    },
  },
  fibidentity: {
    title: { en: 'Interactive: check the Fibonacci identities', id: 'Interaktif: periksa identitas Fibonacci' },
    description: {
      en: 'Pick n and see seven identities (sums, sums of squares, Cassini, doubling) hold with exact numbers, each side computed independently, and check that gcd(F(m), F(n)) equals F(gcd(m, n)).',
      id: 'Pilih n dan lihat tujuh identitas (jumlah, jumlah kuadrat, Cassini, penggandaan) berlaku dengan bilangan eksak, tiap ruas dihitung terpisah, dan periksa bahwa gcd(F(m), F(n)) sama dengan F(gcd(m, n)).',
    },
  },
  fibzeck: {
    title: { en: 'Interactive: write a number with Fibonacci numbers', id: 'Interaktif: tulis bilangan dengan bilangan Fibonacci' },
    description: {
      en: 'Type a number and get its Zeckendorf sum of non-neighboring Fibonacci numbers, its string of Fibonacci digits next to its binary form, and how many other sums of different Fibonacci numbers it has.',
      id: 'Ketik sebuah bilangan dan dapatkan jumlah Zeckendorf-nya dari bilangan Fibonacci yang tidak bertetangga, untaian angka Fibonacci di samping bentuk binernya, dan berapa jumlah lain dari bilangan Fibonacci berbeda yang dimilikinya.',
    },
  },
  fibpisano: {
    title: { en: 'Interactive: the period of Fibonacci numbers mod m', id: 'Interaktif: periode bilangan Fibonacci mod m' },
    description: {
      en: 'Choose a modulus m and see the Pisano period after which the remainders repeat, then find F(n) mod m for an n of up to 30 digits by reducing n modulo the period.',
      id: 'Pilih modulus m dan lihat periode Pisano yang setelahnya sisa-sisa berulang, lalu cari F(n) mod m untuk n sampai 30 angka dengan mereduksi n modulo periode.',
    },
  },
  hanoiplay: {
    title: { en: 'Interactive: play the Tower of Hanoi', id: 'Interaktif: mainkan Menara Hanoi' },
    description: {
      en: 'Move three to seven discs from peg A to peg C by taking from one peg and putting on another, with the move counter, the best possible number, and a hint that always gives the best next move from the current position.',
      id: 'Pindahkan tiga sampai tujuh cakram dari tiang A ke tiang C dengan mengambil dari satu tiang dan menaruh di tiang lain, dengan penghitung langkah, jumlah terbaik, dan petunjuk yang selalu memberi langkah terbaik berikutnya dari posisi sekarang.',
    },
  },
  hanoitime: {
    title: { en: 'Interactive: how long does the tower take?', id: 'Interaktif: berapa lama menara itu?' },
    description: {
      en: 'Slide the number of discs up to 64 and read the number of moves 2ⁿ − 1, the time at one move a second, a thousand or a billion, how often each disc moves, and the comparison with the age of the universe.',
      id: 'Geser banyak cakram sampai 64 dan baca banyak langkah 2ⁿ − 1, waktu pada satu langkah per detik, seribu, atau semiliar, seberapa sering tiap cakram bergerak, dan perbandingan dengan usia alam semesta.',
    },
  },
  hanoistate: {
    title: { en: 'Interactive: the position after any move', id: 'Interaktif: posisi setelah langkah mana pun' },
    description: {
      en: 'Type a move number for a tower of up to 64 discs and see the position after it, which disc moved, and the binary and Gray code of the move number, computed directly without making the earlier moves.',
      id: 'Ketik nomor langkah untuk menara sampai 64 cakram dan lihat posisi setelahnya, cakram mana yang dipindah, serta biner dan kode Gray dari nomor langkah itu, dihitung langsung tanpa melakukan langkah sebelumnya.',
    },
  },
  hanoigraph: {
    title: { en: 'Interactive: the graph of all positions', id: 'Interaktif: graf semua posisi' },
    description: {
      en: 'See every position of up to five discs as a dot and every legal move as a line: a Sierpiński triangle with the single shortest solution along its edge, and click a dot to read its position and its distance from a finished tower.',
      id: 'Lihat setiap posisi sampai lima cakram sebagai titik dan setiap langkah sah sebagai garis: segitiga Sierpiński dengan satu solusi terpendek menyusuri tepinya, dan klik sebuah titik untuk membaca posisinya dan jaraknya dari menara yang selesai.',
    },
  },
  hanoipegs: {
    title: { en: 'Interactive: more than three pegs', id: 'Interaktif: lebih dari tiga tiang' },
    description: {
      en: 'Choose three to six pegs and up to 64 discs and read the Frame–Stewart number of moves, the number of discs it moves first to a spare peg, and a table that shows how fast extra pegs shorten the solution.',
      id: 'Pilih tiga sampai enam tiang dan sampai 64 cakram dan baca bilangan Frame–Stewart untuk banyak langkah, banyak cakram yang dipindah lebih dulu ke tiang cadangan, dan tabel yang memperlihatkan seberapa cepat tiang tambahan memperpendek solusi.',
    },
  },
  texlive: {
    title: { en: 'Interactive: type LaTeX and see the formula', id: 'Interaktif: ketik LaTeX dan lihat rumusnya' },
    description: {
      en: 'Type a formula in LaTeX and watch it appear, with a linter that points at the usual mistakes (a missing brace, x^10, a mismatched environment, an undefined command) in the words LaTeX itself would use.',
      id: 'Ketik rumus dalam LaTeX dan lihat ia muncul, dengan linter yang menunjuk kesalahan yang lazim (kurung kurawal hilang, x^10, lingkungan yang tidak cocok, perintah tak terdefinisi) dalam kata-kata yang akan dipakai LaTeX sendiri.',
    },
  },
  texsymbols: {
    title: { en: 'Interactive: find the command for a symbol', id: 'Interaktif: cari perintah untuk sebuah simbol' },
    description: {
      en: 'Search more than a hundred symbols by name, in English or Indonesian, or by part of the command, filter by kind (Greek letters, relations, arrows, brackets) and see which ones need the amsmath or amssymb package.',
      id: 'Cari lebih dari seratus simbol menurut nama, dalam bahasa Inggris atau Indonesia, atau menurut sebagian perintah, saring menurut jenis (huruf Yunani, relasi, panah, kurung) dan lihat mana yang memerlukan paket amsmath atau amssymb.',
    },
  },
  texgen: {
    title: { en: 'Interactive: build a formula from a form', id: 'Interaktif: susun rumus dari sebuah formulir' },
    description: {
      en: 'Fill in the fields of a fraction, root, power, sum, product, integral, limit, matrix or piecewise function and get the LaTeX code and the drawn result, ready to copy, with the linter checking it.',
      id: 'Isi kolom sebuah pecahan, akar, pangkat, jumlah, hasil kali, integral, limit, matriks, atau fungsi sepotong-sepotong dan dapatkan kode LaTeX dan hasil gambarnya, siap disalin, dengan linter yang memeriksanya.',
    },
  },
  texdoc: {
    title: { en: 'Interactive: assemble a LaTeX document', id: 'Interaktif: rakit dokumen LaTeX' },
    description: {
      en: 'Choose the class, font size, paper, packages, margins and parts (abstract, equation, table, figure, bibliography) and get a complete main.tex with the commands to compile it and the rules that were applied.',
      id: 'Pilih kelas, ukuran huruf, kertas, paket, margin, dan bagian (abstrak, persamaan, tabel, gambar, daftar pustaka) dan dapatkan main.tex lengkap dengan perintah untuk mengompilasinya dan aturan yang diterapkan.',
    },
  },
  angleconvert: {
    title: { en: 'Interactive: one angle in every unit', id: 'Interaktif: satu sudut dalam setiap satuan' },
    description: {
      en: 'Type an angle in degrees, radians, gradians or turns and read it in all four, as a fraction of π, in degrees, minutes and seconds, with its name and its complement, supplement and explement, drawn on a circle.',
      id: 'Ketik sebuah sudut dalam derajat, radian, gradian, atau putaran dan baca dalam keempatnya, sebagai pecahan π, dalam derajat, menit, dan detik, dengan namanya serta penyiku, pelurus, dan pelengkap penuhnya, digambar pada lingkaran.',
    },
  },
  angletransversal: {
    title: { en: 'Interactive: a line across two parallel lines', id: 'Interaktif: garis memotong dua garis sejajar' },
    description: {
      en: 'Move the transversal and see the eight angles; choose corresponding, alternate, co-interior, vertical or linear pairs to highlight them and see which are equal and which add up to 180°.',
      id: 'Gerakkan garis lintang dan lihat kedelapan sudutnya; pilih pasangan sehadap, berseberangan, sepihak, bertolak belakang, atau berpelurus untuk menyorotnya dan lihat mana yang sama besar dan mana yang berjumlah 180°.',
    },
  },
  anglepolygon: {
    title: { en: 'Interactive: the angles of a regular polygon', id: 'Interaktif: sudut-sudut segi banyak beraturan' },
    description: {
      en: 'Slide the number of sides from 3 to 20 and read the sum of the interior angles, each interior and exterior angle and the diagonals, see whether the polygon tiles the plane, and find the polygon from its angle.',
      id: 'Geser banyak sisi dari 3 sampai 20 dan baca jumlah sudut dalam, tiap sudut dalam dan luar serta diagonalnya, lihat apakah segi banyak itu mengubin bidang, dan cari segi banyaknya dari sudutnya.',
    },
  },
  angleclock: {
    title: { en: 'Interactive: the angle between the hands of a clock', id: 'Interaktif: sudut di antara jarum jam' },
    description: {
      en: 'Set the hour, minute and second and see the angle between the hands, then pick an angle and list the 22 (or 11) exact times in twelve hours at which the hands make it, to the fraction of a second.',
      id: 'Atur jam, menit, dan detik dan lihat sudut di antara jarumnya, lalu pilih sebuah sudut dan daftarkan 22 (atau 11) waktu tepat dalam dua belas jam ketika jarum membentuknya, sampai pecahan detik.',
    },
  },
  anglecircle: {
    title: { en: 'Interactive: angles at the center and on a circle', id: 'Interaktif: sudut di pusat dan pada lingkaran' },
    description: {
      en: 'Move a central angle and a point P on the circle, and see the angle at P measured from coordinates against half the central angle, with the arc, sector area and chord for a radius you choose.',
      id: 'Gerakkan sudut pusat dan titik P pada lingkaran, dan lihat sudut di P yang diukur dari koordinat dibandingkan setengah sudut pusat, dengan busur, luas juring, dan tali busur untuk jari-jari yang kamu pilih.',
    },
  },
  anglevector: {
    title: { en: 'Interactive: the angle between two vectors, and bearings', id: 'Interaktif: sudut antara dua vektor, dan bearing' },
    description: {
      en: 'Enter two vectors and compare the angle from atan2 with the arc cosine formula, which fails for very small angles; or turn a mathematical direction into a compass bearing and the other way round.',
      id: 'Masukkan dua vektor dan bandingkan sudut dari atan2 dengan rumus arc kosinus, yang gagal untuk sudut yang sangat kecil; atau ubah arah matematika menjadi bearing kompas dan sebaliknya.',
    },
  },
  rods: {
    title: { en: 'Interactive: counting rods', id: 'Interaktif: batang hitung' },
    description: {
      en: 'Type a number and see it laid out in counting rods, with the direction of the rods alternating between places and zero left as a gap, next to its Suzhou numerals.',
      id: 'Ketik sebuah bilangan dan lihat ia disusun dengan batang hitung, arah batang bergantian antartempat dan nol dibiarkan kosong, di samping angka Suzhou-nya.',
    },
  },
  constructplay: {
    title: { en: 'Interactive: draw with a ruler and compass, step by step', id: 'Interaktif: melukis dengan penggaris dan jangka, langkah demi langkah' },
    description: {
      en: 'Choose one of eleven constructions (copy a segment, midpoint, perpendicular, parallel, 60°, 90°, 30°, 45°, copy or bisect an angle) and step through every circle and line, then measure the finished drawing.',
      id: 'Pilih salah satu dari sebelas lukisan (menyalin ruas garis, titik tengah, tegak lurus, sejajar, 60°, 90°, 30°, 45°, menyalin atau membagi dua sudut) dan ikuti setiap lingkaran dan garis, lalu ukur gambar yang sudah jadi.',
    },
  },
  constructangle: {
    title: { en: 'Interactive: which angles can you build?', id: 'Interaktif: sudut mana yang dapat dilukis?' },
    description: {
      en: 'Type a whole number of degrees from 1 to 179: if a ruler and compass can build it you get the shortest recipe of 60°, 90°, 72°, halving, adding and subtracting, and the drawing; if not, you see why.',
      id: 'Ketik bilangan bulat derajat dari 1 sampai 179: jika penggaris dan jangka dapat membangunnya Anda mendapat resep terpendek dari 60°, 90°, 72°, membagi dua, menambah, dan mengurangi, beserta gambarnya; jika tidak, Anda melihat sebabnya.',
    },
  },
  constructdivide: {
    title: { en: 'Interactive: divide a segment into equal parts', id: 'Interaktif: membagi ruas garis menjadi bagian-bagian sama' },
    description: {
      en: 'Cut a segment into 2 to 10 equal parts with steps on a ray and parallel lines, play every circle and line, and measure each mark against k/n of the way.',
      id: 'Potong sebuah ruas garis menjadi 2 sampai 10 bagian sama dengan langkah-langkah pada sebuah sinar dan garis-garis sejajar, putar setiap lingkaran dan garis, dan ukur tiap tanda terhadap k/n dari panjangnya.',
    },
  },
  constructtrisect: {
    title: { en: 'Interactive: trisecting an angle', id: 'Interaktif: membagi tiga sebuah sudut' },
    description: {
      en: 'Slide an angle and see Archimedes’ trisection with a ruler that has two marks, and whether a plain ruler and compass could trisect that angle too (they cannot for 60°).',
      id: 'Geser sebuah sudut dan lihat pembagian tiga Archimedes dengan penggaris yang memiliki dua tanda, serta apakah penggaris dan jangka biasa juga dapat membagi tiga sudut itu (tidak dapat untuk 60°).',
    },
  },
  constructpoly: {
    title: { en: 'Interactive: which regular polygons can be built?', id: 'Interaktif: segi banyak beraturan mana yang dapat dilukis?' },
    description: {
      en: 'Type the number of sides from 3 to 65537 and see whether the regular polygon can be built with a ruler and compass, with the factors that decide it, Euler’s φ and the central angle.',
      id: 'Ketik banyak sisi dari 3 sampai 65537 dan lihat apakah segi banyak beraturannya dapat dilukis dengan penggaris dan jangka, beserta faktor-faktor penentunya, φ Euler, dan sudut pusatnya.',
    },
  },
  trigratio: {
    title: { en: 'Interactive: the ratios of a right triangle', id: 'Interaktif: perbandingan pada segitiga siku-siku' },
    description: {
      en: 'Slide an angle and the hypotenuse of a right triangle and read sine, cosine, tangent and their reciprocals as ratios of sides: the sides grow, the ratios do not.',
      id: 'Geser sebuah sudut dan sisi miring segitiga siku-siku dan baca sinus, kosinus, tangen, dan kebalikannya sebagai perbandingan sisi: sisinya membesar, perbandingannya tidak.',
    },
  },
  trigright: {
    title: { en: 'Interactive: solve a right triangle', id: 'Interaktif: pecahkan segitiga siku-siku' },
    description: {
      en: 'Give an angle and a side, or two sides, and get every side and angle with the formula used; five everyday problems (a tower, a ladder, a ramp, a road, a shadow) are ready to try.',
      id: 'Berikan satu sudut dan satu sisi, atau dua sisi, dan dapatkan setiap sisi dan sudut beserta rumus yang dipakai; lima soal sehari-hari (menara, tangga, landasan, jalan, bayangan) siap dicoba.',
    },
  },
  trigcircle: {
    title: { en: 'Interactive: the unit circle', id: 'Interaktif: lingkaran satuan' },
    description: {
      en: 'Turn an angle from −360° to 720° and watch the point (cos, sin) move on the unit circle, with its quadrant, reference angle, signs, exact values for multiples of 15° and all six functions.',
      id: 'Putar sebuah sudut dari −360° sampai 720° dan lihat titik (cos, sin) bergerak pada lingkaran satuan, beserta kuadran, sudut acuan, tanda, nilai eksak untuk kelipatan 15°, dan keenam fungsinya.',
    },
  },
  trigequation: {
    title: { en: 'Interactive: solve sin x = c, cos x = c and tan x = c', id: 'Interaktif: selesaikan sin x = c, cos x = c, dan tan x = c' },
    description: {
      en: 'Choose a function and a level c and see every angle between 0° and 360° that reaches it as the crossings of a graph and a line, with the general solution for all turns.',
      id: 'Pilih sebuah fungsi dan tingkat c dan lihat setiap sudut di antara 0° dan 360° yang mencapainya sebagai titik potong grafik dan garis, beserta penyelesaian umum untuk semua putaran.',
    },
  },
  trigwave: {
    title: { en: 'Interactive: the graph of a sine or cosine wave', id: 'Interaktif: grafik gelombang sinus atau kosinus' },
    description: {
      en: 'Change a, b, c and d in y = a sin(b(x − c)) + d and watch the amplitude, period, phase shift and midline change, with the maximum, the minimum and where the wave crosses zero.',
      id: 'Ubah a, b, c, dan d dalam y = a sin(b(x − c)) + d dan lihat amplitudo, periode, pergeseran fase, dan garis tengah berubah, beserta maksimum, minimum, dan tempat gelombang memotong nol.',
    },
  },
  trigidentity: {
    title: { en: 'Interactive: test a trigonometric identity', id: 'Interaktif: uji sebuah identitas trigonometri' },
    description: {
      en: 'Pick one of eleven true identities or six tempting false ones, move the angles, and compare both sides over all 360 whole degrees: an identity never fails, and a false one fails at a counterexample.',
      id: 'Pilih salah satu dari sebelas identitas yang benar atau enam yang menggoda tetapi salah, gerakkan sudutnya, dan bandingkan kedua ruas pada semua 360 derajat bulat: identitas tidak pernah gagal, dan yang salah gagal pada contoh penyangkal.',
    },
  },
  idtest: {
    title: { en: 'Interactive: test an identity before you prove it', id: 'Interaktif: uji sebuah identitas sebelum membuktikannya' },
    description: {
      en: 'Type the two sides of a claimed identity and compare them at hundreds of angles: you get a counterexample if it is false, or a note when the sides agree only where both are defined.',
      id: 'Ketik kedua ruas sebuah identitas yang diklaim dan bandingkan pada ratusan sudut: Anda mendapat contoh penyangkal bila salah, atau catatan bila kedua ruas sama hanya di tempat keduanya terdefinisi.',
    },
  },
  idproof: {
    title: { en: 'Interactive: proofs, one line at a time', id: 'Interaktif: pembuktian, satu baris demi satu baris' },
    description: {
      en: 'Nine proofs of identities, from tan x + cot x = sec x csc x to sin 3x, each shown line by line with the reason for every step, and every line checked against the one before it.',
      id: 'Sembilan pembuktian identitas, dari tan x + cot x = sec x csc x sampai sin 3x, masing-masing ditampilkan baris demi baris dengan alasan setiap langkah, dan setiap baris diperiksa terhadap baris sebelumnya.',
    },
  },
  idrotate: {
    title: { en: 'Interactive: the sum formula as a rotation', id: 'Interaktif: rumus jumlah sebagai rotasi' },
    description: {
      en: 'Turn the point at x through y on the unit circle and see its new coordinates built from the four products cos x cos y, sin x sin y, sin x cos y and cos x sin y.',
      id: 'Putar titik pada x sebesar y pada lingkaran satuan dan lihat koordinat barunya tersusun dari empat hasil kali cos x cos y, sin x sin y, sin x cos y, dan cos x sin y.',
    },
  },
  idexact: {
    title: { en: 'Interactive: exact values from the formulas', id: 'Interaktif: nilai eksak dari rumus-rumus' },
    description: {
      en: 'Pick 15°, 75°, 105°, 165°, 22.5°, 67.5°, 18°, 36°, 54° or 72° and read how the sum, difference and half-angle formulas give its sine, cosine and tangent exactly.',
      id: 'Pilih 15°, 75°, 105°, 165°, 22,5°, 67,5°, 18°, 36°, 54°, atau 72° dan baca bagaimana rumus jumlah, selisih, dan sudut paruh memberi sinus, kosinus, dan tangennya secara eksak.',
    },
  },
  idharmonic: {
    title: { en: 'Interactive: a sin x + b cos x as one wave', id: 'Interaktif: a sin x + b cos x sebagai satu gelombang' },
    description: {
      en: 'Choose a and b and see a sin x + b cos x become R sin(x + φ), with the amplitude R, the shift φ, the two curves lying on top of each other, and the solutions of the equation for any value.',
      id: 'Pilih a dan b dan lihat a sin x + b cos x menjadi R sin(x + φ), dengan amplitudo R, pergeseran φ, kedua kurva saling menumpuk, dan penyelesaian persamaan untuk nilai apa pun.',
    },
  },
  eqsolve: {
    title: { en: 'Interactive: solve sin(kx + b) = c, cos(kx + b) = c and tan(kx + b) = c', id: 'Interaktif: selesaikan sin(kx + b) = c, cos(kx + b) = c, dan tan(kx + b) = c' },
    description: {
      en: 'Choose a function, the multiple k, the shift b, the level c and an interval, and see every solution as a crossing of a graph and a line, with the general solution and the count per turn.',
      id: 'Pilih sebuah fungsi, kelipatan k, pergeseran b, tingkat c, dan sebuah interval, dan lihat setiap penyelesaian sebagai titik potong grafik dan garis, beserta penyelesaian umum dan banyaknya per putaran.',
    },
  },
  eqquad: {
    title: { en: 'Interactive: an equation that is quadratic in sin x, cos x or tan x', id: 'Interaktif: persamaan yang kuadrat dalam sin x, cos x, atau tan x' },
    description: {
      en: 'Set a, b and c in a·u² + b·u + c = 0 with u = sin x, cos x or tan x, and see the roots u, which of them an angle can reach, and the angles between 0° and 360°.',
      id: 'Atur a, b, dan c dalam a·u² + b·u + c = 0 dengan u = sin x, cos x, atau tan x, dan lihat akar u, mana yang dapat dicapai sebuah sudut, dan sudut di antara 0° dan 360°.',
    },
  },
  eqsteps: {
    title: { en: 'Interactive: eleven equations solved line by line', id: 'Interaktif: sebelas persamaan diselesaikan baris demi baris' },
    description: {
      en: 'Eleven trigonometric equations, each solved one line at a time with the reason for every step and a graph of both sides, including the one where squaring adds roots that are not solutions.',
      id: 'Sebelas persamaan trigonometri, masing-masing diselesaikan satu baris demi satu baris dengan alasan setiap langkah dan grafik kedua ruas, termasuk yang pengkuadratannya menambah akar yang bukan penyelesaian.',
    },
  },
  eqnumeric: {
    title: { en: "Interactive: solve cos x = x by bisection and by Newton's method", id: 'Interaktif: selesaikan cos x = x dengan bisection dan metode Newton' },
    description: {
      en: "Watch bisection halve an interval and Newton's method follow tangent lines to the root of five equations that no formula can solve, and see how many decimals each step gains.",
      id: 'Lihat bisection membelah dua sebuah interval dan metode Newton mengikuti garis singgung menuju akar dari lima persamaan yang tak dapat diselesaikan rumus mana pun, dan lihat berapa desimal yang didapat tiap langkah.',
    },
  },
  gfsix: {
    title: { en: 'Interactive: the graphs of the six trigonometric functions', id: 'Interaktif: grafik keenam fungsi trigonometri' },
    description: {
      en: 'Pick sine, cosine, tangent, cosecant, secant or cotangent, move a point along its graph, and read its period, domain, range, symmetry, zeros and asymptotes in degrees or radians.',
      id: 'Pilih sinus, kosinus, tangen, kosekan, sekan, atau kotangen, geser sebuah titik di sepanjang grafiknya, dan baca periode, daerah asal, daerah hasil, simetri, nol, dan asimtotnya dalam derajat atau radian.',
    },
  },
  gftrans: {
    title: { en: 'Interactive: a, b, c and d for any trigonometric graph', id: 'Interaktif: a, b, c, dan d untuk grafik trigonometri apa pun' },
    description: {
      en: 'Stretch, squeeze, shift and lift the graph of any of the six functions with y = a f(b(x − c)) + d, with the parent drawn faintly, the asymptotes, the points to plot and the equation in both forms.',
      id: 'Regangkan, rapatkan, geser, dan angkat grafik salah satu dari enam fungsi dengan y = a f(b(x − c)) + d, dengan fungsi induk digambar samar, asimtot, titik yang digambar, dan persamaan dalam kedua bentuk.',
    },
  },
  gfread: {
    title: { en: 'Interactive: find the equation of a wave from its graph', id: 'Interaktif: temukan persamaan gelombang dari grafiknya' },
    description: {
      en: 'Enter the highest and lowest values and the x of two successive peaks, and get a, d, the period and the sine and cosine equations, for a tide, the mains voltage or a wave of your own.',
      id: 'Masukkan nilai tertinggi dan terendah dan x dua puncak berurutan, dan dapatkan a, d, periode, serta persamaan sinus dan kosinus, untuk pasang surut, tegangan listrik, atau gelombang buatan sendiri.',
    },
  },
  gfsum: {
    title: { en: 'Interactive: adding two sine waves', id: 'Interaktif: menjumlahkan dua gelombang sinus' },
    description: {
      en: 'Choose two frequencies, amplitudes and a phase and see when the sum repeats, when it never does (the ratio is irrational), and how close frequencies beat.',
      id: 'Pilih dua frekuensi, amplitudo, dan fase dan lihat kapan jumlahnya berulang, kapan tidak pernah (perbandingannya irasional), dan bagaimana frekuensi yang berdekatan menghasilkan layangan.',
    },
  },
  gffit: {
    title: { en: 'Interactive: fit a sine wave to measurements', id: 'Interaktif: cocokkan gelombang sinus dengan pengukuran' },
    description: {
      en: 'Fit the best wave of a chosen period to monthly temperatures, daylight or a tide by least squares, see the errors as red segments, and search for the period that explains the most.',
      id: 'Cocokkan gelombang terbaik berperiode tertentu dengan suhu bulanan, jam siang, atau pasang surut dengan kuadrat terkecil, lihat galatnya sebagai ruas merah, dan cari periode yang menjelaskan paling banyak.',
    },
  },
  lsratio: {
    title: { en: 'Interactive: the law of sines in any triangle', id: 'Interaktif: aturan sinus pada segitiga apa pun' },
    description: {
      en: 'Set two angles and a side and see the triangle with the circle through its vertices, the three ratios side over sine of the opposite angle all equal to the diameter, and the area three ways.',
      id: 'Atur dua sudut dan satu sisi dan lihat segitiganya beserta lingkaran yang melalui titik-titik sudutnya, ketiga perbandingan sisi per sinus sudut di depannya yang semuanya sama dengan diameter, dan luas dengan tiga cara.',
    },
  },
  lsambig: {
    title: { en: 'Interactive: the ambiguous case, zero, one or two triangles', id: 'Interaktif: kasus ambigu, nol, satu, atau dua segitiga' },
    description: {
      en: 'Slide the side a while b and the angle A stay fixed, and watch the circle of radius a around C meet the ray at zero, one or two points, with both triangles solved.',
      id: 'Geser sisi a sementara b dan sudut A tetap, dan lihat lingkaran berjari-jari a di sekitar C memotong sinar di nol, satu, atau dua titik, dengan kedua segitiga terpecahkan.',
    },
  },
  lssurvey: {
    title: { en: 'Interactive: the width of a river from a baseline and two angles', id: 'Interaktif: lebar sungai dari garis dasar dan dua sudut' },
    description: {
      en: 'Two observers read the angles to a tree on the far bank: get the distances and the width of the river, and see how an error of a degree in each reading moves the answer.',
      id: 'Dua pengamat membaca sudut ke pohon di seberang: dapatkan jarak dan lebar sungai, dan lihat bagaimana galat satu derajat pada tiap bacaan menggeser jawabannya.',
    },
  },
  lchinge: {
    title: { en: 'Interactive: the hinge, how the third side grows with the angle', id: 'Interaktif: engsel, bagaimana sisi ketiga bertambah dengan sudutnya' },
    description: {
      en: 'Open two sides of lengths a and b like a hinge and watch c² = a² + b² − 2ab cos C: the correction term, the right angle where it vanishes, and the limits |a − b| and a + b.',
      id: 'Buka dua sisi berpanjang a dan b seperti engsel dan lihat c² = a² + b² − 2ab cos C: suku koreksi, sudut siku-siku tempat ia lenyap, dan batas |a − b| dan a + b.',
    },
  },
  lcsss: {
    title: { en: 'Interactive: the three angles from three sides, and the thin triangle', id: 'Interaktif: ketiga sudut dari tiga sisi, dan segitiga tipis' },
    description: {
      en: 'Type three side lengths and get the angles two ways, by the arccosine and by the half-angle form, with the kind of each angle; a triangle with two very long sides shows where the plain arccosine fails.',
      id: 'Ketik tiga panjang sisi dan dapatkan sudutnya dengan dua cara, lewat arkus kosinus dan bentuk setengah sudut, beserta jenis tiap sudut; segitiga dengan dua sisi sangat panjang memperlihatkan di mana arkus kosinus biasa gagal.',
    },
  },
  lctrip: {
    title: { en: 'Interactive: a ship on two bearings, how far and in which direction', id: 'Interaktif: kapal pada dua arah, seberapa jauh dan ke arah mana' },
    description: {
      en: 'Sail a distance on one bearing and then another and get the straight-line distance, the bearing of the end and the bearing home, with the law of cosines on the triangle of the journey.',
      id: 'Berlayarlah sejauh tertentu pada satu arah lalu arah lain dan dapatkan jarak garis lurus, arah akhir, dan arah pulang, dengan aturan kosinus pada segitiga perjalanan itu.',
    },
  },
  lsgraph: {
    title: { en: 'Interactive: two lines, one system', id: 'Interaktif: dua garis, satu sistem' },
    description: {
      en: 'Type two linear equations and watch their lines: they cross at one point, never meet, or are the same line, with the exact crossing point and the determinants D, Dx and Dy that decide which.',
      id: 'Ketik dua persamaan linear dan lihat garisnya: keduanya berpotongan di satu titik, tak pernah bertemu, atau garis yang sama, dengan titik potong eksak dan determinan D, Dx, dan Dy yang menentukannya.',
    },
  },
  lselim: {
    title: { en: 'Interactive: solve it step by step', id: 'Interaktif: selesaikan langkah demi langkah' },
    description: {
      en: 'Type a system and see it solved by elimination, by substitution or by Cramer’s rule, every step written out with exact fractions, including the systems that cancel to 0 = 0 or to 0 = 5.',
      id: 'Ketik sebuah sistem dan lihat ia diselesaikan dengan eliminasi, substitusi, atau aturan Cramer, setiap langkah ditulis dengan pecahan eksak, termasuk sistem yang habis menjadi 0 = 0 atau 0 = 5.',
    },
  },
  lsill: {
    title: { en: 'Interactive: almost parallel lines', id: 'Interaktif: garis yang hampir sejajar' },
    description: {
      en: 'Two lines at a tiny angle: nudge one right-hand side by a hair and the crossing point jumps, and below about 10⁻¹⁶ double precision cannot tell the lines apart at all, while exact fractions can.',
      id: 'Dua garis dengan sudut sangat kecil: geser satu ruas kanan sehelai rambut dan titik potongnya melompat, dan di bawah sekitar 10⁻¹⁶ presisi ganda sama sekali tak dapat membedakan kedua garis, sedangkan pecahan eksak bisa.',
    },
  },
  cbnet: {
    title: { en: 'Interactive: which arrangements of six squares fold into a cube?', id: 'Interaktif: susunan enam persegi mana yang terlipat menjadi kubus?' },
    description: {
      en: 'Press squares on a grid to build a net, or load one of the 11 nets of the cube; see whether it folds, which face each square becomes, and why a row of six or a 2 × 3 block does not.',
      id: 'Tekan persegi pada kisi untuk menyusun jaring, atau muat salah satu dari 11 jaring kubus; lihat apakah ia terlipat, sisi mana yang menjadi tiap persegi, dan mengapa satu baris enam atau blok 2 × 3 tidak bisa.',
    },
  },
  cbmeasure: {
    title: { en: 'Interactive: edge, area, volume and diagonals of a cube', id: 'Interaktif: rusuk, luas, volume, dan diagonal kubus' },
    description: {
      en: 'Slide the edge of a cube and read its face area, surface area, volume, face diagonal and space diagonal, and see what doubling the edge does to the area and the volume.',
      id: 'Geser rusuk sebuah kubus dan baca luas sisi, luas permukaan, volume, diagonal sisi, dan diagonal ruangnya, dan lihat apa yang dilakukan penggandaan rusuk pada luas dan volume.',
    },
  },
  cbcut: {
    title: { en: 'Interactive: slice a cube with a plane', id: 'Interaktif: mengiris kubus dengan bidang' },
    description: {
      en: 'Move a plane through a cube and watch the shape of the cut change from a triangle to a regular hexagon and back, laid flat with its side lengths and area.',
      id: 'Gerakkan sebuah bidang melewati kubus dan lihat bentuk irisannya berubah dari segitiga ke segienam beraturan dan kembali, dibentangkan dengan panjang sisi dan luasnya.',
    },
  },
  bxmeasure: {
    title: { en: 'Interactive: the measures of a box', id: 'Interaktif: ukuran-ukuran sebuah balok' },
    description: {
      en: 'Slide the length, width and height of a box and read its volume, surface area, lateral area, the three face diagonals, the space diagonal and the angles it makes with the edges.',
      id: 'Geser panjang, lebar, dan tinggi sebuah balok dan baca volume, luas permukaan, luas selimut, ketiga diagonal sisi, diagonal ruang, dan sudut yang dibentuknya dengan rusuk.',
    },
  },
  bxsame: {
    title: { en: 'Interactive: boxes with the same surface area', id: 'Interaktif: balok dengan luas permukaan yang sama' },
    description: {
      en: 'Fix a surface area, change the base of a box, and watch the height and the volume follow: the cube is the box that holds the most, and the bar shows how close you are.',
      id: 'Tetapkan luas permukaan, ubah alas sebuah balok, dan lihat tinggi serta volumenya mengikuti: kubus adalah balok yang memuat paling banyak, dan batang menunjukkan seberapa dekat kamu.',
    },
  },
  bxfit: {
    title: { en: 'Interactive: does a rod fit inside the box?', id: 'Interaktif: apakah batang muat di dalam balok?' },
    description: {
      en: 'Type the edges of a box and the length of a rod: it fits when it is not longer than the space diagonal; whole-number boxes are checked for whole diagonals, the Euler bricks and the Pythagorean quadruples.',
      id: 'Ketik rusuk sebuah balok dan panjang sebuah batang: ia muat bila tidak lebih panjang daripada diagonal ruang; balok bilangan bulat diperiksa untuk diagonal bulat, bata Euler, dan kuadrupel Pythagoras.',
    },
  },
  prbuild: {
    title: { en: 'Interactive: build a prism and tilt it', id: 'Interaktif: bangun prisma dan miringkan' },
    description: {
      en: 'Choose the polygon of the base, its side and the height: see the volume, the lateral and total surface, the corners, edges and faces, the diagonals, and what happens to them when the prism leans.',
      id: 'Pilih segi banyak alas, sisinya, dan tingginya: lihat volume, luas selimut dan luas permukaan, titik sudut, rusuk, dan sisi, diagonal, dan apa yang terjadi pada semuanya saat prisma dimiringkan.',
    },
  },
  prnet: {
    title: { en: 'Interactive: unfold a prism into its net', id: 'Interaktif: buka prisma menjadi jaring-jaringnya' },
    description: {
      en: 'The net of a right prism is one long rectangle of side faces and two bases: change the base and the height and watch the lateral area stay perimeter times height.',
      id: 'Jaring-jaring prisma tegak adalah satu persegi panjang panjang berisi sisi tegak dan dua alas: ubah alas dan tinggi, dan lihat luas selimut tetap keliling kali tinggi.',
    },
  },
  pybuild: {
    title: { en: 'Interactive: build a pyramid', id: 'Interaktif: bangun sebuah limas' },
    description: {
      en: 'Choose the base (a triangle to an octagon), its side and the height, and see the volume as a third of base times height, the lateral and total surface, the slant height, the edges and the angles; move the apex sideways and watch the volume stay while the faces change.',
      id: 'Pilih alasnya (segitiga sampai segidelapan), sisinya, dan tingginya, lalu lihat volume sebagai sepertiga alas kali tinggi, luas selimut dan luas permukaan, tinggi sisi tegak, rusuk, dan sudutnya; geser puncak ke samping dan lihat volumenya tetap sementara sisi-sisinya berubah.',
    },
  },
  pyslices: {
    title: { en: 'Interactive: where the third comes from', id: 'Interaktif: dari mana sepertiga berasal' },
    description: {
      en: 'Fill a pyramid with k thin slabs from inside and cover it with k slabs from outside: the two volumes are exact fractions made of sums of squares, and as k grows they squeeze the pyramid’s volume to one third of base times height.',
      id: 'Isi limas dengan k lempeng tipis dari dalam dan tutup dengan k lempeng dari luar: kedua volume adalah pecahan eksak dari jumlah kuadrat, dan saat k bertambah keduanya menjepit volume limas menjadi sepertiga alas kali tinggi.',
    },
  },
  pyfrustum: {
    title: { en: 'Interactive: the frustum, a pyramid with its top cut off', id: 'Interaktif: limas terpancung, limas yang puncaknya dipotong' },
    description: {
      en: 'Choose the bottom and top sides and the height of a frustum and compare the formula h/3 (A1 + √(A1A2) + A2) with the whole pyramid minus its tip; one button loads the frustum of the Moscow papyrus, whose volume is 56.',
      id: 'Pilih sisi bawah dan atas serta tinggi limas terpancung, lalu bandingkan rumus h/3 (A1 + √(A1A2) + A2) dengan limas utuh dikurangi ujungnya; satu tombol memuat limas terpancung dari papirus Moskwa, yang volumenya 56.',
    },
  },
  pynet: {
    title: { en: 'Interactive: the net of a pyramid', id: 'Interaktif: jaring-jaring limas' },
    description: {
      en: 'Unfold a regular pyramid: the base with a triangle folded out over each side. The angles of the triangles at the apex add up to less than 360°, which is what lets them close into a point, and the area of the net is the surface area.',
      id: 'Buka sebuah limas beraturan: alas dengan satu segitiga terlipat keluar di setiap sisi. Sudut-sudut segitiga di puncak berjumlah kurang dari 360°, itulah yang memungkinkan mereka menutup menjadi satu titik, dan luas jaring-jaring adalah luas permukaan.',
    },
  },
  cybuild: {
    title: { en: 'Interactive: build a cylinder', id: 'Interaktif: bangun sebuah tabung' },
    description: {
      en: 'Choose the radius and the height, and the value of π (the true one, 22/7 or 3.14), and see the volume πr²h, the lateral area 2πrh, the surface area 2πr(r + h), the longest rod that fits inside and the volume in liters.',
      id: 'Pilih jari-jari dan tinggi, serta nilai π (yang sebenarnya, 22/7, atau 3,14), lalu lihat volume πr²h, luas selimut 2πrh, luas permukaan 2πr(r + h), batang terpanjang yang muat di dalamnya, dan volumenya dalam liter.',
    },
  },
  cynet: {
    title: { en: 'Interactive: the net of a cylinder', id: 'Interaktif: jaring-jaring tabung' },
    description: {
      en: 'The curved side unrolls into a rectangle as long as the circumference 2πr and as wide as the height h, between two circles: change r and h and see the lateral and total areas.',
      id: 'Selimut tabung terbuka menjadi persegi panjang sepanjang keliling 2πr dan selebar tinggi h, di antara dua lingkaran: ubah r dan h dan lihat luas selimut dan luas permukaannya.',
    },
  },
  cyarch: {
    title: { en: 'Interactive: cone, sphere and cylinder, 1 : 2 : 3', id: 'Interaktif: kerucut, bola, dan tabung, 1 : 2 : 3' },
    description: {
      en: 'A sphere that just fits in a cylinder, and the cone with the same base and height: their volumes are as 1 : 2 : 3, and the sphere’s surface equals the cylinder’s curved side, the discovery Archimedes was proudest of.',
      id: 'Bola yang pas di dalam tabung, dan kerucut dengan alas dan tinggi yang sama: volumenya berbanding 1 : 2 : 3, dan luas bola sama dengan selimut tabung, temuan yang paling dibanggakan Archimedes.',
    },
  },
  cytank: {
    title: { en: 'Interactive: how full is a tank lying on its side?', id: 'Interaktif: seberapa penuh tangki yang terbaring?' },
    description: {
      en: 'A cylindrical tank on its side, filled to a chosen depth: the circular segment of liquid, the volume in liters, and a table of the depths at which it holds 10, 25, 50, 75 and 90 percent, which a dipstick needs.',
      id: 'Tangki tabung yang terbaring, terisi sampai kedalaman yang dipilih: tembereng cairan, volume dalam liter, dan tabel kedalaman saat tangki memuat 10, 25, 50, 75, dan 90 persen, yang dibutuhkan tongkat ukur.',
    },
  },
  cobuild: {
    title: { en: 'Interactive: build a cone', id: 'Interaktif: bangun sebuah kerucut' },
    description: {
      en: 'Choose the radius and the height, and the value of π (the true one, 22/7 or 3.14), and see the slant height, the volume ⅓πr²h, the lateral area πrs, the surface area πr(r + s), the sector of the net and the cylinder three times as large.',
      id: 'Pilih jari-jari dan tinggi, serta nilai π (yang sebenarnya, 22/7, atau 3,14), lalu lihat garis pelukis, volume ⅓πr²h, luas selimut πrs, luas permukaan πr(r + s), juring jaring-jaringnya, dan tabung yang tiga kali lebih besar.',
    },
  },
  conet: {
    title: { en: 'Interactive: the net of a cone, and cones from a paper circle', id: 'Interaktif: jaring-jaring kerucut, dan kerucut dari lingkaran kertas' },
    description: {
      en: 'The side of a cone unrolls into a sector of radius s and angle 360° · r/s. Or start from a paper circle: cut a sector, roll it up, and look for the sector that holds the most, about 293.9°.',
      id: 'Selimut kerucut terbuka menjadi juring berjari-jari s dengan sudut 360° · r/s. Atau mulai dari lingkaran kertas: potong juring, gulung, dan cari juring yang memuat paling banyak, sekitar 293,9°.',
    },
  },
  coglass: {
    title: { en: 'Interactive: how full is a cone-shaped glass?', id: 'Interaktif: seberapa penuh gelas berbentuk kerucut?' },
    description: {
      en: 'Fill a cone standing point down (a glass) or point up (a pile) to a chosen level and see the fraction of the volume, k³ or 1 − (1 − k)³, with a table of the levels for 10, 25, 50, 75 and 90 percent.',
      id: 'Isi kerucut yang berdiri dengan ujung di bawah (gelas) atau di atas (tumpukan) sampai permukaan yang dipilih dan lihat bagian volumenya, k³ atau 1 − (1 − k)³, dengan tabel permukaan untuk 10, 25, 50, 75, dan 90 persen.',
    },
  },
  cocut: {
    title: { en: 'Interactive: cut a cone, get a conic section', id: 'Interaktif: potong kerucut, dapatkan irisan kerucut' },
    description: {
      en: 'Tilt a plane through a double cone and watch the cut change from a circle to an ellipse, a parabola and a hyperbola, with its eccentricity e = cos β / cos α.',
      id: 'Miringkan bidang yang memotong kerucut ganda dan lihat potongannya berubah dari lingkaran menjadi elips, parabola, dan hiperbola, dengan eksentrisitas e = cos β / cos α.',
    },
  },
  sbbuild: {
    title: { en: 'Interactive: build a sphere', id: 'Interaktif: bangun sebuah bola' },
    description: {
      en: 'Choose the radius and the value of π (the true one, 22/7 or 3.14), and see the volume ⁴⁄₃πr³, the surface area 4πr², the great circle, the hemisphere as a solid and as a bowl, and the volume in liters.',
      id: 'Pilih jari-jari dan nilai π (yang sebenarnya, 22/7, atau 3,14), lalu lihat volume ⁴⁄₃πr³, luas permukaan 4πr², lingkaran besar, setengah bola pejal dan mangkuk, serta volumenya dalam liter.',
    },
  },
  sbslice: {
    title: { en: 'Interactive: why a half ball is ⅔πr³', id: 'Interaktif: mengapa setengah bola ⅔πr³' },
    description: {
      en: 'Cut a half ball and a cylinder with a cone taken out at the same height: the disc and the ring always have the same area, so the two solids hold the same, Cavalieri’s principle.',
      id: 'Potong setengah bola dan tabung yang dikurangi kerucut pada ketinggian yang sama: cakram dan cincinnya selalu sama luasnya, sehingga kedua bangun memuat sama banyak, prinsip Cavalieri.',
    },
  },
  sbcap: {
    title: { en: 'Interactive: how full is a spherical tank?', id: 'Interaktif: seberapa penuh tangki bola?' },
    description: {
      en: 'A spherical tank filled to a chosen depth: the cap of liquid, its volume in liters, and a table of the depths at which it holds 10, 25, 50, 75 and 90 percent.',
      id: 'Tangki bola yang terisi sampai kedalaman yang dipilih: tudung cairan, volumenya dalam liter, dan tabel kedalaman saat tangki memuat 10, 25, 50, 75, dan 90 persen.',
    },
  },
  sbglobe: {
    title: { en: 'Interactive: distances between cities on the Earth', id: 'Interaktif: jarak antarkota di Bumi' },
    description: {
      en: 'Pick two cities and see the angle between them at the Earth’s center, the great-circle distance along the surface and the length of a straight tunnel through the Earth.',
      id: 'Pilih dua kota dan lihat sudut di antara keduanya di titik pusat Bumi, jarak lingkaran besar sepanjang permukaan, dan panjang terowongan lurus menembus Bumi.',
    },
  },
  eusolid: {
    title: { en: 'Interactive: count the vertices, edges and faces', id: 'Interaktif: hitung titik sudut, rusuk, dan sisi' },
    description: {
      en: 'Turn eleven solids, from the tetrahedron to the soccer ball, and see V − E + F come to 2 every time, except for a picture frame with a hole through it, where it is 0.',
      id: 'Putar sebelas bangun ruang, dari tetrahedron sampai bola sepak, dan lihat V − E + F selalu sama dengan 2, kecuali pada bingkai foto yang berlubang tembus, yang hasilnya 0.',
    },
  },
  eufind: {
    title: { en: 'Interactive: the missing count, and whether the solid can exist', id: 'Interaktif: banyak yang hilang, dan apakah bangunnya mungkin ada' },
    description: {
      en: 'Type two of V, E and F to get the third from Euler’s formula, and see whether a convex solid with those counts can exist at all.',
      id: 'Ketik dua dari V, E, dan F untuk mendapatkan yang ketiga dari rumus Euler, dan lihat apakah bangun ruang konveks dengan banyak itu memang bisa ada.',
    },
  },
  euproof: {
    title: { en: 'Interactive: the proof, one step at a time', id: 'Interaktif: buktinya, selangkah demi selangkah' },
    description: {
      en: 'Take one face out of a solid, stretch the rest flat, cut it into triangles and remove them from the outside one by one: V − E + F stays 1 at every step.',
      id: 'Ambil satu sisi dari bangun ruang, regangkan sisanya menjadi datar, belah menjadi segitiga, lalu buang segitiganya dari tepi satu per satu: V − E + F tetap 1 di setiap langkah.',
    },
  },
  eucut: {
    title: { en: 'Interactive: cut off corners, make a soccer ball', id: 'Interaktif: potong titik sudut, buat bola sepak' },
    description: {
      en: 'Cut corners off a Platonic solid one at a time: each cut adds corners, edges and one face, and V − E + F stays 2. All twelve corners of the icosahedron give the soccer ball.',
      id: 'Potong titik sudut bangun Platonik satu per satu: setiap potongan menambah titik sudut, rusuk, dan satu sisi, dan V − E + F tetap 2. Kedua belas titik sudut ikosahedron menghasilkan bola sepak.',
    },
  },
  euplatonic: {
    title: { en: 'Interactive: why only five regular solids', id: 'Interaktif: mengapa hanya lima bangun beraturan' },
    description: {
      en: 'Choose the kind of face and how many meet at a corner: the angles must add up to less than 360°, which leaves exactly five solids, and Euler’s formula gives their counts.',
      id: 'Pilih jenis sisi dan banyaknya yang bertemu di satu titik sudut: jumlah sudutnya harus kurang dari 360°, sehingga tersisa tepat lima bangun, dan rumus Euler memberi banyak bagiannya.',
    },
  },
  qdsolve: {
    title: { en: 'Interactive: one equation, three methods', id: 'Interaktif: satu persamaan, tiga metode' },
    description: {
      en: 'Type a, b and c or pick an equation, and solve it by factoring, by completing the square or by the quadratic formula, with the discriminant and what it says about the roots.',
      id: 'Ketik a, b, dan c atau pilih sebuah persamaan, lalu selesaikan dengan pemfaktoran, melengkapkan kuadrat, atau rumus abc, beserta diskriminannya dan apa yang dikatakannya tentang akar-akarnya.',
    },
  },
  qdsquare: {
    title: { en: 'Interactive: complete the square with areas', id: 'Interaktif: lengkapkan kuadrat dengan luas' },
    description: {
      en: 'Draw x² + bx as a square and two strips, add the missing corner, and read the positive root from the side of the big square, as al-Khwarizmi did with x² + 10x = 39.',
      id: 'Gambar x² + bx sebagai persegi dan dua lajur, tambahkan pojok yang kurang, dan baca akar positifnya dari sisi persegi besar, seperti al-Khwarizmi pada x² + 10x = 39.',
    },
  },
  qdgraph: {
    title: { en: 'Interactive: the parabola of a quadratic', id: 'Interaktif: parabola persamaan kuadrat' },
    description: {
      en: 'Move a, b and c and watch the parabola: its roots on the x-axis, the vertex, the axis of symmetry, the y-intercept, and when it stays above or below the axis.',
      id: 'Geser a, b, dan c dan perhatikan parabolanya: akar-akarnya di sumbu x, titik puncak, sumbu simetri, titik potong sumbu y, dan kapan ia tetap di atas atau di bawah sumbu.',
    },
  },
  qdvieta: {
    title: { en: 'Interactive: sum and product of the roots', id: 'Interaktif: jumlah dan hasil kali akar' },
    description: {
      en: 'Choose two roots and get the equation, the sum and the product; then build the equation whose roots are shifted, scaled, opposite, reciprocal or squared.',
      id: 'Pilih dua akar dan dapatkan persamaannya, jumlah, dan hasil kalinya; lalu susun persamaan yang akar-akarnya digeser, dikali, dilawankan, dibalik, atau dikuadratkan.',
    },
  },
  qbfind: {
    title: { en: 'Interactive: the qibla direction from any place', id: 'Interaktif: arah kiblat dari tempat mana pun' },
    description: {
      en: 'Pick a city, type coordinates or use your location: the azimuth of the qibla on a compass card, the distance to the Kaaba, and every step of the spherical trigonometry formula.',
      id: 'Pilih kota, ketik koordinat, atau pakai lokasimu: azimut kiblat pada kartu kompas, jarak ke Ka’bah, dan setiap langkah rumus trigonometri bola.',
    },
  },
  lgdef: {
    title: { en: 'Interactive: the exponent that gives a number', id: 'Interaktif: pangkat yang menghasilkan suatu bilangan' },
    description: {
      en: 'Choose a base and a number: the logarithm exactly when it is a whole or fractional power, otherwise the two powers it lies between, the change of base, and the graph.',
      id: 'Pilih basis dan bilangan: logaritmanya tepat bila berupa pangkat bulat atau pecahan, selain itu dua pangkat yang mengapitnya, ganti basis, dan grafiknya.',
    },
  },
  lgrules: {
    title: { en: 'Interactive: test the rules of logarithms', id: 'Interaktif: uji sifat-sifat logaritma' },
    description: {
      en: 'Put your own numbers into each rule of logarithms, and into three false rules that students often use, and compare the two sides.',
      id: 'Masukkan bilanganmu sendiri ke setiap sifat logaritma, dan ke tiga aturan keliru yang sering dipakai siswa, lalu bandingkan kedua ruasnya.',
    },
  },
  lgdigits: {
    title: { en: 'Interactive: count the digits of a huge power', id: 'Interaktif: hitung digit pangkat yang sangat besar' },
    description: {
      en: 'The number of digits and the first digits of a power, from its common logarithm, checked against the exact number, and the first digits of a thousand powers against Benford’s law.',
      id: 'Banyak digit dan digit awal suatu pangkat dari logaritma basis 10-nya, dicek dengan bilangan tepatnya, serta digit pertama seribu pangkat dibandingkan dengan hukum Benford.',
    },
  },
  lgscale: {
    title: { en: 'Interactive: earthquakes, sound and pH on logarithmic scales', id: 'Interaktif: gempa, suara, dan pH pada skala logaritma' },
    description: {
      en: 'Compare two earthquakes by shaking and energy, turn decibels into intensity, and pH into hydrogen ions, to see what one step on a logarithmic scale means.',
      id: 'Bandingkan dua gempa menurut guncangan dan energinya, ubah desibel menjadi intensitas, dan pH menjadi ion hidrogen, untuk melihat arti satu tingkat pada skala logaritma.',
    },
  },
  elstring: {
    title: { en: 'Interactive: draw an ellipse with two pins and a string', id: 'Interaktif: menggambar elips dengan dua paku dan seutas tali' },
    description: {
      en: 'Set the length of the string and the distance between the pins, then move the pencil: the two distances to the pins change, but their sum stays the length of the string.',
      id: 'Atur panjang tali dan jarak kedua paku, lalu geser pensilnya: kedua jarak ke paku berubah, tetapi jumlahnya tetap sama dengan panjang tali.',
    },
  },
  elequation: {
    title: { en: 'Interactive: the center, axes and foci from an equation', id: 'Interaktif: pusat, sumbu, dan titik api dari persamaan' },
    description: {
      en: 'Type the coefficients of Ax² + Cy² + Dx + Ey + F = 0: the squares are completed step by step, and the center, vertices, foci, eccentricity and directrices come out exactly, with the graph.',
      id: 'Ketik koefisien Ax² + Cy² + Dx + Ey + F = 0: kuadratnya dilengkapkan langkah demi langkah, lalu pusat, titik puncak, titik api, eksentrisitas, dan direktrisnya muncul secara tepat, lengkap dengan grafiknya.',
    },
  },
  elmeasure: {
    title: { en: 'Interactive: the area and the perimeter of an ellipse', id: 'Interaktif: luas dan keliling elips' },
    description: {
      en: 'Choose the two semi-axes: the area πab, the exact perimeter, and how close Ramanujan’s formulas and two popular guesses come to it.',
      id: 'Pilih kedua setengah sumbu: luas πab, keliling yang tepat, dan seberapa dekat rumus Ramanujan serta dua tebakan populer dengan nilai itu.',
    },
  },
  elreflect: {
    title: { en: 'Interactive: rays from one focus meet at the other', id: 'Interaktif: sinar dari satu titik api bertemu di titik api lainnya' },
    description: {
      en: 'Send a ray from one focus to any point of the ellipse and see it bounce to the other focus at equal angles, or send twenty-four rays at once.',
      id: 'Kirim sinar dari satu titik api ke titik mana pun pada elips dan lihat sinar itu memantul ke titik api lainnya dengan sudut yang sama, atau kirim dua puluh empat sinar sekaligus.',
    },
  },
  elorbit: {
    title: { en: 'Interactive: planets and a comet on their ellipses', id: 'Interaktif: planet dan komet pada elipsnya' },
    description: {
      en: 'The orbits of Earth, Mercury, Mars, Jupiter, Pluto and Halley’s comet to scale, with the Sun at a focus: the period, the nearest and farthest distances, the speed, and equal areas in equal times.',
      id: 'Orbit Bumi, Merkurius, Mars, Jupiter, Pluto, dan komet Halley sesuai skala, dengan Matahari di salah satu titik api: periode, jarak terdekat dan terjauh, kecepatan, dan luas yang sama dalam waktu yang sama.',
    },
  },
  mnsync: {
    title: { en: 'Interactive: why we always see the same side of the Moon', id: 'Interaktif: mengapa kita selalu melihat sisi Bulan yang sama' },
    description: {
      en: 'Move the Moon round Earth and compare a Moon that turns once per orbit with one that does not turn at all: only the first keeps the same face toward Earth.',
      id: 'Gerakkan Bulan mengelilingi Bumi dan bandingkan Bulan yang berputar sekali tiap orbit dengan Bulan yang tidak berputar sama sekali: hanya yang pertama selalu menghadapkan wajah yang sama ke Bumi.',
    },
  },
  mnmonth: {
    title: { en: 'Interactive: the sidereal month and the synodic month', id: 'Interaktif: bulan sideris dan bulan sinodis' },
    description: {
      en: 'Follow Earth and the Moon for thirty days after a new moon: after 27.32 days the Moon is back in line with the same star, but the next new moon needs 29.53.',
      id: 'Ikuti Bumi dan Bulan selama tiga puluh hari setelah bulan baru: setelah 27,32 hari Bulan kembali segaris dengan bintang yang sama, tetapi bulan baru berikutnya memerlukan 29,53 hari.',
    },
  },
  mnphase: {
    title: { en: 'Interactive: the phases of the Moon', id: 'Interaktif: fase-fase Bulan' },
    description: {
      en: 'Change the age of the Moon and see it from above and from Earth, with the name of the phase, the lit part and when it rises and sets near the equator.',
      id: 'Ubah umur Bulan dan lihat Bulan dari atas dan dari Bumi, lengkap dengan nama fase, bagian yang terang, serta waktu terbit dan terbenamnya di dekat khatulistiwa.',
    },
  },
  mnlibration: {
    title: { en: 'Interactive: libration, the nodding Moon', id: 'Interaktif: librasi, Bulan yang mengangguk' },
    description: {
      en: 'Watch the middle of the near side wander as the Moon moves on its ellipse and its tilted equator turns, uncovering thin strips of the far side.',
      id: 'Amati titik tengah sisi dekat berkelana ketika Bulan bergerak pada elipsnya dan khatulistiwanya yang miring berputar, sehingga jalur tipis sisi jauh tersingkap.',
    },
  },
  mnpath: {
    title: { en: 'Interactive: the path of the Moon around the Sun', id: 'Interaktif: lintasan Bulan mengelilingi Matahari' },
    description: {
      en: 'Draw the Moon’s path around the Sun and stretch the Earth–Moon distance: at the real distance the path always bends toward the Sun, and only far larger distances make waves and loops.',
      id: 'Gambar lintasan Bulan mengelilingi Matahari dan regangkan jarak Bumi–Bulan: pada jarak sebenarnya lintasannya selalu melengkung ke arah Matahari, dan hanya jarak yang jauh lebih besar yang membuat gelombang dan simpul.',
    },
  },
  hlsky: {
    title: { en: 'Interactive: the young Moon in the western sky', id: 'Interaktif: Bulan muda di langit barat' },
    description: {
      en: 'Pick an evening and a place and see the Sun and the crescent at sunset, with the altitude, elongation, age and lag, and which criteria are met there.',
      id: 'Pilih sore dan tempat, lalu lihat Matahari dan hilal saat Matahari terbenam, lengkap dengan tinggi, elongasi, umur, lag, dan kriteria mana yang terpenuhi di sana.',
    },
  },
  hlplane: {
    title: { en: 'Interactive: altitude against elongation, MABIMS and KHGT', id: 'Interaktif: tinggi terhadap elongasi, MABIMS dan KHGT' },
    description: {
      en: 'Plot every Indonesian place on one evening and see whether any of them falls inside the MABIMS box of 3° and 6.4°, or the KHGT box of 5° and 8°.',
      id: 'Gambarkan semua tempat di Indonesia pada satu sore dan lihat apakah ada yang masuk kotak MABIMS 3° dan 6,4°, atau kotak KHGT 5° dan 8°.',
    },
  },
  hlmap: {
    title: { en: 'Interactive: where on Earth the hilal meets the criteria', id: 'Interaktif: di mana saja di Bumi hilal memenuhi kriteria' },
    description: {
      en: 'A world map of one evening: where the Moon is still up at sunset, where MABIMS is met and where KHGT is met, and the day KHGT gives to the whole world.',
      id: 'Peta dunia untuk satu sore: di mana Bulan masih di atas ufuk saat Matahari terbenam, di mana MABIMS terpenuhi dan di mana KHGT terpenuhi, serta tanggal yang diberikan KHGT untuk seluruh dunia.',
    },
  },
  hlcompare: {
    title: { en: 'Interactive: one month, five rules', id: 'Interaktif: satu bulan, lima kriteria' },
    description: {
      en: 'Choose Ramadan or Shawwal from 1446 to 1448 and compare the first day given by MABIMS, KHGT, wujudul hilal, Umm al-Qura and the old MABIMS with the dates announced.',
      id: 'Pilih Ramadan atau Syawal dari 1446 sampai 1448 dan bandingkan hari pertama menurut MABIMS, KHGT, wujudul hilal, Umm al-Qura, dan MABIMS lama dengan tanggal yang diumumkan.',
    },
  },
  eaglobe: {
    title: { en: 'Interactive: day and night on a turning globe', id: 'Interaktif: siang dan malam pada globe yang berputar' },
    description: {
      en: 'Set the date and the time and watch the line between day and night cross the globe, with the point where the Sun is straight overhead and the twilight bands.',
      id: 'Atur tanggal dan jam, lalu amati garis batas siang dan malam melintasi globe, lengkap dengan titik tempat Matahari tepat di atas kepala dan pita senja.',
    },
  },
  eaday: {
    title: { en: 'Interactive: the day against the stars and against the Sun', id: 'Interaktif: hari terhadap bintang dan terhadap Matahari' },
    description: {
      en: 'Turn a toy planet while it goes round the Sun and see why the solar day is longer than one turn, then compare Earth, Mars, Mercury, Venus and Jupiter.',
      id: 'Putar planet mainan sambil mengelilingi Matahari dan lihat mengapa hari matahari lebih panjang daripada satu putaran, lalu bandingkan Bumi, Mars, Merkurius, Venus, dan Jupiter.',
    },
  },
  easeason: {
    title: { en: 'Interactive: the seasons from the tilt of the axis', id: 'Interaktif: musim dari kemiringan sumbu' },
    description: {
      en: 'Pick a date and a latitude and see where Earth is on its orbit, the path of the Sun across the sky, its noon altitude and the length of the day.',
      id: 'Pilih tanggal dan lintang, lalu lihat posisi Bumi pada orbitnya, lintasan Matahari di langit, tinggi saat tengah hari, dan panjang siang.',
    },
  },
  eaanalemma: {
    title: { en: 'Interactive: the equation of time and the analemma', id: 'Interaktif: perata waktu dan analemma' },
    description: {
      en: 'Move through the year along the figure-eight of the analemma and see how far a sundial is from a clock and what time the Sun crosses your meridian.',
      id: 'Telusuri setahun di sepanjang angka delapan analemma dan lihat seberapa jauh jam matahari dari jam biasa serta pukul berapa Matahari melintasi meridianmu.',
    },
  },
  eafoucault: {
    title: { en: 'Interactive: Foucault’s pendulum at any latitude', id: 'Interaktif: bandul Foucault di sembarang lintang' },
    description: {
      en: 'Choose a latitude and let hours pass: the swing plane of the pendulum turns, fastest at the poles, not at all on the equator, and the other way in the south.',
      id: 'Pilih lintang dan biarkan jam berlalu: bidang ayun bandul berputar, paling cepat di kutub, tidak sama sekali di khatulistiwa, dan ke arah sebaliknya di selatan.',
    },
  },
  slschedule: {
    title: { en: 'Interactive: a prayer schedule for any city and date', id: 'Interaktif: jadwal salat untuk sembarang kota dan tanggal' },
    description: {
      en: 'Choose a city or your own location, a date and a calculation method: the table gives Imsak to Isha with the computed second and the altitude of the Sun at each moment.',
      id: 'Pilih kota atau lokasimu sendiri, tanggal, dan metode hitung: tabelnya memberi Imsak sampai Isya beserta hasil hitung sampai detik dan tinggi Matahari pada tiap saat.',
    },
  },
  slaltitude: {
    title: { en: 'Interactive: the Sun’s altitude through one day', id: 'Interaktif: tinggi Matahari sepanjang satu hari' },
    description: {
      en: 'Follow the altitude curve of the Sun from midnight to midnight, see where it crosses the twilight angles and the horizon, and read which prayer window a clock time falls in.',
      id: 'Ikuti kurva tinggi Matahari dari tengah malam ke tengah malam, lihat di mana ia memotong sudut senja dan ufuk, dan baca suatu jam termasuk waktu salat yang mana.',
    },
  },
  slshadow: {
    title: { en: 'Interactive: the shadow that starts Asr', id: 'Interaktif: bayangan yang menandai masuknya Asar' },
    description: {
      en: 'Move the hours after noon and watch the shadow of a stick grow past its noon length plus one and plus two sticks, the two rules for the beginning of Asr.',
      id: 'Geser lama waktu setelah kulminasi dan lihat bayangan tongkat melampaui panjang siangnya ditambah satu dan dua tongkat, dua aturan awal waktu Asar.',
    },
  },
  slcompare: {
    title: { en: 'Interactive: Fajr and Isha under thirteen methods', id: 'Interaktif: Subuh dan Isya menurut tiga belas metode' },
    description: {
      en: 'Compare the Fajr and Isha times that Kemenag, Muhammadiyah, MUIS, JAKIM, the Muslim World League, ISNA and others give for the same city on the same date.',
      id: 'Bandingkan waktu Subuh dan Isya yang dihasilkan Kemenag, Muhammadiyah, MUIS, JAKIM, Liga Muslim Dunia, ISNA, dan lainnya untuk kota dan tanggal yang sama.',
    },
  },
  slyear: {
    title: { en: 'Interactive: prayer times through a whole year', id: 'Interaktif: waktu salat sepanjang satu tahun' },
    description: {
      en: 'See how every prayer time of a city drifts through 2027, where the clocks jump for summer time, and where Fajr disappears at high latitudes unless a rule is applied.',
      id: 'Lihat tiap waktu salat sebuah kota bergeser sepanjang 2027, di mana jam melompat karena waktu musim panas, dan di mana Subuh hilang di lintang tinggi tanpa aturan khusus.',
    },
  },
  fsrects: {
    title: { en: 'Interactive: rectangles under a curve', id: 'Interaktif: persegi panjang di bawah kurva' },
    description: {
      en: 'Choose a function, where each rectangle reads its height and how many rectangles to use, and compare the total with the exact area.',
      id: 'Pilih fungsi, tempat tiap persegi panjang membaca tingginya, dan banyaknya, lalu bandingkan jumlahnya dengan luas eksak.',
    },
  },
  fsbounds: {
    title: { en: 'Interactive: squeezing the area between lower and upper sums', id: 'Interaktif: menjepit luas di antara jumlah bawah dan atas' },
    description: {
      en: 'Watch the band between the lower and the upper rectangles shrink, read the table for doubled numbers of rectangles and find how many a chosen accuracy needs.',
      id: 'Amati pita antara persegi panjang bawah dan atas menyusut, baca tabel untuk banyak yang digandakan, dan cari berapa yang diperlukan untuk ketelitian tertentu.',
    },
  },
  fsreadings: {
    title: { en: 'Interactive: estimating from readings only', id: 'Interaktif: menaksir dari data ukur saja' },
    description: {
      en: 'Turn the speed readings of a motorbike into a distance, or the widths of a pond into an area, with left, right or midpoint rectangles.',
      id: 'Ubah data kecepatan motor menjadi jarak, atau data lebar kolam menjadi luas, dengan persegi panjang kiri, kanan, atau titik tengah.',
    },
  },
  fstrip: {
    title: { en: 'Interactive: a ball that goes up and comes down', id: 'Interaktif: bola yang naik lalu turun' },
    description: {
      en: 'Add velocity or speed over short time steps and see how the displacement and the distance traveled part company once the ball turns back.',
      id: 'Jumlahkan kecepatan bertanda atau kelajuan pada selang pendek dan lihat perpindahan serta jarak tempuh berpisah begitu bola berbalik.',
    },
  },
  fsaverage: {
    title: { en: 'Interactive: the average value of a function', id: 'Interaktif: nilai rata-rata suatu fungsi' },
    description: {
      en: 'Sample a function at evenly spread points, level the samples into one height and compare it with the true average value.',
      id: 'Ambil sampel fungsi pada titik yang tersebar rata, ratakan menjadi satu tinggi, lalu bandingkan dengan nilai rata-rata sebenarnya.',
    },
  },
  sgexpand: {
    title: { en: 'Interactive: write a sigma sum out', id: 'Interaktif: menjabarkan jumlah sigma' },
    description: {
      en: 'Choose a general term, the first index and the number of terms, and see the sum written out, drawn as bars and added exactly.',
      id: 'Pilih suku umum, indeks awal, dan banyak suku, lalu lihat jumlahnya dijabarkan, digambar sebagai batang, dan dihitung eksak.',
    },
  },
  sgrules: {
    title: { en: 'Interactive: which statements about sums are rules?', id: 'Interaktif: pernyataan mana yang benar-benar sifat sigma?' },
    description: {
      en: 'Test the four rules and two tempting false ones on three pairs of lists and any constant, with both sides computed.',
      id: 'Uji empat sifat dan dua pernyataan keliru yang menggoda pada tiga pasang daftar dan konstanta apa saja, dengan kedua ruas dihitung.',
    },
  },
  sgpowers: {
    title: { en: 'Interactive: pictures of the sums of integers, squares and cubes', id: 'Interaktif: gambar jumlah bilangan asli, kuadrat, dan kubik' },
    description: {
      en: 'Switch between the first, second and third powers and see the staircase, the row of squares and the nested L-shaped strips of Nicomachus.',
      id: 'Berpindah antara pangkat satu, dua, dan tiga, lalu lihat tangga, deretan persegi, dan pita berbentuk L bersarang dari Nikomakhos.',
    },
  },
  sgtelescope: {
    title: { en: 'Interactive: sums that collapse like a telescope', id: 'Interaktif: jumlah yang runtuh seperti teleskop' },
    description: {
      en: 'Watch neighboring terms cancel in a sum of fractions and in a sum of differences of cubes, which yields the formula for the squares.',
      id: 'Amati suku bersebelahan saling menghapus pada jumlah pecahan dan pada jumlah selisih kubik, yang menghasilkan rumus jumlah kuadrat.',
    },
  },
  sglimit: {
    title: { en: 'Interactive: finite sums approaching their limit', id: 'Interaktif: jumlah hingga mendekati limitnya' },
    description: {
      en: 'Raise the number of pieces up to a million, compare left, midpoint and right sums with the limit and find how many pieces an accuracy needs.',
      id: 'Naikkan banyak bagian sampai sejuta, bandingkan jumlah kiri, titik tengah, dan kanan dengan limitnya, serta cari berapa bagian yang diperlukan.',
    },
  },
  sgriemann: {
    title: { en: 'Interactive: Riemann sums on any partition', id: 'Interaktif: jumlah Riemann pada partisi apa saja' },
    description: {
      en: 'Cut the interval evenly, at squared points, at random or with one piece never cut, choose the sample points and watch the norm and the sum.',
      id: 'Potong selang secara rata, pada titik kuadrat, secara acak, atau dengan satu bagian tak dipotong, pilih titik sampel, lalu amati norma dan jumlahnya.',
    },
  },
  dieps: {
    title: { en: 'Interactive: the epsilon and delta challenge', id: 'Interaktif: tantangan epsilon dan delta' },
    description: {
      en: 'Name a tolerance, see the delta that wins it and test thirty random partitions, or loosen the norm, take right ends and watch the sums escape.',
      id: 'Sebutkan toleransi, lihat delta yang memenangkannya, uji tiga puluh partisi acak, atau longgarkan normanya, ambil ujung kanan, dan lihat jumlahnya lolos.',
    },
  },
  dijump: {
    title: { en: 'Interactive: which functions are integrable?', id: 'Interaktif: fungsi mana yang terintegralkan?' },
    description: {
      en: 'Compare lower and upper sums of a continuous function, a function with one jump and the Dirichlet function as the pieces get thinner.',
      id: 'Bandingkan jumlah bawah dan atas dari fungsi kontinu, fungsi dengan satu lompatan, dan fungsi Dirichlet ketika bagiannya makin tipis.',
    },
  },
  disigned: {
    title: { en: 'Interactive: signed area and total area', id: 'Interaktif: luas bertanda dan luas total' },
    description: {
      en: 'Move both limits of integration, even past each other, and read the area above the axis, the area below, the integral and the total area.',
      id: 'Geser kedua batas integrasi, bahkan saling melewati, lalu baca luas di atas sumbu, luas di bawah, integral, dan luas total.',
    },
  },
  digeom: {
    title: { en: 'Interactive: integrals from geometry', id: 'Interaktif: integral dari geometri' },
    description: {
      en: 'Pick an integral and see its region cut into rectangles, triangles and parts of circles, each added with its sign.',
      id: 'Pilih sebuah integral lalu lihat daerahnya dipotong menjadi persegi panjang, segitiga, dan bagian lingkaran yang dijumlahkan sesuai tandanya.',
    },
  },
  diadd: {
    title: { en: 'Interactive: splitting an integral at a point', id: 'Interaktif: memecah integral di sebuah titik' },
    description: {
      en: 'Move the start, the split point and the end, inside or outside each other, and check that the two integrals always add to the whole one.',
      id: 'Geser titik awal, titik pisah, dan titik akhir, di dalam atau di luar selang, lalu periksa bahwa kedua integral selalu berjumlah integral utuhnya.',
    },
  },
  dibounds: {
    title: { en: 'Interactive: bounding an integral', id: 'Interaktif: membatasi nilai integral' },
    description: {
      en: 'Hold an integrand between its smallest and largest values or between two closer functions and see how narrow the window for the integral gets.',
      id: 'Apit integran di antara nilai terkecil dan terbesarnya atau di antara dua fungsi yang lebih dekat, lalu lihat seberapa sempit jendela integralnya.',
    },
  },
  ftaccum: {
    title: { en: 'Interactive: the area-so-far function', id: 'Interaktif: fungsi luas sampai titik ini' },
    description: {
      en: 'Drag the upper limit and watch the area from a to x build up as a function F(x), with its slope at every x equal to the height of the original graph.',
      id: 'Geser batas atas dan lihat luas dari a sampai x terkumpul menjadi fungsi F(x), dengan kemiringan di setiap x sama dengan tinggi grafik aslinya.',
    },
  },
  ftdiff: {
    title: { en: 'Interactive: why the derivative of the area is the height', id: 'Interaktif: mengapa turunan luas adalah tingginya' },
    description: {
      en: 'Shrink the width h of a thin strip of area and watch the difference quotient close in on the height f(x), squeezed between the smallest and largest value of f on the strip.',
      id: 'Kecilkan lebar h sebuah jalur luas yang tipis dan lihat hasil bagi selisih mendekati tinggi f(x), terapit antara nilai terkecil dan terbesar f pada jalur itu.',
    },
  },
  ftchain: {
    title: { en: 'Interactive: integrals with limits that depend on x', id: 'Interaktif: integral dengan batas yang bergantung pada x' },
    description: {
      en: 'Pick an integral whose limits are formulas in x, see the two terms of the rule g(u)u′ − g(v)v′ computed, and compare with the slope of the curve measured directly.',
      id: 'Pilih integral yang batasnya rumus dalam x, lihat dua suku aturan g(u)u′ − g(v)v′ dihitung, lalu bandingkan dengan kemiringan kurva yang diukur langsung.',
    },
  },
  fteval: {
    title: { en: 'Interactive: evaluate an integral with an antiderivative', id: 'Interaktif: menghitung integral dengan antiturunan' },
    description: {
      en: 'Compute F(b) − F(a) for an integral, change the constant C to see that it cancels, and compare with Riemann sums that creep toward the same number.',
      id: 'Hitung F(b) − F(a) untuk suatu integral, ubah konstanta C untuk melihat bahwa ia saling meniadakan, dan bandingkan dengan jumlah Riemann yang merayap ke bilangan yang sama.',
    },
  },
  ftnet: {
    title: { en: 'Interactive: net change and total change', id: 'Interaktif: perubahan bersih dan perubahan total' },
    description: {
      en: 'Integrate a rate for a moving object, a water tank or a production cost: the net change is the integral of the rate, the total change needs the absolute value, and the final amount is the start plus the net change.',
      id: 'Integralkan suatu laju untuk benda bergerak, tangki air, atau biaya produksi: perubahan bersih adalah integral lajunya, perubahan total memerlukan nilai mutlak, dan jumlah akhir adalah awal ditambah perubahan bersih.',
    },
  },
  sbpick: {
    title: { en: 'Interactive: choose u and see if it works', id: 'Interaktif: pilih u dan lihat apakah berhasil' },
    description: {
      en: 'Pick an integral and a choice of u, see du, the rewritten integral and the answer in x, or see why a choice leaves x behind or makes the integral no easier.',
      id: 'Pilih integral dan pilihan u, lihat du, integral yang ditulis ulang, dan jawaban dalam x, atau lihat mengapa suatu pilihan meninggalkan x atau tidak membuat integral lebih mudah.',
    },
  },
  sbtwo: {
    title: { en: 'Interactive: two substitutions, two answers', id: 'Interaktif: dua substitusi, dua jawaban' },
    description: {
      en: 'Integrate the same function with two different choices of u and compare the graphs of the two answers: they are copies of each other, shifted by a constant.',
      id: 'Integralkan fungsi yang sama dengan dua pilihan u yang berbeda dan bandingkan grafik kedua jawaban: keduanya salinan satu sama lain, bergeser sebesar sebuah konstanta.',
    },
  },
  sbarea: {
    title: { en: 'Interactive: the limits change with u', id: 'Interaktif: batas berubah bersama u' },
    description: {
      en: 'Slide x along a definite integral and watch the area under f(x) match the area under the new integrand in u between the new limits, then see what goes wrong if the old limits are kept.',
      id: 'Geser x sepanjang integral tentu dan lihat luas di bawah f(x) sama dengan luas di bawah integran baru dalam u di antara batas baru, lalu lihat apa yang salah bila batas lama dipertahankan.',
    },
  },
  sbcheck: {
    title: { en: 'Interactive: check an answer by differentiating', id: 'Interaktif: periksa jawaban dengan menurunkan' },
    description: {
      en: 'Differentiate a proposed answer and compare its slope with the integrand at every x: a ratio of 1 means an antiderivative, a constant ratio shows a missing factor.',
      id: 'Turunkan jawaban yang diajukan dan bandingkan kemiringannya dengan integran di setiap x: rasio 1 berarti antiturunan, rasio konstan menunjukkan faktor yang hilang.',
    },
  },
  vsslab: {
    title: { en: 'Interactive: build a solid from slabs', id: 'Interaktif: susun benda dari lempeng' },
    description: {
      en: 'Choose a flat base and the shape of the cross-sections, stack more and more thin slabs on it, and compare the sum of their volumes with the exact integral of the slice areas.',
      id: 'Pilih alas datar dan bentuk penampang, susun lempeng tipis yang makin banyak di atasnya, dan bandingkan jumlah volumenya dengan integral eksak dari luas irisan.',
    },
  },
  vsspin: {
    title: { en: 'Interactive: turn a region about a line', id: 'Interaktif: putar daerah mengelilingi garis' },
    description: {
      en: 'Revolve a region about a horizontal or vertical line that you can move, slide one washer along the axis, and see the outer radius, the inner radius and the volume of the solid.',
      id: 'Putar sebuah daerah mengelilingi garis mendatar atau tegak yang dapat digeser, gerakkan satu cincin sepanjang sumbu, dan lihat jari-jari luar, jari-jari dalam, serta volume bendanya.',
    },
  },
  vsclassic: {
    title: { en: 'Interactive: slice four famous solids', id: 'Interaktif: iris empat benda terkenal' },
    description: {
      en: 'Move a cutting plane through a wedge, two crossed cylinders, a torus or a twisted column, and watch the shape of the cross-section, the graph of its area and the volume so far.',
      id: 'Gerakkan bidang pemotong melalui baji, dua tabung bersilang, torus, atau tiang terpuntir, dan amati bentuk penampang, grafik luasnya, serta volume yang sudah terkumpul.',
    },
  },
  arpoly: {
    title: { en: 'Interactive: measure a curve with straight segments', id: 'Interaktif: ukur kurva dengan ruas garis' },
    description: {
      en: 'Choose a curve and the number of straight segments on it, measure any one segment with Pythagoras, and watch the total close in on the length of the curve.',
      id: 'Pilih kurva dan banyak ruas garis padanya, ukur satu ruas dengan Pythagoras, lalu lihat jumlahnya mendekati panjang kurva.',
    },
  },
  arwalk: {
    title: { en: 'Interactive: walk along a curve', id: 'Interaktif: berjalan di sepanjang kurva' },
    description: {
      en: 'Move a point a chosen distance along a curve, read where it is, and see the arc length function beside the curve, with marks at equal distances.',
      id: 'Pindahkan titik sejauh jarak tertentu sepanjang kurva, baca posisinya, dan lihat fungsi panjang busur di samping kurva, dengan tanda pada jarak yang sama.',
    },
  },
  archain: {
    title: { en: 'Interactive: the hanging chain', id: 'Interaktif: rantai gantung' },
    description: {
      en: 'Hang a chain between two posts, change the distance and the slack, and compare its shape, length and sag with a parabola.',
      id: 'Gantungkan rantai di antara dua tiang, ubah jarak dan kelonggarannya, lalu bandingkan bentuk, panjang, dan lendutannya dengan parabola.',
    },
  },
  shbuild: {
    title: { en: 'Interactive: add up cylindrical shells', id: 'Interaktif: jumlahkan kulit silinder' },
    description: {
      en: 'Build a solid of revolution from nested cylindrical shells, open any one of them into a flat slab, and compare the sum of the shells with the exact volume.',
      id: 'Susun benda putar dari kulit silinder bersarang, buka salah satunya menjadi lempeng datar, dan bandingkan jumlah kulitnya dengan volume eksak.',
    },
  },
  shboth: {
    title: { en: 'Interactive: shells or washers', id: 'Interaktif: kulit atau cincin' },
    description: {
      en: 'Turn one region about a line and switch between a strip parallel to the axis and one across it, to see a shell or a washer and the same volume from both integrals.',
      id: 'Putar satu daerah mengelilingi sebuah garis dan ganti antara pias sejajar sumbu dan pias melintang, untuk melihat kulit atau cincin dan volume yang sama dari kedua integral.',
    },
  },
  shring: {
    title: { en: 'Interactive: the napkin ring', id: 'Interaktif: cincin serbet' },
    description: {
      en: 'Change the sphere and the height of the ring left after drilling it, and compare the slice of the ring with the slice of a small ball at the same height.',
      id: 'Ubah besar bola dan tinggi cincin yang tersisa setelah dibor, lalu bandingkan irisan cincin dengan irisan bola kecil pada ketinggian yang sama.',
    },
  },
  abslice: {
    title: { en: 'Interactive: cut the region into strips', id: 'Interaktif: potong daerah menjadi irisan' },
    description: {
      en: 'Cut the region between two graphs into thin strips, each as tall as top minus bottom, and watch the sum of their areas close in on the exact area as the strips get thinner.',
      id: 'Potong daerah di antara dua grafik menjadi irisan tipis, masing-masing setinggi atas dikurangi bawah, dan lihat jumlah luasnya mendekati luas eksak ketika irisan makin tipis.',
    },
  },
  abcross: {
    title: { en: 'Interactive: when the curves cross', id: 'Interaktif: saat kurva berpotongan' },
    description: {
      en: 'Move the right end past the crossing points and compare the signed integral of f minus g, where the parts cancel, with the true area between the curves, where every part counts.',
      id: 'Geser ujung kanan melewati titik potong dan bandingkan integral bertanda f dikurangi g, tempat bagian-bagiannya saling meniadakan, dengan luas sebenarnya di antara kurva, tempat setiap bagian dihitung.',
    },
  },
  abxy: {
    title: { en: 'Interactive: strips across or along', id: 'Interaktif: irisan tegak atau datar' },
    description: {
      en: 'Cut the same region into upright strips and into flat strips: see how many integrals each choice needs and which formulas bound the strip as it moves.',
      id: 'Potong daerah yang sama menjadi irisan tegak dan irisan datar: lihat berapa integral yang dibutuhkan setiap pilihan dan rumus mana yang membatasi irisan saat ia bergerak.',
    },
  },
  absym: {
    title: { en: 'Interactive: even and odd functions on a symmetric interval', id: 'Interaktif: fungsi genap dan ganjil pada selang simetris' },
    description: {
      en: 'Compare the integral of f from minus a to 0 with the one from 0 to a for even, odd and neither functions, and see which halves match, which cancel, and what symmetry predicts.',
      id: 'Bandingkan integral f dari minus a sampai 0 dengan yang dari 0 sampai a untuk fungsi genap, ganjil, dan bukan keduanya, dan lihat setengah mana yang sama, mana yang saling meniadakan, dan apa yang diramalkan simetri.',
    },
  },
  lgslide: {
    title: { en: 'Interactive: multiply on a slide rule', id: 'Interaktif: mengalikan dengan mistar hitung' },
    description: {
      en: 'Slide one logarithmic scale along another: adding lengths multiplies numbers and subtracting them divides, the way engineers calculated before pocket calculators.',
      id: 'Geser satu skala logaritma di sepanjang skala lain: menjumlahkan panjang berarti mengalikan bilangan dan mengurangkannya berarti membagi, cara insinyur berhitung sebelum ada kalkulator saku.',
    },
  },
  qbglobe: {
    title: { en: 'Interactive: the spherical triangle on a 3D globe', id: 'Interaktif: segitiga bola pada globe 3D' },
    description: {
      en: 'Turn a globe and see the triangle of the North Pole, your place and the Kaaba: its two known sides, the angle at the pole, the great-circle side to the Kaaba and the qibla angle.',
      id: 'Putar globe dan lihat segitiga Kutub Utara, tempatmu, dan Ka’bah: dua sisi yang diketahui, sudut di kutub, sisi lingkaran besar ke Ka’bah, dan sudut kiblat.',
    },
  },
  qbmap: {
    title: { en: 'Interactive: the straight line on a map against the shortest way', id: 'Interaktif: garis lurus di peta melawan jalan terpendek' },
    description: {
      en: 'On a Mercator map, compare the great circle to Mecca, which gives the qibla, with the rhumb line that looks straight, and see how far apart their directions start.',
      id: 'Pada peta Mercator, bandingkan lingkaran besar ke Mekah, yang memberi kiblat, dengan loksodrom yang tampak lurus, dan lihat seberapa jauh arah awal keduanya berbeda.',
    },
  },
  qbsun: {
    title: { en: 'Interactive: the qibla from the sun and a shadow', id: 'Interaktif: kiblat dari matahari dan bayangan' },
    description: {
      en: 'The two moments a year when the sun stands over the Kaaba, in your time zone, and the times on any day when the shadow of an upright stick lies along the qibla.',
      id: 'Dua saat dalam setahun ketika matahari berada di atas Ka’bah, dalam zona waktumu, dan jam pada hari apa saja ketika bayangan tongkat tegak searah kiblat.',
    },
  },
  qbground: {
    title: { en: 'Interactive: marking the qibla on the ground', id: 'Interaktif: menandai kiblat di tanah' },
    description: {
      en: 'Lay out the qibla with a baseline and a sideways step, see how far a small angle error carries you, and correct a compass for magnetic declination.',
      id: 'Tandai kiblat dengan garis dasar dan langkah ke samping, lihat seberapa jauh kesalahan sudut kecil membawamu, dan koreksi kompas untuk deklinasi magnetik.',
    },
  },
  qdthrow: {
    title: { en: 'Interactive: a ball thrown upward', id: 'Interaktif: bola yang dilempar ke atas' },
    description: {
      en: 'Set the speed, the start height and a target height: the quadratic gives two times, one or none, the top of the flight and the moment it lands.',
      id: 'Atur kecepatan, tinggi awal, dan tinggi sasaran: persamaan kuadratnya memberi dua waktu, satu, atau tidak ada, puncak lintasan, dan saat bola mendarat.',
    },
  },
  prcyl: {
    title: { en: 'Interactive: from a prism to a cylinder', id: 'Interaktif: dari prisma menuju tabung' },
    description: {
      en: 'Give the base more and more sides inside a fixed circle and watch the volume and the surface of the prism climb towards those of the cylinder.',
      id: 'Beri alas makin banyak sisi di dalam lingkaran yang tetap dan lihat volume dan luas permukaan prisma naik menuju milik tabung.',
    },
  },
  prlight: {
    title: { en: 'Interactive: light through a glass prism', id: 'Interaktif: cahaya melalui prisma kaca' },
    description: {
      en: 'Send a ray into a prism: change the apex angle, the refractive index and the angle of incidence, and see the deviation, the minimum deviation, total internal reflection, and two colors drawn apart.',
      id: 'Kirim sinar ke dalam prisma: ubah sudut puncak, indeks bias, dan sudut datang, dan lihat deviasi, deviasi minimum, pemantulan sempurna, dan dua warna yang terpisah.',
    },
  },
  rb3d: {
    title: { en: 'Interactive: the pieces of a Rubik’s cube in 3D', id: 'Interaktif: keping-keping kubus Rubik dalam 3D' },
    description: {
      en: 'Turn the cube in 3D by dragging, pick out the 8 corners, 12 edges or 6 centers, and pull the pieces apart to see the core that holds them.',
      id: 'Putar kubus dalam 3D dengan menyeret, sorot 8 sudut, 12 rusuk, atau 6 pusat, dan renggangkan keping-kepingnya untuk melihat inti yang menahannya.',
    },
  },
  rbplay: {
    title: { en: 'Interactive: turn a Rubik’s cube', id: 'Interaktif: putar kubus Rubik' },
    description: {
      en: 'Turn the six faces a quarter or a half turn either way and watch the layer turn in 3D, scramble the cube, undo moves, and see the way back: the same moves in the opposite order, each one undone.',
      id: 'Putar keenam sisi seperempat atau setengah putaran ke arah mana pun dan lihat lapisannya berputar dalam 3D, acak kubus, urungkan gerakan, dan lihat jalan kembali: gerakan yang sama dalam urutan terbalik, masing-masing dibalik.',
    },
  },
  rbcount: {
    title: { en: 'Interactive: count the positions one reason at a time', id: 'Interaktif: hitung posisi satu alasan demi satu alasan' },
    description: {
      en: 'Switch on the arrangements of the corners and the edges, their twists and flips, and the three conditions that cut the count down, and watch the number of positions fall to 43 quintillion.',
      id: 'Aktifkan susunan sudut dan rusuk, putaran dan pembalikannya, serta tiga syarat yang mengurangi hitungannya, dan lihat banyak posisi turun menjadi 43 kuintiliun.',
    },
  },
  rborder: {
    title: { en: 'Interactive: how many repeats bring the cube back?', id: 'Interaktif: berapa kali diulang agar kubus kembali?' },
    description: {
      en: 'Type a sequence of moves and repeat it: the cube returns to the start after exactly its order, the least common multiple of its cycles, shown piece by piece.',
      id: 'Ketik urutan gerakan dan ulangi: kubus kembali ke awal tepat setelah ordenya, kelipatan persekutuan terkecil dari siklusnya, ditunjukkan keping demi keping.',
    },
  },
  rbparity: {
    title: { en: 'Interactive: which positions can be reached?', id: 'Interaktif: posisi mana yang dapat dicapai?' },
    description: {
      en: 'Turn faces, or take the cube apart: twist a corner, flip an edge or swap two pieces, and watch the three numbers that no turn can change decide whether the position can be solved.',
      id: 'Putar sisi, atau bongkar kubus: putar sebuah sudut, balik sebuah rusuk, atau tukar dua keping, dan lihat tiga bilangan yang tak dapat diubah putaran apa pun menentukan apakah posisi itu dapat dipecahkan.',
    },
  },
}
