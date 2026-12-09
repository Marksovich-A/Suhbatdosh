// "Ishga yordam" bo'limi mazmuni. Matnni shu fayldan o'zgartirasiz.

export const market = {
  source: "https://www.spot.uz/ru/2026/11/20/it-jobs/",
  note: "hh.uz tadqiqoti, 2026-yil oktyabr (Spot.uz, maqola rus tilida)",
  stats: [
    { value: "+16%", label: "IT rezyumelari, bir yilda" },
    { value: "−13%", label: "IT vakansiyalari, bir yilda" },
    { value: "−40%", label: "dasturchi vakansiyalari" },
    { value: "6%", label: "IT vakansiyalarining tajriba talab qilmaydigani" },
    { value: "8,2 mln", label: "so'm — IT bo'yicha median maosh taklifi" },
  ],
  takeaway:
    "Tajribasiz kirish qiyinlashgan. Shuning uchun ishlaydigan loyiha, tushuntira olish va ko'p joyga muntazam murojaat qilish hal qiluvchi.",
};

export const projects = {
  junior: [
    {
      id: "j-portfolio",
      title: "Shaxsiy portfolio sayt",
      why: "Semantik HTML, moslashuvchan verstka va deploy qila olishingizni ko'rsatadi.",
      stack: "HTML, CSS, ozgina JavaScript, GitHub Pages yoki Vercel",
      time: "3–5 kun",
      features: ["O'zim haqimda va aloqa", "2–3 loyiha kartasi: havola + kod", "Telefonda bekamu ko'st ko'rinish", "Yorug' va tungi mavzu", "Lighthouse accessibility 90+"],
      start: ["Qog'ozda 4 bo'limni chizing", "Mobil ko'rinishdan boshlang", "Birinchi kuniyoq deploy qiling"],
      talk: "Qaysi joyni responsive qilishda qiynalganingiz va qanday yechganingizni ayting.",
    },
    {
      id: "j-todo",
      title: "Vazifalar ro'yxati (React)",
      why: "State, ro'yxat, forma va key bilan ishlashni isbotlaydi.",
      stack: "React, Vite, localStorage",
      time: "3–4 kun",
      features: ["Qo'shish, tahrirlash, o'chirish", "Bajarildi deb belgilash", "Filtr: hammasi, faol, tugagan", "Sahifa yangilansa saqlanib qolishi", "Bo'sh holat uchun xabar"],
      start: ["Komponentlarni chizib chiqing", "Avval statik ro'yxat, keyin state", "localStorage'ni oxirida qo'shing"],
      talk: "Nega state App'da turgani va nega indeksni key qilmaganingizni tushuntiring.",
    },
    {
      id: "j-valyuta",
      title: "Valyuta kurslari va konverter",
      why: "API'dan ma'lumot olish, loading va error holatlarini ko'rsatadi.",
      stack: "React, fetch, Markaziy bank JSON API (cbu.uz/uz/arkhiv-kursov-valyut/json/)",
      time: "4–5 kun",
      features: ["Kurslar jadvali va qidiruv", "So'm ↔ valyuta konverteri", "Yuklanmoqda va xato holatlari", "Sevimli valyutalarni saqlash", "Kurs sanasini ko'rsatish"],
      start: ["Javob JSON'ini brauzerda ko'rib chiqing", "Brauzerda CORS xatosi chiqsa, Vercel funksiyasi bilan proxy yozing", "Nominal maydonini hisobga oling"],
      talk: "CORS yoki xato holatini qanday hal qilganingiz — suhbat uchun tayyor hikoya.",
    },
    {
      id: "j-obhavo",
      title: "Ob-havo ilovasi",
      why: "Qidiruv, asinxron so'rov va shartli renderni mashq qildiradi.",
      stack: "React, Open-Meteo API (kalitsiz)",
      time: "3–4 kun",
      features: ["Shahar bo'yicha qidiruv", "7 kunlik prognoz", "So'nggi qidirilgan shaharlar", "Ob-havoga mos fon va belgi", "Topilmadi holati"],
      start: ["Geocoding va forecast so'rovlarini alohida sinang", "Ikkala so'rovni bitta funksiyaga birlashtiring"],
      talk: "Ikki ketma-ket so'rov va xatolarni qanday boshqarganingizni ayting.",
    },
  ],
  strong: [
    {
      id: "s-dokon",
      title: "Mini internet-do'kon",
      why: "Routing, global holat va URL bilan ishlashni ko'rsatadi.",
      stack: "React Router, Context yoki Zustand, dummyjson.com",
      time: "1–2 hafta",
      features: ["Katalog va mahsulot sahifasi", "Qidiruv, filtr, saralash URL'da", "Savatcha: son, jami, saqlanishi", "Sahifalash yoki infinite scroll", "Skeleton va xato holatlari", "404 sahifa"],
      start: ["Marshrutlarni yozib chiqing", "API qatlamini alohida faylga chiqaring", "Savatcha mantiqini custom hook qiling"],
      talk: "Filtr holatini nega URL'da saqlaganingiz — kuchli javob.",
    },
    {
      id: "s-xarajat",
      title: "Xarajatlar hisobchisi",
      why: "Forma validatsiyasi, hisob-kitob va grafikni ko'rsatadi.",
      stack: "React, React Hook Form, Zod, SVG yoki Chart.js",
      time: "1 hafta",
      features: ["Kirim va chiqim qo'shish", "Kategoriya va oy bo'yicha filtr", "Grafik va jami", "CSV eksport", "Validatsiya xabarlari"],
      start: ["Ma'lumot modelini yozing", "Hisoblanadigan qiymatni state qilmang"],
      talk: "Hosila qiymatlarni qayerda hisoblaganingizni tushuntiring.",
    },
    {
      id: "s-navbat",
      title: "Navbat va band qilish tizimi",
      why: "Autentifikatsiya, real ma'lumot bazasi va rollarni ko'rsatadi.",
      stack: "React, Firebase Auth va Firestore",
      time: "2 hafta",
      features: ["Ro'yxatdan o'tish va kirish", "Joy band qilish va navbat", "Real vaqtda yangilanish", "Admin sahifasi", "Xavfsizlik qoidalari (rules)"],
      start: ["Kolleksiyalarni loyihalang", "Qoidalarni boshidan yozing", "Ikki foydalanuvchi bilan sinang"],
      talk: "Ikki kishi bir joyni bir vaqtda band qilsa nima bo'lishini ayting.",
    },
    {
      id: "s-kanban",
      title: "Kanban doska",
      why: "Murakkab state, drag and drop va klaviatura qulayligini ko'rsatadi.",
      stack: "React, useReducer, dnd-kit",
      time: "1–2 hafta",
      features: ["Ustun va kartalar", "Sichqoncha va klaviatura bilan ko'chirish", "Bekor qilish (undo)", "Saqlanish", "useReducer testlari"],
      start: ["Reducer'ni UI'siz yozib, test qiling", "Drag'ni oxirida ulang"],
      talk: "Nega useReducer tanlaganingizni misol bilan ayting.",
    },
  ],
  middle: [
    {
      id: "m-admin",
      title: "Admin panel: rollar va katta jadval",
      why: "Real mahsulotdagi eng keng tarqalgan ishni to'liq ko'rsatadi.",
      stack: "TypeScript, React, TanStack Query va Table, MSW, Vitest",
      time: "3–4 hafta",
      features: ["Server sahifalash, filtr, saralash", "Rollarga qarab ruxsat", "Optimistic update va rollback", "Virtualizatsiya", "Integratsiya va E2E testlar", "CI pipeline"],
      start: ["API shartnomasini Zod bilan yozing", "MSW bilan soxta server qiling", "CI'ni birinchi kuni ulang"],
      talk: "Kesh invalidatsiyasi va optimistic update qarorlarini tushuntiring.",
    },
    {
      id: "m-uikit",
      title: "Mini UI kutubxona",
      why: "Komponent API'si, accessibility va hujjatlashni ko'rsatadi.",
      stack: "TypeScript, Storybook, Testing Library, axe",
      time: "2–3 hafta",
      features: ["Button, Input, Modal, Tabs, Select", "Klaviatura va fokus boshqaruvi", "Mavzu tokenlari", "Hujjat va misollar", "npm paket sifatida build"],
      start: ["Modal'dan boshlang — eng ko'p narsa o'rgatadi", "WAI-ARIA namunalarini o'qing"],
      talk: "Kompozitsiya yoki boolean props tanlovingizni asoslang.",
    },
    {
      id: "m-next",
      title: "SSR bilan kontent sayti",
      why: "Rendering strategiyalari, SEO va Core Web Vitals'ni ko'rsatadi.",
      stack: "Next.js, TypeScript, headless CMS yoki Markdown",
      time: "2 hafta",
      features: ["Statik va server sahifalar", "Meta, sitemap, OG rasm", "Rasm va shrift optimizatsiyasi", "LCP, INP, CLS o'lchovi", "Performance budget"],
      start: ["Har sahifa uchun strategiyani yozing", "Birinchi o'lchovni saqlab qo'ying"],
      talk: "Oldin va keyingi metrikalarni raqam bilan ko'rsating.",
    },
    {
      id: "m-ai",
      title: "AI yordamchi chat",
      why: "Streaming, xavfsiz backend proxy va xato holatlarini ko'rsatadi.",
      stack: "React, server funksiyasi, istalgan AI API",
      time: "1–2 hafta",
      features: ["Javobni oqim bilan ko'rsatish", "To'xtatish va qayta yuborish", "Kalit faqat serverda", "Rate limit va xato xabarlari", "Markdown'ni xavfsiz chiqarish"],
      start: ["Kalitni .env'ga qo'ying, hech qachon brauzerga bermang", "Avval oddiy so'rov, keyin streaming"],
      talk: "Nega kalit brauzerda bo'lmasligi kerakligini tushuntiring.",
    },
  ],
  senior: [
    {
      id: "x-monorepo",
      title: "Monorepo: dizayn tizimi va ikki ilova",
      why: "Katta kod bazasini tashkil qilish va jamoa uchun jarayon qurishni ko'rsatadi.",
      stack: "pnpm workspaces, Turborepo, Changesets, GitHub Actions",
      time: "3–5 hafta",
      features: ["Umumiy UI va config paketlari", "Faqat o'zgargan paketni qurish", "Versiyalash va changelog", "Vizual testlar", "Hissa qo'shish qo'llanmasi"],
      start: ["Paket chegaralarini chizing", "Qarorlarni qisqa ADR'larda yozing"],
      talk: "Nega monorepo va qanday muqobillarni ko'rib chiqqaningizni ayting.",
    },
    {
      id: "x-perf",
      title: "Performance qutqaruvi (case study)",
      why: "O'lchash, sababni topish va natijani isbotlashni ko'rsatadi.",
      stack: "Lighthouse CI, web-vitals, DevTools",
      time: "1–2 hafta",
      features: ["Sekin ilovaning boshlang'ich o'lchovi", "Sabablar ro'yxati va ustuvorlik", "Kamida 3 tuzatish", "Oldin va keyin jadvali", "CI'da budget"],
      start: ["O'z eski loyihangiz yoki ochiq manbani oling", "Har o'zgarishni alohida o'lchang"],
      talk: "System design suhbatida shu hikoya sizni ajratib turadi.",
    },
    {
      id: "x-offline",
      title: "Offline-first PWA",
      why: "Sinxronizatsiya, konflikt va ishonchlilik haqida o'ylashni ko'rsatadi.",
      stack: "Service Worker, IndexedDB, TypeScript",
      time: "3–4 hafta",
      features: ["Internetsiz to'liq ishlash", "Outbox navbati", "Konflikt qoidasi", "Sinxron holati UI'da", "Versiya yangilanishi"],
      start: ["Konflikt qoidasini koddan oldin yozing", "Tarmoqni o'chirib sinang"],
      talk: "Qaysi konflikt strategiyasini va nega tanlaganingizni ayting.",
    },
    {
      id: "x-observ",
      title: "Frontend kuzatuv paneli",
      why: "Production mas'uliyati: xato, tezlik va release nazorati.",
      stack: "web-vitals, kichik backend, dashboard",
      time: "2–3 hafta",
      features: ["Xatolarni yig'ish va guruhlash", "Real Core Web Vitals", "Release bo'yicha solishtirish", "Alert chegarasi", "Shaxsiy ma'lumotni tozalash"],
      start: ["Qaysi savolga javob berishini yozing", "Avval bitta metrikani oxirigacha ulang"],
      talk: "Alert shovqinini qanday kamaytirganingizni ayting.",
    },
  ],
};

