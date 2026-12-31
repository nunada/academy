import type { Module } from '../types'

/** Module 3 — the point of a *relational* database: rows in one table that
 *  point at rows in another. */

/** Three tables with two deliberate gaps: class X-C has no students, and Eka
 *  has neither a class nor a score. Those two rows are what make the
 *  difference between JOIN and LEFT JOIN visible instead of academic. */
const SCHEMA = {
  en:
    `CREATE TABLE class (\n` +
    `  id      INTEGER PRIMARY KEY,\n` +
    `  name    TEXT NOT NULL,\n` +
    `  teacher TEXT NOT NULL\n` +
    `);\n\n` +
    `CREATE TABLE student (\n` +
    `  id       INTEGER PRIMARY KEY,\n` +
    `  name     TEXT NOT NULL,\n` +
    `  class_id INTEGER REFERENCES class(id)   -- NULL = not yet placed\n` +
    `);\n\n` +
    `CREATE TABLE grade (\n` +
    `  id         INTEGER PRIMARY KEY,\n` +
    `  student_id INTEGER NOT NULL REFERENCES student(id),\n` +
    `  subject    TEXT    NOT NULL,\n` +
    `  score      INTEGER NOT NULL\n` +
    `);\n\n` +
    `INSERT INTO class VALUES\n` +
    `  (1, 'X-A', 'Bu Ratna'),\n` +
    `  (2, 'X-B', 'Pak Anwar'),\n` +
    `  (3, 'X-C', 'Bu Sinta');\n\n` +
    `INSERT INTO student VALUES\n` +
    `  (1, 'Adi',    1),\n` +
    `  (2, 'Bela',   1),\n` +
    `  (3, 'Candra', 2),\n` +
    `  (4, 'Dina',   2),\n` +
    `  (5, 'Eka',    NULL);\n\n` +
    `INSERT INTO grade VALUES\n` +
    `  (1, 1, 'Mathematics', 88),\n` +
    `  (2, 1, 'Biology',     75),\n` +
    `  (3, 2, 'Mathematics', 92),\n` +
    `  (4, 3, 'Mathematics', 64),\n` +
    `  (5, 3, 'Biology',     81),\n` +
    `  (6, 4, 'Mathematics', 79),\n` +
    `  (7, 4, 'Biology',     95),\n` +
    `  (8, 2, 'Biology',     70);`,
  id:
    `CREATE TABLE kelas (\n` +
    `  id   INTEGER PRIMARY KEY,\n` +
    `  nama TEXT NOT NULL,\n` +
    `  guru TEXT NOT NULL\n` +
    `);\n\n` +
    `CREATE TABLE siswa (\n` +
    `  id       INTEGER PRIMARY KEY,\n` +
    `  nama     TEXT NOT NULL,\n` +
    `  kelas_id INTEGER REFERENCES kelas(id)   -- NULL = belum ditempatkan\n` +
    `);\n\n` +
    `CREATE TABLE nilai (\n` +
    `  id       INTEGER PRIMARY KEY,\n` +
    `  siswa_id INTEGER NOT NULL REFERENCES siswa(id),\n` +
    `  mapel    TEXT    NOT NULL,\n` +
    `  skor     INTEGER NOT NULL\n` +
    `);\n\n` +
    `INSERT INTO kelas VALUES\n` +
    `  (1, 'X-A', 'Bu Ratna'),\n` +
    `  (2, 'X-B', 'Pak Anwar'),\n` +
    `  (3, 'X-C', 'Bu Sinta');\n\n` +
    `INSERT INTO siswa VALUES\n` +
    `  (1, 'Adi',    1),\n` +
    `  (2, 'Bela',   1),\n` +
    `  (3, 'Candra', 2),\n` +
    `  (4, 'Dina',   2),\n` +
    `  (5, 'Eka',    NULL);\n\n` +
    `INSERT INTO nilai VALUES\n` +
    `  (1, 1, 'Matematika', 88),\n` +
    `  (2, 1, 'Biologi',    75),\n` +
    `  (3, 2, 'Matematika', 92),\n` +
    `  (4, 3, 'Matematika', 64),\n` +
    `  (5, 3, 'Biologi',    81),\n` +
    `  (6, 4, 'Matematika', 79),\n` +
    `  (7, 4, 'Biologi',    95),\n` +
    `  (8, 2, 'Biologi',    70);`,
}

