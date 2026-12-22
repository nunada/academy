import type { Module } from '../types'

/** Module 5 — undoing a function, and the one inverse that gets its own name.
 *
 *  Logarithms are taught here as what they are — the inverse of an exponential
 *  — rather than as a list of rules to memorize. Every log law in this module
 *  is an exponent law read backward, and the lesson says so each time. */
export const module5: Module = {
  id: 'fun-m5',
  title: { en: 'Inverse Functions and Logarithms', id: 'Fungsi Invers dan Logaritma' },
  summary: {
    en: 'When a function can be undone, how to undo it, and the inverse of the exponential that turns multiplication into addition.',
    id: 'Kapan sebuah fungsi bisa dibalik, bagaimana membaliknya, dan invers fungsi eksponen yang mengubah perkalian menjadi penjumlahan.',
  },
  submodules: [
    /* ------------------------------------------------- 5.1 inverse functions */
    {
      id: 'fun-m5-s1',
      title: { en: 'Inverse Functions', id: 'Fungsi Invers' },
      summary: {
        en: 'Which functions can be undone, how to find the rule that undoes them, and the inverse trigonometric functions.',
        id: 'Fungsi mana yang bisa dibalik, bagaimana menemukan aturan yang membaliknya, dan fungsi invers trigonometri.',
      },
      lessons: [
        {
          id: 'fun-m5-s1-l1',
          title: { en: 'One-to-One', id: 'Satu-satu' },
          goal: {
            en: 'Test whether a function has an inverse at all, and restrict a domain when it does not.',
            id: 'Menguji apakah sebuah fungsi punya invers sama sekali, dan membatasi domainnya bila tidak.',
          },
          xp: 20,
          steps: [
            {
              kind: 'concept',
              id: 'c1',
              title: { en: 'Never the same output twice', id: 'Tak pernah output yang sama dua kali' },
              body: {
                en: 'A function is **one-to-one** if different inputs always give different outputs: $f(x_1) \\neq f(x_2)$ whenever $x_1 \\neq x_2$.\n\nThat is exactly the condition for an inverse to exist. If $f$ sent both $2$ and $-2$ to $4$, then a rule undoing $f$ would have to send $4$ to both — and that is not a function.\n\nThe test is the mirror image of the vertical line test: a function is one-to-one exactly when **no horizontal line** meets its graph more than once.\n\n$f(x) = x^2$ fails on $R$. But restrict it to $[0, \\infty)$ and it passes, and its inverse is $\\sqrt{x}$. That is where the convention that $\\sqrt{4}$ means $2$ and not $-2$ comes from: somebody had to choose a half, and the positive one was chosen.',
                id: 'Sebuah fungsi disebut **satu-satu** bila input yang berbeda selalu memberi output yang berbeda: $f(x_1) \\neq f(x_2)$ setiap kali $x_1 \\neq x_2$.\n\nItulah persis syarat agar inversnya ada. Kalau $f$ mengirim $2$ maupun $-2$ ke $4$, maka aturan yang membalik $f$ harus mengirim $4$ ke keduanya — dan itu bukan fungsi.\n\nUjinya adalah bayangan cermin dari uji garis tegak: sebuah fungsi satu-satu tepat ketika **tak ada garis mendatar** yang memotong grafiknya lebih dari sekali.\n\n$f(x) = x^2$ gagal pada $R$. Tetapi batasi ke $[0, \\infty)$ dan ia lolos, dan inversnya adalah $\\sqrt{x}$. Dari situlah asal kesepakatan bahwa $\\sqrt{4}$ berarti $2$ dan bukan $-2$: seseorang harus memilih salah satu belahan, dan yang positif yang dipilih.',
              },
              figure: {
                dim: 2,
                xSpan: [-3, 3],
                ySpan: [-2, 8],
                ticks: true,
                params: [{ name: 'c', min: 0, max: 7, step: 0.25, value: 4, label: 'y = c' }],
                items: [
                  { t: 'curve', f: 'x^2', color: 'muted', dashed: true, label: 'x² pada R' },
                  { t: 'curve', f: 'x^2', from: 0, color: 'a', label: 'x² pada [0, ∞)' },
                  { t: 'hline', y: 'c', color: 'b' },
                  { t: 'dot', x: '-sqrt(c)', y: 'c', open: true, color: 'b' },
                  { t: 'dot', x: 'sqrt(c)', y: 'c', color: 'b' },
                ],
                caption: {
                  en: 'Move the line $y = c$. On the full parabola it always meets twice — the test fails. Keep only the solid right half and it meets that once, for every $c \\geq 0$ — and now there is an inverse.',
                  id: 'Geser garis $y = c$. Pada parabola utuhnya ia selalu memotong dua kali — ujinya gagal. Sisakan hanya belahan kanan yang digambar penuh dan ia memotongnya sekali, untuk setiap $c \\geq 0$ — dan kini inversnya ada.',
                },
              },
            },
            {
              kind: 'quiz',
              id: 'q1',
              prompt: {
                en: 'Which of these is one-to-one on all of $R$?',
                id: 'Manakah yang satu-satu pada seluruh $R$?',
              },
              options: [
                { en: '$f(x) = x^4$', id: '$f(x) = x^4$' },
                { en: '$f(x) = x^3$', id: '$f(x) = x^3$' },
                { en: '$f(x) = |x|$', id: '$f(x) = |x|$' },
                { en: '$f(x) = \\cos x$', id: '$f(x) = \\cos x$' },
              ],
              answer: 1,
              explain: {
                en: '$x^3$ is increasing everywhere, so it never repeats a value. The other three all take the same value at two different inputs — cosine does it infinitely often, being periodic.',
                id: '$x^3$ naik di mana-mana, jadi ia tak pernah mengulang satu nilai pun. Tiga lainnya sama-sama mencapai nilai yang sama pada dua input berbeda — cosinus bahkan melakukannya tak berhingga kali, karena periodik.',
              },
              hint: {
                en: 'Try a positive input and its negative for each rule — does the function ever produce the same output from two different inputs?',
                id: 'Coba satu input positif dan negatifnya untuk tiap aturan — apakah fungsinya pernah menghasilkan output yang sama dari dua input berbeda?',
              },
            },
            {
              kind: 'quiz',
              id: 'q2',
              prompt: {
                en: 'The horizontal line shown meets the curve $y = x^3 - 3x$ more than once. Is this function one-to-one on all of $R$?',
                id: 'Garis mendatar yang ditunjukkan memotong kurva $y = x^3 - 3x$ lebih dari sekali. Apakah fungsi ini satu-satu pada seluruh $R$?',
              },
              figure: {
                dim: 2,
                xSpan: [-3, 3],
                ySpan: [-4, 4],
                ticks: true,
                items: [
                  { t: 'curve', f: 'x^3-3*x', color: 'a' },
                  { t: 'hline', y: 1, color: 'b', dashed: true },
                ],
              },
              options: [
                { en: 'No — it fails the horizontal line test', id: 'Tidak — ia gagal uji garis mendatar' },
                { en: 'Yes — every cubic is one-to-one', id: 'Ya — setiap kubik satu-satu' },
                { en: 'Yes, but only for $x > 0$', id: 'Ya, tetapi hanya untuk $x > 0$' },
                { en: 'Cannot be told from a graph', id: 'Tak bisa ditentukan dari grafik' },
              ],
              answer: 0,
              explain: {
                en: 'The dashed line meets the curve three times, so three different inputs share the output 1. A cubic is not automatically one-to-one — this one is not, even though $x^3$ itself is.',
                id: 'Garis putus-putusnya memotong kurvanya tiga kali, jadi tiga input berbeda berbagi output 1. Fungsi kubik tidak otomatis satu-satu — yang ini tidak, sekalipun $x^3$ sendiri satu-satu.',
              },
              hint: {
                en: 'Count how many times the dashed horizontal line actually touches the curve in the picture, and recall what the horizontal line test says about that count.',
                id: 'Hitung berapa kali garis mendatar putus-putus itu sungguh menyentuh kurvanya pada gambar, dan ingat kembali apa kata uji garis mendatar tentang jumlah itu.',
              },
            },
            {
              kind: 'math',
              id: 'm1',
              prompt: {
                en: 'For $f(x) = x^2$, find the two inputs that share the output 25, then the one that survives on $[0, \\infty)$.',
                id: 'Untuk $f(x) = x^2$, tentukan dua input yang berbagi output 25, lalu satu yang bertahan pada $[0, \\infty)$.',
              },
              blanks: [
                { label: 'x =', answer: -5 },
                { label: { en: '\\text{and } x =', id: '\\text{dan } x =' }, answer: 5 },
                { label: { en: '\\text{on } [0, \\infty): x =', id: '\\text{pada } [0, \\infty): x =' }, answer: 5 },
              ],
              hints: [
                { en: 'Both a number and its negative square to the same thing.', id: 'Sebuah bilangan dan negatifnya menghasilkan kuadrat yang sama.' },
              ],
              explain: {
                en: 'Two inputs, one output — which is precisely why $x^2$ has no inverse until you throw one of them away.',
                id: 'Dua input, satu output — dan justru itulah sebabnya $x^2$ tak punya invers sebelum salah satunya dibuang.',
              },
            },
          ],
        },
        {
          id: 'fun-m5-s1-l2',
          title: { en: 'Finding and Drawing an Inverse', id: 'Menemukan dan Menggambar Invers' },
          goal: {
            en: 'Produce the formula for f⁻¹, and know where its graph is without plotting it.',
            id: 'Menghasilkan rumus f⁻¹, dan mengetahui letak grafiknya tanpa menggambarnya.',
          },
          xp: 20,
          steps: [
            {
              kind: 'concept',
              id: 'c1',
              title: { en: 'Swap, then solve', id: 'Tukar, lalu selesaikan' },
              body: {
                en: 'The inverse $f^{-1}$ undoes $f$:\n$$f^{-1}(f(x)) = x \\qquad \\text{and} \\qquad f(f^{-1}(y)) = y$$\nThe recipe has three steps. Write $y = f(x)$; **swap** $x$ and $y$; solve for $y$. For $f(x) = 2x + 3$:\n$$y = 2x + 3 \\ \\to \\ x = 2y + 3 \\ \\to \\ y = \\frac{x - 3}{2}$$\nso $f^{-1}(x) = \\dfrac{x-3}{2}$ — undo the doubling and undo the adding, in the opposite order to the way they were done.\n\nOne piece of notation to be careful with: $f^{-1}$ means the inverse function, **not** $1/f$. The $-1$ is not an exponent here, however much it looks like one.',
                id: 'Invers $f^{-1}$ membalik $f$:\n$$f^{-1}(f(x)) = x \\qquad \\text{dan} \\qquad f(f^{-1}(y)) = y$$\nCaranya tiga langkah. Tulis $y = f(x)$; **tukar** $x$ dan $y$; selesaikan untuk $y$. Untuk $f(x) = 2x + 3$:\n$$y = 2x + 3 \\ \\to \\ x = 2y + 3 \\ \\to \\ y = \\frac{x - 3}{2}$$\nsehingga $f^{-1}(x) = \\dfrac{x-3}{2}$ — batalkan penggandaannya dan batalkan penambahannya, dengan urutan terbalik dari cara keduanya dikerjakan.\n\nSatu notasi yang perlu diwaspadai: $f^{-1}$ berarti fungsi inversnya, **bukan** $1/f$. Angka $-1$ di situ bukan pangkat, sekalipun sangat mirip pangkat.',
              },
            },
            {
              kind: 'concept',
              id: 'c2',
              title: { en: 'The graph is the mirror image', id: 'Grafiknya adalah bayangan cerminnya' },
              body: {
                en: 'Swapping $x$ and $y$ in the algebra is reflecting in the line $y = x$ in the picture. So the graph of $f^{-1}$ is the graph of $f$ flipped across that diagonal — no plotting needed.\n\nThree consequences follow immediately:\n\n- the **domain of $f^{-1}$ is the range of $f$**, and its range is $f$\'s domain\n- if $(a, b)$ is on $f$, then $(b, a)$ is on $f^{-1}$\n- any point where the graph meets $y = x$ is fixed by both.\n\nA quick check on your algebra: substitute. If $f^{-1}(f(2))$ does not come back to 2, the formula is wrong.',
                id: 'Menukar $x$ dan $y$ dalam aljabarnya sama dengan mencerminkan terhadap garis $y = x$ dalam gambarnya. Jadi grafik $f^{-1}$ adalah grafik $f$ yang dibalik terhadap diagonal itu — tak perlu menggambar titik demi titik.\n\nTiga akibat langsung menyusul:\n\n- **domain $f^{-1}$ adalah range $f$**, dan range-nya adalah domain $f$\n- bila $(a, b)$ terletak pada $f$, maka $(b, a)$ terletak pada $f^{-1}$\n- setiap titik tempat grafiknya menyentuh $y = x$ tetap di tempatnya bagi keduanya.\n\nPemeriksaan cepat untuk aljabarmu: substitusikan. Bila $f^{-1}(f(2))$ tidak kembali menjadi 2, rumusnya keliru.',
              },
              figure: {
                dim: 2,
                xSpan: [-5, 5],
                ySpan: [-5, 5],
                ticks: true,
                params: [
                  { name: 'm', min: 0.5, max: 3, step: 0.25, value: 2 },
                  { name: 'b', min: -3, max: 3, step: 0.5, value: 3 },
                ],
                items: [
                  { t: 'curve', f: 'm*x+b', color: 'a', label: 'mx + b' },
                  { t: 'curve', f: '(x-b)/m', color: 'b', label: '(x−b)/m' },
                  { t: 'curve', f: 'x', color: 'muted', dashed: true, label: 'y = x' },
                  { t: 'dot', x: 0, y: 'b', color: 'a' },
                  { t: 'dot', x: 'b', y: 0, color: 'b' },
                ],
                caption: {
                  en: 'Move $m$ and $b$. Fold the page along the dashed diagonal and the two lines always swap places, whatever they are — the marked points $(0, b)$ and $(b, 0)$ are the same point, seen from each side.',
                  id: 'Geser $m$ dan $b$. Lipat kertasnya sepanjang diagonal putus-putus dan kedua garisnya selalu bertukar tempat, apa pun nilainya — titik yang ditandai $(0, b)$ dan $(b, 0)$ adalah titik yang sama, dilihat dari masing-masing sisi.',
                },
              },
            },
            {
              kind: 'order',
              id: 'o1',
              math: true,
              prompt: {
                en: 'Order the working that inverts $f(x) = x^3 + 1$.',
                id: 'Susun langkah yang membalik $f(x) = x^3 + 1$.',
              },
              lines: [
                'y = x^3 + 1',
                'x = y^3 + 1',
                'y^3 = x - 1',
                'f^{-1}(x) = \\sqrt[3]{x - 1}',
              ],
              explain: {
                en: 'Swap first, then solve. Solving before swapping gives you $f$ again, rearranged — a step that feels like progress and is not.',
                id: 'Tukar dulu, baru selesaikan. Menyelesaikan sebelum menukar hanya memberimu $f$ lagi dalam susunan berbeda — langkah yang terasa seperti kemajuan padahal bukan.',
              },
              hint: {
                en: 'One of these lines still has $y$ playing the role of the original output; another has already traded the roles of $x$ and $y$. The trade has to happen before you can isolate $y$ as the new formula.',
                id: 'Salah satu dari baris ini masih memiliki $y$ berperan sebagai output aslinya; baris lain sudah menukar peran $x$ dan $y$. Pertukaran itu harus terjadi sebelum kamu bisa mengisolasi $y$ sebagai rumus barunya.',
              },
            },
            {
              kind: 'quiz',
              id: 'q1',
              prompt: {
                en: 'The point $(2, 7)$ lies on $y = f(x) = 2x + 3$, shown below. Which point lies on $y = f^{-1}(x)$?',
                id: 'Titik $(2, 7)$ terletak pada $y = f(x) = 2x + 3$, ditunjukkan di bawah. Titik manakah yang terletak pada $y = f^{-1}(x)$?',
              },
              figure: {
                dim: 2,
                xSpan: [-2, 6],
                ySpan: [-2, 10],
                ticks: true,
                items: [
                  { t: 'curve', f: '2*x+3', color: 'a' },
                  { t: 'dot', x: 2, y: 7, color: 'result', label: '(2, 7)' },
                ],
              },
              options: [
                { en: '$(7, 2)$', id: '$(7, 2)$' },
                { en: '$(2, 7)$', id: '$(2, 7)$' },
                { en: '$(-7, -2)$', id: '$(-7, -2)$' },
                { en: '$(3, 2)$', id: '$(3, 2)$' },
              ],
              answer: 0,
              explain: {
                en: 'Swapping $x$ and $y$ is exactly what inverting does: if $(a, b)$ is on $f$, then $(b, a)$ is on $f^{-1}$. So $(2, 7)$ on $f$ means $(7, 2)$ on $f^{-1}$.',
                id: 'Menukar $x$ dan $y$ persis apa yang dilakukan pembalikan: bila $(a, b)$ terletak pada $f$, maka $(b, a)$ terletak pada $f^{-1}$. Jadi $(2, 7)$ pada $f$ berarti $(7, 2)$ pada $f^{-1}$.',
              },
              hint: {
                en: 'Inverting a function swaps the roles of its coordinates. What happens to the marked point $(2, 7)$ when you swap its two numbers?',
                id: 'Membalik fungsi menukar peran koordinatnya. Apa yang terjadi pada titik yang ditandai $(2, 7)$ bila kedua bilangannya ditukar?',
              },
            },
            {
              kind: 'math',
              id: 'm1',
              prompt: {
                en: 'With $f(x) = 2x + 3$ and $g(x) = x^3 + 1$, evaluate each inverse.',
                id: 'Dengan $f(x) = 2x + 3$ dan $g(x) = x^3 + 1$, hitung tiap inversnya.',
              },
              blanks: [
                { label: 'f^{-1}(x) =', formula: '(x-3)/2' },
                { label: 'f^{-1}(7) =', answer: 2 },
                { label: 'f^{-1}(0) =', answer: -1.5 },
                { label: 'g^{-1}(9) =', answer: 2 },
              ],
              hints: [
                {
                  en: 'The first box wants the rule itself. Swap and solve: $x = 2y + 3$.',
                  id: 'Kotak pertama meminta aturannya sendiri. Tukar lalu selesaikan: $x = 2y + 3$.',
                },
                { en: 'For the others, ask "what input would $f$ have needed to give this?"', id: 'Untuk sisanya, tanyakan "input apa yang dibutuhkan $f$ untuk menghasilkan ini?"' },
              ],
              solution: {
                en: [
                  'f^{-1}(x) = \\tfrac{x-3}{2}',
                  'f^{-1}(7) = \\tfrac{7-3}{2} = 2',
                  'f^{-1}(0) = \\tfrac{-3}{2} = -1.5',
                  'g^{-1}(9) = \\sqrt[3]{8} = 2',
                ],
                id: [
                  'f^{-1}(x) = \\tfrac{x-3}{2}',
                  'f^{-1}(7) = \\tfrac{7-3}{2} = 2',
                  'f^{-1}(0) = \\tfrac{-3}{2} = -1{,}5',
                  'g^{-1}(9) = \\sqrt[3]{8} = 2',
                ],
              },
              explain: {
                en: 'Check the first: $f(2) = 7$. That round trip is the definition, and it costs one line to run.',
                id: 'Periksa yang pertama: $f(2) = 7$. Perjalanan bolak-balik itulah definisinya, dan hanya butuh satu baris untuk menjalankannya.',
              },
            },
          ],
        },
        {
          id: 'fun-m5-s1-l3',
          title: { en: 'Inverse Trigonometric Functions', id: 'Fungsi Invers Trigonometri' },
          goal: {
            en: 'Use arcsin, arccos and arctan, and respect the ranges they were given.',
            id: 'Memakai arcsin, arccos, dan arctan, serta menghormati range yang diberikan kepadanya.',
          },
          xp: 20,
          steps: [
            {
              kind: 'concept',
              id: 'c1',
              title: { en: 'Periodic functions need a chosen slice', id: 'Fungsi periodik memerlukan satu potongan pilihan' },
              body: {
                en: 'No periodic function is one-to-one — it repeats every value forever. So each trigonometric function is cut down to a stretch on which it is, and the inverse is defined only there.\n\n$$\\arcsin: [-1, 1] \\to \\left[-\\tfrac{\\pi}{2}, \\tfrac{\\pi}{2}\\right]$$\n$$\\arccos: [-1, 1] \\to [0, \\pi]$$\n$$\\arctan: R \\to \\left(-\\tfrac{\\pi}{2}, \\tfrac{\\pi}{2}\\right)$$\nThe ranges are the whole content of the definition. $\\sin x = \\tfrac{1}{2}$ has infinitely many solutions; $\\arcsin\\tfrac{1}{2}$ has exactly one, $\\tfrac{\\pi}{6}$, because the range was chosen to make it so.\n\nSo $\\arcsin(\\sin x)$ is **not** always $x$. At $x = \\pi$ it gives 0, since $\\sin\\pi = 0$ and $\\arcsin 0 = 0$ — the round trip only closes for $x$ already inside the chosen stretch.',
                id: 'Tak ada fungsi periodik yang satu-satu — ia mengulang setiap nilainya selamanya. Maka tiap fungsi trigonometri dipotong menjadi satu bentangan tempat ia satu-satu, dan inversnya hanya didefinisikan di situ.\n\n$$\\arcsin: [-1, 1] \\to \\left[-\\tfrac{\\pi}{2}, \\tfrac{\\pi}{2}\\right]$$\n$$\\arccos: [-1, 1] \\to [0, \\pi]$$\n$$\\arctan: R \\to \\left(-\\tfrac{\\pi}{2}, \\tfrac{\\pi}{2}\\right)$$\nRange-nya adalah seluruh isi definisinya. $\\sin x = \\tfrac{1}{2}$ punya tak berhingga penyelesaian; $\\arcsin\\tfrac{1}{2}$ punya tepat satu, yaitu $\\tfrac{\\pi}{6}$, karena range-nya memang dipilih agar begitu.\n\nJadi $\\arcsin(\\sin x)$ **tidak** selalu sama dengan $x$. Pada $x = \\pi$ hasilnya 0, sebab $\\sin\\pi = 0$ dan $\\arcsin 0 = 0$ — perjalanan bolak-baliknya hanya menutup untuk $x$ yang memang sudah berada di dalam bentangan pilihan itu.',
              },
              figure: {
                dim: 2,
                xSpan: [-4, 4],
                ySpan: [-2, 3.4],
                ticks: true,
                items: [
                  { t: 'curve', f: 'asin(x)', from: -1, to: 1, color: 'a', label: 'arcsin x' },
                  { t: 'curve', f: 'acos(x)', from: -1, to: 1, color: 'b', label: 'arccos x' },
                  { t: 'curve', f: 'atan(x)', color: 'c', label: 'arctan x' },
                  { t: 'hline', y: Math.PI / 2 },
                  { t: 'hline', y: -Math.PI / 2 },
                ],
                caption: {
                  en: 'The first two stop dead at $x = \\pm 1$ — outside that there is no angle to return. Arctangent accepts everything but flattens toward $\\pm\\tfrac{\\pi}{2}$ and never arrives.',
                  id: 'Dua yang pertama berhenti tepat di $x = \\pm 1$ — di luar itu tak ada sudut yang bisa dikembalikan. Arctangen menerima apa saja tetapi memipih menuju $\\pm\\tfrac{\\pi}{2}$ dan tak pernah sampai.',
                },
              },
            },
            {
              kind: 'quiz',
              id: 'q1',
              prompt: {
                en: 'What is $\\arcsin(2)$?',
                id: 'Berapakah $\\arcsin(2)$?',
              },
              options: [
                { en: '$\\tfrac{\\pi}{3}$', id: '$\\tfrac{\\pi}{3}$' },
                { en: '$2\\pi$', id: '$2\\pi$' },
                { en: 'Undefined — 2 is outside the domain.', id: 'Tak terdefinisi — 2 berada di luar domainnya.' },
                { en: '$\\tfrac{\\pi}{2}$', id: '$\\tfrac{\\pi}{2}$' },
              ],
              answer: 2,
              explain: {
                en: 'Sine never exceeds 1, so no angle has a sine of 2 and there is nothing for arcsine to return. Its domain is exactly the range of sine, $[-1, 1]$ — the general rule about inverses, in a particular case.',
                id: 'Sinus tak pernah melebihi 1, jadi tak ada sudut yang sinusnya 2 dan tak ada yang bisa dikembalikan arcsinus. Domainnya persis range sinus, $[-1, 1]$ — aturan umum tentang invers, dalam satu kasus tertentu.',
              },
              hint: {
                en: 'The domain of an inverse function is the range of the original. What is the largest value ordinary sine ever reaches?',
                id: 'Domain fungsi invers adalah range fungsi aslinya. Berapa nilai terbesar yang pernah dicapai sinus biasa?',
              },
            },
            {
              kind: 'quiz',
              id: 'q2',
              prompt: {
                en: 'Looking at the graph below, which of the three inverse functions has domain all of $R$ — it never stops at a vertical edge?',
                id: 'Melihat grafik di bawah, fungsi invers manakah yang berdomain seluruh $R$ — tak pernah berhenti di tepi tegak?',
              },
              figure: {
                dim: 2,
                xSpan: [-4, 4],
                ySpan: [-2, 3.4],
                ticks: true,
                items: [
                  { t: 'curve', f: 'asin(x)', from: -1, to: 1, color: 'a', label: 'arcsin x' },
                  { t: 'curve', f: 'acos(x)', from: -1, to: 1, color: 'b', label: 'arccos x' },
                  { t: 'curve', f: 'atan(x)', color: 'c', label: 'arctan x' },
                ],
              },
              options: [
                { en: 'arctan x', id: 'arctan x' },
                { en: 'arcsin x', id: 'arcsin x' },
                { en: 'arccos x', id: 'arccos x' },
                { en: 'All three do', id: 'Ketiganya' },
              ],
              answer: 0,
              explain: {
                en: 'The arcsine and arccosine curves both stop dead at $x = \\pm 1$, in the drawing exactly where their domain ends. Arctangent keeps going in both directions, flattening toward its asymptotes but never stopping — matching its domain of every real number.',
                id: 'Kurva arcsinus dan arccosinus sama-sama berhenti tepat di $x = \\pm 1$, dalam gambar persis di tempat domainnya berakhir. Arctangen terus berlanjut ke dua arah, memipih menuju asimtotnya tetapi tak pernah berhenti — sesuai domainnya yang seluruh bilangan real.',
              },
              hint: {
                en: 'Look at the two curves that end abruptly at a vertical edge, versus the one that keeps extending in both directions without ever stopping.',
                id: 'Perhatikan kedua kurva yang berhenti tiba-tiba di tepi tegak, dibandingkan dengan yang terus memanjang ke dua arah tanpa pernah berhenti.',
              },
            },
            {
              kind: 'math',
              id: 'm1',
              prompt: {
                en: 'Give each in radians.',
                id: 'Sebutkan masing-masing dalam radian.',
              },
              blanks: [
                { label: '\\arcsin\\tfrac{1}{2} =', answer: Math.PI / 6 },
                { label: '\\arccos(-\\tfrac{1}{2}) =', answer: (2 * Math.PI) / 3 },
                { label: '\\arctan 1 =', answer: Math.PI / 4 },
                { label: '\\arcsin(\\sin\\pi) =', answer: 0 },
              ],
              hints: [
                { en: 'Ask which angle **in the allowed range** has that value.', id: 'Tanyakan sudut mana **dalam range yang diizinkan** yang punya nilai itu.' },
                { en: 'Arccosine must land in $[0, \\pi]$, so a negative input gives an obtuse angle.', id: 'Arccosinus harus mendarat di $[0, \\pi]$, jadi input negatif memberi sudut tumpul.' },
              ],
              solution: [
                '\\arcsin\\tfrac{1}{2} = \\tfrac{\\pi}{6}, \\qquad \\arccos\\left(-\\tfrac{1}{2}\\right) = \\tfrac{2\\pi}{3}',
                '\\arctan 1 = \\tfrac{\\pi}{4}',
                '\\sin\\pi = 0 \\Rightarrow \\arcsin(\\sin\\pi) = \\arcsin 0 = 0',
              ],
              explain: {
                en: 'The last one is the trap: $\\pi$ is not in $\\left[-\\tfrac{\\pi}{2}, \\tfrac{\\pi}{2}\\right]$, so the round trip does not return it. It returns the angle in the allowed range with the same sine — which is 0.',
                id: 'Yang terakhir adalah jebakannya: $\\pi$ tidak berada di $\\left[-\\tfrac{\\pi}{2}, \\tfrac{\\pi}{2}\\right]$, jadi perjalanan bolak-baliknya tak mengembalikannya. Yang dikembalikan adalah sudut di dalam range yang diizinkan dengan sinus yang sama — yaitu 0.',
              },
            },
          ],
        },
      ],
      project: {
        id: 'fun-m5-s1-p',
        runtime: 'math',
        title: { en: 'Undoing a Function', id: 'Membalik Sebuah Fungsi' },
        brief: {
          en: 'Two inverses to build and evaluate, and one inverse trigonometric value that has to respect its range.',
          id: 'Dua invers untuk disusun dan dihitung, serta satu nilai invers trigonometri yang harus menghormati range-nya.',
        },
        requirements: [
          { en: 'Swap before you solve.', id: 'Tukar dulu sebelum menyelesaikan.' },
          { en: 'Give inverse trigonometric answers in radians.', id: 'Nyatakan jawaban invers trigonometri dalam radian.' },
        ],
        tasks: [
          {
            prompt: {
              en: 'For $f(x) = 5x - 2$, evaluate $f^{-1}(13)$ and $f^{-1}(-2)$.',
              id: 'Untuk $f(x) = 5x - 2$, hitung $f^{-1}(13)$ dan $f^{-1}(-2)$.',
            },
            blanks: [
              { label: 'f^{-1}(13) =', answer: 3 },
              { label: 'f^{-1}(-2) =', answer: 0 },
            ],
            solution: ['f^{-1}(x) = \\tfrac{x+2}{5}', 'f^{-1}(13) = 3, \\qquad f^{-1}(-2) = 0'],
          },
          {
            prompt: {
              en: 'For $g(x) = \\sqrt{x - 4}$, evaluate $g^{-1}(3)$, and give the smallest value $g^{-1}$ accepts.',
              id: 'Untuk $g(x) = \\sqrt{x - 4}$, hitung $g^{-1}(3)$, dan sebutkan nilai terkecil yang diterima $g^{-1}$.',
            },
            blanks: [
              { label: 'g^{-1}(x) =', formula: 'x^2+4', domain: [0, 6] },
              { label: 'g^{-1}(3) =', answer: 13 },
              { label: 'x_{\\min} =', answer: 0 },
            ],
            solution: {
              en: [
                'y = \\sqrt{x-4} \\Rightarrow x = \\sqrt{y-4} \\Rightarrow g^{-1}(x) = x^2 + 4',
                'g^{-1}(3) = 9 + 4 = 13',
                '\\text{range } g = [0,\\infty) \\Rightarrow \\text{domain } g^{-1} = [0,\\infty)',
              ],
              id: [
                'y = \\sqrt{x-4} \\Rightarrow x = \\sqrt{y-4} \\Rightarrow g^{-1}(x) = x^2 + 4',
                'g^{-1}(3) = 9 + 4 = 13',
                '\\text{daerah hasil } g = [0,\\infty) \\Rightarrow \\text{domain } g^{-1} = [0,\\infty)',
              ],
            },
          },
          {
            prompt: {
              en: 'Give $\\arccos(0)$ and $\\arctan(-1)$ in radians.',
              id: 'Sebutkan $\\arccos(0)$ dan $\\arctan(-1)$ dalam radian.',
            },
            blanks: [
              { label: '\\arccos 0 =', answer: Math.PI / 2 },
              { label: '\\arctan(-1) =', answer: -Math.PI / 4 },
            ],
            solution: {
              en: [
                '\\cos\\tfrac{\\pi}{2} = 0 \\text{ and } \\tfrac{\\pi}{2} \\in [0, \\pi]',
                '\\tan\\left(-\\tfrac{\\pi}{4}\\right) = -1 \\text{ and } -\\tfrac{\\pi}{4} \\in \\left(-\\tfrac{\\pi}{2}, \\tfrac{\\pi}{2}\\right)',
              ],
              id: [
                '\\cos\\tfrac{\\pi}{2} = 0 \\text{ dan } \\tfrac{\\pi}{2} \\in [0, \\pi]',
                '\\tan\\left(-\\tfrac{\\pi}{4}\\right) = -1 \\text{ dan } -\\tfrac{\\pi}{4} \\in \\left(-\\tfrac{\\pi}{2}, \\tfrac{\\pi}{2}\\right)',
              ],
            },
          },
        ],
        hints: [
          {
            en: 'In part 2 the domain of the inverse is the range of the original — and a square root is never negative.',
            id: 'Pada butir 2, domain inversnya adalah range fungsi aslinya — dan akar kuadrat tak pernah negatif.',
          },
          {
            en: 'Arctangent may return a negative angle; arccosine never does.',
            id: 'Arctangen boleh mengembalikan sudut negatif; arccosinus tak pernah.',
          },
        ],
        xp: 50,
      },
    },

    /* ------------------------------------------------------- 5.2 logarithms */
    {
      id: 'fun-m5-s2',
      title: { en: 'Logarithms', id: 'Logaritma' },
      summary: {
        en: 'The inverse of an exponential, the laws that follow from it, and solving equations with the variable in the exponent.',
        id: 'Invers dari fungsi eksponen, hukum-hukum yang mengikutinya, dan menyelesaikan persamaan yang variabelnya ada di pangkat.',
      },
      lessons: [
        {
          id: 'fun-m5-s2-l1',
          title: { en: 'A Logarithm Is an Exponent', id: 'Logaritma Adalah Sebuah Pangkat' },
          goal: {
            en: 'Move between exponential and logarithmic form, and read the graph.',
            id: 'Berpindah antara bentuk eksponen dan bentuk logaritma, serta membaca grafiknya.',
          },
          xp: 20,
          steps: [
            {
              kind: 'concept',
              id: 'c1',
              title: { en: 'The question it answers', id: 'Pertanyaan yang dijawabnya' },
              body: {
                en: '$\\log_a x$ is the answer to one question: **what power of $a$ gives $x$?**\n$$\\log_a x = y \\iff a^y = x$$\nThat equivalence is the definition, and reading it in both directions is most of the skill. $\\log_2 8 = 3$ because $2^3 = 8$. $\\log_{10} 100 = 2$ because $10^2 = 100$.\n\nTwo bases get shorthand: $\\ln x$ means $\\log_e x$, the **natural logarithm**, and a bare $\\log x$ usually means base 10.\n\nSince it is the inverse of $a^x$, its graph is that graph reflected in $y = x$. Everything swaps: **domain $(0, \\infty)$** — you cannot take the log of zero or of a negative, because no power of a positive base ever gets there — **range all of $R$**, and the **$y$-axis as a vertical asymptote**. It passes through $(1, 0)$, because $a^0 = 1$ for every base.',
                id: '$\\log_a x$ adalah jawaban atas satu pertanyaan: **pangkat berapa dari $a$ yang menghasilkan $x$?**\n$$\\log_a x = y \\iff a^y = x$$\nKesetaraan itulah definisinya, dan membacanya ke dua arah sudah sebagian besar keterampilannya. $\\log_2 8 = 3$ karena $2^3 = 8$. $\\log_{10} 100 = 2$ karena $10^2 = 100$.\n\nDua basis punya singkatan: $\\ln x$ berarti $\\log_e x$, **logaritma natural**, dan $\\log x$ tanpa keterangan biasanya berarti basis 10.\n\nKarena ia invers dari $a^x$, grafiknya adalah grafik itu yang dicerminkan terhadap $y = x$. Semuanya bertukar: **domain $(0, \\infty)$** — kamu tak bisa mengambil logaritma dari nol atau dari bilangan negatif, sebab tak ada pangkat dari basis positif yang pernah sampai ke sana — **range seluruh $R$**, dan **sumbu $y$ sebagai asimtot tegak**. Ia melalui $(1, 0)$, sebab $a^0 = 1$ untuk setiap basis.',
              },
              figure: {
                dim: 2,
                xSpan: [-5, 5],
                ySpan: [-5, 5],
                ticks: true,
                params: [{ name: 'a', min: 1.2, max: 4, step: 0.1, value: Math.E, label: 'a' }],
                items: [
                  { t: 'curve', f: 'a^x', color: 'a', label: 'aˣ' },
                  { t: 'curve', f: 'ln(x)/ln(a)', from: 0.002, color: 'b', label: 'logₐ x' },
                  { t: 'curve', f: 'x', color: 'muted', dashed: true, label: 'y = x' },
                  { t: 'dot', x: 0, y: 1, color: 'a', label: '(0, 1)' },
                  { t: 'dot', x: 1, y: 0, color: 'b', label: '(1, 0)' },
                ],
                caption: {
                  en: 'Move the base $a$. The same curve twice, folded across the diagonal, for every base. The horizontal asymptote of one is the vertical asymptote of the other, and the two marked points are each other reversed — always $(0,1)$ and $(1,0)$, since $a^0 = 1$ and $\\log_a 1 = 0$ no matter what $a$ is.',
                  id: 'Geser basis $a$. Kurva yang sama, dua kali, dilipat pada diagonalnya, untuk basis apa pun. Asimtot mendatar yang satu menjadi asimtot tegak yang lain, dan kedua titik yang ditandai adalah kebalikan satu sama lain — selalu $(0,1)$ dan $(1,0)$, sebab $a^0 = 1$ dan $\\log_a 1 = 0$ apa pun nilai $a$.',
                },
              },
            },
            {
              kind: 'fill',
              id: 'f1',
              math: true,
              prompt: {
                en: 'Rewrite $\\log_3 81 = 4$ in exponential form.',
                id: 'Tulis ulang $\\log_3 81 = 4$ dalam bentuk eksponen.',
              },
              template: '___^{4} = 81',
              blanks: ['3'],
              explain: {
                en: 'The base of the logarithm is the base of the power. The value of the logarithm is the exponent — that is the whole of the definition, read across.',
                id: 'Basis logaritmanya adalah basis pangkatnya. Nilai logaritmanya adalah pangkatnya — dan itulah seluruh definisinya, dibaca menyeberang.',
              },
              hint: {
                en: 'The definition $\\log_a x = y \\iff a^y = x$ tells you exactly which number in $\\log_3 81 = 4$ becomes the base of the power, and which becomes the exponent.',
                id: 'Definisi $\\log_a x = y \\iff a^y = x$ memberitahumu persis bilangan mana pada $\\log_3 81 = 4$ yang menjadi basis pangkatnya, dan mana yang menjadi pangkatnya.',
              },
            },
            {
              kind: 'quiz',
              id: 'q1',
              prompt: {
                en: 'What is the domain of $y = \\ln(x - 2)$?',
                id: 'Apa domain dari $y = \\ln(x - 2)$?',
              },
              options: [
                { en: '$x > 0$', id: '$x > 0$' },
                { en: '$x > 2$', id: '$x > 2$' },
                { en: '$x \\geq 2$', id: '$x \\geq 2$' },
                { en: 'Every real number', id: 'Semua bilangan real' },
              ],
              answer: 1,
              explain: {
                en: 'The inside must be strictly positive: $x - 2 > 0$. Not $\\geq$ — $\\ln 0$ is undefined, which is the vertical asymptote showing up as a domain restriction.',
                id: 'Bagian dalamnya harus positif tegas: $x - 2 > 0$. Bukan $\\geq$ — $\\ln 0$ tak terdefinisi, dan itulah asimtot tegaknya yang menampakkan diri sebagai pembatasan domain.',
              },
              hint: {
                en: 'A logarithm needs its argument to be strictly positive, never zero or negative. Set up that inequality for $x - 2$ and solve it.',
                id: 'Logaritma memerlukan argumennya positif tegas, tak pernah nol atau negatif. Susun pertidaksamaan itu untuk $x - 2$ dan selesaikan.',
              },
            },
            {
              kind: 'quiz',
              id: 'q2',
              prompt: {
                en: 'The graph of $y = \\log_2 x$ is shown below, with a point marked. What is the marked value?',
                id: 'Grafik $y = \\log_2 x$ ditunjukkan di bawah, dengan sebuah titik ditandai. Berapakah nilai yang ditandai?',
              },
              figure: {
                dim: 2,
                xSpan: [-2, 10],
                ySpan: [-3, 4],
                ticks: true,
                items: [
                  { t: 'curve', f: 'log2(x)', from: 0.05, color: 'a' },
                  { t: 'dot', x: 8, y: 3, color: 'result' },
                ],
              },
              options: [
                { en: '3', id: '3' },
                { en: '8', id: '8' },
                { en: '2', id: '2' },
                { en: '$1/8$', id: '$1/8$' },
              ],
              answer: 0,
              explain: {
                en: 'The marked point is $(8, \\log_2 8)$, and $2^3 = 8$, so the value read off the curve is $3$.',
                id: 'Titik yang ditandai adalah $(8, \\log_2 8)$, dan $2^3 = 8$, jadi nilai yang dibaca dari kurvanya adalah $3$.',
              },
              hint: {
                en: 'The marked point sits at $x = 8$, so its height is $\\log_2 8$ — ask what power of 2 gives 8.',
                id: 'Titik yang ditandai berada di $x = 8$, jadi tingginya adalah $\\log_2 8$ — tanyakan pangkat berapa dari 2 yang menghasilkan 8.',
              },
            },
            {
              kind: 'math',
              id: 'm1',
              prompt: {
                en: 'Evaluate each without a calculator.',
                id: 'Hitung masing-masing tanpa kalkulator.',
              },
              blanks: [
                { label: '\\log_2 32 =', answer: 5 },
                { label: '\\log_{10} 1000 =', answer: 3 },
                { label: '\\ln e^3 =', answer: 3 },
                { label: '\\log_3 \\tfrac{1}{9} =', answer: -2 },
              ],
              hints: [
                { en: 'Ask each time: what power of the base gives that number?', id: 'Tanyakan tiap kali: pangkat berapa dari basisnya yang menghasilkan bilangan itu?' },
                { en: 'A number below 1 needs a negative exponent.', id: 'Bilangan di bawah 1 memerlukan pangkat negatif.' },
              ],
              solution: {
                en: [
                  '2^5 = 32, \\qquad 10^3 = 1000',
                  '\\ln e^3 = 3 \\text{ because } \\ln \\text{ inverts } e^x',
                  '3^{-2} = \\tfrac{1}{9} \\Rightarrow \\log_3\\tfrac{1}{9} = -2',
                ],
                id: [
                  '2^5 = 32, \\qquad 10^3 = 1000',
                  '\\ln e^3 = 3 \\text{ karena } \\ln \\text{ membalik } e^x',
                  '3^{-2} = \\tfrac{1}{9} \\Rightarrow \\log_3\\tfrac{1}{9} = -2',
                ],
              },
              explain: {
                en: 'The last one is negative because $\\tfrac{1}{9}$ is below 1, and every logarithm is negative there. It is never undefined for small positive numbers — only for zero and below.',
                id: 'Yang terakhir negatif karena $\\tfrac{1}{9}$ berada di bawah 1, dan setiap logaritma bernilai negatif di sana. Ia tak pernah tak terdefinisi untuk bilangan positif yang kecil — hanya untuk nol dan yang di bawahnya.',
              },
            },
          ],
        },
        {
          id: 'fun-m5-s2-l2',
          title: { en: 'The Laws of Logarithms', id: 'Hukum Logaritma' },
          goal: {
            en: 'Split, combine and move a logarithm, and know which moves are not allowed.',
            id: 'Memecah, menggabungkan, dan memindahkan logaritma, serta mengetahui langkah mana yang tidak diperbolehkan.',
          },
          xp: 20,
          steps: [
            {
              kind: 'concept',
              id: 'c1',
              title: { en: 'Every exponent law, backward', id: 'Setiap hukum eksponen, dibalik' },
              body: {
                en: 'Because a logarithm **is** an exponent, each exponent law becomes a logarithm law:\n$$\\log_a(xy) = \\log_a x + \\log_a y$$\n$$\\log_a\\!\\left(\\frac{x}{y}\\right) = \\log_a x - \\log_a y$$\n$$\\log_a(x^r) = r\\log_a x$$\nThe first comes straight from $a^m a^n = a^{m+n}$: multiplying the numbers adds their exponents. That is the property logarithms were invented for — before calculators, they turned an afternoon of multiplication into an afternoon of addition.\n\nAnd the two that are always true: $\\log_a 1 = 0$ and $\\log_a a = 1$.\n\nWhat is **not** a law is worth as much space:\n$$\\log(x + y) \\neq \\log x + \\log y, \\qquad \\frac{\\log x}{\\log y} \\neq \\log\\frac{x}{y}, \\qquad (\\log x)^2 \\neq 2\\log x$$\nThe laws convert multiplication into addition. They say nothing at all about a sum inside.',
                id: 'Karena logaritma **adalah** sebuah pangkat, tiap hukum eksponen menjadi hukum logaritma:\n$$\\log_a(xy) = \\log_a x + \\log_a y$$\n$$\\log_a\\!\\left(\\frac{x}{y}\\right) = \\log_a x - \\log_a y$$\n$$\\log_a(x^r) = r\\log_a x$$\nYang pertama datang langsung dari $a^m a^n = a^{m+n}$: mengalikan bilangannya berarti menjumlahkan pangkatnya. Sifat itulah yang membuat logaritma diciptakan — sebelum ada kalkulator, ia mengubah satu sore penuh perkalian menjadi satu sore penuh penjumlahan.\n\nDan dua yang selalu benar: $\\log_a 1 = 0$ dan $\\log_a a = 1$.\n\nYang **bukan** hukum layak mendapat ruang yang sama:\n$$\\log(x + y) \\neq \\log x + \\log y, \\qquad \\frac{\\log x}{\\log y} \\neq \\log\\frac{x}{y}, \\qquad (\\log x)^2 \\neq 2\\log x$$\nHukum-hukumnya mengubah perkalian menjadi penjumlahan. Ia sama sekali tak berbicara tentang penjumlahan di dalamnya.',
              },
            },
            {
              kind: 'quiz',
              id: 'q1',
              prompt: {
                en: 'Which step is **wrong**?',
                id: 'Langkah manakah yang **salah**?',
              },
              options: [
                { en: '$\\log(6x) = \\log 6 + \\log x$', id: '$\\log(6x) = \\log 6 + \\log x$' },
                { en: '$\\log(x^3) = 3\\log x$', id: '$\\log(x^3) = 3\\log x$' },
                { en: '$\\log(x + 3) = \\log x + \\log 3$', id: '$\\log(x + 3) = \\log x + \\log 3$' },
                { en: '$\\log\\tfrac{x}{4} = \\log x - \\log 4$', id: '$\\log\\tfrac{x}{4} = \\log x - \\log 4$' },
              ],
              answer: 2,
              explain: {
                en: 'A sum inside a logarithm cannot be split at all. Test it: $\\log(1 + 9) = \\log 10 = 1$, but $\\log 1 + \\log 9 \\approx 0.95$. One counterexample settles it.',
                id: 'Penjumlahan di dalam logaritma sama sekali tak bisa dipecah. Ujilah: $\\log(1 + 9) = \\log 10 = 1$, sedangkan $\\log 1 + \\log 9 \\approx 0{,}95$. Satu contoh penyangkal sudah cukup.',
              },
              hint: {
                en: 'Three of the four options match a law from the concept step exactly — product, power, or quotient. The remaining one involves an operation the laws never mention doing anything special with.',
                id: 'Tiga dari empat pilihan cocok persis dengan salah satu hukum pada konsep sebelumnya — hasil kali, pangkat, atau hasil bagi. Yang tersisa melibatkan operasi yang tak pernah disebut hukumnya melakukan apa pun yang istimewa.',
              },
            },
            {
              kind: 'quiz',
              id: 'q2',
              prompt: {
                en: 'The solid curve below is $y = \\ln(2x)$; the dashed one is $y = \\ln x$. What does the picture show?',
                id: 'Kurva penuh di bawah adalah $y = \\ln(2x)$; yang putus-putus $y = \\ln x$. Apa yang ditunjukkan gambarnya?',
              },
              figure: {
                dim: 2,
                xSpan: [0.1, 6],
                ySpan: [-3, 3],
                ticks: true,
                items: [
                  { t: 'curve', f: 'ln(x)', from: 0.05, color: 'muted', dashed: true, label: 'ln x' },
                  { t: 'curve', f: 'ln(2*x)', from: 0.02, color: 'a', label: 'ln(2x)' },
                ],
              },
              options: [
                { en: '$\\ln(2x)$ is $\\ln x$ shifted straight up by $\\ln 2$', id: '$\\ln(2x)$ adalah $\\ln x$ yang digeser lurus ke atas sejauh $\\ln 2$' },
                { en: '$\\ln(2x)$ is $\\ln x$ shifted right by 2', id: '$\\ln(2x)$ adalah $\\ln x$ yang digeser ke kanan sejauh 2' },
                { en: '$\\ln(2x)$ is $\\ln x$ stretched vertically by 2', id: '$\\ln(2x)$ adalah $\\ln x$ yang diregangkan tegak 2 kali' },
                { en: 'They are unrelated curves', id: 'Keduanya kurva yang tak berkaitan' },
              ],
              answer: 0,
              explain: {
                en: 'By the product law, $\\ln(2x) = \\ln 2 + \\ln x$ — a constant added **outside** the function, which Module 2 taught is a vertical shift, here by $\\ln 2 \\approx 0.69$.',
                id: 'Menurut hukum hasil kali, $\\ln(2x) = \\ln 2 + \\ln x$ — konstanta yang ditambahkan **di luar** fungsi, dan Modul 2 mengajarkan itu adalah pergeseran tegak, di sini sejauh $\\ln 2 \\approx 0{,}69$.',
              },
              hint: {
                en: 'Use the product law to split $\\ln(2x)$ into two pieces — one of them is just a plain number added outside $\\ln x$. Where does Module 2 say an outside addition moves a graph?',
                id: 'Pakai hukum hasil kali untuk memecah $\\ln(2x)$ menjadi dua bagian — salah satunya cuma bilangan biasa yang ditambahkan di luar $\\ln x$. Di mana Modul 2 mengatakan penambahan di luar memindahkan grafik?',
              },
            },
            {
              kind: 'fill',
              id: 'f1',
              math: true,
              prompt: {
                en: 'Combine into one logarithm.',
                id: 'Gabungkan menjadi satu logaritma.',
              },
              template: { en: '2\\log x + \\log y = \\log(x^2 y), \\quad \\text{exponent on } x = ___', id: '2\\log x + \\log y = \\log(x^2 y), \\quad \\text{pangkat dari } x = ___' },
              blanks: ['2'],
              explain: {
                en: 'The coefficient goes up as a power, then the sum becomes a product. Both laws, used in the direction that packs things together.',
                id: 'Koefisiennya naik menjadi pangkat, lalu penjumlahannya menjadi perkalian. Kedua hukumnya, dipakai ke arah yang memadatkan.',
              },
              hint: {
                en: 'The power law works in reverse too: a coefficient in front of a logarithm can become an exponent inside it. Which term in $2\\log x$ has the coefficient?',
                id: 'Hukum pangkat juga berlaku terbalik: koefisien di depan logaritma bisa menjadi pangkat di dalamnya. Suku mana pada $2\\log x$ yang punya koefisien itu?',
              },
            },
            {
              kind: 'math',
              id: 'm1',
              prompt: {
                en: 'Use the laws to evaluate each.',
                id: 'Pakai hukumnya untuk menghitung masing-masing.',
              },
              blanks: [
                { label: '\\log_2 8 + \\log_2 4 =', answer: 5 },
                { label: '\\log_2 \\tfrac{32}{4} =', answer: 3 },
                { label: '\\log_5 25^3 =', answer: 6 },
                { label: '\\ln 1 =', answer: 0 },
              ],
              hints: [
                { en: 'The first is $\\log_2(8 \\cdot 4) = \\log_2 32$.', id: 'Yang pertama adalah $\\log_2(8 \\cdot 4) = \\log_2 32$.' },
                { en: '$\\log_5 25^3 = 3\\log_5 25 = 3 \\cdot 2$.', id: '$\\log_5 25^3 = 3\\log_5 25 = 3 \\cdot 2$.' },
              ],
              solution: [
                '\\log_2 8 + \\log_2 4 = \\log_2 32 = 5',
                '\\log_2\\tfrac{32}{4} = \\log_2 8 = 3',
                '\\log_5 25^3 = 3\\log_5 25 = 6',
                '\\ln 1 = 0',
              ],
              explain: {
                en: 'Each one could have been done the long way, but each law turned it into something you already knew. That is what the laws are for.',
                id: 'Masing-masing bisa saja dikerjakan dengan jalan panjang, tetapi tiap hukumnya mengubahnya menjadi sesuatu yang sudah kamu ketahui. Untuk itulah hukum-hukum itu ada.',
              },
            },
          ],
        },
        {
          id: 'fun-m5-s2-l3',
          title: { en: 'Solving Equations', id: 'Menyelesaikan Persamaan' },
          goal: {
            en: 'Solve for a variable in an exponent, and change the base of a logarithm.',
            id: 'Menyelesaikan variabel yang berada di pangkat, dan mengubah basis logaritma.',
          },
          xp: 20,
          steps: [
            {
              kind: 'concept',
              id: 'c1',
              title: { en: 'Take the log of both sides', id: 'Ambil logaritma kedua ruas' },
              body: {
                en: 'When the unknown is in the exponent, a logarithm brings it down — that is the whole method.\n$$3^x = 20 \\ \\to \\ \\ln 3^x = \\ln 20 \\ \\to \\ x\\ln 3 = \\ln 20 \\ \\to \\ x = \\frac{\\ln 20}{\\ln 3} \\approx 2.73$$\nThe third law is what does the work: $\\ln 3^x = x\\ln 3$ turns an exponent into a coefficient, and a coefficient can be divided away.\n\nThat last line is also the **change of base** formula:\n$$\\log_a x = \\frac{\\ln x}{\\ln a}$$\nwhich is how a calculator with only $\\ln$ and $\\log$ on it computes a logarithm to any base at all.\n\nThe other direction — the unknown inside a logarithm — is undone by exponentiating:\n$$\\log_2(x - 1) = 3 \\ \\to \\ x - 1 = 2^3 \\ \\to \\ x = 9$$\nCheck it in the original. A solution that makes any logarithm take a non-positive argument has to be thrown out, and that check is not optional.',
                id: 'Ketika yang dicari berada di pangkat, logaritma menurunkannya — dan itulah seluruh metodenya.\n$$3^x = 20 \\ \\to \\ \\ln 3^x = \\ln 20 \\ \\to \\ x\\ln 3 = \\ln 20 \\ \\to \\ x = \\frac{\\ln 20}{\\ln 3} \\approx 2{,}73$$\nHukum ketiga yang mengerjakannya: $\\ln 3^x = x\\ln 3$ mengubah pangkat menjadi koefisien, dan koefisien bisa dibagi habis.\n\nBaris terakhir itu sekaligus rumus **perubahan basis**:\n$$\\log_a x = \\frac{\\ln x}{\\ln a}$$\ndan dengan itulah kalkulator yang hanya punya $\\ln$ dan $\\log$ menghitung logaritma dengan basis apa pun.\n\nArah sebaliknya — yang dicari berada di dalam logaritma — dibatalkan dengan memangkatkan:\n$$\\log_2(x - 1) = 3 \\ \\to \\ x - 1 = 2^3 \\ \\to \\ x = 9$$\nPeriksa kembali pada persamaan asalnya. Penyelesaian yang membuat suatu logaritma menerima argumen tak positif harus dibuang, dan pemeriksaan itu bukan pilihan.',
              },
            },
            {
              kind: 'order',
              id: 'o1',
              math: true,
              prompt: {
                en: 'Order the working that solves $5 \\cdot 2^x = 160$.',
                id: 'Susun langkah yang menyelesaikan $5 \\cdot 2^x = 160$.',
              },
              lines: [
                '2^x = 32',
                '\\ln 2^x = \\ln 32',
                'x\\ln 2 = \\ln 32',
                'x = \\tfrac{\\ln 32}{\\ln 2} = 5',
              ],
              explain: {
                en: 'Isolate the power before you take any logarithm. Taking $\\ln$ of $5 \\cdot 2^x$ first is legal but gives you an extra term to carry for no reason.',
                id: 'Pisahkan bentuk pangkatnya sebelum mengambil logaritma apa pun. Mengambil $\\ln$ dari $5 \\cdot 2^x$ lebih dulu memang sah tetapi memberi satu suku tambahan yang harus dibawa tanpa alasan.',
              },
              hint: {
                en: 'One of these lines gets $2^x$ alone on one side by dividing away the 5 — that has to happen before a logarithm is taken of anything.',
                id: 'Salah satu baris ini membuat $2^x$ sendirian di satu ruas dengan membagi habis angka 5-nya — itu harus terjadi sebelum logaritma diambil dari apa pun.',
              },
            },
            {
              kind: 'quiz',
              id: 'q1',
              prompt: {
                en: 'Solving $\\log_2 x + \\log_2 (x - 2) = 3$ gives $x = 4$ and $x = -2$. Which are solutions?',
                id: 'Menyelesaikan $\\log_2 x + \\log_2 (x - 2) = 3$ memberi $x = 4$ dan $x = -2$. Manakah yang merupakan penyelesaian?',
              },
              options: [
                { en: 'Both', id: 'Keduanya' },
                { en: 'Only $x = 4$', id: 'Hanya $x = 4$' },
                { en: 'Only $x = -2$', id: 'Hanya $x = -2$' },
                { en: 'Neither', id: 'Tidak keduanya' },
              ],
              answer: 1,
              explain: {
                en: '$x = -2$ would need $\\log_2(-2)$, which does not exist. Combining the logarithms into one hid the domain condition, and it has to be put back by checking. Such an answer is called extraneous.',
                id: '$x = -2$ akan memerlukan $\\log_2(-2)$, yang tak ada. Menggabungkan kedua logaritmanya menjadi satu menyembunyikan syarat domainnya, dan syarat itu harus dikembalikan lewat pemeriksaan. Jawaban semacam itu disebut penyelesaian palsu.',
              },
              hint: {
                en: 'Substitute each candidate back into the original equation, term by term, and check whether every logarithm in it actually has a positive argument.',
                id: 'Substitusikan tiap calon kembali ke persamaan aslinya, suku demi suku, dan periksa apakah setiap logaritma di dalamnya sungguh punya argumen yang positif.',
              },
            },
            {
              kind: 'quiz',
              id: 'q2',
              prompt: {
                en: 'The graphs of $y = 3^x$ and $y = 20$ are shown below. Between which two whole numbers does the solution to $3^x = 20$ lie?',
                id: 'Grafik $y = 3^x$ dan $y = 20$ ditunjukkan di bawah. Di antara dua bilangan bulat manakah penyelesaian $3^x = 20$ berada?',
              },
              figure: {
                dim: 2,
                xSpan: [0, 4],
                ySpan: [0, 30],
                ticks: true,
                items: [
                  { t: 'curve', f: '3^x', color: 'a' },
                  { t: 'hline', y: 20, color: 'b', dashed: true },
                ],
              },
              options: [
                { en: 'Between 2 and 3', id: 'Antara 2 dan 3' },
                { en: 'Between 1 and 2', id: 'Antara 1 dan 2' },
                { en: 'Between 3 and 4', id: 'Antara 3 dan 4' },
                { en: 'Between 0 and 1', id: 'Antara 0 dan 1' },
              ],
              answer: 0,
              explain: {
                en: '$3^2 = 9$ and $3^3 = 27$, and 20 sits between them, so the curve crosses the dashed line somewhere between $x = 2$ and $x = 3$ — matching the worked answer $x \\approx 2.73$ from earlier.',
                id: '$3^2 = 9$ dan $3^3 = 27$, dan 20 berada di antara keduanya, jadi kurvanya memotong garis putus-putus di suatu tempat antara $x = 2$ dan $x = 3$ — sesuai jawaban yang dikerjakan sebelumnya, $x \\approx 2{,}73$.',
              },
              hint: {
                en: 'Compute $3^x$ at a few whole numbers near where you expect the curve to cross the dashed line at $y = 20$, and see which two consecutive results straddle 20.',
                id: 'Hitung $3^x$ pada beberapa bilangan bulat di sekitar tempat kurvanya diperkirakan memotong garis putus-putus di $y = 20$, dan lihat dua hasil berurutan mana yang mengapit 20.',
              },
            },
            {
              kind: 'math',
              id: 'm1',
              prompt: {
                en: 'Solve each. Two decimal places where it is not exact.',
                id: 'Selesaikan masing-masing. Dua desimal bila tidak eksak.',
              },
              blanks: [
                { label: '3^x = 20 \\Rightarrow x =', answer: Math.log(20) / Math.log(3) },
                { label: '\\log_2(x - 1) = 3 \\Rightarrow x =', answer: 9 },
                { label: '\\log_5 40 =', answer: Math.log(40) / Math.log(5) },
              ],
              hints: [
                { en: 'You may type `ln(20)/ln(3)` straight into the box.', id: 'Kamu boleh mengetik `ln(20)/ln(3)` langsung ke kotaknya.' },
                { en: 'For the second, exponentiate both sides with base 2.', id: 'Untuk yang kedua, pangkatkan kedua ruas dengan basis 2.' },
              ],
              solution: {
                en: [
                  'x = \\tfrac{\\ln 20}{\\ln 3} \\approx 2.73',
                  'x - 1 = 2^3 = 8 \\Rightarrow x = 9',
                  '\\log_5 40 = \\tfrac{\\ln 40}{\\ln 5} \\approx 2.29',
                ],
                id: [
                  'x = \\tfrac{\\ln 20}{\\ln 3} \\approx 2{,}73',
                  'x - 1 = 2^3 = 8 \\Rightarrow x = 9',
                  '\\log_5 40 = \\tfrac{\\ln 40}{\\ln 5} \\approx 2{,}29',
                ],
              },
              explain: {
                en: 'A quick sanity check on the last: $5^2 = 25$ and $5^3 = 125$, so $\\log_5 40$ has to sit between 2 and 3 — and nearer 2, because 40 is much nearer 25.',
                id: 'Pemeriksaan cepat untuk yang terakhir: $5^2 = 25$ dan $5^3 = 125$, jadi $\\log_5 40$ pasti berada antara 2 dan 3 — dan lebih dekat ke 2, sebab 40 jauh lebih dekat ke 25.',
              },
            },
          ],
        },
      ],
      project: {
        id: 'fun-m5-s2-p',
        runtime: 'math',
        title: { en: 'Bringing the Exponent Down', id: 'Menurunkan Pangkatnya' },
        brief: {
          en: 'Three equations: one exponential, one logarithmic, and one from the growth model of Module 4.',
          id: 'Tiga persamaan: satu eksponen, satu logaritma, dan satu dari model pertumbuhan Modul 4.',
        },
        requirements: [
          { en: 'Isolate the power before taking a logarithm.', id: 'Pisahkan bentuk pangkatnya sebelum mengambil logaritma.' },
          { en: 'Check a logarithmic solution against the original equation.', id: 'Periksa penyelesaian logaritma terhadap persamaan aslinya.' },
        ],
        tasks: [
          {
            prompt: {
              en: 'Solve $4 \\cdot 3^x = 108$.',
              id: 'Selesaikan $4 \\cdot 3^x = 108$.',
            },
            blanks: [{ label: 'x =', answer: 3 }],
            solution: ['3^x = 27 \\Rightarrow x = 3'],
          },
          {
            prompt: {
              en: 'Solve $\\ln(2x + 1) = 2$.',
              id: 'Selesaikan $\\ln(2x + 1) = 2$.',
            },
            blanks: [{ label: 'x =', answer: (Math.exp(2) - 1) / 2 }],
            solution: {
              en: ['2x + 1 = e^2 \\Rightarrow x = \\tfrac{e^2 - 1}{2} \\approx 3.19'],
              id: ['2x + 1 = e^2 \\Rightarrow x = \\tfrac{e^2 - 1}{2} \\approx 3{,}19'],
            },
          },
          {
            prompt: {
              en: 'A population $P = 5000(1.04)^t$ reaches 10000 in how many years?',
              id: 'Populasi $P = 5000(1{,}04)^t$ mencapai 10000 dalam berapa tahun?',
            },
            blanks: [{ label: 't =', answer: Math.log(2) / Math.log(1.04) }],
            solution: {
              en: [
                '(1.04)^t = 2',
                't = \\tfrac{\\ln 2}{\\ln 1.04} \\approx 17.67 \\text{ years}',
              ],
              id: [
                '(1{,}04)^t = 2',
                't = \\tfrac{\\ln 2}{\\ln 1{,}04} \\approx 17{,}67 \\text{ tahun}',
              ],
            },
          },
        ],
        hints: [
          {
            en: 'In part 3 the starting size cancels: doubling is $1.04^t = 2$ whatever the population began at.',
            id: 'Pada butir 3 jumlah awalnya saling menghapus: penggandaan berarti $1{,}04^t = 2$ berapa pun populasi awalnya.',
          },
          {
            en: 'You may type `ln(2)/ln(1.04)` — the box works it out.',
            id: 'Kamu boleh mengetik `ln(2)/ln(1.04)` — kotaknya yang menghitung.',
          },
        ],
        xp: 50,
      },
    },
  ],
}
