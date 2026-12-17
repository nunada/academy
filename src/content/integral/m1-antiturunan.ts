import type { Module } from '../types'

/** Module 1 — the whole course starts by running the last one backward. Every
 *  derivative rule the Derivatives course proved becomes, read right to left,
 *  a rule for undoing a derivative — and undoing loses information a forward
 *  rule never had to account for: the +C. */
export const module1: Module = {
  id: 'int-m1',
  title: { en: 'Antiderivatives and the Indefinite Integral', id: 'Antiturunan dan Integral Tak Tentu' },
  summary: {
    en: 'Running differentiation backward, the family of antiderivatives it produces, and pinning down one member of that family with an initial condition.',
    id: 'Menjalankan penurunan secara terbalik, keluarga antiturunan yang dihasilkannya, dan menentukan satu anggota keluarga itu dengan syarat awal.',
  },
  submodules: [
    /* ------------------------------------------------- 1.1 reversing the derivative */
    {
      id: 'int-m1-s1',
      title: { en: 'Reversing the Derivative', id: 'Membalik Turunan' },
      summary: {
        en: 'What an antiderivative is, why it is never unique, and the power rule run in reverse.',
        id: 'Apa itu antiturunan, mengapa ia tak pernah tunggal, dan aturan pangkat yang dijalankan terbalik.',
      },
      lessons: [
        {
          id: 'int-m1-s1-l1',
          title: { en: 'What an Antiderivative Is', id: 'Apa Itu Antiturunan' },
          goal: {
            en: 'Recognize F as an antiderivative of f when F prime equals f, and see why the answer is always a whole family, not one function.',
            id: 'Mengenali F sebagai antiturunan dari f ketika F aksen sama dengan f, dan melihat mengapa jawabannya selalu satu keluarga, bukan satu fungsi.',
          },
          xp: 20,
          steps: [
            {
              kind: 'concept',
              id: 'c1',
              title: { en: 'Asking the derivative question backward', id: 'Menanyakan soal turunan secara terbalik' },
              body: {
                en: 'The Derivatives course always asked: given $f$, find $f\'$. This course asks the reverse: given $f$, find a function $F$ with\n$$F\'(x) = f(x)$$\n$F$ is called an **antiderivative** of $f$. For $f(x) = 2x$, one antiderivative is $F(x) = x^2$, since $\\frac{d}{dx}(x^2) = 2x$. But $x^2 + 5$ works too — its derivative is still $2x$, since the derivative of a constant is $0$. So does $x^2 - 100$. Differentiation destroys any constant that was added on, so undoing it can never recover that constant — every antiderivative comes with company.',
                id: 'Kursus Turunan selalu bertanya: diberikan $f$, cari $f\'$. Kursus ini bertanya kebalikannya: diberikan $f$, cari fungsi $F$ dengan\n$$F\'(x) = f(x)$$\n$F$ disebut **antiturunan** dari $f$. Untuk $f(x) = 2x$, salah satu antiturunannya adalah $F(x) = x^2$, sebab $\\frac{d}{dx}(x^2) = 2x$. Tetapi $x^2 + 5$ juga berlaku — turunannya tetap $2x$, sebab turunan konstanta adalah $0$. Begitu pula $x^2 - 100$. Penurunan menghancurkan konstanta apa pun yang ditambahkan, sehingga membalikkannya tak pernah bisa memulihkan konstanta itu — setiap antiturunan datang dengan rombongan.',
              },
              figure: {
                dim: 2,
                xSpan: [-3, 3],
                ySpan: [-2, 10],
                ticks: true,
                params: [{ name: 'c', min: -5, max: 5, step: 0.5, value: 0, label: 'C' }],
                items: [
                  { t: 'curve', f: 'x^2+3', color: 'muted', dashed: true },
                  { t: 'curve', f: 'x^2-3', color: 'muted', dashed: true },
                  { t: 'curve', f: 'x^2+c', color: 'a' },
                ],
                caption: {
                  en: 'Drag $C$: the curve slides straight up or down while its shape and its slope at every $x$ stay identical to the two dashed reference members — that sliding is the entire content of the $+C$ in a family of antiderivatives.',
                  id: 'Geser $C$: kurvanya bergeser lurus ke atas atau bawah sementara bentuk dan kemiringannya di setiap $x$ tetap identik dengan kedua kurva referensi putus-putus — pergeseran itulah seluruh isi dari $+C$ dalam keluarga antiturunan.',
                },
              },
            },
            {
              kind: 'concept',
              id: 'c2',
              title: { en: 'The whole family, and the notation for it', id: 'Seluruh keluarga, dan notasi untuknya' },
              body: {
                en: 'Since any two antiderivatives of the same $f$ differ only by a constant, the complete answer is written\n$$F(x) + C$$\nwhere $C$ is an arbitrary real number — the **general antiderivative**, sometimes called the **indefinite integral** and written $\\int f(x)\\,dx$. The $\\int$ and the $dx$ are notation this course introduces properly in Module 2; for now, read $\\int f(x)\\,dx = F(x) + C$ simply as "the family of all antiderivatives of $f$".\n\nEvery member of the family has the exact same slope at each $x$ — the graphs are vertical translates of one another, which is exactly what the figure in the previous step shows.',
                id: 'Karena dua antiturunan mana pun dari $f$ yang sama hanya berbeda oleh sebuah konstanta, jawaban lengkapnya ditulis\n$$F(x) + C$$\ndengan $C$ bilangan real sebarang — **antiturunan umum**, kadang disebut **integral tak tentu** dan ditulis $\\int f(x)\\,dx$. Simbol $\\int$ dan $dx$ adalah notasi yang diperkenalkan secara resmi kursus ini pada Modul 2; untuk saat ini, bacalah $\\int f(x)\\,dx = F(x) + C$ sederhananya sebagai "keluarga semua antiturunan dari $f$".\n\nSetiap anggota keluarga itu punya kemiringan yang persis sama di setiap $x$ — grafiknya adalah translasi vertikal satu sama lain, persis seperti yang ditunjukkan gambar pada langkah sebelumnya.',
              },
            },
            {
              kind: 'quiz',
              id: 'q1',
              prompt: {
                en: 'Why does an antiderivative always come as a whole family rather than a single function?',
                id: 'Mengapa antiturunan selalu datang sebagai satu keluarga, bukan satu fungsi tunggal?',
              },
              options: [
                { en: 'Differentiation erases any constant term, so undoing it cannot recover which constant was there', id: 'Penurunan menghapus suku konstanta apa pun, sehingga membalikkannya tak bisa memulihkan konstanta mana yang ada' },
                { en: 'Every function has infinitely many derivatives', id: 'Setiap fungsi punya turunan yang tak terhingga banyaknya' },
                { en: 'Antiderivatives are only ever defined up to a sign', id: 'Antiturunan hanya pernah terdefinisi hingga tanda' },
                { en: 'It is a notational convention with no mathematical reason', id: 'Ini hanyalah konvensi notasi tanpa alasan matematis' },
              ],
              answer: 0,
              explain: {
                en: 'The derivative of any constant is $0$, so adding a different constant to $F$ never changes $F\'$. Reversing the derivative can only recover $F$ up to that lost constant.',
                id: 'Turunan konstanta apa pun adalah $0$, jadi menambahkan konstanta berbeda ke $F$ tak pernah mengubah $F\'$. Membalik turunan hanya bisa memulihkan $F$ hingga konstanta yang hilang itu.',
              },
              hint: {
                en: 'Think about what happens to a constant term the moment you differentiate it — could running that step backward ever tell you which constant used to be there?',
                id: 'Pikirkan apa yang terjadi pada suku konstanta begitu ia diturunkan — bisakah menjalankan langkah itu terbalik pernah memberitahumu konstanta mana yang dulu ada di sana?',
              },
            },
            {
              kind: 'quiz',
              id: 'q2',
              prompt: {
                en: 'Reading the graph below of three antiderivatives of the same function, what do they have in common at every $x$?',
                id: 'Dengan membaca grafik di bawah dari tiga antiturunan fungsi yang sama, apa kesamaan ketiganya di setiap $x$?',
              },
              figure: {
                dim: 2,
                xSpan: [-3, 3],
                ySpan: [-2, 10],
                ticks: true,
                items: [
                  { t: 'curve', f: 'x^2+3', color: 'a' },
                  { t: 'curve', f: 'x^2', color: 'b' },
                  { t: 'curve', f: 'x^2-3', color: 'c' },
                ],
              },
              options: [
                { en: 'The same slope', id: 'Kemiringan yang sama' },
                { en: 'The same height', id: 'Tinggi yang sama' },
                { en: 'The same x-intercepts', id: 'Titik potong sumbu-x yang sama' },
                { en: 'Nothing — they are unrelated curves', id: 'Tak ada — ketiganya kurva yang tak berkaitan' },
              ],
              answer: 0,
              explain: {
                en: 'At any given $x$, the three curves rise or fall at exactly the same rate — vertical translates share a slope everywhere, which is what "same derivative" looks like.',
                id: 'Pada $x$ tertentu mana pun, ketiga kurva naik atau turun dengan laju yang persis sama — translasi vertikal berbagi kemiringan di mana-mana, dan itulah rupa "turunan yang sama".',
              },
              hint: {
                en: 'These three curves are vertical translates of one another. Shifting a curve straight up or down changes its height at every point — but does it change how steeply it is rising there?',
                id: 'Ketiga kurva ini adalah translasi vertikal satu sama lain. Menggeser kurva lurus ke atas atau bawah mengubah tingginya di setiap titik — tapi apakah itu mengubah seberapa curam ia naik di sana?',
              },
            },
            {
              kind: 'quiz',
              id: 'q3',
              prompt: {
                en: 'Which of the following is an antiderivative of $f(x) = 4x^3$?',
                id: 'Manakah dari berikut ini yang merupakan antiturunan dari $f(x) = 4x^3$?',
              },
              options: [
                { en: '$x^4 + 7$', id: '$x^4 + 7$' },
                { en: '$12x^2$', id: '$12x^2$' },
                { en: '$4x^4$', id: '$4x^4$' },
                { en: '$x^4/4$', id: '$x^4/4$' },
              ],
              answer: 0,
              explain: {
                en: 'Differentiating $x^4 + 7$ gives $4x^3$ exactly — the $+7$ vanishes and the exponent rule matches. Differentiating $12x^2$ gives $24x$, not $f$. Differentiating $4x^4$ gives $16x^3$.',
                id: 'Menurunkan $x^4 + 7$ memberi $4x^3$ persis — $+7$-nya lenyap dan aturan eksponennya cocok. Menurunkan $12x^2$ memberi $24x$, bukan $f$. Menurunkan $4x^4$ memberi $16x^3$.',
              },
              hint: {
                en: 'Differentiate each of the four candidates in turn and compare the result to $f(x) = 4x^3$ — the coefficient in front of $x^4$ matters just as much as the exponent.',
                id: 'Turunkan tiap dari keempat kandidat secara berurutan dan bandingkan hasilnya dengan $f(x) = 4x^3$ — koefisien di depan $x^4$ sama pentingnya dengan pangkatnya.',
              },
            },
            {
              kind: 'math',
              id: 'm1',
              prompt: {
                en: 'Check each candidate by differentiating it: does it equal $f(x) = 6x^2$? Type $1$ for yes, $0$ for no.',
                id: 'Periksa tiap kandidat dengan menurunkannya: apakah sama dengan $f(x) = 6x^2$? Ketik $1$ untuk ya, $0$ untuk tidak.',
              },
              blanks: [
                { label: '\\tfrac{d}{dx}(2x^3 - 4) = 6x^2 \\text{?} \\ \\Rightarrow', answer: 1 },
                { label: '\\tfrac{d}{dx}(3x^3) = 6x^2 \\text{?} \\ \\Rightarrow', answer: 0 },
              ],
              hints: [
                { en: 'Differentiate each candidate first, then compare to $6x^2$.', id: 'Turunkan tiap kandidat lebih dahulu, baru bandingkan dengan $6x^2$.' },
              ],
              explain: {
                en: '$\\frac{d}{dx}(2x^3 - 4) = 6x^2$: a match. $\\frac{d}{dx}(3x^3) = 9x^2$: not a match — the coefficient is wrong.',
                id: '$\\frac{d}{dx}(2x^3 - 4) = 6x^2$: cocok. $\\frac{d}{dx}(3x^3) = 9x^2$: tidak cocok — koefisiennya salah.',
              },
            },
          ],
        },
        {
          id: 'int-m1-s1-l2',
          title: { en: 'The Power Rule for Integration', id: 'Aturan Pangkat untuk Integral' },
          goal: {
            en: 'Reverse the power rule to antidifferentiate x^n for any exponent except -1, and handle the one exception separately.',
            id: 'Membalik aturan pangkat untuk mengantiturunkan x^n untuk sebarang pangkat kecuali -1, dan menangani pengecualiannya tersendiri.',
          },
          xp: 20,
          steps: [
            {
              kind: 'concept',
              id: 'c1',
              title: { en: 'Undo bring-down-and-drop by doing the opposite', id: 'Membalik turunkan-dan-kurangi dengan melakukan sebaliknya' },
              body: {
                en: 'The power rule for derivatives brings the exponent down and drops it by one: $\\frac{d}{dx}(x^n) = nx^{n-1}$. Running that backward — raise the exponent by one, then divide by the new exponent — gives the **power rule for integration**:\n$$\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C, \\qquad n \\neq -1$$\nCheck it the way every reversed rule gets checked: differentiate the answer. $\\frac{d}{dx}\\left(\\frac{x^{n+1}}{n+1}\\right) = \\frac{(n+1)x^n}{n+1} = x^n$. The two operations cancel exactly, which is the only test an antiderivative ever has to pass.\n\nFor $f(x) = x^5$: $\\int x^5\\,dx = \\frac{x^6}{6} + C$.',
                id: 'Aturan pangkat untuk turunan menurunkan pangkatnya lalu menguranginya satu: $\\frac{d}{dx}(x^n) = nx^{n-1}$. Menjalankannya terbalik — naikkan pangkatnya satu, lalu bagi dengan pangkat baru itu — memberi **aturan pangkat untuk integral**:\n$$\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C, \\qquad n \\neq -1$$\nPeriksa dengan cara setiap aturan yang dibalik diperiksa: turunkan jawabannya. $\\frac{d}{dx}\\left(\\frac{x^{n+1}}{n+1}\\right) = \\frac{(n+1)x^n}{n+1} = x^n$. Kedua operasi saling meniadakan persis, dan itulah satu-satunya ujian yang harus dilalui antiturunan mana pun.\n\nUntuk $f(x) = x^5$: $\\int x^5\\,dx = \\frac{x^6}{6} + C$.',
              },
            },
            {
              kind: 'concept',
              id: 'c2',
              title: { en: 'Negative and fractional exponents, and the one case that breaks', id: 'Pangkat negatif dan pecahan, dan satu kasus yang gagal' },
              body: {
                en: 'The rule needs no modification for negative or fractional $n$: $\\int x^{-3}\\,dx = \\frac{x^{-2}}{-2} + C = -\\frac{1}{2x^2} + C$, and $\\int \\sqrt{x}\\,dx = \\int x^{1/2}\\,dx = \\frac{x^{3/2}}{3/2} + C = \\frac{2}{3}x^{3/2} + C$.\n\nBut $n = -1$ divides by zero in the formula, so $\\int x^{-1}\\,dx = \\int \\frac{1}{x}\\,dx$ needs a different answer entirely. The Derivatives course proved $\\frac{d}{dx}(\\ln x) = \\frac{1}{x}$ — running that backward directly gives\n$$\\int \\frac{1}{x}\\,dx = \\ln|x| + C$$\nThe absolute value matters: $\\frac{1}{x}$ is defined for negative $x$ too, and $\\ln|x|$ is what stays defined there (plain $\\ln x$ is not).',
                id: 'Aturannya tak perlu diubah untuk $n$ negatif atau pecahan: $\\int x^{-3}\\,dx = \\frac{x^{-2}}{-2} + C = -\\frac{1}{2x^2} + C$, dan $\\int \\sqrt{x}\\,dx = \\int x^{1/2}\\,dx = \\frac{x^{3/2}}{3/2} + C = \\frac{2}{3}x^{3/2} + C$.\n\nTetapi $n = -1$ membagi dengan nol pada rumusnya, sehingga $\\int x^{-1}\\,dx = \\int \\frac{1}{x}\\,dx$ memerlukan jawaban yang sama sekali berbeda. Kursus Turunan membuktikan $\\frac{d}{dx}(\\ln x) = \\frac{1}{x}$ — menjalankannya terbalik langsung memberi\n$$\\int \\frac{1}{x}\\,dx = \\ln|x| + C$$\nNilai mutlaknya penting: $\\frac{1}{x}$ terdefinisi untuk $x$ negatif juga, dan $\\ln|x|$ itulah yang tetap terdefinisi di sana (sekadar $\\ln x$ tidak).',
              },
              figure: {
                dim: 2,
                xSpan: [-3.3, 3.3],
                ySpan: [-4, 4],
                ticks: true,
                items: [
                  { t: 'curve', f: '1/x', from: 0.15, to: 3, color: 'a', label: '1/x' },
                  { t: 'curve', f: '1/x', from: -3, to: -0.15, color: 'a' },
                  { t: 'vline', x: 0, color: 'muted', dashed: true },
                ],
                caption: {
                  en: '$y=1/x$ has two symmetric branches, one for $x>0$ and one for $x<0$ — $\\ln|x|$ stays defined on both, which is exactly why the absolute value cannot be dropped.',
                  id: '$y=1/x$ punya dua cabang simetris, satu untuk $x>0$ dan satu untuk $x<0$ — $\\ln|x|$ tetap terdefinisi pada keduanya, persis sebabnya nilai mutlaknya tak bisa dihilangkan.',
                },
              },
            },
            {
              kind: 'quiz',
              id: 'q1',
              prompt: {
                en: 'Why does the power rule for integration exclude $n = -1$?',
                id: 'Mengapa aturan pangkat untuk integral mengecualikan $n = -1$?',
              },
              options: [
                { en: 'The formula $x^{(n+1)}/(n+1)$ would divide by zero', id: 'Rumus $x^{(n+1)}/(n+1)$ akan membagi dengan nol' },
                { en: '$1/x$ has no antiderivative at all', id: '$1/x$ sama sekali tak punya antiturunan' },
                { en: 'Negative exponents are never allowed in integration', id: 'Pangkat negatif tak pernah diizinkan dalam integral' },
                { en: 'It is excluded only by historical convention, with no mathematical reason', id: 'Dikecualikan hanya karena konvensi sejarah, tanpa alasan matematis' },
              ],
              answer: 0,
              explain: {
                en: 'Substituting $n = -1$ into $(n+1)$ puts a $0$ in the denominator. $1/x$ does have an antiderivative — $\\ln|x|$ — it just is not the one the power-rule formula produces.',
                id: 'Mensubstitusikan $n = -1$ ke $(n+1)$ meletakkan $0$ di penyebut. $1/x$ memang punya antiturunan — $\\ln|x|$ — hanya saja bukan yang dihasilkan rumus aturan pangkat.',
              },
              hint: {
                en: 'Look at what the formula $\\frac{x^{n+1}}{n+1}$ literally asks you to do once $n = -1$ is plugged into its denominator, before worrying about whether $1/x$ has an antiderivative at all.',
                id: 'Lihat apa yang secara harfiah diminta rumus $\\frac{x^{n+1}}{n+1}$ begitu $n = -1$ dimasukkan ke penyebutnya, sebelum mengkhawatirkan apakah $1/x$ punya antiturunan sama sekali.',
              },
            },
            {
              kind: 'fill',
              id: 'f1',
              math: true,
              prompt: {
                en: 'Complete the antiderivative of $f(x) = x^{-4}$.',
                id: 'Lengkapi antiturunan dari $f(x) = x^{-4}$.',
              },
              template: '\\int x^{-4}\\,dx = x^{-3}/___ + ___',
              blanks: ['-3', 'C'],
              explain: {
                en: 'Raise the exponent to $-3$, then divide by that same $-3$ — and never drop the $+C$, since the family is the whole answer.',
                id: 'Naikkan pangkatnya menjadi $-3$, lalu bagi dengan $-3$ yang sama itu — dan jangan pernah membuang $+C$, sebab keluarganya adalah jawaban lengkapnya.',
              },
              hint: {
                en: 'Apply the power rule mechanically: raise $-4$ by one, then divide by that same new exponent. And recall what every indefinite integral needs at the very end, no matter the exponent.',
                id: 'Terapkan aturan pangkat secara mekanis: naikkan $-4$ satu, lalu bagi dengan pangkat baru yang sama itu. Dan ingat apa yang selalu dibutuhkan setiap integral tak tentu di akhir, berapa pun pangkatnya.',
              },
            },
            {
              kind: 'order',
              id: 'o1',
              math: true,
              prompt: {
                en: 'Order the steps that antidifferentiate $f(x) = \\sqrt{x}$.',
                id: 'Susun langkah yang mengantiturunkan $f(x) = \\sqrt{x}$.',
              },
              lines: [
                '\\int x^{1/2}\\,dx',
                '= \\frac{x^{3/2}}{3/2} + C',
                '= \\frac{2}{3}x^{3/2} + C',
              ],
              explain: {
                en: 'Rewrite the root as a fractional exponent first, then apply the power rule mechanically, then simplify the resulting fraction.',
                id: 'Tulis ulang akarnya sebagai pangkat pecahan lebih dahulu, lalu terapkan aturan pangkat secara mekanis, baru sederhanakan pecahan yang dihasilkan.',
              },
              hint: {
                en: 'You cannot simplify a fraction like $3/2$ in the denominator until the power rule has actually produced it — and the power rule cannot apply to a square root until it is written as a fractional exponent first.',
                id: 'Kamu tak bisa menyederhanakan pecahan seperti $3/2$ di penyebut sebelum aturan pangkat benar-benar menghasilkannya — dan aturan pangkat tak bisa diterapkan pada akar kuadrat sebelum ditulis sebagai pangkat pecahan lebih dahulu.',
              },
            },
            {
              kind: 'math',
              id: 'm1',
              prompt: {
                en: 'Find the antiderivative of $f(x) = 1/x^2$ with $F(1) = 0$, then evaluate $F(2)$.',
                id: 'Cari antiturunan dari $f(x) = 1/x^2$ dengan $F(1) = 0$, lalu hitung $F(2)$.',
              },
              blanks: [{ label: 'F(2) =', answer: 0.5 }],
              hints: [
                { en: '$f(x) = x^{-2}$, so $F(x) = -x^{-1} + C$.', id: '$f(x) = x^{-2}$, sehingga $F(x) = -x^{-1} + C$.' },
                { en: '$F(1) = -1 + C = 0$ pins down $C$.', id: '$F(1) = -1 + C = 0$ menentukan $C$.' },
              ],
              explain: {
                en: '$F(x) = -1/x + C$. $F(1) = -1 + C = 0$ gives $C = 1$, so $F(x) = -1/x + 1$. $F(2) = -1/2 + 1 = 0.5$.',
                id: '$F(x) = -1/x + C$. $F(1) = -1 + C = 0$ memberi $C = 1$, sehingga $F(x) = -1/x + 1$. $F(2) = -1/2 + 1 = 0{,}5$.',
              },
            },
          ],
        },
      ],
      project: {
        id: 'int-m1-s1-p',
        runtime: 'math',
        title: { en: 'Finding Antiderivatives', id: 'Mencari Antiturunan' },
        brief: {
          en: 'Two power-rule antiderivatives, and the one case the power rule cannot reach.',
          id: 'Dua antiturunan aturan pangkat, dan satu kasus yang tak terjangkau aturan pangkat.',
        },
        requirements: [
          { en: 'Raise the exponent by one and divide by the new exponent — except at $n = -1$.', id: 'Naikkan pangkatnya satu dan bagi dengan pangkat barunya — kecuali di $n = -1$.' },
          { en: 'Check any answer by differentiating it back.', id: 'Periksa jawaban mana pun dengan menurunkannya kembali.' },
        ],
        tasks: [
          {
            prompt: { en: 'Find the antiderivative of $f(x) = x^6$ with $C = 0$, then evaluate it at $x = 2$.', id: 'Cari antiturunan dari $f(x) = x^6$ dengan $C = 0$, lalu hitung nilainya di $x = 2$.' },
            blanks: [{ answer: 128 / 7 }],
            solution: {
              en: ['F(x) = \\dfrac{x^7}{7}, \\quad F(2) = \\dfrac{128}{7} \\approx 18.29'],
              id: ['F(x) = \\dfrac{x^7}{7}, \\quad F(2) = \\dfrac{128}{7} \\approx 18{,}29'],
            },
          },
          {
            prompt: { en: 'Find the antiderivative of $f(x) = x^{-2/3}$ with $C = 0$, then evaluate it at $x = 8$.', id: 'Cari antiturunan dari $f(x) = x^{-2/3}$ dengan $C = 0$, lalu hitung nilainya di $x = 8$.' },
            blanks: [{ answer: 6 }],
            solution: ['F(x) = \\dfrac{x^{1/3}}{1/3} = 3x^{1/3}, \\quad F(8) = 3(2) = 6'],
          },
          {
            prompt: { en: 'Find the antiderivative of $f(x) = 3/x$ with $F(1) = 0$, then evaluate it at $x = e$.', id: 'Cari antiturunan dari $f(x) = 3/x$ dengan $F(1) = 0$, lalu hitung nilainya di $x = e$.' },
            blanks: [{ answer: 3 }],
            solution: ['F(x) = 3\\ln|x| + C, \\quad F(1) = 0 \\Rightarrow C = 0, \\quad F(e) = 3\\ln e = 3'],
          },
        ],
        hints: [
          { en: 'Part 3 needs the $\\ln|x|$ antiderivative, not the power rule — $1/x$ is the excluded case.', id: 'Butir 3 memerlukan antiturunan $\\ln|x|$, bukan aturan pangkat — $1/x$ adalah kasus yang dikecualikan.' },
        ],
        xp: 50,
      },
    },

    /* --------------------------------------- 1.2 basic rules and initial value problems */
    {
      id: 'int-m1-s2',
      title: { en: 'Basic Rules and Initial Value Problems', id: 'Aturan Dasar dan Soal Nilai Awal' },
      summary: {
        en: 'Sum, constant multiple, sine, cosine, and exponential antiderivatives, then using a known point to pin down C.',
        id: 'Antiturunan jumlah, kelipatan konstanta, sinus, cosinus, dan eksponen, lalu memakai titik yang diketahui untuk menentukan C.',
      },
      lessons: [
        {
          id: 'int-m1-s2-l1',
          title: { en: 'Sum, Constant Multiple, and the Basic Functions', id: 'Jumlah, Kelipatan Konstanta, dan Fungsi Dasar' },
          goal: {
            en: 'Antidifferentiate term by term, and know the antiderivatives of sine, cosine, and the exponential.',
            id: 'Mengantiturunkan suku demi suku, dan mengetahui antiturunan sinus, cosinus, dan eksponen.',
          },
          xp: 20,
          steps: [
            {
              kind: 'concept',
              id: 'c1',
              title: { en: 'Every linearity rule, reversed', id: 'Setiap aturan linearitas, dibalik' },
              body: {
                en: 'The sum, difference, and constant-multiple rules for derivatives reverse exactly as themselves:\n$$\\int \\big(f(x) \\pm g(x)\\big)\\,dx = \\int f(x)\\,dx \\pm \\int g(x)\\,dx, \\qquad \\int k\\,f(x)\\,dx = k\\int f(x)\\,dx$$\nSo a polynomial antidifferentiates term by term, exactly the way it differentiates term by term. For $f(x) = 3x^4 - 2x + 7$:\n$$\\int (3x^4 - 2x + 7)\\,dx = \\frac{3x^5}{5} - x^2 + 7x + C$$\nOne $+C$ at the very end is enough — three separate constants would just add up to one arbitrary constant anyway.',
                id: 'Aturan jumlah, selisih, dan kelipatan konstanta untuk turunan dibalik persis seperti dirinya sendiri:\n$$\\int \\big(f(x) \\pm g(x)\\big)\\,dx = \\int f(x)\\,dx \\pm \\int g(x)\\,dx, \\qquad \\int k\\,f(x)\\,dx = k\\int f(x)\\,dx$$\nJadi polinom diantiturunkan suku demi suku, persis seperti ia diturunkan suku demi suku. Untuk $f(x) = 3x^4 - 2x + 7$:\n$$\\int (3x^4 - 2x + 7)\\,dx = \\frac{3x^5}{5} - x^2 + 7x + C$$\nSatu $+C$ di akhir sudah cukup — tiga konstanta terpisah hanya akan berjumlah menjadi satu konstanta sebarang juga.',
              },
            },
            {
              kind: 'concept',
              id: 'c2',
              title: { en: 'Sine, cosine, and the exponential, reversed', id: 'Sinus, cosinus, dan eksponen, dibalik' },
              body: {
                en: 'The Derivatives course proved $\\frac{d}{dx}(\\sin x) = \\cos x$ and $\\frac{d}{dx}(\\cos x) = -\\sin x$. Read backward:\n$$\\int \\cos x\\,dx = \\sin x + C, \\qquad \\int \\sin x\\,dx = -\\cos x + C$$\nThe minus sign moves to the other side when reversing — check it: $\\frac{d}{dx}(-\\cos x) = -(-\\sin x) = \\sin x$. And since $\\frac{d}{dx}(e^x) = e^x$:\n$$\\int e^x\\,dx = e^x + C$$\nthe one function that is, again, its own antiderivative.',
                id: 'Kursus Turunan membuktikan $\\frac{d}{dx}(\\sin x) = \\cos x$ dan $\\frac{d}{dx}(\\cos x) = -\\sin x$. Dibaca terbalik:\n$$\\int \\cos x\\,dx = \\sin x + C, \\qquad \\int \\sin x\\,dx = -\\cos x + C$$\nTanda minusnya berpindah ke sisi lain ketika dibalik — periksa: $\\frac{d}{dx}(-\\cos x) = -(-\\sin x) = \\sin x$. Dan karena $\\frac{d}{dx}(e^x) = e^x$:\n$$\\int e^x\\,dx = e^x + C$$\nsatu-satunya fungsi yang, sekali lagi, menjadi antiturunannya sendiri.',
              },
            },
            {
              kind: 'quiz',
              id: 'q1',
              prompt: {
                en: 'What is the antiderivative of $f(x) = \\sin x$?',
                id: 'Berapakah antiturunan dari $f(x) = \\sin x$?',
              },
              options: [
                { en: '$-\\cos x + C$', id: '$-\\cos x + C$' },
                { en: '$\\cos x + C$', id: '$\\cos x + C$' },
                { en: '$-\\sin x + C$', id: '$-\\sin x + C$' },
                { en: '$\\sin x + C$', id: '$\\sin x + C$' },
              ],
              answer: 0,
              explain: {
                en: 'Differentiating $-\\cos x$ gives $-(-\\sin x) = \\sin x$, exactly $f$. The minus sign is easy to drop by accident — check by differentiating whenever in doubt.',
                id: 'Menurunkan $-\\cos x$ memberi $-(-\\sin x) = \\sin x$, persis $f$. Tanda minusnya mudah terlewat secara tak sengaja — periksa dengan menurunkan setiap kali ragu.',
              },
              hint: {
                en: 'Differentiate each option and see which one lands back on $\\sin x$ — pay close attention to what happens to the sign when you differentiate a negative cosine.',
                id: 'Turunkan tiap pilihan dan lihat mana yang kembali menjadi $\\sin x$ — perhatikan baik-baik apa yang terjadi pada tandanya saat menurunkan minus cosinus.',
              },
            },
            {
              kind: 'quiz',
              id: 'q2',
              prompt: {
                en: 'Which function is its own antiderivative (with $C = 0$)?',
                id: 'Fungsi manakah yang menjadi antiturunannya sendiri (dengan $C = 0$)?',
              },
              options: [
                { en: '$e^x$', id: '$e^x$' },
                { en: '$\\sin x$', id: '$\\sin x$' },
                { en: '$x^2$', id: '$x^2$' },
                { en: '$\\ln x$', id: '$\\ln x$' },
              ],
              answer: 0,
              explain: {
                en: '$e^x$ is its own derivative and, by the same fact read the other way, its own antiderivative.',
                id: '$e^x$ adalah turunannya sendiri dan, dengan fakta yang sama dibaca sebaliknya, antiturunannya sendiri.',
              },
              hint: {
                en: 'Only one of these four functions has a derivative that is literally itself — which one did the Derivatives course single out for exactly that property?',
                id: 'Hanya satu dari keempat fungsi ini yang turunannya persis dirinya sendiri — yang mana yang ditonjolkan Kursus Turunan justru karena sifat itu?',
              },
            },
            {
              kind: 'fill',
              id: 'f1',
              math: true,
              prompt: {
                en: 'Complete the antiderivative of $f(x) = 6x^2 - 4\\sin x$.',
                id: 'Lengkapi antiturunan dari $f(x) = 6x^2 - 4\\sin x$.',
              },
              template: '\\int (6x^2 - 4\\sin x)\\,dx = ___x^3 + ___\\cos x + C',
              blanks: ['2', '4'],
              explain: {
                en: 'Term by term: $6x^2$ gives $2x^3$, and $-4\\sin x$ gives $-4 \\cdot (-\\cos x) = 4\\cos x$.',
                id: 'Suku demi suku: $6x^2$ memberi $2x^3$, dan $-4\\sin x$ memberi $-4 \\cdot (-\\cos x) = 4\\cos x$.',
              },
              hint: {
                en: 'Antidifferentiate the two terms separately: apply the power rule to $6x^2$, and recall what happens to both the function and its coefficient when $-4\\sin x$ is reversed.',
                id: 'Antiturunkan kedua sukunya secara terpisah: terapkan aturan pangkat pada $6x^2$, dan ingat apa yang terjadi pada fungsi maupun koefisiennya ketika $-4\\sin x$ dibalik.',
              },
            },
            {
              kind: 'math',
              id: 'm1',
              prompt: {
                en: 'Find the antiderivative of $f(x) = 4e^x + 2x$ with $C = 0$, then evaluate it at $x = 0$.',
                id: 'Cari antiturunan dari $f(x) = 4e^x + 2x$ dengan $C = 0$, lalu hitung nilainya di $x = 0$.',
              },
              blanks: [{ label: 'F(0) =', answer: 4 }],
              hints: [
                { en: '$F(x) = 4e^x + x^2 + C$.', id: '$F(x) = 4e^x + x^2 + C$.' },
              ],
              explain: {
                en: '$F(0) = 4e^0 + 0^2 = 4(1) + 0 = 4$.',
                id: '$F(0) = 4e^0 + 0^2 = 4(1) + 0 = 4$.',
              },
            },
          ],
        },
        {
          id: 'int-m1-s2-l2',
          title: { en: 'Initial Value Problems', id: 'Soal Nilai Awal' },
          goal: {
            en: 'Use one known point to pin down C, and recover a position function from a velocity function.',
            id: 'Memakai satu titik yang diketahui untuk menentukan C, dan memulihkan fungsi posisi dari fungsi kecepatan.',
          },
          xp: 20,
          steps: [
            {
              kind: 'concept',
              id: 'c1',
              title: { en: 'One point picks out one member of the family', id: 'Satu titik memilih satu anggota keluarga' },
              body: {
                en: 'The curves $F(x) + C$ never cross, and they fill the plane above the interval: exactly one curve in the family passes through any given point. An **initial value problem** gives that point directly: find $F$ with $F\'(x) = f(x)$ and $F(x_0) = y_0$.\n\nFor $f(x) = 3x^2$ with $F(1) = 5$: first, $\\int 3x^2\\,dx = x^3 + C$. Then substitute the known point: $F(1) = 1^3 + C = 5$, so $C = 4$. The **particular antiderivative** is $F(x) = x^3 + 4$ — one specific curve, singled out of the whole family.',
                id: 'Kurva-kurva $F(x) + C$ tak pernah berpotongan dan memenuhi bidang di atas selang itu: tepat satu kurva dalam keluarga itu melalui titik tertentu mana pun. **Soal nilai awal** memberikan titik itu secara langsung: cari $F$ dengan $F\'(x) = f(x)$ dan $F(x_0) = y_0$.\n\nUntuk $f(x) = 3x^2$ dengan $F(1) = 5$: pertama, $\\int 3x^2\\,dx = x^3 + C$. Lalu substitusikan titik yang diketahui: $F(1) = 1^3 + C = 5$, sehingga $C = 4$. **Antiturunan khusus**-nya adalah $F(x) = x^3 + 4$ — satu kurva spesifik, dipilih dari seluruh keluarga.',
              },
              figure: {
                dim: 2,
                xSpan: [-2.5, 2.5],
                ySpan: [-2, 10],
                ticks: true,
                items: [
                  { t: 'curve', f: 'x^3+4', color: 'a' },
                  { t: 'curve', f: 'x^3+1', color: 'muted', dashed: true },
                  { t: 'curve', f: 'x^3-2', color: 'muted', dashed: true },
                  { t: 'dot', x: 1, y: 5, color: 'result', label: '(1, 5)' },
                ],
                caption: {
                  en: 'Out of the whole family $x^3 + C$, the point $(1, 5)$ singles out exactly one curve — the one with $C = 4$.',
                  id: 'Dari seluruh keluarga $x^3 + C$, titik $(1, 5)$ memilih tepat satu kurva — yang $C$-nya $4$.',
                },
              },
            },
            {
              kind: 'concept',
              id: 'c2',
              title: { en: 'Position from velocity, twice over', id: 'Posisi dari kecepatan, dua kali' },
              body: {
                en: 'The Derivatives course established $v(t) = s\'(t)$ and $a(t) = v\'(t)$ — velocity is the derivative of position, acceleration the derivative of velocity. Antidifferentiation runs both arrows backward: given acceleration and an initial velocity, recover velocity; given that velocity and an initial position, recover position.\n\nFor constant acceleration $a(t) = -10$ (gravity, in simplified units) with $v(0) = 20$ and $s(0) = 0$: $v(t) = \\int -10\\,dt = -10t + C_1$, and $v(0) = C_1 = 20$, so $v(t) = -10t + 20$. Then $s(t) = \\int (-10t + 20)\\,dt = -5t^2 + 20t + C_2$, and $s(0) = C_2 = 0$, so $s(t) = -5t^2 + 20t$ — two initial value problems, solved one after the other.',
                id: 'Kursus Turunan menetapkan $v(t) = s\'(t)$ dan $a(t) = v\'(t)$ — kecepatan adalah turunan posisi, percepatan turunan kecepatan. Antiturunan menjalankan kedua panah itu terbalik: diberikan percepatan dan kecepatan awal, pulihkan kecepatan; diberikan kecepatan itu dan posisi awal, pulihkan posisi.\n\nUntuk percepatan konstan $a(t) = -10$ (gravitasi, dalam satuan yang disederhanakan) dengan $v(0) = 20$ dan $s(0) = 0$: $v(t) = \\int -10\\,dt = -10t + C_1$, dan $v(0) = C_1 = 20$, sehingga $v(t) = -10t + 20$. Lalu $s(t) = \\int (-10t + 20)\\,dt = -5t^2 + 20t + C_2$, dan $s(0) = C_2 = 0$, sehingga $s(t) = -5t^2 + 20t$ — dua soal nilai awal, diselesaikan satu demi satu.',
              },
              figure: {
                dim: 2,
                xSpan: [-0.5, 4.5],
                ySpan: [-5, 25],
                ticks: true,
                items: [{ t: 'curve', f: '-5*x^2+20*x', from: 0, to: 4, color: 'a' }],
                caption: {
                  en: 'Position over time for $a(t) = -10$, $v(0) = 20$, $s(0) = 0$ — the object rises, peaks, and returns to height $0$ at $t = 4$, tracing $s(t) = -5t^2 + 20t$ from two chained initial value problems.',
                  id: 'Posisi terhadap waktu untuk $a(t) = -10$, $v(0) = 20$, $s(0) = 0$ — bendanya naik, mencapai puncak, lalu kembali ke tinggi $0$ di $t = 4$, menjejaki $s(t) = -5t^2 + 20t$ dari dua soal nilai awal yang dirangkai.',
                },
              },
            },
            {
              kind: 'quiz',
              id: 'q1',
              prompt: {
                en: 'What does an initial value problem add to a plain antidifferentiation question?',
                id: 'Apa yang ditambahkan soal nilai awal pada pertanyaan antiturunan biasa?',
              },
              options: [
                { en: 'A known point that pins down the value of $C$', id: 'Titik yang diketahui, yang menentukan nilai $C$' },
                { en: 'A requirement that $C$ always equals zero', id: 'Syarat bahwa $C$ selalu sama dengan nol' },
                { en: 'A second, unrelated function to antidifferentiate', id: 'Fungsi kedua yang tak berkaitan untuk diantiturunkan' },
                { en: 'Nothing — it is solved exactly like any other antiderivative', id: 'Tak ada — diselesaikan persis seperti antiturunan lainnya' },
              ],
              answer: 0,
              explain: {
                en: 'Antidifferentiating alone gives a whole family $F(x) + C$. The initial condition is one point that family must pass through, which forces a specific $C$.',
                id: 'Mengantiturunkan saja memberi seluruh keluarga $F(x) + C$. Syarat awalnya adalah satu titik yang harus dilalui keluarga itu, yang memaksa $C$ tertentu.',
              },
              hint: {
                en: 'Antidifferentiating alone already gives you a whole family $F(x) + C$ — think about what a single known point on that family\'s graph would let you pin down that the family by itself cannot.',
                id: 'Mengantiturunkan saja sudah memberimu seluruh keluarga $F(x) + C$ — pikirkan apa yang bisa ditentukan oleh satu titik yang diketahui pada grafik keluarga itu, yang tak bisa ditentukan keluarga itu sendiri.',
              },
            },
            {
              kind: 'quiz',
              id: 'q2',
              prompt: {
                en: 'Reading the figure below, which dashed curve, if any, passes through $(1, 5)$?',
                id: 'Dengan membaca gambar di bawah, kurva putus-putus manakah, jika ada, yang melalui $(1, 5)$?',
              },
              figure: {
                dim: 2,
                xSpan: [-2.5, 2.5],
                ySpan: [-2, 10],
                ticks: true,
                items: [
                  { t: 'curve', f: 'x^3+4', color: 'a' },
                  { t: 'curve', f: 'x^3+1', color: 'muted', dashed: true },
                  { t: 'curve', f: 'x^3-2', color: 'muted', dashed: true },
                  { t: 'dot', x: 1, y: 5, color: 'result' },
                ],
              },
              options: [
                { en: 'Neither dashed curve — only the solid one does', id: 'Tak satu pun kurva putus-putus — hanya yang solid' },
                { en: 'The upper dashed curve', id: 'Kurva putus-putus atas' },
                { en: 'The lower dashed curve', id: 'Kurva putus-putus bawah' },
                { en: 'Both dashed curves', id: 'Kedua kurva putus-putus' },
              ],
              answer: 0,
              explain: {
                en: 'Only one member of the family passes through any given point — that is the solid curve, $x^3 + 4$. Both dashed curves miss $(1, 5)$ entirely.',
                id: 'Hanya satu anggota keluarga yang melalui titik tertentu mana pun — itulah kurva solidnya, $x^3 + 4$. Kedua kurva putus-putus sama sekali tak melalui $(1, 5)$.',
              },
              hint: {
                en: 'Plug $x = 1$ into each of the three curves\' equations and check which output actually lands on height $5$ — only the family member through that exact point qualifies.',
                id: 'Masukkan $x = 1$ ke persamaan ketiga kurva dan periksa mana yang hasilnya benar-benar mendarat di ketinggian $5$ — hanya anggota keluarga yang melalui titik itu persis yang memenuhi.',
              },
            },
            {
              kind: 'math',
              id: 'm1',
              prompt: {
                en: 'Find $F$ with $F\'(x) = 4x - 1$ and $F(2) = 10$, then evaluate $F(0)$.',
                id: 'Cari $F$ dengan $F\'(x) = 4x - 1$ dan $F(2) = 10$, lalu hitung $F(0)$.',
              },
              blanks: [{ label: 'F(0) =', answer: 4 }],
              hints: [
                { en: '$F(x) = 2x^2 - x + C$. Use $F(2) = 10$ to find $C$.', id: '$F(x) = 2x^2 - x + C$. Pakai $F(2) = 10$ untuk mencari $C$.' },
              ],
              explain: {
                en: '$F(2) = 8 - 2 + C = 10$ gives $C = 4$, so $F(x) = 2x^2 - x + 4$. $F(0) = 0 - 0 + 4 = 4$.',
                id: '$F(2) = 8 - 2 + C = 10$ memberi $C = 4$, sehingga $F(x) = 2x^2 - x + 4$. $F(0) = 0 - 0 + 4 = 4$.',
              },
            },
          ],
        },
      ],
      project: {
        id: 'int-m1-s2-p',
        runtime: 'math',
        title: { en: 'Pinning Down the Constant', id: 'Menentukan Konstantanya' },
        brief: {
          en: 'Two initial value problems, and one recovering position from acceleration.',
          id: 'Dua soal nilai awal, dan satu memulihkan posisi dari percepatan.',
        },
        requirements: [
          { en: 'Antidifferentiate first, then substitute the known point to solve for $C$.', id: 'Antiturunkan lebih dahulu, baru substitusikan titik yang diketahui untuk menyelesaikan $C$.' },
          { en: 'Recovering position from acceleration is two initial value problems in a row.', id: 'Memulihkan posisi dari percepatan adalah dua soal nilai awal secara berturutan.' },
        ],
        tasks: [
          {
            prompt: { en: 'Find $F$ with $F\'(x) = 3x^2 + 2$ and $F(0) = 5$, then evaluate $F(2)$.', id: 'Cari $F$ dengan $F\'(x) = 3x^2 + 2$ dan $F(0) = 5$, lalu hitung $F(2)$.' },
            blanks: [{ answer: 17 }],
            solution: ['F(x) = x^3+2x+C, \\ F(0)=C=5 \\Rightarrow F(x)=x^3+2x+5, \\ F(2)=8+4+5=17'],
          },
          {
            prompt: { en: 'Find $F$ with $F\'(x) = \\cos x$ and $F(0) = 2$, then evaluate $F(\\pi/2)$.', id: 'Cari $F$ dengan $F\'(x) = \\cos x$ dan $F(0) = 2$, lalu hitung $F(\\pi/2)$.' },
            blanks: [{ answer: 3 }],
            solution: ['F(x) = \\sin x + C, \\ F(0)=C=2 \\Rightarrow F(x) = \\sin x+2, \\ F(\\pi/2) = 1+2 = 3'],
          },
          {
            prompt: { en: 'A particle has $a(t) = 6t$, $v(0) = 0$, and $s(0) = 1$. Find $s(2)$.', id: 'Sebuah partikel punya $a(t) = 6t$, $v(0) = 0$, dan $s(0) = 1$. Cari $s(2)$.' },
            blanks: [{ answer: 9 }],
            solution: ['v(t)=3t^2+C_1, \\ v(0)=0 \\Rightarrow v(t)=3t^2', 's(t)=t^3+C_2, \\ s(0)=1 \\Rightarrow s(t)=t^3+1, \\ s(2)=8+1=9'],
          },
        ],
        hints: [
          { en: 'Part 3 chains two initial value problems — solve for velocity completely before starting on position.', id: 'Butir 3 merangkai dua soal nilai awal — selesaikan kecepatan sepenuhnya sebelum memulai posisi.' },
        ],
        xp: 50,
      },
    },
  ],
}