export const cvChecklist = [
  "1 sahifa, PDF, fayl nomi: Ism_Familiya_Frontend.pdf",
  "Yuqorida telefon, email, Telegram, GitHub va portfolio havolasi",
  "2–3 qatorli qisqa tanishtiruv: yo'nalish va asosiy stack",
  "Har loyihada: nima qiladi, siz nima qildingiz, havola va kod",
  "Faqat suhbatda tushuntira oladigan texnologiyalarni yozing",
  "O'qish: kurs yoki universitet, yillar",
  "Vakansiyadagi talablarga moslab tartiblang",
  "Imlo xatolarini boshqa odamga tekshirtiring",
];

export const githubChecklist = [
  "Profilda ism, qisqa tavsif va portfolio havolasi",
  "Eng yaxshi 3–4 repo \"pinned\" qilingan",
  "Har README'da: skrinshot, demo havola, ishga tushirish buyruqlari",
  "Commit xabarlari tushunarli",
  ".env va kalitlar repoda yo'q",
];

export const whereToSearch = [
  { title: "hh.uz", text: "Frontend, React, JavaScript kalit so'zlari bo'yicha obuna yoqing va yangi e'longa birinchi kuni javob bering." },
  { title: "LinkedIn", text: "Profilni inglizcha to'ldiring, kompaniyalardagi dasturchi va recruiter'larga qisqa, aniq xabar yozing." },
  { title: "Telegram", text: "IT vakansiya kanallari va hamjamiyat guruhlarini kuzating." },
  { title: "Kompaniya saytlari", text: "Qiziqtirgan 15–20 kompaniya ro'yxatini tuzib, \"Karyera\" sahifasini haftada bir tekshiring." },
  { title: "Tanishlar va tadbirlar", text: "O'qituvchi, kursdoshlar, meetup va hakatonlar: tavsiya orqali javob olish ancha oson." },
  { title: "Amaliyot va kichik buyurtma", text: "Internship yoki kichik biznes uchun sayt — birinchi real tajriba." },
];