export const module3: Module = {
  id: 'sql-m3',
  title: { en: 'More Than One Table', id: 'Lebih dari Satu Tabel' },
  summary: {
    en: 'Follow the key from one table to another — and decide what to do about the rows with no match.',
    id: 'Mengikuti kunci dari satu tabel ke tabel lain — dan memutuskan apa yang dilakukan pada baris yang tak berpasangan.',
  },
  submodules: [
    {
      id: 'sql-m3-s1',
      title: { en: 'Joining', id: 'Menggabungkan' },
      summary: {
        en: 'Keys, JOIN … ON, and queries that reach across three tables.',
        id: 'Kunci, JOIN … ON, dan kueri yang menjangkau tiga tabel.',
      },
      lessons: [
        {
          id: 'sql-m3-s1-l1',
          title: { en: 'Following a key', id: 'Mengikuti sebuah kunci' },
          goal: { en: 'Combine two tables into one result.', id: 'Menggabungkan dua tabel menjadi satu hasil.' },
          xp: 20,
          steps: [
            {
              kind: 'concept',
              id: 'c1',
              title: { en: 'Why the data is split up', id: 'Mengapa datanya dipecah' },
              body: {
                en: 'You could store the teacher\'s name on every student row. Then a teacher who changes school means editing thirty rows, and missing one leaves the database saying two different things at once. So the class lives in its own table, once, and each student keeps only a **foreign key**: `class_id`, the `id` of its class.',
                id: 'Kamu bisa saja menyimpan nama gurunya di tiap baris siswa. Lalu seorang guru yang pindah sekolah berarti menyunting tiga puluh baris, dan satu yang terlewat membuat database-nya mengatakan dua hal berbeda sekaligus. Maka kelasnya hidup di tabelnya sendiri, sekali, dan tiap siswa hanya menyimpan sebuah **kunci asing**: `kelas_id`, yaitu `id` kelasnya.',
              },
              code: {
                en: 'class:    id=1, name=X-A, teacher=Bu Ratna\nstudent:  id=1, name=Adi, class_id=1   -- points to class 1',
                id: 'kelas:  id=1, nama=X-A, guru=Bu Ratna\nsiswa:  id=1, nama=Adi,  kelas_id=1   -- menunjuk ke kelas 1',
              },
            },
            {
              kind: 'concept',
              id: 'c2',
              title: { en: 'JOIN … ON puts them back together', id: 'JOIN … ON menyatukannya kembali' },
              body: {
                en: '`JOIN` names the second table and `ON` says how a row in one lines up with a row in the other. The result has the columns of both. Rows with no partner on either side are simply not there — that is what makes it an **inner** join.',
                id: '`JOIN` menyebut tabel keduanya dan `ON` menyatakan bagaimana satu baris di sini berpasangan dengan satu baris di sana. Hasilnya memuat kolom dari keduanya. Baris yang tak punya pasangan di salah satu sisi sekadar tidak ada — itulah yang membuatnya join **dalam**.',
              },
              figure: {
                labelsId: { name: 'nama', 'class_id': 'kelas_id', class: 'kelas' },
                dim: 2,
                axes: false,
                xSpan: [0, 15],
                ySpan: [0, 8],
                height: 240,
                items: [
                  { t: 'poly', pts: [[0, 6.4], [3.5, 6.4], [3.5, 7.6], [0, 7.6]], color: 'muted', label: 'name' },
                  { t: 'poly', pts: [[3.5, 6.4], [6, 6.4], [6, 7.6], [3.5, 7.6]], color: 'muted', label: 'class_id' },
                  { t: 'poly', pts: [[0, 3.6], [3.5, 3.6], [3.5, 5.6], [0, 5.6]], color: 'a', label: 'Adi' },
                  { t: 'poly', pts: [[3.5, 3.6], [6, 3.6], [6, 5.6], [3.5, 5.6]], color: 'a', label: '1' },
                  { t: 'poly', pts: [[0, 1.0], [3.5, 1.0], [3.5, 3.0], [0, 3.0]], color: 'b', label: 'Candra' },
                  { t: 'poly', pts: [[3.5, 1.0], [6, 1.0], [6, 3.0], [3.5, 3.0]], color: 'b', label: '2' },
                  { t: 'poly', pts: [[9, 6.4], [11, 6.4], [11, 7.6], [9, 7.6]], color: 'muted', label: 'id' },
                  { t: 'poly', pts: [[11, 6.4], [14.5, 6.4], [14.5, 7.6], [11, 7.6]], color: 'muted', label: 'class' },
                  { t: 'poly', pts: [[9, 3.6], [11, 3.6], [11, 5.6], [9, 5.6]], color: 'a', label: '1' },
                  { t: 'poly', pts: [[11, 3.6], [14.5, 3.6], [14.5, 5.6], [11, 5.6]], color: 'a', label: 'X-A' },
                  { t: 'poly', pts: [[9, 1.0], [11, 1.0], [11, 3.0], [9, 3.0]], color: 'b', label: '2' },
                  { t: 'poly', pts: [[11, 1.0], [14.5, 1.0], [14.5, 3.0], [11, 3.0]], color: 'b', label: 'X-B' },
                  { t: 'seg', from: [6, 4.6], to: [9, 4.6], color: 'a' },
                  { t: 'seg', from: [6, 2.0], to: [9, 2.0], color: 'b' },
                ],
                caption: {
                  en: 'ON lines up a value in one table\'s key column with the matching value in the other\'s — here, `class_id` on the left with `id` on the right.',
                  id: 'ON menjajarkan sebuah nilai di kolom kunci tabel yang satu dengan nilai yang cocok di tabel lainnya — di sini, `kelas_id` di kiri dengan `id` di kanan.',
                },
              },
              code: {
                en:
                  'SELECT student.name, class.name, class.teacher\n' +
                  'FROM student\n' +
                  'JOIN class ON class.id = student.class_id;',
                id:
                  'SELECT siswa.nama, kelas.nama, kelas.guru\n' +
                  'FROM siswa\n' +
                  'JOIN kelas ON kelas.id = siswa.kelas_id;',
              },
              output: {
                en:
                  'name    name  teacher\n' +
                  'Adi     X-A   Bu Ratna\n' +
                  'Bela    X-A   Bu Ratna\n' +
                  'Candra  X-B   Pak Anwar\n' +
                  'Dina    X-B   Pak Anwar',
                id:
                  'nama    nama  guru\n' +
                  'Adi     X-A   Bu Ratna\n' +
                  'Bela    X-A   Bu Ratna\n' +
                  'Candra  X-B   Pak Anwar\n' +
                  'Dina    X-B   Pak Anwar',
              },
            },
            {
              kind: 'concept',
              id: 'c3',
              title: { en: 'Aliases, and saying which name you mean', id: 'Alias, dan menyatakan nama yang mana' },
              body: {
                en: 'Both tables have a column called `name`, so a bare `name` is ambiguous. Write `student.name`, or give the table a short alias — `FROM student s` — and write `s.name`. Aliases are not decoration: past two tables, a query without them becomes very hard to read.',
                id: 'Kedua tabel punya kolom bernama `nama`, jadi `nama` polos itu ambigu. Tulis `siswa.nama`, atau beri tabelnya alias pendek — `FROM siswa s` — lalu tulis `s.nama`. Alias bukan hiasan: lewat dua tabel, kueri tanpa alias jadi sangat sulit dibaca.',
              },
              code: {
                en:
                  'SELECT s.name AS student, c.name AS class\n' +
                  'FROM student s\n' +
                  'JOIN class c ON c.id = s.class_id;',
                id:
                  'SELECT s.nama AS siswa, k.nama AS kelas\n' +
                  'FROM siswa s\n' +
                  'JOIN kelas k ON k.id = s.kelas_id;',
              },
            },
            {
              kind: 'quiz',
              id: 'q1',
              prompt: {
                en: 'There are 5 students, but one of them has no class. How many rows does the inner join return?',
                id: 'Ada 5 siswa, tapi salah satunya belum punya kelas. Berapa baris yang dikembalikan join dalam itu?',
              },
              code: {
                en: 'SELECT s.name FROM student s JOIN class c ON c.id = s.class_id;',
                id: 'SELECT s.nama FROM siswa s JOIN kelas k ON k.id = s.kelas_id;',
              },
              options: [
                { en: '4 — the student with no class drops out', id: '4 — siswa tanpa kelas itu gugur' },
                { en: '5 — every student is listed', id: '5 — tiap siswa terdaftar' },
                { en: '15 — every student against every class', id: '15 — tiap siswa dipasangkan tiap kelas' },
                { en: '3 — one row per class', id: '3 — satu baris per kelas' },
              ],
              answer: 0,
              explain: {
                en: 'An inner join keeps only rows that matched. Silently losing a row this way is one of the most common bugs in SQL.',
                id: 'Join dalam hanya menyimpan baris yang berpasangan. Kehilangan baris diam-diam seperti ini salah satu kutu paling umum di SQL.',
              },
              hint: {
                en: 'An inner join only keeps rows where both sides found a match — think about what happens to the row for the student with no class_id to match against.',
                id: 'Join dalam hanya menyimpan baris yang kedua sisinya menemukan pasangan — pikirkan apa yang terjadi pada baris siswa yang tak punya kelas_id untuk dipasangkan.',
              },
            },
            {
              kind: 'fill',
              id: 'f1',
              prompt: {
                en: 'Complete the join between the two tables.',
                id: 'Lengkapi penggabungan antara kedua tabel.',
              },
              template: {
                en: 'SELECT s.name, c.teacher FROM student s ___ class c ___ c.id = s.class_id;',
                id: 'SELECT s.nama, k.guru FROM siswa s ___ kelas k ___ k.id = s.kelas_id;',
              },
              blanks: ['JOIN', 'ON'],
              explain: {
                en: 'JOIN names the other table; ON gives the rule that pairs the rows.',
                id: 'JOIN menyebut tabel satunya; ON memberi aturan yang memasangkan barisnya.',
              },
              hint: {
                en: 'One keyword names the table you are bringing in, and a different one states the rule that pairs up its rows with the first table\'s.',
                id: 'Satu kata kunci menyebut tabel yang kamu tambahkan, dan kata kunci lain menyatakan aturan yang memasangkan barisnya dengan tabel pertama.',
              },
            },
            {
              kind: 'sql',
              id: 's1',
              schema: SCHEMA,
              prompt: {
                en: 'Return `student` (the student\'s name) and `class` (their class name) for every student who has a class, sorted by student name.',
                id: 'Kembalikan `siswa` (nama siswanya) dan `kelas` (nama kelasnya) untuk tiap siswa yang punya kelas, urut nama siswa.',
              },
              starter: { en: 'SELECT name AS student FROM student ORDER BY name;\n', id: 'SELECT nama AS siswa FROM siswa ORDER BY nama;\n' },
              tests: {
                en: [
                  {
                    name: { en: 'Two columns, student and class', id: 'Dua kolom, siswa dan kelas' },
                    expectColumns: ['student', 'class'],
                  },
                  {
                    name: { en: 'Four placed students, in order', id: 'Empat siswa yang ditempatkan, dalam urutan' },
                    ordered: true,
                    expectRows: [
                      ['Adi', 'X-A'],
                      ['Bela', 'X-A'],
                      ['Candra', 'X-B'],
                      ['Dina', 'X-B'],
                    ],
                  },
                  {
                    name: { en: 'Moving a student moves the class name', id: 'Memindah siswa ikut memindah nama kelasnya' },
                    setup: "UPDATE student SET class_id = 3 WHERE name = 'Bela';",
                    ordered: true,
                    expectRows: [
                      ['Adi', 'X-A'],
                      ['Bela', 'X-C'],
                      ['Candra', 'X-B'],
                      ['Dina', 'X-B'],
                    ],
                  },
                  {
                    name: { en: 'A newly placed student appears', id: 'Siswa yang baru ditempatkan ikut muncul' },
                    setup: "UPDATE student SET class_id = 2 WHERE name = 'Eka';",
                    ordered: true,
                    expectRows: [
                      ['Adi', 'X-A'],
                      ['Bela', 'X-A'],
                      ['Candra', 'X-B'],
                      ['Dina', 'X-B'],
                      ['Eka', 'X-B'],
                    ],
                  },
                ],
                id: [
                  {
                    name: { en: 'Two columns, siswa and kelas', id: 'Dua kolom, siswa dan kelas' },
                    expectColumns: ['siswa', 'kelas'],
                  },
                  {
                    name: { en: 'Four placed students, in order', id: 'Empat siswa yang ditempatkan, dalam urutan' },
                    ordered: true,
                    expectRows: [
                      ['Adi', 'X-A'],
                      ['Bela', 'X-A'],
                      ['Candra', 'X-B'],
                      ['Dina', 'X-B'],
                    ],
                  },
                  {
                    name: { en: 'Moving a student moves the class name', id: 'Memindah siswa ikut memindah nama kelasnya' },
                    setup: "UPDATE siswa SET kelas_id = 3 WHERE nama = 'Bela';",
                    ordered: true,
                    expectRows: [
                      ['Adi', 'X-A'],
                      ['Bela', 'X-C'],
                      ['Candra', 'X-B'],
                      ['Dina', 'X-B'],
                    ],
                  },
                  {
                    name: { en: 'A newly placed student appears', id: 'Siswa yang baru ditempatkan ikut muncul' },
                    setup: "UPDATE siswa SET kelas_id = 2 WHERE nama = 'Eka';",
                    ordered: true,
                    expectRows: [
                      ['Adi', 'X-A'],
                      ['Bela', 'X-A'],
                      ['Candra', 'X-B'],
                      ['Dina', 'X-B'],
                      ['Eka', 'X-B'],
                    ],
                  },
                ],
              },
              hints: [
                { en: 'Two tables in the FROM: student, joined to class.', id: 'Dua tabel di FROM: siswa, digabung ke kelas.' },
                { en: 'The rule is c.id = s.class_id — the key on one side, the id on the other.', id: 'Aturannya k.id = s.kelas_id — kuncinya di satu sisi, id-nya di sisi lain.' },
                { en: 'Both tables have `name`, so both need renaming with AS.', id: 'Kedua tabel punya `nama`, jadi keduanya perlu diganti nama dengan AS.' },
              ],
              solution: {
                en:
                  'SELECT s.name AS student, c.name AS class\n' +
                  'FROM student s\n' +
                  'JOIN class c ON c.id = s.class_id\n' +
                  'ORDER BY s.name;',
                id:
                  'SELECT s.nama AS siswa, k.nama AS kelas\n' +
                  'FROM siswa s\n' +
                  'JOIN kelas k ON k.id = s.kelas_id\n' +
                  'ORDER BY s.nama;',
              },
            },
          ],
        },
        {
          id: 'sql-m3-s1-l2',
          title: { en: 'Three tables, one question', id: 'Tiga tabel, satu pertanyaan' },
          goal: { en: 'Chain joins, and aggregate across them.', id: 'Merangkai join, dan mengagregasi lintas tabel.' },
          xp: 20,
          steps: [
            {
              kind: 'concept',
              id: 'c1',
              title: { en: 'A join is a step, and steps chain', id: 'Join adalah satu langkah, dan langkah bisa dirangkai' },
              body: {
                en: 'Each `JOIN` adds one more table to what you have so far. A score points at a student, and a student points at a class, so two joins take you from a score all the way to a teacher. Order the joins the way the keys point and the query almost writes itself.',
                id: 'Tiap `JOIN` menambahkan satu tabel lagi ke apa yang sudah kamu punya. Sebuah nilai menunjuk ke siswa, dan siswa menunjuk ke kelas, jadi dua join membawamu dari sebuah nilai sampai ke gurunya. Urutkan join-nya mengikuti arah kuncinya dan kuerinya hampir menulis dirinya sendiri.',
              },
              code: {
                en:
                  'SELECT g.subject, g.score, s.name AS student, c.teacher\n' +
                  'FROM grade g\n' +
                  'JOIN student s ON s.id = g.student_id\n' +
                  'JOIN class c ON c.id = s.class_id;',
                id:
                  'SELECT n.mapel, n.skor, s.nama AS siswa, k.guru\n' +
                  'FROM nilai n\n' +
                  'JOIN siswa s ON s.id = n.siswa_id\n' +
                  'JOIN kelas k ON k.id = s.kelas_id;',
              },
            },
            {
              kind: 'concept',
              id: 'c2',
              title: { en: 'Group the joined rows', id: 'Kelompokkan baris hasil gabungannya' },
              body: {
                en: 'Once the tables are joined, everything from the last module still applies: the result is just rows, so `GROUP BY` buckets them and the aggregates run per bucket. Grouping by a column from **another** table is the normal way to write "per class" or "per teacher".',
                id: 'Setelah tabelnya digabung, semua dari modul lalu tetap berlaku: hasilnya sekadar baris, jadi `GROUP BY` mengembernya dan agregatnya berjalan per ember. Mengelompokkan berdasarkan kolom dari tabel **lain** adalah cara biasa menulis "per kelas" atau "per guru".',
              },
              code: {
                en:
                  'SELECT c.name AS class, COUNT(*) AS grade_count\n' +
                  'FROM grade g\n' +
                  'JOIN student s ON s.id = g.student_id\n' +
                  'JOIN class c ON c.id = s.class_id\n' +
                  'GROUP BY c.name;',
                id:
                  'SELECT k.nama AS kelas, COUNT(*) AS banyak_nilai\n' +
                  'FROM nilai n\n' +
                  'JOIN siswa s ON s.id = n.siswa_id\n' +
                  'JOIN kelas k ON k.id = s.kelas_id\n' +
                  'GROUP BY k.nama;',
              },
              output: { en: 'class  grade_count\nX-A    4\nX-B    4', id: 'kelas  banyak_nilai\nX-A    4\nX-B    4' },
            },
            {
              kind: 'quiz',
              id: 'q1',
              prompt: {
                en: 'Why does class X-C not appear in the query below?',
                id: 'Mengapa kelas X-C tidak muncul di kueri di bawah?',
              },
              code: {
                en:
                  'SELECT c.name AS class, COUNT(*) AS grade_count\n' +
                  'FROM grade g\n' +
                  'JOIN student s ON s.id = g.student_id\n' +
                  'JOIN class c ON c.id = s.class_id\n' +
                  'GROUP BY c.name;',
                id:
                  'SELECT k.nama AS kelas, COUNT(*) AS banyak_nilai\n' +
                  'FROM nilai n\n' +
                  'JOIN siswa s ON s.id = n.siswa_id\n' +
                  'JOIN kelas k ON k.id = s.kelas_id\n' +
                  'GROUP BY k.nama;',
              },
              options: [
                { en: 'It has no students, so no score row ever reaches it', id: 'Ia tak punya siswa, jadi tak ada baris nilai yang sampai kepadanya' },
                { en: 'GROUP BY skips groups of zero', id: 'GROUP BY melewati kelompok yang nol' },
                { en: 'COUNT(*) cannot return 0', id: 'COUNT(*) tak bisa mengembalikan 0' },
                { en: 'Its name sorts last', id: 'Namanya terurut paling akhir' },
              ],
              answer: 0,
              explain: {
                en: 'The grouping never sees it: the inner joins dropped it long before GROUP BY ran. The next submodule is about fixing exactly this.',
                id: 'Pengelompokannya tak pernah melihatnya: join dalamnya sudah membuangnya jauh sebelum GROUP BY berjalan. Submodul berikutnya membahas persis perbaikan ini.',
              },
              hint: {
                en: 'Trace class X-C through each JOIN in turn and see at which step it would need a matching row that simply does not exist.',
                id: 'Telusuri kelas X-C lewat tiap JOIN satu per satu dan lihat di langkah mana ia akan butuh baris pasangan yang sebenarnya tidak ada.',
              },
            },
            {
              kind: 'order',
              id: 'o1',
              prompt: {
                en: 'Assemble the average score per subject.',
                id: 'Susun rata-rata skor per mata pelajaran.',
              },
              lines: {
                en: [
                  'SELECT g.subject, ROUND(AVG(g.score), 2) AS average',
                  'FROM grade g',
                  'JOIN student s ON s.id = g.student_id',
                  'GROUP BY g.subject',
                  'ORDER BY average DESC;',
                ],
                id: [
                  'SELECT n.mapel, ROUND(AVG(n.skor), 2) AS rata_rata',
                  'FROM nilai n',
                  'JOIN siswa s ON s.id = n.siswa_id',
                  'GROUP BY n.mapel',
                  'ORDER BY rata_rata DESC;',
                ],
              },
              explain: {
                en: 'FROM and its joins first, then grouping, then the sort — the order never varies.',
                id: 'FROM dan join-nya dulu, lalu pengelompokan, lalu pengurutan — urutannya tak pernah berubah.',
              },
              hint: {
                en: 'The rows have to be joined together and labeled by subject before there is anything for GROUP BY to bucket or ORDER BY to sort.',
                id: 'Barisnya harus sudah digabung dan diberi label mata pelajaran sebelum ada sesuatu yang bisa diember GROUP BY atau diurutkan ORDER BY.',
              },
            },
            {
              kind: 'sql',
              id: 's1',
              schema: SCHEMA,
              prompt: {
                en: 'For each class that has scores, return `class` and `average` — the average score, rounded to two decimals — best average first.',
                id: 'Untuk tiap kelas yang punya nilai, kembalikan `kelas` dan `rata_rata` — rata-rata skornya, dibulatkan dua desimal — rata-rata terbaik dulu.',
              },
              starter: { en: 'SELECT score FROM grade;\n', id: 'SELECT skor FROM nilai;\n' },
              tests: {
                en: [
                  {
                    name: { en: 'Two columns, class and average', id: 'Dua kolom, kelas dan rata_rata' },
                    expectColumns: ['class', 'average'],
                  },
                  {
                    name: { en: 'X-A just edges out X-B', id: 'X-A unggul tipis atas X-B' },
                    ordered: true,
                    expectRows: [
                      ['X-A', 81.25],
                      ['X-B', 79.75],
                    ],
                  },
                  {
                    name: { en: 'A new score changes the average', id: 'Nilai baru mengubah rata-ratanya' },
                    setup: "INSERT INTO grade VALUES (9, 3, 'Chemistry', 100);",
                    ordered: true,
                    expectRows: [
                      ['X-B', 83.8],
                      ['X-A', 81.25],
                    ],
                  },
                  {
                    name: { en: 'It follows the student to their new class', id: 'Ia mengikuti siswanya ke kelas barunya' },
                    setup: "UPDATE student SET class_id = 2 WHERE name = 'Bela';",
                    ordered: true,
                    expectRows: [
                      ['X-A', 81.5],
                      ['X-B', 80.17],
                    ],
                  },
                ],
                id: [
                  {
                    name: { en: 'Two columns, kelas and rata_rata', id: 'Dua kolom, kelas dan rata_rata' },
                    expectColumns: ['kelas', 'rata_rata'],
                  },
                  {
                    name: { en: 'X-A just edges out X-B', id: 'X-A unggul tipis atas X-B' },
                    ordered: true,
                    expectRows: [
                      ['X-A', 81.25],
                      ['X-B', 79.75],
                    ],
                  },
                  {
                    name: { en: 'A new score changes the average', id: 'Nilai baru mengubah rata-ratanya' },
                    setup: "INSERT INTO nilai VALUES (9, 3, 'Kimia', 100);",
                    ordered: true,
                    expectRows: [
                      ['X-B', 83.8],
                      ['X-A', 81.25],
                    ],
                  },
                  {
                    name: { en: 'It follows the student to their new class', id: 'Ia mengikuti siswanya ke kelas barunya' },
                    setup: "UPDATE siswa SET kelas_id = 2 WHERE nama = 'Bela';",
                    ordered: true,
                    expectRows: [
                      ['X-A', 81.5],
                      ['X-B', 80.17],
                    ],
                  },
                ],
              },
              hints: [
                { en: 'Start from `grade`, because that is where the scores live, then join your way to `class`.', id: 'Mulai dari `nilai`, karena di situlah skornya berada, lalu gabungkan sampai ke `kelas`.' },
                { en: 'Two joins: grade → student, then student → class.', id: 'Dua join: nilai → siswa, lalu siswa → kelas.' },
                { en: 'GROUP BY c.name, and ROUND(AVG(g.score), 2) for the average.', id: 'GROUP BY k.nama, dan ROUND(AVG(n.skor), 2) untuk rata-ratanya.' },
              ],
              solution: {
                en:
                  'SELECT c.name AS class, ROUND(AVG(g.score), 2) AS average\n' +
                  'FROM grade g\n' +
                  'JOIN student s ON s.id = g.student_id\n' +
                  'JOIN class c ON c.id = s.class_id\n' +
                  'GROUP BY c.name\n' +
                  'ORDER BY average DESC;',
                id:
                  'SELECT k.nama AS kelas, ROUND(AVG(n.skor), 2) AS rata_rata\n' +
                  'FROM nilai n\n' +
                  'JOIN siswa s ON s.id = n.siswa_id\n' +
                  'JOIN kelas k ON k.id = s.kelas_id\n' +
                  'GROUP BY k.nama\n' +
                  'ORDER BY rata_rata DESC;',
              },
            },
          ],
        },
      ],
      project: {
        id: 'sql-m3-s1-p1',
        runtime: 'sql',
        schema: SCHEMA,
        title: { en: 'The Class Scoreboard', id: 'Papan Nilai Kelas' },
        brief: {
          en: 'One line per class, for the noticeboard outside the staff room.',
          id: 'Satu baris per kelas, untuk papan pengumuman di depan ruang guru.',
        },
        requirements: [
          { en: 'Return five columns, in this order: `class`, `teacher`, `grade_count`, `average`, `highest`.', id: 'Kembalikan lima kolom, dalam urutan ini: `kelas`, `guru`, `banyak_nilai`, `rata_rata`, `tertinggi`.' },
          { en: 'Reach from `grade` through `student` to `class`.', id: 'Jangkau dari `nilai` lewat `siswa` sampai ke `kelas`.' },
          { en: '`average` is rounded to two decimals; `highest` is the best single score.', id: '`rata_rata` dibulatkan dua desimal; `tertinggi` adalah skor tunggal terbaik.' },
          { en: 'One row per class, best average first.', id: 'Satu baris per kelas, rata-rata terbaik dulu.' },
        ],
        starter: {
          en: 'SELECT g.subject, g.score\nFROM grade g\nJOIN student s ON s.id = g.student_id;\n',
          id: 'SELECT n.mapel, n.skor\nFROM nilai n\nJOIN siswa s ON s.id = n.siswa_id;\n',
        },
        tests: {
          en: [
            {
              name: { en: 'Five columns, in the right order', id: 'Lima kolom, dalam urutan yang benar' },
              expectColumns: ['class', 'teacher', 'grade_count', 'average', 'highest'],
            },
            {
              name: { en: 'Both classes, best average first', id: 'Kedua kelasnya, rata-rata terbaik dulu' },
              ordered: true,
              expectRows: [
                ['X-A', 'Bu Ratna', 4, 81.25, 92],
                ['X-B', 'Pak Anwar', 4, 79.75, 95],
              ],
            },
            {
              name: { en: 'The teacher travels with the class', id: 'Gurunya ikut bersama kelasnya' },
              setup: "UPDATE class SET teacher = 'Pak Joko' WHERE name = 'X-A';",
              ordered: true,
              expectRows: [
                ['X-A', 'Pak Joko', 4, 81.25, 92],
                ['X-B', 'Pak Anwar', 4, 79.75, 95],
              ],
            },
            {
              name: { en: 'A new score counts everywhere', id: 'Nilai baru terhitung di mana-mana' },
              setup: "INSERT INTO grade VALUES (9, 1, 'Chemistry', 100);",
              ordered: true,
              expectRows: [
                ['X-A', 'Bu Ratna', 5, 85, 100],
                ['X-B', 'Pak Anwar', 4, 79.75, 95],
              ],
            },
            {
              name: { en: 'A class with no scores is not on the board', id: 'Kelas tanpa nilai tidak ada di papannya' },
              setup: "INSERT INTO student VALUES (6, 'Fajar', 3);",
              ordered: true,
              expectRows: [
                ['X-A', 'Bu Ratna', 4, 81.25, 92],
                ['X-B', 'Pak Anwar', 4, 79.75, 95],
              ],
            },
            {
              name: { en: 'The order follows the averages', id: 'Urutannya mengikuti rata-ratanya' },
              setup: 'UPDATE grade SET score = 100 WHERE student_id = 3;',
              ordered: true,
              expectRows: [
                ['X-B', 'Pak Anwar', 4, 93.5, 100],
                ['X-A', 'Bu Ratna', 4, 81.25, 92],
              ],
            },
          ],
          id: [
            {
              name: { en: 'Five columns, in the right order', id: 'Lima kolom, dalam urutan yang benar' },
              expectColumns: ['kelas', 'guru', 'banyak_nilai', 'rata_rata', 'tertinggi'],
            },
            {
              name: { en: 'Both classes, best average first', id: 'Kedua kelasnya, rata-rata terbaik dulu' },
              ordered: true,
              expectRows: [
                ['X-A', 'Bu Ratna', 4, 81.25, 92],
                ['X-B', 'Pak Anwar', 4, 79.75, 95],
              ],
            },
            {
              name: { en: 'The teacher travels with the class', id: 'Gurunya ikut bersama kelasnya' },
              setup: "UPDATE kelas SET guru = 'Pak Joko' WHERE nama = 'X-A';",
              ordered: true,
              expectRows: [
                ['X-A', 'Pak Joko', 4, 81.25, 92],
                ['X-B', 'Pak Anwar', 4, 79.75, 95],
              ],
            },
            {
              name: { en: 'A new score counts everywhere', id: 'Nilai baru terhitung di mana-mana' },
              setup: "INSERT INTO nilai VALUES (9, 1, 'Kimia', 100);",
              ordered: true,
              expectRows: [
                ['X-A', 'Bu Ratna', 5, 85, 100],
                ['X-B', 'Pak Anwar', 4, 79.75, 95],
              ],
            },
            {
              name: { en: 'A class with no scores is not on the board', id: 'Kelas tanpa nilai tidak ada di papannya' },
              setup: "INSERT INTO siswa VALUES (6, 'Fajar', 3);",
              ordered: true,
              expectRows: [
                ['X-A', 'Bu Ratna', 4, 81.25, 92],
                ['X-B', 'Pak Anwar', 4, 79.75, 95],
              ],
            },
            {
              name: { en: 'The order follows the averages', id: 'Urutannya mengikuti rata-ratanya' },
              setup: 'UPDATE nilai SET skor = 100 WHERE siswa_id = 3;',
              ordered: true,
              expectRows: [
                ['X-B', 'Pak Anwar', 4, 93.5, 100],
                ['X-A', 'Bu Ratna', 4, 81.25, 92],
              ],
            },
          ],
        },
        hints: [
          { en: 'Start the FROM at `grade` — every number you need lives there.', id: 'Mulai FROM-nya di `nilai` — semua angka yang kamu butuhkan ada di sana.' },
          { en: 'Group by both `c.name` and `c.teacher`: the teacher is not an aggregate, so it must be a grouping column.', id: 'Kelompokkan berdasarkan `k.nama` dan `k.guru`: gurunya bukan agregat, jadi ia harus jadi kolom pengelompokan.' },
          { en: 'MAX(g.score) for the best single score, ROUND(AVG(g.score), 2) for the average.', id: 'MAX(n.skor) untuk skor tunggal terbaik, ROUND(AVG(n.skor), 2) untuk rata-ratanya.' },
        ],
        solution: {
          en:
            'SELECT c.name AS class,\n' +
            '       c.teacher AS teacher,\n' +
            '       COUNT(*) AS grade_count,\n' +
            '       ROUND(AVG(g.score), 2) AS average,\n' +
            '       MAX(g.score) AS highest\n' +
            'FROM grade g\n' +
            'JOIN student s ON s.id = g.student_id\n' +
            'JOIN class c ON c.id = s.class_id\n' +
            'GROUP BY c.name, c.teacher\n' +
            'ORDER BY average DESC;',
          id:
            'SELECT k.nama AS kelas,\n' +
            '       k.guru AS guru,\n' +
            '       COUNT(*) AS banyak_nilai,\n' +
            '       ROUND(AVG(n.skor), 2) AS rata_rata,\n' +
            '       MAX(n.skor) AS tertinggi\n' +
            'FROM nilai n\n' +
            'JOIN siswa s ON s.id = n.siswa_id\n' +
            'JOIN kelas k ON k.id = s.kelas_id\n' +
            'GROUP BY k.nama, k.guru\n' +
            'ORDER BY rata_rata DESC;',
        },
        xp: 50,
      },
    },
    {
      id: 'sql-m3-s2',
      title: { en: 'Missing Matches and Nested Questions', id: 'Pasangan yang Hilang dan Pertanyaan Bersarang' },
      summary: {
        en: 'LEFT JOIN keeps the rows that matched nothing; a subquery answers a question inside a question.',
        id: 'LEFT JOIN menyimpan baris yang tak berpasangan; subkueri menjawab pertanyaan di dalam pertanyaan.',
      },
      lessons: [
        {
          id: 'sql-m3-s2-l1',
          title: { en: 'Keeping the unmatched rows', id: 'Menyimpan baris yang tak berpasangan' },
          goal: { en: 'Use LEFT JOIN, and count it correctly.', id: 'Memakai LEFT JOIN, dan menghitungnya dengan benar.' },
          xp: 20,
          steps: [
            {
              kind: 'concept',
              id: 'c1',
              title: { en: 'LEFT JOIN keeps the left side whole', id: 'LEFT JOIN menjaga sisi kirinya utuh' },
              body: {
                en: 'A `LEFT JOIN` returns every row of the left table whether or not it found a partner. When there is no partner, the right table\'s columns come back as `NULL`. Nothing is lost — and "zero" becomes something you can see rather than something that vanished.',
                id: '`LEFT JOIN` mengembalikan tiap baris tabel kiri, berpasangan atau tidak. Ketika tak ada pasangan, kolom tabel kanannya kembali sebagai `NULL`. Tak ada yang hilang — dan "nol" jadi sesuatu yang bisa kamu lihat, bukan sesuatu yang lenyap.',
              },
              figure: {
                labelsId: { class: 'kelas', student: 'siswa', 'class_id': 'kelas_id', '(none)': '(kosong)' },
                dim: 2,
                axes: false,
                xSpan: [0, 15],
                ySpan: [0, 8],
                height: 240,
                items: [
                  { t: 'poly', pts: [[0, 6.4], [2, 6.4], [2, 7.6], [0, 7.6]], color: 'muted', label: 'id' },
                  { t: 'poly', pts: [[2, 6.4], [6, 6.4], [6, 7.6], [2, 7.6]], color: 'muted', label: 'class' },
                  { t: 'poly', pts: [[0, 3.6], [2, 3.6], [2, 5.6], [0, 5.6]], color: 'a', label: '1' },
                  { t: 'poly', pts: [[2, 3.6], [6, 3.6], [6, 5.6], [2, 5.6]], color: 'a', label: 'X-A' },
                  { t: 'poly', pts: [[0, 1.0], [2, 1.0], [2, 3.0], [0, 3.0]], color: 'muted', label: '3' },
                  { t: 'poly', pts: [[2, 1.0], [6, 1.0], [6, 3.0], [2, 3.0]], color: 'muted', label: 'X-C' },
                  { t: 'poly', pts: [[9, 6.4], [12.5, 6.4], [12.5, 7.6], [9, 7.6]], color: 'muted', label: 'student' },
                  { t: 'poly', pts: [[12.5, 6.4], [14.5, 6.4], [14.5, 7.6], [12.5, 7.6]], color: 'muted', label: 'class_id' },
                  { t: 'poly', pts: [[9, 3.6], [12.5, 3.6], [12.5, 5.6], [9, 5.6]], color: 'a', label: 'Adi' },
                  { t: 'poly', pts: [[12.5, 3.6], [14.5, 3.6], [14.5, 5.6], [12.5, 5.6]], color: 'a', label: '1' },
                  { t: 'poly', pts: [[9, 1.0], [12.5, 1.0], [12.5, 3.0], [9, 3.0]], color: 'muted', label: '(none)' },
                  { t: 'poly', pts: [[12.5, 1.0], [14.5, 1.0], [14.5, 3.0], [12.5, 3.0]], color: 'muted', label: 'NULL' },
                  { t: 'seg', from: [6, 4.6], to: [9, 4.6], color: 'a' },
                ],
                caption: {
                  en: 'X-A found a student, so a matching line joins the two rows. X-C found none — it still gets a row on the right, but empty, with no line to draw.',
                  id: 'X-A menemukan seorang siswa, jadi ada garis yang menghubungkan kedua barisnya. X-C tak menemukan siapa pun — ia tetap dapat baris di kanan, tapi kosong, tanpa garis yang bisa digambar.',
                },
              },
              code: {
                en: 'SELECT c.name AS class, s.name AS student\nFROM class c\nLEFT JOIN student s ON s.class_id = c.id;',
                id: 'SELECT k.nama AS kelas, s.nama AS siswa\nFROM kelas k\nLEFT JOIN siswa s ON s.kelas_id = k.id;',
              },
              output: {
                en:
                  'class  student\n' +
                  'X-A    Adi\n' +
                  'X-A    Bela\n' +
                  'X-B    Candra\n' +
                  'X-B    Dina\n' +
                  'X-C    NULL',
                id:
                  'kelas  siswa\n' +
                  'X-A    Adi\n' +
                  'X-A    Bela\n' +
                  'X-B    Candra\n' +
                  'X-B    Dina\n' +
                  'X-C    NULL',
              },
            },
            {
              kind: 'concept',
              id: 'c2',
              title: { en: 'COUNT(*) will lie to you here', id: 'COUNT(*) akan berbohong kepadamu di sini' },
              body: {
                en: 'The empty class still produces one row — a row full of `NULL`s. `COUNT(*)` counts rows, so it reports **1** student. `COUNT(s.id)` counts values, and `NULL` is not a value, so it correctly reports **0**. After a LEFT JOIN, count the column from the right-hand table, never `*`.',
                id: 'Kelas kosong itu tetap menghasilkan satu baris — baris penuh `NULL`. `COUNT(*)` menghitung baris, jadi ia melaporkan **1** siswa. `COUNT(s.id)` menghitung nilai, dan `NULL` bukan nilai, jadi ia melaporkan **0** dengan benar. Setelah LEFT JOIN, hitung kolom dari tabel kanannya, jangan pernah `*`.',
              },
              code: {
                en:
                  'SELECT c.name, COUNT(*) AS wrong, COUNT(s.id) AS correct\n' +
                  'FROM class c\n' +
                  'LEFT JOIN student s ON s.class_id = c.id\n' +
                  'GROUP BY c.name;',
                id:
                  'SELECT k.nama, COUNT(*) AS salah, COUNT(s.id) AS benar\n' +
                  'FROM kelas k\n' +
                  'LEFT JOIN siswa s ON s.kelas_id = k.id\n' +
                  'GROUP BY k.nama;',
              },
              output: {
                en: 'name  wrong  correct\nX-A   2      2\nX-B   2      2\nX-C   1      0',
                id: 'nama  salah  benar\nX-A   2      2\nX-B   2      2\nX-C   1      0',
              },
            },
            {
              kind: 'quiz',
              id: 'q1',
              prompt: {
                en: 'Five students, one of whom has no class. How many rows does this return?',
                id: 'Lima siswa, salah satunya tanpa kelas. Berapa baris yang dikembalikan ini?',
              },
              code: {
                en: 'SELECT s.name, c.name FROM student s LEFT JOIN class c ON c.id = s.class_id;',
                id: 'SELECT s.nama, k.nama FROM siswa s LEFT JOIN kelas k ON k.id = s.kelas_id;',
              },
              options: [
                { en: '5 — the class-less student comes back with NULL', id: '5 — siswa tanpa kelas itu kembali dengan NULL' },
                { en: '4 — the class-less student is dropped', id: '4 — siswa tanpa kelas itu dibuang' },
                { en: '3 — one per class', id: '3 — satu per kelas' },
                { en: '0 — a LEFT JOIN needs a WHERE', id: '0 — LEFT JOIN butuh WHERE' },
              ],
              answer: 0,
              hint: {
                en: 'Remember which side of a LEFT JOIN is guaranteed to keep every one of its rows, matched or not.',
                id: 'Ingat sisi mana dari LEFT JOIN yang dijamin menyimpan semua barisnya, berpasangan atau tidak.',
              },
              explain: {
                en: 'The left table is `student`, so every student survives — with NULLs where the class would have been.',
                id: 'Tabel kirinya adalah `siswa`, jadi tiap siswa selamat — dengan NULL di tempat kelasnya seharusnya berada.',
              },
            },
            {
              kind: 'sql',
              id: 's1',
              schema: SCHEMA,
              prompt: {
                en: 'Return `class` and `student_count` for **every** class, including the one that has no students yet. Sort by class name.',
                id: 'Kembalikan `kelas` dan `banyak_siswa` untuk **setiap** kelas, termasuk yang belum punya siswa. Urut nama kelas.',
              },
              starter: {
                en:
                  'SELECT c.name AS class, COUNT(*) AS student_count\n' +
                  'FROM class c\n' +
                  'JOIN student s ON s.class_id = c.id\n' +
                  'GROUP BY c.name\n' +
                  'ORDER BY c.name;\n',
                id:
                  'SELECT k.nama AS kelas, COUNT(*) AS banyak_siswa\n' +
                  'FROM kelas k\n' +
                  'JOIN siswa s ON s.kelas_id = k.id\n' +
                  'GROUP BY k.nama\n' +
                  'ORDER BY k.nama;\n',
              },
              tests: {
                en: [
                  {
                    name: { en: 'Two columns, class and student_count', id: 'Dua kolom, kelas dan banyak_siswa' },
                    expectColumns: ['class', 'student_count'],
                  },
                  {
                    name: { en: 'All three classes, and X-C has zero', id: 'Ketiga kelasnya, dan X-C bernilai nol' },
                    ordered: true,
                    expectRows: [
                      ['X-A', 2],
                      ['X-B', 2],
                      ['X-C', 0],
                    ],
                  },
                  {
                    name: { en: 'An empty class fills up', id: 'Kelas kosong terisi' },
                    setup: "UPDATE student SET class_id = 3 WHERE name IN ('Eka', 'Dina');",
                    ordered: true,
                    expectRows: [
                      ['X-A', 2],
                      ['X-B', 1],
                      ['X-C', 2],
                    ],
                  },
                  {
                    name: { en: 'A class emptied out reads zero, not one', id: 'Kelas yang dikosongkan terbaca nol, bukan satu' },
                    setup: 'UPDATE student SET class_id = NULL WHERE class_id = 1;',
                    ordered: true,
                    expectRows: [
                      ['X-A', 0],
                      ['X-B', 2],
                      ['X-C', 0],
                    ],
                  },
                ],
                id: [
                  {
                    name: { en: 'Two columns, kelas and banyak_siswa', id: 'Dua kolom, kelas dan banyak_siswa' },
                    expectColumns: ['kelas', 'banyak_siswa'],
                  },
                  {
                    name: { en: 'All three classes, and X-C has zero', id: 'Ketiga kelasnya, dan X-C bernilai nol' },
                    ordered: true,
                    expectRows: [
                      ['X-A', 2],
                      ['X-B', 2],
                      ['X-C', 0],
                    ],
                  },
                  {
                    name: { en: 'An empty class fills up', id: 'Kelas kosong terisi' },
                    setup: "UPDATE siswa SET kelas_id = 3 WHERE nama IN ('Eka', 'Dina');",
                    ordered: true,
                    expectRows: [
                      ['X-A', 2],
                      ['X-B', 1],
                      ['X-C', 2],
                    ],
                  },
                  {
                    name: { en: 'A class emptied out reads zero, not one', id: 'Kelas yang dikosongkan terbaca nol, bukan satu' },
                    setup: 'UPDATE siswa SET kelas_id = NULL WHERE kelas_id = 1;',
                    ordered: true,
                    expectRows: [
                      ['X-A', 0],
                      ['X-B', 2],
                      ['X-C', 0],
                    ],
                  },
                ],
              },
              hints: [
                { en: 'The starter uses a plain JOIN, which is why one class is missing.', id: 'Starter-nya memakai JOIN biasa, dan itulah sebabnya satu kelas hilang.' },
                { en: '`class` has to be the left table — it is the side you want kept whole.', id: '`kelas` harus jadi tabel kirinya — itu sisi yang ingin kamu jaga utuh.' },
                { en: 'COUNT(*) would say 1 for the empty class. Count s.id instead.', id: 'COUNT(*) akan menyebut 1 untuk kelas kosong itu. Hitung s.id sebagai gantinya.' },
              ],
              solution: {
                en:
                  'SELECT c.name AS class, COUNT(s.id) AS student_count\n' +
                  'FROM class c\n' +
                  'LEFT JOIN student s ON s.class_id = c.id\n' +
                  'GROUP BY c.name\n' +
                  'ORDER BY c.name;',
                id:
                  'SELECT k.nama AS kelas, COUNT(s.id) AS banyak_siswa\n' +
                  'FROM kelas k\n' +
                  'LEFT JOIN siswa s ON s.kelas_id = k.id\n' +
                  'GROUP BY k.nama\n' +
                  'ORDER BY k.nama;',
              },
            },
          ],
        },
        {
          id: 'sql-m3-s2-l2',
          title: { en: 'A query inside a query', id: 'Kueri di dalam kueri' },
          goal: { en: 'Compare a row against something the database works out first.', id: 'Membandingkan baris dengan sesuatu yang dihitung database lebih dulu.' },
          xp: 20,
          steps: [
            {
              kind: 'concept',
              id: 'c1',
              title: { en: 'A subquery that returns one value', id: 'Subkueri yang mengembalikan satu nilai' },
              body: {
                en: 'A query in parentheses can stand wherever a value can. `(SELECT AVG(score) FROM grade)` produces a single number, and the outer query compares against it. This is the answer to "above average" — a question you cannot ask with a plain `WHERE`, because the average is not known until every row has been read.',
                id: 'Kueri dalam kurung boleh berdiri di mana pun sebuah nilai boleh berdiri. `(SELECT AVG(skor) FROM nilai)` menghasilkan satu angka, dan kueri luarnya membandingkan terhadapnya. Inilah jawaban untuk "di atas rata-rata" — pertanyaan yang tak bisa kamu ajukan dengan `WHERE` biasa, karena rata-ratanya belum diketahui sampai semua barisnya dibaca.',
              },
              code: {
                en: 'SELECT subject, score\nFROM grade\nWHERE score > (SELECT AVG(score) FROM grade);',
                id: 'SELECT mapel, skor\nFROM nilai\nWHERE skor > (SELECT AVG(skor) FROM nilai);',
              },
            },
            {
              kind: 'concept',
              id: 'c2',
              title: { en: 'A subquery that returns a list', id: 'Subkueri yang mengembalikan daftar' },
              body: {
                en: 'With `IN`, the subquery may return many rows — one column of them — and the test is "is my value one of these". It reads like the question you actually asked, which is often clearer than the equivalent join.',
                id: 'Dengan `IN`, subkuerinya boleh mengembalikan banyak baris — satu kolom saja — dan ujinya adalah "apakah nilaiku salah satu dari ini". Bacaannya seperti pertanyaan yang sungguh kamu ajukan, dan itu sering lebih jelas daripada join yang setara.',
              },
              code: {
                en:
                  'SELECT name\nFROM student\n' +
                  "WHERE id IN (SELECT student_id FROM grade WHERE subject = 'Biology' AND score >= 90);",
                id:
                  'SELECT nama\nFROM siswa\n' +
                  "WHERE id IN (SELECT siswa_id FROM nilai WHERE mapel = 'Biologi' AND skor >= 90);",
              },
            },
            {
              kind: 'concept',
              id: 'c3',
              title: { en: 'A subquery may go in HAVING too', id: 'Subkueri boleh ditulis di HAVING juga' },
              body: {
                en: 'The clause order still holds, so a subquery in `HAVING` is compared against a group\'s aggregate. "Students whose average beats the school average" is two averages at two different scopes, in one statement.',
                id: 'Urutan klausanya tetap berlaku, jadi subkueri di `HAVING` dibandingkan dengan agregat sebuah kelompok. "Siswa yang rata-ratanya melampaui rata-rata sekolah" adalah dua rata-rata pada dua cakupan berbeda, dalam satu pernyataan.',
              },
              code: {
                en:
                  'SELECT s.name, AVG(g.score) AS average\n' +
                  'FROM student s\n' +
                  'JOIN grade g ON g.student_id = s.id\n' +
                  'GROUP BY s.name\n' +
                  'HAVING AVG(g.score) > (SELECT AVG(score) FROM grade);',
                id:
                  'SELECT s.nama, AVG(n.skor) AS rata_rata\n' +
                  'FROM siswa s\n' +
                  'JOIN nilai n ON n.siswa_id = s.id\n' +
                  'GROUP BY s.nama\n' +
                  'HAVING AVG(n.skor) > (SELECT AVG(skor) FROM nilai);',
              },
            },
            {
              kind: 'quiz',
              id: 'q1',
              prompt: {
                en: 'How many times does the database work out the inner average here?',
                id: 'Berapa kali database-nya menghitung rata-rata bagian dalam di sini?',
              },
              code: {
                en: 'SELECT subject FROM grade WHERE score > (SELECT AVG(score) FROM grade);',
                id: 'SELECT mapel FROM nilai WHERE skor > (SELECT AVG(skor) FROM nilai);',
              },
              options: [
                { en: 'Once — it does not depend on the outer row', id: 'Sekali — ia tak bergantung pada baris luarnya' },
                { en: 'Once per row', id: 'Sekali per baris' },
                { en: 'Twice', id: 'Dua kali' },
                { en: 'Never — it is only a comment', id: 'Tak pernah — ia hanya komentar' },
              ],
              answer: 0,
              explain: {
                en: 'The inner query mentions nothing from the outer one, so its answer is the same every time and is computed once.',
                id: 'Kueri dalamnya tak menyebut apa pun dari kueri luarnya, jadi jawabannya sama setiap saat dan dihitung sekali.',
              },
              hint: {
                en: 'Check whether the inner SELECT references anything from the outer query\'s current row — does its result actually change from row to row, or could it be worked out just once?',
                id: 'Periksa apakah SELECT bagian dalamnya menyebut sesuatu dari baris kueri luarnya saat ini — apakah hasilnya sungguh berubah dari baris ke baris, atau bisakah ia dihitung cukup sekali saja?',
              },
            },
            {
              kind: 'sql',
              id: 's1',
              schema: SCHEMA,
              prompt: {
                en: 'Return `student` and `average` (rounded to two decimals) for the students whose own average beats the average of every score in the school. Best first.',
                id: 'Kembalikan `siswa` dan `rata_rata` (dibulatkan dua desimal) untuk siswa yang rata-ratanya sendiri melampaui rata-rata seluruh skor di sekolah. Terbaik dulu.',
              },
              starter: {
                en:
                  'SELECT s.name AS student, ROUND(AVG(g.score), 2) AS average\n' +
                  'FROM student s\n' +
                  'JOIN grade g ON g.student_id = s.id\n' +
                  'GROUP BY s.name\n' +
                  'ORDER BY average DESC;\n',
                id:
                  'SELECT s.nama AS siswa, ROUND(AVG(n.skor), 2) AS rata_rata\n' +
                  'FROM siswa s\n' +
                  'JOIN nilai n ON n.siswa_id = s.id\n' +
                  'GROUP BY s.nama\n' +
                  'ORDER BY rata_rata DESC;\n',
              },
              tests: {
                en: [
                  {
                    name: { en: 'Two columns, student and average', id: 'Dua kolom, siswa dan rata_rata' },
                    expectColumns: ['student', 'average'],
                  },
                  {
                    name: { en: 'Three students beat the school average', id: 'Tiga siswa melampaui rata-rata sekolah' },
                    ordered: true,
                    expectRows: [
                      ['Dina', 87],
                      ['Adi', 81.5],
                      ['Bela', 81],
                    ],
                  },
                  {
                    name: { en: 'A run of low scores moves the bar', id: 'Deretan skor rendah menggeser batasnya' },
                    setup: "INSERT INTO grade VALUES (9, 3, 'Chemistry', 10), (10, 3, 'Physics', 10);",
                    ordered: true,
                    expectRows: [
                      ['Dina', 87],
                      ['Adi', 81.5],
                      ['Bela', 81],
                    ],
                  },
                  {
                    name: { en: 'A star pupil raises the bar on everyone', id: 'Seorang bintang kelas menaikkan batas bagi semua' },
                    setup: "INSERT INTO grade VALUES (9, 3, 'Chemistry', 100), (10, 3, 'Physics', 100), (11, 3, 'History', 100);",
                    ordered: true,
                    expectRows: [
                      ['Candra', 89],
                      ['Dina', 87],
                    ],
                  },
                ],
                id: [
                  {
                    name: { en: 'Two columns, siswa and rata_rata', id: 'Dua kolom, siswa dan rata_rata' },
                    expectColumns: ['siswa', 'rata_rata'],
                  },
                  {
                    name: { en: 'Three students beat the school average', id: 'Tiga siswa melampaui rata-rata sekolah' },
                    ordered: true,
                    expectRows: [
                      ['Dina', 87],
                      ['Adi', 81.5],
                      ['Bela', 81],
                    ],
                  },
                  {
                    name: { en: 'A run of low scores moves the bar', id: 'Deretan skor rendah menggeser batasnya' },
                    setup: "INSERT INTO nilai VALUES (9, 3, 'Kimia', 10), (10, 3, 'Fisika', 10);",
                    ordered: true,
                    expectRows: [
                      ['Dina', 87],
                      ['Adi', 81.5],
                      ['Bela', 81],
                    ],
                  },
                  {
                    name: { en: 'A star pupil raises the bar on everyone', id: 'Seorang bintang kelas menaikkan batas bagi semua' },
                    setup: "INSERT INTO nilai VALUES (9, 3, 'Kimia', 100), (10, 3, 'Fisika', 100), (11, 3, 'Sejarah', 100);",
                    ordered: true,
                    expectRows: [
                      ['Candra', 89],
                      ['Dina', 87],
                    ],
                  },
                ],
              },
              hints: [
                { en: 'The starter is the whole query except for one clause.', id: 'Starter-nya sudah seluruh kuerinya kecuali satu klausa.' },
                { en: 'The condition is about a group, so it belongs in HAVING.', id: 'Kondisinya tentang sebuah kelompok, jadi tempatnya di HAVING.' },
                { en: 'HAVING AVG(g.score) > (SELECT AVG(score) FROM grade)', id: 'HAVING AVG(n.skor) > (SELECT AVG(skor) FROM nilai)' },
              ],
              solution: {
                en:
                  'SELECT s.name AS student, ROUND(AVG(g.score), 2) AS average\n' +
                  'FROM student s\n' +
                  'JOIN grade g ON g.student_id = s.id\n' +
                  'GROUP BY s.name\n' +
                  'HAVING AVG(g.score) > (SELECT AVG(score) FROM grade)\n' +
                  'ORDER BY average DESC;',
                id:
                  'SELECT s.nama AS siswa, ROUND(AVG(n.skor), 2) AS rata_rata\n' +
                  'FROM siswa s\n' +
                  'JOIN nilai n ON n.siswa_id = s.id\n' +
                  'GROUP BY s.nama\n' +
                  'HAVING AVG(n.skor) > (SELECT AVG(skor) FROM nilai)\n' +
                  'ORDER BY rata_rata DESC;',
              },
            },
          ],
        },
      ],
      project: {
        id: 'sql-m3-s2-p1',
        runtime: 'sql',
        schema: SCHEMA,
        title: { en: 'Nobody Left Out', id: 'Tak Ada yang Tertinggal' },
        brief: {
          en: 'A register that lists every single student — including the one with no class and no scores at all, who is exactly the one a report must not hide.',
          id: 'Daftar hadir yang memuat tiap siswa — termasuk yang belum punya kelas dan belum punya nilai sama sekali, yang justru paling tak boleh disembunyikan sebuah laporan.',
        },
        requirements: [
          { en: 'Return five columns, in this order: `student`, `class`, `grade_count`, `average`, `gap`.', id: 'Kembalikan lima kolom, dalam urutan ini: `siswa`, `kelas`, `banyak_nilai`, `rata_rata`, `selisih`.' },
          { en: 'Every student appears, even with no class and no scores.', id: 'Tiap siswa muncul, bahkan yang tanpa kelas dan tanpa nilai.' },
          { en: '`class` is NULL for an unplaced student; `grade_count` is 0 when there are no scores.', id: '`kelas` bernilai NULL untuk siswa yang belum ditempatkan; `banyak_nilai` bernilai 0 saat tak ada nilai.' },
          { en: '`average` is their average rounded to two decimals, and `gap` is that average minus the school average, also rounded to two decimals.', id: '`rata_rata` adalah rata-ratanya dibulatkan dua desimal, dan `selisih` adalah rata-rata itu dikurangi rata-rata sekolah, juga dibulatkan dua desimal.' },
          { en: 'Sorted by student name, A to Z.', id: 'Diurutkan berdasarkan nama siswa, A ke Z.' },
        ],
        starter: {
          en:
            'SELECT s.name AS student, c.name AS class\n' +
            'FROM student s\n' +
            'JOIN class c ON c.id = s.class_id\n' +
            'ORDER BY s.name;\n',
          id:
            'SELECT s.nama AS siswa, k.nama AS kelas\n' +
            'FROM siswa s\n' +
            'JOIN kelas k ON k.id = s.kelas_id\n' +
            'ORDER BY s.nama;\n',
        },
        tests: {
          en: [
            {
              name: { en: 'Five columns, in the right order', id: 'Lima kolom, dalam urutan yang benar' },
              expectColumns: ['student', 'class', 'grade_count', 'average', 'gap'],
            },
            {
              name: { en: 'All five students, Eka included', id: 'Kelima siswanya, Eka termasuk' },
              ordered: true,
              expectRows: [
                ['Adi', 'X-A', 2, 81.5, 1],
                ['Bela', 'X-A', 2, 81, 0.5],
                ['Candra', 'X-B', 2, 72.5, -8],
                ['Dina', 'X-B', 2, 87, 6.5],
                ['Eka', null, 0, null, null],
              ],
            },
            {
              name: { en: 'A student with a class but no scores still shows 0', id: 'Siswa yang punya kelas tapi tanpa nilai tetap menunjukkan 0' },
              setup: "UPDATE student SET class_id = 3 WHERE name = 'Eka';",
              ordered: true,
              expectRows: [
                ['Adi', 'X-A', 2, 81.5, 1],
                ['Bela', 'X-A', 2, 81, 0.5],
                ['Candra', 'X-B', 2, 72.5, -8],
                ['Dina', 'X-B', 2, 87, 6.5],
                ['Eka', 'X-C', 0, null, null],
              ],
            },
            {
              name: { en: 'A brand-new student appears immediately', id: 'Siswa yang baru saja masuk langsung muncul' },
              setup: "INSERT INTO student VALUES (6, 'Fajar', NULL);",
              ordered: true,
              expectRows: [
                ['Adi', 'X-A', 2, 81.5, 1],
                ['Bela', 'X-A', 2, 81, 0.5],
                ['Candra', 'X-B', 2, 72.5, -8],
                ['Dina', 'X-B', 2, 87, 6.5],
                ['Eka', null, 0, null, null],
                ['Fajar', null, 0, null, null],
              ],
            },
            {
              name: { en: 'The gap is measured against the whole school', id: 'Selisihnya diukur terhadap seluruh sekolah' },
              setup: "INSERT INTO grade VALUES (9, 5, 'Chemistry', 100), (10, 5, 'Physics', 100);",
              ordered: true,
              expectRows: [
                ['Adi', 'X-A', 2, 81.5, -2.9],
                ['Bela', 'X-A', 2, 81, -3.4],
                ['Candra', 'X-B', 2, 72.5, -11.9],
                ['Dina', 'X-B', 2, 87, 2.6],
                ['Eka', null, 2, 100, 15.6],
              ],
            },
          ],
          id: [
            {
              name: { en: 'Five columns, in the right order', id: 'Lima kolom, dalam urutan yang benar' },
              expectColumns: ['siswa', 'kelas', 'banyak_nilai', 'rata_rata', 'selisih'],
            },
            {
              name: { en: 'All five students, Eka included', id: 'Kelima siswanya, Eka termasuk' },
              ordered: true,
              expectRows: [
                ['Adi', 'X-A', 2, 81.5, 1],
                ['Bela', 'X-A', 2, 81, 0.5],
                ['Candra', 'X-B', 2, 72.5, -8],
                ['Dina', 'X-B', 2, 87, 6.5],
                ['Eka', null, 0, null, null],
              ],
            },
            {
              name: { en: 'A student with a class but no scores still shows 0', id: 'Siswa yang punya kelas tapi tanpa nilai tetap menunjukkan 0' },
              setup: "UPDATE siswa SET kelas_id = 3 WHERE nama = 'Eka';",
              ordered: true,
              expectRows: [
                ['Adi', 'X-A', 2, 81.5, 1],
                ['Bela', 'X-A', 2, 81, 0.5],
                ['Candra', 'X-B', 2, 72.5, -8],
                ['Dina', 'X-B', 2, 87, 6.5],
                ['Eka', 'X-C', 0, null, null],
              ],
            },
            {
              name: { en: 'A brand-new student appears immediately', id: 'Siswa yang baru saja masuk langsung muncul' },
              setup: "INSERT INTO siswa VALUES (6, 'Fajar', NULL);",
              ordered: true,
              expectRows: [
                ['Adi', 'X-A', 2, 81.5, 1],
                ['Bela', 'X-A', 2, 81, 0.5],
                ['Candra', 'X-B', 2, 72.5, -8],
                ['Dina', 'X-B', 2, 87, 6.5],
                ['Eka', null, 0, null, null],
                ['Fajar', null, 0, null, null],
              ],
            },
            {
              name: { en: 'The gap is measured against the whole school', id: 'Selisihnya diukur terhadap seluruh sekolah' },
              setup: "INSERT INTO nilai VALUES (9, 5, 'Kimia', 100), (10, 5, 'Fisika', 100);",
              ordered: true,
              expectRows: [
                ['Adi', 'X-A', 2, 81.5, -2.9],
                ['Bela', 'X-A', 2, 81, -3.4],
                ['Candra', 'X-B', 2, 72.5, -11.9],
                ['Dina', 'X-B', 2, 87, 2.6],
                ['Eka', null, 2, 100, 15.6],
              ],
            },
          ],
        },
        hints: [
          { en: 'Start the FROM at `student`: it is the side that must survive, so it goes on the left of both joins.', id: 'Mulai FROM-nya di `siswa`: itu sisi yang harus selamat, jadi ia ada di kiri kedua join-nya.' },
          { en: 'Two LEFT JOINs — one to class, one to grade.', id: 'Dua LEFT JOIN — satu ke kelas, satu ke nilai.' },
          { en: 'COUNT(g.id), not COUNT(*), or the student with no scores will read as 1.', id: 'COUNT(n.id), bukan COUNT(*), atau siswa tanpa nilai akan terbaca 1.' },
          { en: 'The school average is a subquery: (SELECT AVG(score) FROM grade). Subtract it, then round the whole thing.', id: 'Rata-rata sekolah adalah subkueri: (SELECT AVG(skor) FROM nilai). Kurangkan, lalu bulatkan keseluruhannya.' },
        ],
        solution: {
          en:
            'SELECT s.name AS student,\n' +
            '       c.name AS class,\n' +
            '       COUNT(g.id) AS grade_count,\n' +
            '       ROUND(AVG(g.score), 2) AS average,\n' +
            '       ROUND(AVG(g.score) - (SELECT AVG(score) FROM grade), 2) AS gap\n' +
            'FROM student s\n' +
            'LEFT JOIN class c ON c.id = s.class_id\n' +
            'LEFT JOIN grade g ON g.student_id = s.id\n' +
            'GROUP BY s.id, s.name, c.name\n' +
            'ORDER BY s.name;',
          id:
            'SELECT s.nama AS siswa,\n' +
            '       k.nama AS kelas,\n' +
            '       COUNT(n.id) AS banyak_nilai,\n' +
            '       ROUND(AVG(n.skor), 2) AS rata_rata,\n' +
            '       ROUND(AVG(n.skor) - (SELECT AVG(skor) FROM nilai), 2) AS selisih\n' +
            'FROM siswa s\n' +
            'LEFT JOIN kelas k ON k.id = s.kelas_id\n' +
            'LEFT JOIN nilai n ON n.siswa_id = s.id\n' +
            'GROUP BY s.id, s.nama, k.nama\n' +
            'ORDER BY s.nama;',
        },
        xp: 50,
      },
    },
  ],
}
