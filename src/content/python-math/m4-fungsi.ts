import type { Module } from '../types'

/** Module 4 — functions as f(x), then recursion. */
export const module4: Module = {
  id: 'pymat-m4',
  title: { en: 'Functions as f(x)', id: 'Fungsi sebagai f(x)' },
  summary: {
    en: 'Wrap a formula in a function so it is written once and called many times, then let a function call itself.',
    id: 'Bungkus formula dalam fungsi supaya ditulis sekali dan dipanggil berkali-kali, lalu biarkan fungsi memanggil dirinya sendiri.',
  },
  submodules: [
    /* ------------------------------------------- 4.1 defining math functions */
    {
      id: 'pymat-m4-s1',
      title: { en: 'Defining Math Functions', id: 'Mendefinisikan Fungsi Matematis' },
      summary: {
        en: 'def turns a formula into something you call with different inputs, instead of writing it out each time.',
        id: 'def mengubah formula menjadi sesuatu yang dipanggil dengan input berbeda, alih-alih menuliskannya ulang tiap kali.',
      },
      lessons: [
        {
          id: 'pymat-m4-s1-l1',
          title: { en: 'def and return', id: 'def dan return' },
          goal: { en: 'Turn a formula into a reusable function.', id: 'Mengubah formula menjadi fungsi yang bisa dipakai ulang.' },
          xp: 20,
          steps: [
            {
              kind: 'concept',
              id: 'c1',
              title: { en: 'A function is a named formula', id: 'Fungsi adalah formula bernama' },
              body: {
                en: '`def square(x):` names a function and the input it expects. `return` hands back the result of calling it, without printing anything itself — the caller decides what to do with it.',
                id: '`def kuadrat(x):` menamai sebuah fungsi dan input yang diharapkannya. `return` mengembalikan hasil pemanggilannya, tanpa mencetak apa pun sendiri — pemanggilnya yang menentukan mau diapakan hasilnya.',
              },
              code: {
                en: 'def square(x):\n    return x ** 2\n\nprint(square(3))\nprint(square(5))',
                id: 'def kuadrat(x):\n    return x ** 2\n\nprint(kuadrat(3))\nprint(kuadrat(5))',
              },
              output: '9\n25',
            },
            {
              kind: 'concept',
              id: 'c2',
              title: { en: 'One formula, written once', id: 'Satu formula, ditulis sekali' },
              body: {
                en: 'This is the payoff from module 1: the tax formula that was written out twice there now lives in one place, called with whatever price it is needed for.',
                id: 'Inilah manfaat yang dijanjikan di modul 1: formula pajak yang dulu ditulis dua kali di sana kini hidup di satu tempat, dipanggil dengan harga berapa pun yang dibutuhkan.',
              },
              code: {
                en: 'def tax(price):\n    return price * 0.1\n\nprint(tax(100000))\nprint(tax(250000))',
                id: 'def pajak(harga):\n    return harga * 0.1\n\nprint(pajak(100000))\nprint(pajak(250000))',
              },
              output: '10000.0\n25000.0',
            },
            {
              kind: 'quiz',
              id: 'q1',
              prompt: { en: 'What is printed?', id: 'Apa yang dicetak?' },
              code: {
                en: 'def double(n):\n    return n * 2\n\nresult = double(7) + double(3)\nprint(result)',
                id: 'def kali_dua(n):\n    return n * 2\n\nhasil = kali_dua(7) + kali_dua(3)\nprint(hasil)',
              },
              options: [
                { en: '20', id: '20' },
                { en: '10', id: '10' },
                { en: '14', id: '14' },
                { en: 'An error', id: 'Error' },
              ],
              answer: 0,
              explain: {
                en: 'double(7) is 14 and double(3) is 6 — 14 + 6 is 20.',
                id: 'kali_dua(7) adalah 14 dan kali_dua(3) adalah 6 — 14 + 6 adalah 20.',
              },
              hint: {
                en: 'Call the function on each argument separately first, then add those two results together — do not add before calling.',
                id: 'Panggil fungsinya pada tiap argumen secara terpisah dulu, baru jumlahkan kedua hasilnya — jangan menjumlahkan sebelum memanggil.',
              },
            },
            {
              kind: 'fill',
              id: 'f1',
              prompt: {
                en: 'Complete a function that cubes its input.',
                id: 'Lengkapi fungsi yang memangkatkan tiga inputnya.',
              },
              template: {
                en: 'def cube(x):\n    return x ___ 3\n\nprint(cube(2))',
                id: 'def pangkat_tiga(x):\n    return x ___ 3\n\nprint(pangkat_tiga(2))',
              },
              blanks: ['**'],
              explain: {
                en: 'Cubing is raising to the power of 3.',
                id: 'Memangkatkan tiga berarti dipangkatkan 3.',
              },
              hint: {
                en: 'Cubing means raising to a power — which operator in Python raises one number to another?',
                id: 'Memangkatkan tiga berarti menaikkan ke suatu pangkat — operator mana di Python yang memangkatkan satu bilangan ke bilangan lain?',
              },
            },
            {
              kind: 'order',
              id: 'o1',
              prompt: {
                en: 'Assemble a function converting Celsius to Fahrenheit, and call it with 100.',
                id: 'Susun fungsi yang mengonversi Celsius ke Fahrenheit, dan panggil dengan 100.',
              },
              lines: {
                en: ['def to_fahrenheit(celsius):', '    return celsius * 9 / 5 + 32', 'print(to_fahrenheit(100))'],
                id: ['def ke_fahrenheit(celsius):', '    return celsius * 9 / 5 + 32', 'print(ke_fahrenheit(100))'],
              },
              explain: {
                en: 'The def line and its indented body have to stay together, before any call to it.',
                id: 'Baris def dan isinya yang menjorok harus tetap bersama, sebelum ada pemanggilan padanya.',
              },
              hint: {
                en: 'The function has to be fully defined — its header and every indented line under it — before the line that calls it can run.',
                id: 'Fungsinya harus didefinisikan lengkap — headernya dan semua baris menjorok di bawahnya — sebelum baris yang memanggilnya bisa berjalan.',
              },
            },
            {
              kind: 'code',
              id: 'k1',
              prompt: {
                en: 'Define `f(x)` returning `x**2 - 3*x + 2`. Read a whole number `x` and print `f(x)`.',
                id: 'Definisikan `f(x)` yang mengembalikan `x**2 - 3*x + 2`. Baca bilangan bulat `x` dan cetak `f(x)`.',
              },
              starter: 'def f(x):\n    pass\n\nx = int(input())\n',
              tests: [
                { name: { en: 'x = 0 → 2', id: 'x = 0 → 2' }, stdin: ['0'], expectOutput: '2' },
                { name: { en: 'x = 1 → 0', id: 'x = 1 → 0' }, stdin: ['1'], expectOutput: '0' },
                { name: { en: 'x = 2 → 0', id: 'x = 2 → 0' }, stdin: ['2'], expectOutput: '0' },
                { name: { en: 'x = 5 → 12', id: 'x = 5 → 12' }, stdin: ['5'], expectOutput: '12' },
                { name: { en: 'x = -1 → 6', id: 'x = -1 → 6' }, stdin: ['-1'], expectOutput: '6' },
              ],
              hints: [
                { en: 'return x ** 2 - 3 * x + 2, then call f(x) inside print.', id: 'return x ** 2 - 3 * x + 2, lalu panggil f(x) di dalam print.' },
              ],
              solution: 'def f(x):\n    return x ** 2 - 3 * x + 2\n\nx = int(input())\nprint(f(x))',
            },
          ],
        },
        {
          id: 'pymat-m4-s1-l2',
          title: { en: 'Functions with Several Parameters', id: 'Fungsi dengan Banyak Parameter' },
          goal: { en: 'Take more than one input, and call one function from another.', id: 'Menerima lebih dari satu input, dan memanggil satu fungsi dari fungsi lain.' },
          xp: 20,
          steps: [
            {
              kind: 'concept',
              id: 'c1',
              title: { en: 'More than one parameter', id: 'Lebih dari satu parameter' },
              body: {
                en: 'Separate parameters with commas, in the definition and in every call. Their order is how Python matches each argument to each name.',
                id: 'Pisahkan parameter dengan koma, baik di definisi maupun tiap pemanggilan. Urutannya adalah cara Python mencocokkan tiap argumen dengan tiap nama.',
              },
              code: {
                en: 'def rectangle_area(l, w):\n    return l * w\n\nprint(rectangle_area(8, 5))\nprint(rectangle_area(3, 3))',
                id: 'def luas_persegi_panjang(p, l):\n    return p * l\n\nprint(luas_persegi_panjang(8, 5))\nprint(luas_persegi_panjang(3, 3))',
              },
              output: '40\n9',
            },
            {
              kind: 'concept',
              id: 'c2',
              title: { en: 'A function calling a function', id: 'Fungsi memanggil fungsi' },
              body: {
                en: 'Once `square` exists, other functions can call it just like anything else — this is how a big formula gets built out of small, named pieces.',
                id: 'Begitu `kuadrat` ada, fungsi lain bisa memanggilnya seperti hal lain — begitulah cara formula besar dibangun dari potongan-potongan kecil yang bernama.',
              },
              code: {
                en: 'def square(x):\n    return x ** 2\n\ndef sum_of_squares(a, b):\n    return square(a) + square(b)\n\nprint(sum_of_squares(3, 4))',
                id: 'def kuadrat(x):\n    return x ** 2\n\ndef jumlah_kuadrat(a, b):\n    return kuadrat(a) + kuadrat(b)\n\nprint(jumlah_kuadrat(3, 4))',
              },
              output: '25',
            },
            {
              kind: 'quiz',
              id: 'q1',
              prompt: { en: 'What is printed?', id: 'Apa yang dicetak?' },
              code: {
                en: 'def box_volume(l, w, h):\n    return l * w * h\n\nprint(box_volume(2, 3, 4))',
                id: 'def volume_balok(p, l, t):\n    return p * l * t\n\nprint(volume_balok(2, 3, 4))',
              },
              options: [
                { en: '24', id: '24' },
                { en: '9', id: '9' },
                { en: '20', id: '20' },
                { en: 'An error — too many arguments', id: 'Error — argumennya terlalu banyak' },
              ],
              answer: 0,
              explain: {
                en: 'l, w, h match 2, 3, 4 in order; 2 * 3 * 4 is 24.',
                id: 'p, l, t cocok dengan 2, 3, 4 berurutan; 2 * 3 * 4 adalah 24.',
              },
              hint: {
                en: 'Match each argument to its parameter by position, in the order they are written, then multiply all three.',
                id: 'Cocokkan tiap argumen dengan parameternya berdasarkan posisi, sesuai urutan penulisannya, lalu kalikan ketiganya.',
              },
            },
            {
              kind: 'fill',
              id: 'f1',
              prompt: {
                en: 'Complete a function computing the hypotenuse of a right triangle from legs a and b.',
                id: 'Lengkapi fungsi yang menghitung sisi miring segitiga siku-siku dari sisi a dan b.',
              },
              template: {
                en: 'import math\n\ndef hypotenuse(a, b):\n    return math.sqrt(a ___ 2 + b ** 2)\n\nprint(hypotenuse(3, 4))',
                id: 'import math\n\ndef sisi_miring(a, b):\n    return math.sqrt(a ___ 2 + b ** 2)\n\nprint(sisi_miring(3, 4))',
              },
              blanks: ['**'],
              explain: {
                en: 'Both legs are squared before being added, the same as the concept from module 1.',
                id: 'Kedua sisinya dikuadratkan sebelum dijumlahkan, sama seperti konsep dari modul 1.',
              },
              hint: {
                en: 'Both legs need to go through the same operation before they are added under the square root — look at how `b` is already being handled.',
                id: 'Kedua sisinya perlu melalui operasi yang sama sebelum dijumlahkan di bawah akar — lihat bagaimana `b` sudah diperlakukan.',
              },
            },
            {
              kind: 'order',
              id: 'o1',
              prompt: {
                en: 'Assemble a BMI function and print the result for mass=65, height=1.7, rounded to 1 decimal place.',
                id: 'Susun fungsi BMI dan cetak hasilnya untuk massa=65, tinggi=1.7, dibulatkan ke 1 angka desimal.',
              },
              lines: {
                en: ['def calculate_bmi(mass, height):', '    return mass / height ** 2', 'print(round(calculate_bmi(65, 1.7), 1))'],
                id: ['def hitung_bmi(massa, tinggi):', '    return massa / tinggi ** 2', 'print(round(hitung_bmi(65, 1.7), 1))'],
              },
              explain: {
                en: 'The same BMI formula from module 1, now wrapped as a function that can be called with anyone\'s numbers.',
                id: 'Formula BMI yang sama dari modul 1, kini dibungkus sebagai fungsi yang bisa dipanggil dengan angka siapa saja.',
              },
              hint: {
                en: 'The function needs to be defined before it is called, and the call itself needs to finish before round() can work on its result.',
                id: 'Fungsinya perlu didefinisikan dulu sebelum dipanggil, dan pemanggilannya sendiri perlu selesai dulu sebelum round() bisa bekerja pada hasilnya.',
              },
            },
            {
              kind: 'code',
              id: 'k1',
              prompt: {
                en: 'Define `distance(x1, y1, x2, y2)` returning the distance between the two points. Read the four values and print `distance(...)` rounded to 2 decimal places.',
                id: 'Definisikan `jarak(x1, y1, x2, y2)` yang mengembalikan jarak antara kedua titik. Baca keempat nilainya dan cetak `jarak(...)` dibulatkan ke 2 angka desimal.',
              },
              starter: {
                en: 'import math\n\ndef distance(x1, y1, x2, y2):\n    pass\n\nx1 = float(input())\ny1 = float(input())\nx2 = float(input())\ny2 = float(input())\n',
                id: 'import math\n\ndef jarak(x1, y1, x2, y2):\n    pass\n\nx1 = float(input())\ny1 = float(input())\nx2 = float(input())\ny2 = float(input())\n',
              },
              tests: [
                { name: { en: '(0,0) to (3,4) → 5.0', id: '(0,0) ke (3,4) → 5.0' }, stdin: ['0', '0', '3', '4'], expectOutput: '5.0' },
                { name: { en: 'same point → 0.0', id: 'titik sama → 0.0' }, stdin: ['1', '1', '1', '1'], expectOutput: '0.0' },
                { name: { en: '(0,0) to (1,1) → 1.41', id: '(0,0) ke (1,1) → 1.41' }, stdin: ['0', '0', '1', '1'], expectOutput: '1.41' },
                { name: { en: 'negative coordinates', id: 'koordinat negatif' }, stdin: ['-2', '-3', '2', '3'], expectOutput: '7.21' },
              ],
              hints: [
                { en: 'The same formula as the module 1 project, now inside a function.', id: 'Formula yang sama seperti proyek modul 1, kini di dalam fungsi.' },
              ],
              solution: {
                en: 'import math\n\ndef distance(x1, y1, x2, y2):\n    return math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)\n\nx1 = float(input())\ny1 = float(input())\nx2 = float(input())\ny2 = float(input())\nprint(round(distance(x1, y1, x2, y2), 2))',
                id: 'import math\n\ndef jarak(x1, y1, x2, y2):\n    return math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)\n\nx1 = float(input())\ny1 = float(input())\nx2 = float(input())\ny2 = float(input())\nprint(round(jarak(x1, y1, x2, y2), 2))',
              },
            },
          ],
        },
      ],
      project: {
        id: 'pymat-m4-s1-p',
        title: { en: 'Function Table', id: 'Tabel Nilai Fungsi' },
        brief: {
          en: 'Print a table of x and f(x) for a range of whole-number x values.',
          id: 'Cetak tabel x dan f(x) untuk sederet nilai x bilangan bulat.',
        },
        requirements: [
          { en: 'Define `f(x)` returning `2 * x - 1`.', id: 'Definisikan `f(x)` yang mengembalikan `2 * x - 1`.' },
          { en: 'Read `start` and `end` (whole numbers, inclusive on both ends).', id: 'Baca `awal` dan `akhir` (bilangan bulat, kedua batasnya termasuk).' },
          { en: 'For each x from start to end, print `x f(x)` separated by a single space.', id: 'Untuk tiap x dari awal sampai akhir, cetak `x f(x)` dipisah satu spasi.' },
        ],
        starter: {
          en: 'def f(x):\n    return 2 * x - 1\n\nstart = int(input())\nend = int(input())\n',
          id: 'def f(x):\n    return 2 * x - 1\n\nawal = int(input())\nakhir = int(input())\n',
        },
        tests: [
          { name: { en: '1 to 3', id: '1 sampai 3' }, stdin: ['1', '3'], expectOutput: '1 1\n2 3\n3 5' },
          { name: { en: '0 to 2 (includes negative f)', id: '0 sampai 2 (ada f negatif)' }, stdin: ['0', '2'], expectOutput: '0 -1\n1 1\n2 3' },
          { name: { en: 'single value', id: 'satu nilai' }, stdin: ['5', '5'], expectOutput: '5 9' },
        ],
        hints: [
          { en: 'range(start, end + 1) — the +1 keeps end itself in the table.', id: 'range(awal, akhir + 1) — +1-nya membuat akhir sendiri tetap masuk tabel.' },
          { en: 'f"{x} {f(x)}" builds the whole line in one f-string.', id: 'f"{x} {f(x)}" menyusun seluruh barisnya dalam satu f-string.' },
        ],
        solution: {
          en: 'def f(x):\n    return 2 * x - 1\n\nstart = int(input())\nend = int(input())\nfor x in range(start, end + 1):\n    print(f"{x} {f(x)}")',
          id: 'def f(x):\n    return 2 * x - 1\n\nawal = int(input())\nakhir = int(input())\nfor x in range(awal, akhir + 1):\n    print(f"{x} {f(x)}")',
        },
        xp: 50,
      },
    },

    /* --------------------------------------------------------------- 4.2 recursion */
    {
      id: 'pymat-m4-s2',
      title: { en: 'Recursion', id: 'Rekursi' },
      summary: {
        en: 'A function that calls itself, on a smaller version of the same problem, until a base case ends it.',
        id: 'Fungsi yang memanggil dirinya sendiri, pada versi lebih kecil dari soal yang sama, sampai kasus dasar mengakhirinya.',
      },
      lessons: [
        {
          id: 'pymat-m4-s2-l1',
          title: { en: 'A Function Calling Itself', id: 'Fungsi Memanggil Dirinya Sendiri' },
          goal: { en: 'Write a recursive function with a base case.', id: 'Menulis fungsi rekursif dengan kasus dasar.' },
          xp: 20,
          steps: [
            {
              kind: 'concept',
              id: 'c1',
              title: { en: 'Factorial, defined by itself', id: 'Faktorial, didefinisikan oleh dirinya sendiri' },
              body: {
                en: '`n!` is `n` times `(n-1)!`, and `0!` is 1 by definition. That second part is the **base case** — without it, the function would call itself forever. Every recursive function needs one.',
                id: '`n!` adalah `n` dikali `(n-1)!`, dan `0!` adalah 1 menurut definisi. Bagian kedua itulah **kasus dasar** — tanpanya, fungsinya akan memanggil dirinya sendiri selamanya. Tiap fungsi rekursif butuh itu.',
              },
              code: {
                en: 'def factorial(n):\n    if n == 0:\n        return 1\n    return n * factorial(n - 1)\n\nprint(factorial(5))',
                id: 'def faktorial(n):\n    if n == 0:\n        return 1\n    return n * faktorial(n - 1)\n\nprint(faktorial(5))',
              },
              output: '120',
            },
            {
              kind: 'concept',
              id: 'c2',
              title: { en: 'A smaller example, unwound', id: 'Contoh lebih kecil, terurai' },
              body: {
                en: '`factorial(3)` calls `factorial(2)`, which calls `factorial(1)`, which calls `factorial(0)` — that last one hits the base case and returns 1 without calling anything further. Then each waiting call multiplies and returns: 1, then 1, then 2, then 6.',
                id: '`faktorial(3)` memanggil `faktorial(2)`, yang memanggil `faktorial(1)`, yang memanggil `faktorial(0)` — yang terakhir itu mencapai kasus dasar dan mengembalikan 1 tanpa memanggil apa pun lagi. Lalu tiap pemanggilan yang menunggu mengalikan dan mengembalikan: 1, lalu 1, lalu 2, lalu 6.',
              },
              figure: {
                labelsId: { 'factorial(0) -> 1': 'faktorial(0) -> 1', 'factorial(1) -> 1*1': 'faktorial(1) -> 1*1', 'factorial(2) -> 2*1': 'faktorial(2) -> 2*1', 'factorial(3) -> 3*2': 'faktorial(3) -> 3*2' },
                dim: 2,
                axes: false,
                xSpan: [0, 10],
                ySpan: [0, 10],
                height: 320,
                items: [
                  { t: 'poly', pts: [[2, 0.5], [8, 0.5], [8, 2], [2, 2]], color: 'muted', label: 'factorial(0) -> 1' },
                  { t: 'poly', pts: [[2, 2.3], [8, 2.3], [8, 3.8], [2, 3.8]], color: 'a', label: 'factorial(1) -> 1*1' },
                  { t: 'poly', pts: [[2, 4.1], [8, 4.1], [8, 5.6], [2, 5.6]], color: 'a', label: 'factorial(2) -> 2*1' },
                  { t: 'poly', pts: [[2, 5.9], [8, 5.9], [8, 7.4], [2, 7.4]], color: 'result', label: 'factorial(3) -> 3*2' },
                ],
                caption: {
                  en: 'Each call waits on the one below it — factorial(0) is the only one that returns without calling anything, and the answer climbs back up as each waiting call finishes its multiplication.',
                  id: 'Tiap pemanggilan menunggu yang di bawahnya — faktorial(0) satu-satunya yang mengembalikan tanpa memanggil apa pun, dan jawabannya naik kembali seiring tiap pemanggilan yang menunggu menyelesaikan perkaliannya.',
                },
              },
              code: {
                en: 'def factorial(n):\n    if n == 0:\n        return 1\n    return n * factorial(n - 1)\n\nprint(factorial(3))\nprint(factorial(0))',
                id: 'def faktorial(n):\n    if n == 0:\n        return 1\n    return n * faktorial(n - 1)\n\nprint(faktorial(3))\nprint(faktorial(0))',
              },
              output: '6\n1',
            },
            {
              kind: 'quiz',
              id: 'q1',
              prompt: { en: 'What is printed?', id: 'Apa yang dicetak?' },
              code: {
                en: 'def factorial(n):\n    if n == 0:\n        return 1\n    return n * factorial(n - 1)\n\nprint(factorial(4))',
                id: 'def faktorial(n):\n    if n == 0:\n        return 1\n    return n * faktorial(n - 1)\n\nprint(faktorial(4))',
              },
              options: [
                { en: '24', id: '24' },
                { en: '10', id: '10' },
                { en: '4', id: '4' },
                { en: '12', id: '12' },
              ],
              answer: 0,
              explain: {
                en: '4! is 4 × 3 × 2 × 1, which is 24.',
                id: '4! adalah 4 × 3 × 2 × 1, yaitu 24.',
              },
              hint: {
                en: 'Unwind the recursive calls one level at a time, the way the worked example did for factorial(3) — write out each multiplication before combining them.',
                id: 'Urai pemanggilan rekursifnya selangkah demi selangkah, seperti contoh yang dikerjakan untuk faktorial(3) — tuliskan tiap perkalian sebelum menggabungkannya.',
              },
            },
            {
              kind: 'fill',
              id: 'f1',
              prompt: {
                en: 'Complete the base case.',
                id: 'Lengkapi kasus dasarnya.',
              },
              template: {
                en: 'def factorial(n):\n    if n == ___:\n        return 1\n    return n * factorial(n - 1)\n\nprint(factorial(6))',
                id: 'def faktorial(n):\n    if n == ___:\n        return 1\n    return n * faktorial(n - 1)\n\nprint(faktorial(6))',
              },
              blanks: ['0'],
              explain: {
                en: 'The recursion has to stop somewhere, and 0! = 1 is that stopping point.',
                id: 'Rekursinya harus berhenti di suatu titik, dan 0! = 1 adalah titik berhentinya.',
              },
              hint: {
                en: 'Every recursive function needs a stopping value where it returns directly instead of calling itself again — which value of n is that here?',
                id: 'Tiap fungsi rekursif butuh nilai berhenti tempat ia mengembalikan langsung alih-alih memanggil dirinya lagi — nilai n mana itu di sini?',
              },
            },
            {
              kind: 'order',
              id: 'o1',
              prompt: {
                en: 'Assemble a recursive function summing 1 through n, and call it with 5.',
                id: 'Susun fungsi rekursif yang menjumlahkan 1 sampai n, dan panggil dengan 5.',
              },
              lines: {
                en: ['def total(n):', '    if n == 0:', '        return 0', '    return n + total(n - 1)', 'print(total(5))'],
                id: ['def jumlah(n):', '    if n == 0:', '        return 0', '    return n + jumlah(n - 1)', 'print(jumlah(5))'],
              },
              explain: {
                en: 'Same shape as factorial: a base case at 0, and a step that shrinks n by one.',
                id: 'Bentuknya sama seperti faktorial: kasus dasar di 0, dan langkah yang mengecilkan n satu-satu.',
              },
              hint: {
                en: 'The base-case check has to come before the recursive line in the function body, and the whole function has to be defined before the final call to it.',
                id: 'Pemeriksaan kasus dasar harus datang sebelum baris rekursifnya di dalam badan fungsi, dan seluruh fungsinya harus selesai didefinisikan dulu sebelum pemanggilan terakhirnya.',
              },
            },
            {
              kind: 'code',
              id: 'k1',
              prompt: {
                en: 'Define `factorial(n)` recursively. Read a whole number `n` and print `factorial(n)`.',
                id: 'Definisikan `faktorial(n)` secara rekursif. Baca bilangan bulat `n` dan cetak `faktorial(n)`.',
              },
              starter: {
                en: 'def factorial(n):\n    pass\n\nn = int(input())\n',
                id: 'def faktorial(n):\n    pass\n\nn = int(input())\n',
              },
              tests: [
                { name: { en: 'n = 0 → 1', id: 'n = 0 → 1' }, stdin: ['0'], expectOutput: '1' },
                { name: { en: 'n = 1 → 1', id: 'n = 1 → 1' }, stdin: ['1'], expectOutput: '1' },
                { name: { en: 'n = 5 → 120', id: 'n = 5 → 120' }, stdin: ['5'], expectOutput: '120' },
                { name: { en: 'n = 6 → 720', id: 'n = 6 → 720' }, stdin: ['6'], expectOutput: '720' },
              ],
              hints: [
                { en: 'Exactly the definition from the earlier concept steps.', id: 'Persis definisi dari langkah konsep sebelumnya.' },
              ],
              solution: {
                en: 'def factorial(n):\n    if n == 0:\n        return 1\n    return n * factorial(n - 1)\n\nn = int(input())\nprint(factorial(n))',
                id: 'def faktorial(n):\n    if n == 0:\n        return 1\n    return n * faktorial(n - 1)\n\nn = int(input())\nprint(faktorial(n))',
              },
            },
          ],
        },
        {
          id: 'pymat-m4-s2-l2',
          title: { en: 'Recursive Fibonacci', id: 'Fibonacci Rekursif' },
          goal: { en: 'Write a recursive function with two base cases.', id: 'Menulis fungsi rekursif dengan dua kasus dasar.' },
          xp: 20,
          steps: [
            {
              kind: 'concept',
              id: 'c1',
              title: { en: 'Two base cases this time', id: 'Kali ini dua kasus dasar' },
              body: {
                en: 'Each Fibonacci number is the sum of the two before it — so this function calls itself **twice**. It needs a base case for both `0` and `1`, which `n <= 1` covers in one condition.',
                id: 'Tiap bilangan Fibonacci adalah jumlah dua bilangan sebelumnya — jadi fungsi ini memanggil dirinya sendiri **dua kali**. Ia butuh kasus dasar untuk `0` maupun `1`, yang dicakup `n <= 1` dalam satu kondisi.',
              },
              figure: {
                dim: 2,
                axes: false,
                xSpan: [0, 12],
                ySpan: [0, 10],
                height: 300,
                items: [
                  { t: 'poly', pts: [[4.5, 7.5], [7.5, 7.5], [7.5, 9], [4.5, 9]], color: 'result', label: 'fib(3)' },
                  { t: 'poly', pts: [[1, 4.5], [4, 4.5], [4, 6], [1, 6]], color: 'a', label: 'fib(2)' },
                  { t: 'poly', pts: [[8, 4.5], [11, 4.5], [11, 6], [8, 6]], color: 'muted', label: 'fib(1) -> 1' },
                  { t: 'poly', pts: [[0, 1.5], [2.5, 1.5], [2.5, 3], [0, 3]], color: 'muted', label: 'fib(1) -> 1' },
                  { t: 'poly', pts: [[3, 1.5], [5.5, 1.5], [5.5, 3], [3, 3]], color: 'muted', label: 'fib(0) -> 0' },
                  { t: 'seg', from: [6, 7.5], to: [2.5, 6], color: 'muted' },
                  { t: 'seg', from: [6, 7.5], to: [9.5, 6], color: 'muted' },
                  { t: 'seg', from: [2.5, 4.5], to: [1.25, 3], color: 'muted' },
                  { t: 'seg', from: [2.5, 4.5], to: [4.25, 3], color: 'muted' },
                ],
                caption: {
                  en: 'fib(n - 1) + fib(n - 2) is two calls, not one — so the calls branch into a tree instead of stacking straight down, here shown for the smaller case fib(3). Every branch still ends at a base case, fib(1) or fib(0).',
                  id: 'fib(n - 1) + fib(n - 2) adalah dua pemanggilan, bukan satu — jadi pemanggilannya bercabang menjadi pohon, bukan bertumpuk lurus ke bawah, di sini ditunjukkan untuk kasus lebih kecil fib(3). Tiap cabang tetap berakhir di kasus dasar, fib(1) atau fib(0).',
                },
              },
              code: 'def fib(n):\n    if n <= 1:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nprint(fib(6))',
              output: '8',
            },
            {
              kind: 'concept',
              id: 'c2',
              title: { en: 'The sequence, printed', id: 'Barisannya, dicetak' },
              body: {
                en: 'Calling `fib` in a loop, once per index, prints the familiar sequence: each number the sum of the two before it, starting from 0 and 1.',
                id: 'Memanggil `fib` dalam perulangan, sekali per indeks, mencetak barisan yang dikenal: tiap bilangan adalah jumlah dua sebelumnya, mulai dari 0 dan 1.',
              },
              code: 'def fib(n):\n    if n <= 1:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nfor i in range(7):\n    print(fib(i))',
              output: '0\n1\n1\n2\n3\n5\n8',
            },
            {
              kind: 'quiz',
              id: 'q1',
              prompt: { en: 'What does fib(7) print, continuing the same sequence?', id: 'Apa yang dicetak fib(7), melanjutkan barisan yang sama?' },
              code: 'def fib(n):\n    if n <= 1:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nprint(fib(7))',
              options: [
                { en: '13', id: '13' },
                { en: '11', id: '11' },
                { en: '8', id: '8' },
                { en: '21', id: '21' },
              ],
              answer: 0,
              explain: {
                en: 'The sequence continues 0,1,1,2,3,5,8,13 — fib(7) is 13.',
                id: 'Barisannya berlanjut 0,1,1,2,3,5,8,13 — fib(7) adalah 13.',
              },
              hint: {
                en: 'Extend the sequence from the worked examples one more step by adding the previous two terms — do not recompute from scratch.',
                id: 'Perpanjang barisan dari contoh yang sudah dikerjakan satu langkah lagi dengan menjumlahkan dua suku sebelumnya — jangan menghitung ulang dari awal.',
              },
            },
            {
              kind: 'fill',
              id: 'f1',
              prompt: {
                en: 'Complete the base-case condition.',
                id: 'Lengkapi kondisi kasus dasarnya.',
              },
              template: 'def fib(n):\n    if n ___ 1:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nprint(fib(8))',
              blanks: ['<='],
              explain: {
                en: 'n <= 1 covers both base cases, 0 and 1, in a single condition.',
                id: 'n <= 1 mencakup kedua kasus dasarnya, 0 dan 1, dalam satu kondisi.',
              },
              hint: {
                en: 'This function has two separate base cases to cover, 0 and 1 — which single comparison catches both of them at once?',
                id: 'Fungsi ini punya dua kasus dasar terpisah untuk dicakup, 0 dan 1 — perbandingan tunggal mana yang menangkap keduanya sekaligus?',
              },
            },
            {
              kind: 'order',
              id: 'o1',
              prompt: {
                en: 'Assemble a program printing the first 5 Fibonacci numbers.',
                id: 'Susun program yang mencetak 5 bilangan Fibonacci pertama.',
              },
              lines: [
                'def fib(n):',
                '    if n <= 1:',
                '        return n',
                '    return fib(n - 1) + fib(n - 2)',
                'for i in range(5):',
                '    print(fib(i))',
              ],
              explain: {
                en: 'The function is defined once, then called five times from the loop.',
                id: 'Fungsinya didefinisikan sekali, lalu dipanggil lima kali dari perulangannya.',
              },
              hint: {
                en: 'The function must be completely defined, base case and recursive step included, before the loop that calls it can run at all.',
                id: 'Fungsinya harus didefinisikan lengkap, kasus dasar dan langkah rekursifnya termasuk, sebelum perulangan yang memanggilnya bisa berjalan sama sekali.',
              },
            },
            {
              kind: 'code',
              id: 'k1',
              prompt: {
                en: 'Define `fib(n)` recursively. Read a whole number `n` and print `fib(n)`.',
                id: 'Definisikan `fib(n)` secara rekursif. Baca bilangan bulat `n` dan cetak `fib(n)`.',
              },
              starter: 'def fib(n):\n    pass\n\nn = int(input())\n',
              tests: [
                { name: { en: 'n = 0 → 0', id: 'n = 0 → 0' }, stdin: ['0'], expectOutput: '0' },
                { name: { en: 'n = 1 → 1', id: 'n = 1 → 1' }, stdin: ['1'], expectOutput: '1' },
                { name: { en: 'n = 6 → 8', id: 'n = 6 → 8' }, stdin: ['6'], expectOutput: '8' },
                { name: { en: 'n = 10 → 55', id: 'n = 10 → 55' }, stdin: ['10'], expectOutput: '55' },
              ],
              hints: [
                { en: 'Two base cases in one condition: n <= 1.', id: 'Dua kasus dasar dalam satu kondisi: n <= 1.' },
              ],
              solution: 'def fib(n):\n    if n <= 1:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nn = int(input())\nprint(fib(n))',
            },
          ],
        },
      ],
      project: {
        id: 'pymat-m4-s2-p',
        title: { en: "Pascal's Triangle Row", id: 'Baris Segitiga Pascal' },
        brief: {
          en: 'Each entry in Pascal\'s triangle is a binomial coefficient, itself defined recursively. Print one whole row.',
          id: 'Tiap entri di segitiga Pascal adalah koefisien binomial, yang didefinisikan secara rekursif juga. Cetak satu baris utuh.',
        },
        requirements: [
          { en: 'Define `C(n, k)`: returns 1 when `k == 0` or `k == n`; otherwise `C(n-1, k-1) + C(n-1, k)`.', id: 'Definisikan `C(n, k)`: mengembalikan 1 kalau `k == 0` atau `k == n`; selain itu `C(n-1, k-1) + C(n-1, k)`.' },
          { en: 'Read a row number `n` (starting from 0).', id: 'Baca nomor baris `n` (mulai dari 0).' },
          { en: 'Print `C(n, 0)` through `C(n, n)`, separated by single spaces, on one line.', id: 'Cetak `C(n, 0)` sampai `C(n, n)`, dipisah satu spasi, dalam satu baris.' },
        ],
        starter: 'def C(n, k):\n    pass\n\nn = int(input())\n',
        tests: [
          { name: { en: 'row 0 → 1', id: 'baris 0 → 1' }, stdin: ['0'], expectOutput: '1' },
          { name: { en: 'row 1 → 1 1', id: 'baris 1 → 1 1' }, stdin: ['1'], expectOutput: '1 1' },
          { name: { en: 'row 4 → 1 4 6 4 1', id: 'baris 4 → 1 4 6 4 1' }, stdin: ['4'], expectOutput: '1 4 6 4 1' },
          { name: { en: 'row 5 → 1 5 10 10 5 1', id: 'baris 5 → 1 5 10 10 5 1' }, stdin: ['5'], expectOutput: '1 5 10 10 5 1' },
        ],
        hints: [
          { en: 'C has two base cases, at the two edges of the row: k == 0 and k == n.', id: 'C punya dua kasus dasar, di kedua ujung barisnya: k == 0 dan k == n.' },
          { en: '" ".join(...) turns a list of pieces into one spaced-out line — join needs strings, so wrap each number in str(...) first.', id: '" ".join(...) mengubah daftar potongan jadi satu baris berspasi — join butuh string, jadi bungkus tiap angkanya dengan str(...) dulu.' },
        ],
        solution: {
          en: 'def C(n, k):\n    if k == 0 or k == n:\n        return 1\n    return C(n - 1, k - 1) + C(n - 1, k)\n\nn = int(input())\nrow = [str(C(n, k)) for k in range(n + 1)]\nprint(" ".join(row))',
          id: 'def C(n, k):\n    if k == 0 or k == n:\n        return 1\n    return C(n - 1, k - 1) + C(n - 1, k)\n\nn = int(input())\nbaris = [str(C(n, k)) for k in range(n + 1)]\nprint(" ".join(baris))',
        },
        xp: 50,
      },
    },
  ],
}