export const templates = [
  {
    id: "first",
    title: "Recruiter'ga birinchi xabar",
    uz: "Assalomu alaykum! Men [Ism], frontend dasturchiman (JavaScript, React). [Kompaniya]dagi [lavozim] vakansiyasi qiziqtirdi. Eng yaqin loyiham: [havola] — [bir gapda nima qiladi]. CV'imni ilova qildim. Qisqa suhbat uchun vaqt ajrata olsangiz, xursand bo'lardim. Rahmat!",
    en: "Hello! My name is [Name], I'm a frontend developer (JavaScript, React). I'm interested in the [role] position at [Company]. A recent project of mine: [link] — [one line about it]. I've attached my CV and would be glad to have a short call. Thank you!",
  },
  {
    id: "email",
    title: "CV bilan email",
    uz: "Mavzu: [Lavozim] uchun ariza — [Ism Familiya]\n\nAssalomu alaykum!\n[Lavozim] vakansiyasiga ariza topshiryapman. React va JavaScript bilan [loyihalar soni] ta loyiha qilganman, masalan [loyiha]: [natija yoki asosiy imkoniyat]. Kodim: [GitHub]. CV ilovada.\nSuhbatga taklif qilsangiz, minnatdor bo'laman.\nHurmat bilan, [Ism], [telefon]",
    en: "Subject: Application for [Role] — [Full name]\n\nHello,\nI'd like to apply for the [Role] position. I've built [number] projects with React and JavaScript, for example [project]: [outcome or key feature]. Code: [GitHub]. My CV is attached.\nI'd welcome the chance to talk.\nBest regards, [Name], [phone]",
  },
  {
    id: "thanks",
    title: "Suhbatdan keyin rahmat",
    uz: "Assalomu alaykum, [Ism]! Bugungi suhbat uchun rahmat. [Muhokama qilingan mavzu] haqidagi suhbat ayniqsa qiziq bo'ldi. Jamoaga qo'shilishdan xursand bo'lardim. Qo'shimcha ma'lumot kerak bo'lsa, yozing.",
    en: "Hi [Name], thank you for your time today. I especially enjoyed discussing [topic]. I'd be happy to join the team — let me know if you need anything else from me.",
  },
  {
    id: "followup",
    title: "Javob kelmasa (5–7 ish kunidan keyin)",
    uz: "Assalomu alaykum! [Sana]da [lavozim] bo'yicha suhbatdan o'tgan edim. Jarayon qaysi bosqichda ekanini bilsam bo'ladimi? Qiziqishim saqlanib qolgan. Rahmat!",
    en: "Hello! I interviewed for the [role] position on [date]. Could you share where the process stands? I'm still very interested. Thank you!",
  },
  {
    id: "feedback",
    title: "Rad javobidan keyin fikr so'rash",
    uz: "Javob uchun rahmat. O'sishim uchun 1–2 ta maslahat bera olasizmi: qaysi mavzuni mustahkamlashim kerak? Kelajakda yana ariza topshirishdan xursand bo'laman.",
    en: "Thank you for letting me know. Could you share one or two things I should improve? I'd be glad to apply again in the future.",
  },
];

