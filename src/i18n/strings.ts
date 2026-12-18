/** UI strings. Content strings live with the courses; these are the chrome. */

export const ui = {
  appName: { en: 'Nunada Academy', id: 'Nunada Academy' },
  appTagline: { en: 'Mathematics & Code', id: 'Matematika & Coding' },

  // color theme
  themeLabel: { en: 'Color theme', id: 'Tema warna' },
  themeLight: { en: 'Light', id: 'Terang' },
  themeDark: { en: 'Dark', id: 'Gelap' },
  themeSystem: { en: 'Follow the system', id: 'Ikuti sistem' },

  // accessibility
  skipToContent: { en: 'Skip to the main content', id: 'Lompat ke konten utama' },
  mainNavLabel: { en: 'Main menu', id: 'Menu utama' },
  menuOpen: { en: 'Open the menu', id: 'Buka menu' },
  menuClose: { en: 'Close the menu', id: 'Tutup menu' },

  // nav
  navLearn: { en: 'Learn', id: 'Belajar' },
  navCatalog: { en: 'Catalog', id: 'Katalog' },
  navPlayground: { en: 'Playground', id: 'Playground' },
  navLeaderboard: { en: 'Leaderboard', id: 'Papan Peringkat' },
  navProfile: { en: 'Profile', id: 'Profil' },
  navHelp: { en: 'Guide', id: 'Panduan' },
  navArticles: { en: 'Articles', id: 'Artikel' },
  navGames: { en: 'Games', id: 'Permainan' },
  footerNavLabel: { en: 'About and links', id: 'Tentang dan link' },
  navAbout: { en: 'About', id: 'Tentang' },
  footerTagline: { en: 'Learn math and coding, step by step.', id: 'Belajar matematika dan coding, langkah demi langkah.' },
  signOut: { en: 'Sign out', id: 'Keluar' },
  /** the button of the top bar for a visitor who is not signed in; the short form is for a narrow phone */
  navLogin: { en: 'Login / Register', id: 'Masuk / Daftar' },
  navLoginShort: { en: 'Login', id: 'Masuk' },

  // auth
  signIn: { en: 'Sign in', id: 'Masuk' },
  signUp: { en: 'Create account', id: 'Buat akun' },
  email: { en: 'Email', id: 'Email' },
  password: { en: 'Password', id: 'Kata sandi' },
  username: { en: 'Username', id: 'Nama pengguna' },
  displayName: { en: 'Display name', id: 'Nama tampilan' },
  haveAccount: { en: 'Already have an account?', id: 'Sudah punya akun?' },
  noAccount: { en: "Don't have an account?", id: 'Belum punya akun?' },
  authTitleIn: { en: 'Welcome back', id: 'Selamat datang kembali' },
  authTitleUp: { en: 'Start learning', id: 'Mulai belajar' },
  authSubIn: { en: 'Sign in to continue your streak.', id: 'Masuk untuk melanjutkan progresmu.' },
  authSubUp: {
    en: 'An account keeps your XP, hearts, and certificates safe.',
    id: 'Akun menyimpan XP, hearts, dan sertifikatmu.',
  },
  working: { en: 'Working…', id: 'Memproses…' },
  passwordHint: { en: 'At least 6 characters.', id: 'Minimal 6 karakter.' },
  usernameHint: {
    en: 'Shown on the leaderboard. Letters, numbers, underscore.',
    id: 'Tampil di papan peringkat. Huruf, angka, garis bawah.',
  },

  // password reset
  forgotPassword: { en: 'Forgot your password?', id: 'Lupa kata sandi?' },
  resetTitle: { en: 'Reset your password', id: 'Atur ulang kata sandi' },
  resetSub: {
    en: 'Type the email you signed up with and we will send you a link.',
    id: 'Ketik email yang kamu pakai mendaftar, dan kami kirimkan link-nya.',
  },
  resetSend: { en: 'Send the link', id: 'Kirim link-nya' },
  resetSentBody: {
    en: 'If that email has an account, a link is on its way. It works once and expires within the hour. Check the spam folder if it does not appear.',
    id: 'Kalau email itu punya akun, link-nya sedang dikirim. Ia hanya bisa dipakai sekali dan kedaluwarsa dalam sejam. Periksa folder spam kalau belum muncul.',
  },
  resetLocalNote: {
    en: 'Local mode sends no email, so here is the link:',
    id: 'Mode lokal tidak mengirim email, jadi ini link-nya:',
  },
  resetLocalOpen: { en: 'Open it', id: 'Buka' },
  newPasswordTitle: { en: 'Choose a new password', id: 'Pilih kata sandi baru' },
  newPasswordSub: {
    en: 'You will be signed in once it is saved.',
    id: 'Kamu akan langsung masuk setelah tersimpan.',
  },
  newPassword: { en: 'New password', id: 'Kata sandi baru' },
  newPasswordAgain: { en: 'Type it again', id: 'Ketik sekali lagi' },
  newPasswordSave: { en: 'Save it', id: 'Simpan' },
  newPasswordDone: { en: 'Saved. Taking you to your courses…', id: 'Tersimpan. Mengantarmu ke kursusmu…' },
  passwordMismatch: { en: 'The two do not match.', id: 'Keduanya tidak sama.' },
  changePassword: { en: 'Change password', id: 'Ganti kata sandi' },
  nameAndUsername: { en: 'Name & username', id: 'Nama & nama pengguna' },
  edit: { en: 'Edit', id: 'Ubah' },
  save: { en: 'Save', id: 'Simpan' },
  cancel: { en: 'Cancel', id: 'Batal' },
  profileSaved: { en: 'Saved.', id: 'Tersimpan.' },

  // sign-up confirmation
  signupConfirmTitle: { en: 'Check your email', id: 'Periksa emailmu' },
  signupConfirmBody: {
    en: 'Your account is created. Click the link we sent to confirm it, then sign in — the link works once and expires within the hour.',
    id: 'Akunmu sudah dibuat. Klik link yang kami kirim untuk mengonfirmasinya, lalu masuk — link-nya hanya berlaku sekali dan kedaluwarsa dalam sejam.',
  },

  // landing
  heroTitle: {
    en: 'Mathematics and code, one small win at a time.',
    id: 'Matematika dan coding, satu kemenangan kecil setiap kali.',
  },
  heroBody: {
    en: 'Master math and coding step by step with interactive lessons and a mini project in every topic. Finish a course and earn a certificate to mark what you have achieved.',
    id: 'Kuasai matematika dan coding selangkah demi selangkah melalui pelajaran interaktif dan mini proyek di setiap submateri. Selesaikan kursus dan raih sertifikat sebagai pencapaian belajarmu.',
  },
  getStarted: { en: 'Get started — free', id: 'Mulai — gratis' },
  iHaveAccount: { en: 'I already have an account', id: 'Saya sudah punya akun' },
  featScaffold: { en: 'Scaffolded practice', id: 'Latihan bertahap' },
  featScaffoldBody: {
    en: 'Watch a worked example, predict the answer, fill the blanks, put the steps in order, then do it yourself.',
    id: 'Mulai dari contoh yang dipandu, lengkapi bagian yang kosong, susun langkah penyelesaian, lalu kerjakan secara mandiri.',
  },
  featProjects: { en: 'A mini project every submodule', id: 'Mini proyek di setiap submateri' },
  featProjectsBody: {
    en: 'Real code running in your browser, or a problem set marked box by box — either way, checked properly.',
    id: 'Terapkan konsep yang baru dipelajari melalui mini proyek. Untuk coding, tulis dan jalankan kode langsung di browser.',
  },
  featCompete: { en: 'XP, hearts & weekly leaderboard', id: 'XP, nyawa, dan peringkat mingguan' },
  featCompeteBody: {
    en: 'Weekly XP resets so a fresh week is always a fair race.',
    id: 'Kumpulkan XP dari aktivitas belajar, jaga nyawa saat berlatih, dan pantau posisimu di papan peringkat mingguan.',
  },

  // dashboard
  continueLearning: { en: 'Continue learning', id: 'Lanjutkan belajar' },
  continueBtn: { en: 'Continue', id: 'Lanjutkan' },
  startCourse: { en: 'Start course', id: 'Mulai kursus' },
  yourCourses: { en: 'Your courses', id: 'Kursusmu' },
  browseCatalog: { en: 'Browse catalog', id: 'Lihat katalog' },
  noCourses: { en: 'You have not enrolled in anything yet.', id: 'Kamu belum mengambil kursus apa pun.' },
  weekXp: { en: 'XP this week', id: 'XP minggu ini' },
  totalXpLabel: { en: 'Total XP', id: 'Total XP' },
  trophies: { en: 'Trophies', id: 'Trofi' },
  rank: { en: 'Rank', id: 'Peringkat' },

  // catalog
  catalogTitle: { en: 'Courses', id: 'Kursus' },
  trackCode: { en: 'Programming', id: 'Pemrograman' },
  trackMath: { en: 'Mathematics', id: 'Matematika' },
  pathsTitle: { en: 'Career paths', id: 'Jalur karier' },
  pathsBlurb: {
    en: 'A path bundles several courses into one goal, and pays out one certificate at the end.',
    id: 'Jalur menggabungkan beberapa kursus jadi satu tujuan, dan memberi satu sertifikat di akhir.',
  },
  enroll: { en: 'Enroll', id: 'Ambil' },
  enrolled: { en: 'Enrolled', id: 'Diambil' },
  comingSoon: { en: 'Coming soon', id: 'Segera hadir' },
  requiresLabel: { en: 'Requires', id: 'Prasyarat' },
  lessonsWord: { en: 'lessons', id: 'pelajaran' },
  projectsWord: { en: 'mini projects', id: 'mini proyek' },

  // course map
  backToCourse: { en: 'Back to course', id: 'Kembali ke kursus' },
  locked: { en: 'Locked', id: 'Terkunci' },
  lockedHint: { en: 'Finish the step before it to unlock.', id: 'Selesaikan langkah sebelumnya untuk membukanya.' },
  done: { en: 'Done', id: 'Selesai' },
  miniProject: { en: 'Mini project', id: 'Mini proyek' },
  courseProgress: { en: 'Course progress', id: 'Progres kursus' },

  // lesson player
  check: { en: 'Check', id: 'Periksa' },
  previousStep: { en: 'Back', id: 'Kembali' },
  continueNext: { en: 'Continue', id: 'Lanjut' },
  skipStep: { en: 'Skip', id: 'Lewati' },
  runCode: { en: 'Run', id: 'Jalankan' },
  runTests: { en: 'Run tests', id: 'Jalankan tes' },
  hint: { en: 'Hint', id: 'Petunjuk' },
  showSolution: { en: 'Show solution', id: 'Lihat solusi' },
  showWorking: { en: 'Show the working', id: 'Lihat penyelesaian' },
  correct: { en: 'Correct!', id: 'Benar!' },
  notQuite: { en: 'Not quite.', id: 'Belum tepat.' },
  tryAgainHint: { en: 'Look back at the worked example above and try again.', id: 'Lihat lagi contoh yang sudah dikerjakan di atas, lalu coba lagi.' },
  yourAnswer: { en: 'Your answer', id: 'Jawabanmu' },
  output: { en: 'Output', id: 'Keluaran' },
  expected: { en: 'Expected', id: 'Diharapkan' },
  worked: { en: 'Worked example', id: 'Contoh' },
  dragToOrder: { en: 'Put the lines in the right order.', id: 'Susun baris-baris ini dengan urutan yang benar.' },
  moveUp: { en: 'Move up', id: 'Naikkan' },
  moveDown: { en: 'Move down', id: 'Turunkan' },
  lessonComplete: { en: 'Lesson complete', id: 'Pelajaran selesai' },
  projectComplete: { en: 'Project complete', id: 'Proyek selesai' },
  earnedXp: { en: 'XP earned', id: 'XP diperoleh' },
  backToMap: { en: 'Back to the map', id: 'Kembali ke peta' },
  nextLesson: { en: 'Next lesson', id: 'Pelajaran berikutnya' },
  requirements: { en: 'What it must do', id: 'Yang harus dilakukan' },
  allTestsPass: { en: 'All checks passed!', id: 'Semua pemeriksaan lolos!' },
  someTestsFail: { en: 'Some checks did not pass yet.', id: 'Beberapa pemeriksaan belum lolos.' },
  loadingPython: { en: 'Starting Python…', id: 'Menyalakan Python…' },
  loadingPythonNote: {
    en: 'First run downloads the Python runtime. It is cached afterward.',
    id: 'Jalan pertama men-download runtime Python. Setelah itu tersimpan di cache.',
  },

  // hearts
  hearts: { en: 'Hearts', id: 'Hearts' },
  outOfHearts: { en: 'Out of hearts', id: 'Hearts habis' },
  outOfHeartsBody: {
    en: 'You lose a heart for a wrong answer. One comes back every 15 minutes.',
    id: 'Kamu kehilangan satu heart tiap jawaban salah. Satu kembali setiap 15 menit.',
  },
  nextHeartIn: { en: 'Next heart in', id: 'Heart berikutnya dalam' },
  fullHearts: { en: 'All hearts full', id: 'Hearts penuh' },
  practiceAnyway: { en: 'Keep practicing (no XP)', id: 'Tetap berlatih (tanpa XP)' },
  waitForHeart: { en: 'Wait for a heart', id: 'Tunggu heart' },

  // leaderboard
  lbWeekly: { en: 'Weekly XP', id: 'XP Mingguan' },
  lbAllTime: { en: 'All-time XP', id: 'XP Sepanjang Masa' },
  lbTrophies: { en: 'Trophies', id: 'Trofi' },
  lbPuzzles: { en: 'Games', id: 'Permainan' },
  lbTrackAll: { en: 'Everything', id: 'Semua' },
  lbTrackNote: {
    en: 'Only XP earned in this half of the catalog counts here.',
    id: 'Hanya XP yang diperoleh di bagian katalog ini yang dihitung di sini.',
  },
  lbWeeklyNote: {
    en: 'Counts XP earned since Monday. Resets every week.',
    id: 'Menghitung XP sejak Senin. Direset tiap minggu.',
  },
  lbTrophyNote: {
    en: 'Trophies are awarded for finishing modules, courses, and paths.',
    id: 'Trofi diberikan untuk menuntaskan modul, kursus, dan jalur.',
  },
  you: { en: 'you', id: 'kamu' },
  empty: { en: 'Nothing here yet.', id: 'Belum ada apa-apa di sini.' },

  // share (medals, trophies, certificates)
  share: { en: 'Share', id: 'Bagikan' },
  shareCopied: { en: 'Copied!', id: 'Tersalin!' },

  // medals (profile)
  medals: { en: 'Medals', id: 'Medali' },
  medalGold: { en: 'Weekly gold', id: 'Emas mingguan' },
  medalSilver: { en: 'Weekly silver', id: 'Perak mingguan' },
  medalBronze: { en: 'Weekly bronze', id: 'Perunggu mingguan' },
  medalAllTime: { en: 'All-time', id: 'Sepanjang masa' },
  medalRank1: { en: '1st place, overall', id: 'Peringkat 1, keseluruhan' },
  medalRank2: { en: '2nd place, overall', id: 'Peringkat 2, keseluruhan' },
  medalRank3: { en: '3rd place, overall', id: 'Peringkat 3, keseluruhan' },
  medalsEmpty: {
    en: 'No medals yet — place in the top 3 for a week, or all-time, to earn one.',
    id: 'Belum ada medali — masuk 3 besar mingguan, atau sepanjang masa, untuk mendapatkannya.',
  },

  // profile / certificate
  certificates: { en: 'Certificates', id: 'Sertifikat' },
  noCertificates: {
    en: 'Finish a course or a career path to earn one.',
    id: 'Selesaikan sebuah kursus atau jalur karier untuk mendapatkannya.',
  },
  viewCertificate: { en: 'View certificate', id: 'Lihat sertifikat' },
  print: { en: 'Print / Save as PDF', id: 'Cetak / Simpan PDF' },
  certificateOf: { en: 'Certificate of Completion', id: 'Sertifikat Kelulusan' },
  awardedTo: { en: 'This certifies that', id: 'Diberikan kepada' },
  hasCompleted: { en: 'has successfully completed', id: 'telah menyelesaikan' },
  issuedOn: { en: 'Issued on', id: 'Diterbitkan pada' },
  serial: { en: 'Serial', id: 'Nomor seri' },
  courseWord: { en: 'course', id: 'kursus' },
  pathWord: { en: 'career path', id: 'jalur karier' },
  language: { en: 'Language', id: 'Bahasa' },
  memberSince: { en: 'Member since', id: 'Bergabung sejak' },

  // another learner's profile (opened from the leaderboard)
  backToLeaderboard: { en: '← Leaderboard', id: '← Papan Peringkat' },
  profileNotFound: {
    en: "We couldn't find that learner.",
    id: 'Pembelajar itu tidak ditemukan.',
  },
  profileLoadError: {
    en: "This profile couldn't be loaded right now. Please try again in a moment.",
    id: 'Profil ini belum bisa dimuat saat ini. Coba lagi sebentar lagi.',
  },
  // guide + FAQ page
  helpTitle: { en: 'Nunada Academy Guide', id: 'Panduan Nunada Academy' },
  helpIntro: {
    en: 'New here? This page shows how Nunada Academy works, then answers the questions people ask most.',
    id: 'Baru di sini? Halaman ini menunjukkan cara kerja Nunada Academy, lalu menjawab pertanyaan yang paling sering diajukan.',
  },
  helpStartTitle: { en: 'Getting started', id: 'Mulai belajar' },
  helpFaqTitle: { en: 'Frequently asked questions', id: 'Pertanyaan yang sering diajukan' },
  helpReady: { en: 'Ready to begin?', id: 'Siap mulai?' },
  profileNoTrophies: { en: 'No trophies yet.', id: 'Belum ada trofi.' },
  profileNoCertificates: { en: 'No certificates yet.', id: 'Belum ada sertifikat.' },
  profileNoMedals: { en: 'No medals yet.', id: 'Belum ada medali.' },

  // playground
  playgroundTitle: { en: 'Playground', id: 'Playground' },
  playgroundBlurb: {
    en: 'A scratch space. Nothing here is graded and nothing costs a heart.',
    id: 'Ruang bebas. Tidak ada yang dinilai dan tidak ada yang memakan heart.',
  },
  clearOutput: { en: 'Clear', id: 'Bersihkan' },
  stdinLabel: { en: 'Input (one line per input() call)', id: 'Input (satu baris per pemanggilan input())' },
  templates: { en: 'Templates', id: 'Templat' },

  // teacher
  navTeacher: { en: 'Class', id: 'Kelas' },
  teacherTitle: { en: 'Class', id: 'Kelas' },
  teacherIntro: {
    en: 'Everyone who has an account, and what they have finished. Only teachers can open this.',
    id: 'Semua yang punya akun, dan apa saja yang sudah mereka selesaikan. Hanya guru yang bisa membukanya.',
  },
  teacherDenied: {
    en: 'This page is for teachers. If it should be yours, ask whoever runs the project to set your role.',
    id: 'Halaman ini untuk guru. Kalau seharusnya milikmu, minta pengelola proyek menyetel peranmu.',
  },
  teacherLocalNote: {
    en: 'Local mode: these learners live in this browser only, and six of them are invented.',
    id: 'Mode lokal: pembelajar ini hanya ada di browser ini, dan enam di antaranya karangan.',
  },
  tabRoster: { en: 'Everyone', id: 'Semua' },
  tabByCourse: { en: 'By course', id: 'Per kursus' },
  thLearner: { en: 'Learner', id: 'Pembelajar' },
  thCourse: { en: 'Course', id: 'Kursus' },
  thJoined: { en: 'Joined', id: 'Bergabung' },
  thLessons: { en: 'Lessons', id: 'Pelajaran' },
  thProjects: { en: 'Projects', id: 'Proyek' },
  thLastActive: { en: 'Last active', id: 'Terakhir aktif' },
  statLearners: { en: 'Learners', id: 'Pembelajar' },
  statActiveWeek: { en: 'Active this week', id: 'Aktif minggu ini' },
  statFinished: { en: 'Finished a course', id: 'Menuntaskan kursus' },
  neverStarted: { en: 'Never started', id: 'Belum mulai' },
  today: { en: 'Today', id: 'Hari ini' },
  daysAgo: { en: 'd ago', id: 'hari lalu' },
  teacherBadge: { en: 'Teacher', id: 'Guru' },
  noLearners: { en: 'Nobody has signed up yet.', id: 'Belum ada yang mendaftar.' },
  notStartedCourse: { en: 'Not started', id: 'Belum dimulai' },

  // roles: students, teachers (approved by an admin) and the admin
  navAdmin: { en: 'Admin', id: 'Admin' },
  adminTitle: { en: 'Admin', id: 'Admin' },
  teacherIntroOwn: {
    en: 'The students who chose you as their teacher, and what they have finished. You see nobody else.',
    id: 'Siswa yang memilihmu sebagai guru, dan apa saja yang sudah mereka selesaikan. Kamu tidak melihat siswa lain.',
  },
  adminIntro: {
    en: 'Every student in every class, and the teachers waiting for your approval.',
    id: 'Semua siswa di semua kelas, dan guru yang menunggu persetujuanmu.',
  },
  classCodeHint: {
    en: 'Students join your class by typing your username when they take a course:',
    id: 'Siswa bergabung ke kelasmu dengan mengetik username-mu saat mengambil kursus:',
  },
  pendingTitle: { en: 'Waiting for approval', id: 'Menunggu persetujuan' },
  pendingBody: {
    en: 'Your teacher account has been created. An admin has to approve it before you can see a class. Until then you can use the courses like a student.',
    id: 'Akun gurumu sudah dibuat. Admin perlu menyetujuinya sebelum kamu dapat melihat kelas. Sampai saat itu kamu bisa memakai kursus seperti siswa.',
  },
  rejectedBody: {
    en: 'Your teacher account was not approved. If that is a mistake, ask the admin of Nunada Academy.',
    id: 'Akun gurumu tidak disetujui. Jika itu keliru, tanyakan kepada admin Nunada Academy.',
  },
  tabTeachers: { en: 'Teachers', id: 'Guru' },
  thTeacher: { en: 'Teacher', id: 'Guru' },
  thStudents: { en: 'Students', id: 'Siswa' },
  thStatus: { en: 'Status', id: 'Status' },
  approvalPending: { en: 'Waiting', id: 'Menunggu' },
  approvalApproved: { en: 'Approved', id: 'Disetujui' },
  approvalRejected: { en: 'Not approved', id: 'Ditolak' },
  approveBtn: { en: 'Approve', id: 'Setujui' },
  rejectBtn: { en: 'Turn down', id: 'Tolak' },
  noTeachers: { en: 'No teacher has signed up yet.', id: 'Belum ada guru yang mendaftar.' },
  allTeachers: { en: 'All teachers', id: 'Semua guru' },
  // sign-up
  signUpAs: { en: 'I am signing up as', id: 'Saya mendaftar sebagai' },
  asStudent: { en: 'a student', id: 'siswa' },
  asTeacher: { en: 'a teacher', id: 'guru' },
  teacherSignupNote: {
    en: 'A teacher account has to be approved by an admin before it can see a class.',
    id: 'Akun guru harus disetujui admin sebelum dapat melihat kelas.',
  },
  teacherConfirmNote: {
    en: 'After you confirm your email, an admin still has to approve your teacher account.',
    id: 'Setelah kamu mengonfirmasi email, admin masih harus menyetujui akun gurumu.',
  },
  // choosing a teacher
  teacherPromptLabel: { en: "Your teacher's username (optional)", id: 'Username gurumu (opsional)' },
  teacherPromptHint: {
    en: 'If your teacher gave you a username, type it here. Leave it empty to study with Nunada.',
    id: 'Kalau gurumu memberimu username, ketik di sini. Kosongkan untuk belajar bersama Nunada.',
  },
  teacherPromptGo: { en: 'Enroll', id: 'Ambil' },
  myTeacher: { en: 'My teacher', id: 'Guruku' },
  myTeacherDefault: { en: '(you study with Nunada)', id: '(kamu belajar bersama Nunada)' },
  myTeacherChange: { en: 'Change teacher', id: 'Ganti guru' },
  myTeacherSave: { en: 'Save', id: 'Simpan' },
  myTeacherSaved: { en: 'Saved.', id: 'Tersimpan.' },
  myTeacherHint: {
    en: 'Your teacher sees your progress in the courses. Leave it empty to study with Nunada.',
    id: 'Gurumu melihat kemajuanmu di kursus. Kosongkan untuk belajar bersama Nunada.',
  },
  moveStudent: { en: 'Move to', id: 'Pindahkan ke' },
  moveBtn: { en: 'Move', id: 'Pindah' },
  moveDone: { en: 'Moved.', id: 'Sudah dipindahkan.' },
  moveFailed: { en: 'The student could not be moved. Try again.', id: 'Siswa tidak dapat dipindahkan. Coba lagi.' },
  moveHint: {
    en: 'Move a student to another approved teacher, or to Nunada, with the menu in the last column.',
    id: 'Pindahkan siswa ke guru lain yang sudah disetujui, atau ke Nunada, dengan menu di kolom terakhir.',
  },
  tabFeedback: { en: 'Feedback', id: 'Masukan' },
  feedbackNone: { en: 'Nobody has sent feedback yet.', id: 'Belum ada yang mengirim masukan.' },
  feedbackFailed: {
    en: 'The feedback could not be loaded. If you have just updated the app, run supabase/roles.sql again.',
    id: 'Masukan tidak dapat dimuat. Kalau baru memperbarui aplikasi, jalankan supabase/roles.sql sekali lagi.',
  },
  feedbackCount: { en: 'Messages', id: 'Pesan' },
  feedbackAverage: { en: 'Average rating', id: 'Nilai rata-rata' },
  feedbackCommented: { en: 'With a comment', id: 'Dengan komentar' },
  feedbackNoComment: { en: 'No comment', id: 'Tanpa komentar' },
  feedbackDeleted: { en: 'Deleted account', id: 'Akun yang sudah dihapus' },
  roleAdminBadge: { en: 'Admin', id: 'Admin' },
  roleTeacherBadge: { en: 'Teacher', id: 'Guru' },

  // misc
  loading: { en: 'Loading…', id: 'Memuat…' },
  errorGeneric: { en: 'Something went wrong.', id: 'Terjadi kesalahan.' },
  localModeBadge: { en: 'Local mode', id: 'Mode lokal' },
  localModeNote: {
    en: 'No Supabase keys found, so accounts and progress are stored in this browser only.',
    id: 'Kunci Supabase tidak ditemukan, jadi akun dan progres hanya tersimpan di browser ini.',
  },
  of: { en: 'of', id: 'dari' },
  complete: { en: 'complete', id: 'selesai' },

  // feedback
  feedbackButton: { en: 'Give feedback', id: 'Beri masukan' },
  feedbackTitle: { en: 'How is it going?', id: 'Bagaimana sejauh ini?' },
  feedbackRatingLabel: { en: 'Rate your experience', id: 'Nilai pengalamanmu' },
  feedbackCommentLabel: { en: 'Anything you want to add? (optional)', id: 'Ada yang ingin ditambahkan? (opsional)' },
  feedbackSubmit: { en: 'Send', id: 'Kirim' },
  feedbackThanks: { en: 'Thanks for the feedback!', id: 'Terima kasih atas masukannya!' },
  feedbackError: { en: 'Could not send that — try again.', id: 'Gagal mengirim — coba lagi.' },
} as const

export type UiKey = keyof typeof ui