export const dayChecklist = [
  "Vakansiya va kompaniya haqida yana bir bor o'qing",
  "\"O'zingiz haqingizda\" javobini ovoz chiqarib aytib ko'ring",
  "Loyihalaringiz havolasi ochilishini tekshiring",
  "Onlayn bo'lsa: internet, kamera, mikrofon, zaryad",
  "Tinch joy, bildirishnomalar o'chiq",
  "Suhbatdoshga beradigan 2–3 savol",
  "10 daqiqa oldin tayyor bo'ling",
];

export const negotiation = [
  "Suhbatdan oldin shu daraja uchun maosh oralig'ini o'rganing.",
  "Imkon bo'lsa, avval ularning byudjetini so'rang; aytish kerak bo'lsa, oraliq ayting.",
  "Faqat maoshni emas: mentor, ish vaqti, sinov muddati, qayta ko'rib chiqish sanasini ham hisobga oling.",
  "Taklifni o'ylab ko'rishga 1–2 kun so'rash normal holat.",
  "Kelishuvni yozma ko'rinishda tasdiqlang.",
  "Bo'lmagan taklifni \"bor\" deb aytmang.",
];

export const plan30 = [
  { week: "1-hafta", title: "Poydevor", tasks: ["CV va GitHub'ni tartibga keltiring", "Har kuni 20 talik test ishlang", "HR savollariga javoblarni ovoz chiqarib ayting", "Bitta loyihani tanlab, rejasini yozing"] },
  { week: "2-hafta", title: "Loyiha", tasks: ["Birinchi loyihani tugatib, deploy qiling", "README va skrinshot qo'shing", "JavaScript bo'limini o'qib chiqing", "5 ta joyga ariza yuboring"] },
  { week: "3-hafta", title: "Mashq", tasks: ["Har kuni bitta suhbat qismini ishlang", "React mavzularini takrorlang", "Xato qilingan testlarni qayta ishlang", "10 ta joyga ariza yuboring"] },
  { week: "4-hafta", title: "Hujum", tasks: ["2 marta to'liq sinov suhbati o'ting", "Javobsiz arizalarga eslatma yozing", "10 ta yangi ariza yuboring", "Natijani tahlil qilib, keyingi oy rejasini tuzing"] },
];
