/* ====== SAYT MƏLUMATLARI — burada redaktə edin ======
   price: rəqəm  → "50 ₼"
          mətn   → olduğu kimi göstərilir (məs: "40 ₼-dən")
          null   → "Tezliklə"
*/

// Əlaqə nömrələri — number: göründüyü kimi (0 ilə), whatsapp: true → WhatsApp siyahısında da çıxır
const CONTACT = {
  phones: [
    { number: "070 544 31 11", whatsapp: true },
    { number: "051 332 21 13", whatsapp: true }
  ],
  instagram: "proqram.evi",       // yalnız istifadəçi adı (@ olmadan) — boş qalsa göstərilmir
  telegram: "",                   // boş qalsa göstərilmir
  email: "info@seyyarit.az"
};

// false → bütün qiymətlər gizlənir, yerinə "Qiyməti öyrən" (WhatsApp) düyməsi çıxır.
// Qiymətlər aşağıda saxlanılır — hazır olanda true edin.
const SHOW_PRICES = false;

// Ana səhifədəki "Populyar xidmətlər" — adlar aşağıdakı xidmət adları ilə eyni olmalıdır
const POPULAR = [
  "Windows 10 / 11 quraşdırılması və sazlanması",
  "Telefon ekranının dəyişdirilməsi",
  "Kompüter diaqnostikası",
  "Notebookun profilaktik təmizlənməsi + termal pasta",
  "Printerin quraşdırılması"
];

const SERVICE_CATEGORIES = [
  {
    id: "proqram",
    icon: "💿",
    title: "Proqram təminatı və lisenziyalar",
    services: [
      { name: "Windows 10 / 11 quraşdırılması və sazlanması", price: 50, desc: "Təmiz quraşdırma, drayverlər, yenilənmələr və lisenziya ilə aktivləşdirmə." },
      { name: "Formatlama + əməliyyat sisteminin quraşdırılması", price: "Sadə 60 ₼ · Gaming 80 ₼", desc: "Diskin formatlanması və sistemin sıfırdan qurulması." },
      { name: "macOS quraşdırılması", price: 60 },
      { name: "Əməliyyat sisteminin yenilənməsi", price: 50 },
      { name: "Drayverlərin quraşdırılması və yenilənməsi", price: 50 },
      { name: "MS Office quraşdırılması (lisenziyalı)", price: 100, desc: "Office 2021 / 365 — quraşdırma və lisenziyalanma." },
      { name: "Antivirus quraşdırılması və sazlanması", price: 30 },
      { name: "Proqramların quraşdırılması və sazlanması", price: "40 ₼-dən" },
      { name: "Dizayn proqramları", price: null, desc: "Adobe Photoshop, Illustrator, Premiere, After Effects, CorelDRAW və digərləri." },
      { name: "Memarlıq və mühəndislik proqramları", price: null, desc: "3ds Max, AutoCAD, Revit, SketchUp, Lumion, ArchiCAD və Autodesk paketləri." },
      { name: "Digər lisenziyalı proqramlar", price: null, desc: "Mühasibat, 1C və sahəyə xas proqramlar." }
    ]
  },
  {
    id: "komputer",
    icon: "💻",
    title: "Kompüter və notebook",
    services: [
      { name: "Kompüter diaqnostikası", price: 40 },
      { name: "Virus və zərərli proqramların təmizlənməsi", price: 30 },
      { name: "Kompüterin sürətinin optimallaşdırılması", price: null },
      { name: "Məlumatların köçürülməsi", price: 30 },
      { name: "HDD / SSD məlumat köçürülməsi", price: 50 },
      { name: "SD kart və HDD-lərdən məlumat bərpası", price: null },
      { name: "Backup və ehtiyat nüsxənin hazırlanması", price: 50 },
      { name: "SSD quraşdırılması", price: 40 },
      { name: "RAM quraşdırılması", price: 40 },
      { name: "Notebookun profilaktik təmizlənməsi + termal pasta", price: 100 },
      { name: "Google hesabının sazlanması", price: 20 },
      { name: "Microsoft hesabının sazlanması", price: 20 },
      { name: "Apple hesabı və cihaz sazlanması", price: 40 },
      { name: "Wi‑Fi və internet bağlantısının sazlanması", price: null },
      { name: "Printerin kompüterə qoşulması və sazlanması", price: 40 }
    ]
  },
  {
    id: "printer",
    icon: "🖨️",
    title: "Printer xidmətləri",
    services: [
      { name: "Printerin quraşdırılması", price: 50 },
      { name: "Printerin kompüterə qoşulması", price: 35 },
      { name: "Wi‑Fi printerin sazlanması", price: 50 },
      { name: "Printer drayverinin quraşdırılması", price: 35 },
      { name: "Çap problemlərinin diaqnostikası", price: 25 },
      { name: "Kartric üzrə ilkin diaqnostika", price: 25 },
      { name: "Printerin profilaktik təmizlənməsi", price: 30 },
      { name: "Printerin proqram təminatı üzrə sazlanması", price: 35 }
    ]
  },
  {
    id: "telefon",
    icon: "📱",
    title: "Telefon və smart cihazlar",
    services: [
      { name: "Telefonun ilkin sazlanması", price: 30 },
      { name: "Məlumatların köçürülməsi", price: 40 },
      { name: "Google hesabının sazlanması", price: 20 },
      { name: "Apple ID və cihaz sazlanması", price: 30 },
      { name: "Telefon backup-ının hazırlanması", price: 40 },
      { name: "Ehtiyat nüsxədən məlumatların bərpası", price: 30 },
      { name: "Smart saatın telefona qoşulması", price: 30 },
      { name: "Smart saatın ilkin sazlanması", price: 30 },
      { name: "Tətbiqlərin quraşdırılması və sazlanması", price: 20 },
      { name: "Valideyn nəzarətinin qurulması", price: 30 }
    ]
  },
  {
    id: "temir",
    icon: "🔧",
    title: "Fiziki təmir",
    note: "Qiymətlər işçilik üçündür, ehtiyat hissəsi ayrıca hesablanır.",
    services: [
      { name: "Telefon diaqnostikası", price: 20 },
      { name: "Telefon ekranının dəyişdirilməsi", price: 30 },
      { name: "Telefon batareyasının dəyişdirilməsi", price: 20 },
      { name: "Şarj girişinin dəyişdirilməsi / təmiri", price: 20 },
      { name: "Dinamik və mikrofon üzrə təmir", price: 20 },
      { name: "Kamera modulunun dəyişdirilməsi", price: 25 },
      { name: "Notebook ekranının dəyişdirilməsi", price: 40 },
      { name: "Notebook klaviaturasının dəyişdirilməsi", price: 50 },
      { name: "Notebook batareyasının dəyişdirilməsi", price: 40 },
      { name: "Notebook şarj girişinin təmiri", price: 50 },
      { name: "Korpus və digər hissələrin dəyişdirilməsi", price: "60 ₼-dən" },
      { name: "Smart saat üzrə fiziki təmir", price: 30 }
    ]
  },
  {
    id: "ev-ofis",
    icon: "🏠",
    title: "Ev və ofis texniki dəstəyi",
    services: [
      { name: "Ev kompüterlərinin tam texniki sazlanması", price: 100 },
      { name: "Ev Wi‑Fi sisteminin sazlanması", price: null },
      { name: "Printer və kompüter sisteminin qurulması", price: 40 },
      { name: "Yeni alınmış kompüterin ilkin qurulması", price: null, desc: "Windows aktivləşdirmə, Office və drayverlər." },
      { name: "Yeni telefonun ilkin qurulması", price: 30 },
      { name: "Yeni smart saatın ilkin qurulması", price: 25 },
      { name: "Evdəki cihazların bir-birinə qoşulması", price: 30 },
      { name: "İstifadəçiyə cihaz üzrə izah və təlim", price: 20 }
    ]
  },
  {
    id: "tehlukesizlik",
    icon: "📹",
    title: "Təhlükəsizlik sistemləri",
    services: [
      { name: "Təhlükəsizlik kameraları", price: null, desc: "IP və analog kameraların, NVR/DVR-ın quraşdırılması, telefona uzaqdan baxış." },
      { name: "X-ray və metal detektor", price: null, desc: "Rentgen baqaj skanerləri və metal detektor qapılarının qurulması." },
      { name: "Face / Finger control", price: null, desc: "Üz və barmaq izi ilə tanıma terminalları, işçi davamiyyəti." }
    ]
  },
  {
    id: "giris",
    icon: "🚧",
    title: "Giriş-çıxışa nəzarət",
    services: [
      { name: "Turniket", price: null, desc: "Satış, quraşdırma və servis — tripod, tam boy, sürüşən turniketlər." },
      { name: "Şlaqbaum", price: null, desc: "Avtomatik şlaqbaumların satışı, quraşdırılması və texniki xidməti." },
      { name: "Access control sistemləri", price: null, desc: "Kart, kod və biometrik giriş sistemlərinin qurulması." },
      { name: "Sistemlərin yenilənməsi", price: null, desc: "Mövcud giriş-çıxış sistemlərinin yenilənməsi və ya sıfırdan yığılması." }
    ]
  },
  {
    id: "sebeke",
    icon: "🌐",
    title: "Şəbəkə və infrastruktur",
    services: [
      { name: "Zəif axın sistemləri", price: null, desc: "Zəif cərəyan (low-voltage) sistemlərinin layihələndirilməsi və yığılması." },
      { name: "Rack kabin", price: null, desc: "Server/rack kabinlərin quraşdırılması, yığılması və kabel reqlajı." },
      { name: "İnternet xətlərinin çəkilməsi", price: null, desc: "Kabel çəkilişi, ofis və bina daxili şəbəkə." },
      { name: "Şəbəkə avadanlıqları", price: null, desc: "Switch, router, modem, MiFi, PoE avadanlıqlarının qurulması və konfiqurasiyası." },
      { name: "Şəbəkənin yaradılması", price: null, desc: "Yeni şəbəkənin qurulması və ya mövcud şəbəkəyə qoşulma." }
    ]
  }
];

// Məhsul kateqoriyaları — id: göstərilən ad, slug: linkdə görünən ad (latın, boşluqsuz), svc: əlaqəli xidmət kateqoriyası, img: assets/img/ içindəki şəkil
const PRODUCT_CATEGORIES = [
  { id: "Lisenziyalar",       slug: "lisenziyalar", svc: "proqram", icon: "🔑", img: "assets/img/lisenziya.svg", desc: "Windows, Office, antivirus — orijinal açarlar" },
  { id: "Kompüter hissələri", slug: "hisseler", svc: "komputer", icon: "🧩", img: "assets/img/hisseler.svg",  desc: "SSD, RAM, periferiya — quraşdırma ilə" },
  { id: "Aksesuarlar",        slug: "aksesuarlar", svc: "telefon", icon: "🎧", img: "assets/img/aksesuar.svg",  desc: "Kabel, adapter, qulaqlıq, qoruyucular" },
  { id: "Kameralar",          slug: "kameralar", svc: "tehlukesizlik", icon: "📷", img: "assets/img/kamera.svg",    desc: "IP kameralar, NVR, uzaqdan baxış" },
  { id: "Giriş-çıxış",        slug: "giris-cixis", svc: "giris", icon: "🚪", img: "assets/img/giris.svg",     desc: "Turniket, şlaqbaum, Face ID terminal" },
  { id: "Şəbəkə",             slug: "sebeke", svc: "sebeke", icon: "📶", img: "assets/img/sebeke.svg",    desc: "Router, switch, rack kabin" }
];

// Satış məhsulları — hər birinin öz səhifəsi var (#/mehsul/...). cat: yuxarıdakı kateqoriya id-si;
//   desc: məhsul səhifəsindəki təsvir, features: xüsusiyyətlər siyahısı (hər ikisi istəyə görə); img (istəyə görə): öz şəkliniz, məs "assets/img/mehsul/ssd.jpg"
const PRODUCTS = [
  { name: "Windows 11 Pro lisenziyası", cat: "Lisenziyalar", icon: "🪟", price: null, note: "Orijinal açar + quraşdırma", desc: "Orijinal Windows 11 Pro açarı — quraşdırma və aktivləşdirmə ilə birlikdə.", features: ["Orijinal lisenziya açarı", "Təmiz quraşdırma və drayverlər", "Aktivləşdirmə yerində edilir", "Windows 10-dan yenilənmə imkanı"] },
  { name: "Microsoft Office 2021 Pro Plus", cat: "Lisenziyalar", icon: "📄", price: null, note: "Ömürlük lisenziya", desc: "Word, Excel, PowerPoint, Outlook və digər proqramlar — birdəfəlik ödənişlə.", features: ["Ömürlük lisenziya", "Quraşdırma və aktivləşdirmə", "Azərbaycan / rus / ingilis interfeysi"] },
  { name: "Antivirus (1 il)", cat: "Lisenziyalar", icon: "🛡️", price: null, note: "1–3 cihaz" },
  { name: "SSD disk", cat: "Kompüter hissələri", icon: "💾", price: null, note: "128 / 256 / 512 GB", desc: "Köhnə HDD-ni SSD ilə əvəz etmək kompüteri bir neçə dəfə sürətləndirir.", features: ["128 / 256 / 512 GB həcmlər", "Notebook və stolüstü kompüter üçün", "Məlumatların köçürülməsi ilə quraşdırma"] },
  { name: "RAM (operativ yaddaş)", cat: "Kompüter hissələri", icon: "🧩", price: null, note: "Notebook və PC üçün" },
  { name: "USB Hub", cat: "Kompüter hissələri", icon: "🔀", price: null, note: "USB-A / USB-C" },
  { name: "Kompüter aksesuarları", cat: "Kompüter hissələri", icon: "🖱️", price: null, note: "Siçan, klaviatura və s." },
  { name: "USB kabel", cat: "Aksesuarlar", icon: "🔌", price: null, note: "Type-C, Lightning, Micro USB" },
  { name: "Adapter (şarj cihazı)", cat: "Aksesuarlar", icon: "⚡", price: null, note: "Apple və digər markalar" },
  { name: "Powerbank", cat: "Aksesuarlar", icon: "🔋", price: null, note: "Müxtəlif tutumlar" },
  { name: "Qulaqlıq", cat: "Aksesuarlar", icon: "🎧", price: null, note: "Simli və simsiz" },
  { name: "Telefon kabrosu", cat: "Aksesuarlar", icon: "📱", price: null, note: "Apple və digər modellər" },
  { name: "Qoruyucu şüşə", cat: "Aksesuarlar", icon: "🛡️", price: null, note: "Quraşdırma ilə" },
  { name: "Kamera qoruyucusu", cat: "Aksesuarlar", icon: "📸", price: null, note: "Telefon kamerası üçün" },
  { name: "Smart saat aksesuarları", cat: "Aksesuarlar", icon: "⌚", price: null, note: "Kəmər, şarj, qoruyucu" },
  { name: "Printer kabeli", cat: "Aksesuarlar", icon: "🖨️", price: null, note: "USB-B" },
  { name: "IP kamera 4MP (dome)", cat: "Kameralar", icon: "📷", price: null, note: "Gecə görüşü, PoE", desc: "Daxili məkanlar üçün tavan tipli IP kamera.", features: ["4 MP görüntü", "Gecə görüşü (IR)", "PoE ilə qidalanma — bir kabel", "Telefondan canlı baxış"] },
  { name: "IP kamera 4MP (bullet)", cat: "Kameralar", icon: "📹", price: null, note: "Açıq hava, IP67", desc: "Açıq hava üçün suya və toza davamlı IP kamera.", features: ["4 MP görüntü", "IP67 qoruma", "Gecə görüşü (IR)", "PoE ilə qidalanma"] },
  { name: "Wi‑Fi kamera (ev üçün)", cat: "Kameralar", icon: "🏠", price: null, note: "Telefondan izləmə, 2 tərəfli səs" },
  { name: "Kamera dəsti 4 + NVR", cat: "Kameralar", icon: "🎥", price: null, note: "Hazır komplekt + quraşdırma", desc: "Ev, mağaza və kiçik ofis üçün hazır kamera komplekti — quraşdırma ilə.", features: ["4 IP kamera + NVR", "Kabel çəkilişi və quraşdırma", "Telefona uzaqdan baxışın sazlanması"] },
  { name: "NVR 8 kanal", cat: "Kameralar", icon: "🗄️", price: null, note: "HDD daxil deyil", desc: "8 kameraya qədər yazı və idarəetmə üçün qeydiyyatçı.", features: ["8 IP kamera dəstəyi", "HDD ayrıca seçilir", "Telefon və kompüterdən baxış"] },
  { name: "Tripod turniket", cat: "Giriş-çıxış", icon: "🚪", price: null, note: "Kart oxuyucu ilə", desc: "Ofis, zavod və idarələr üçün giriş-çıxışa nəzarət turniketi.", features: ["Kart oxuyucu ilə", "Davamiyyət sistemi ilə inteqrasiya", "Quraşdırma və servis"] },
  { name: "Avtomatik şlaqbaum", cat: "Giriş-çıxış", icon: "🚧", price: null, note: "3–6 m qol", desc: "Parkinq və həyət girişləri üçün avtomatik şlaqbaum.", features: ["3–6 m qol uzunluğu", "Pult və ya kartla idarə", "Quraşdırma və texniki xidmət"] },
  { name: "Kart oxuyucu + elektron kilid", cat: "Giriş-çıxış", icon: "🔐", price: null, note: "Ofis qapıları üçün" },
  { name: "Face ID terminal", cat: "Giriş-çıxış", icon: "🙂", price: null, note: "Üz + barmaq izi + kart", desc: "Üz, barmaq izi və kartla tanıma — işçi davamiyyəti və qapı nəzarəti.", features: ["Üz + barmaq izi + kart", "Davamiyyət hesabatları", "Elektron kilidə qoşulma"] },
  { name: "PoE switch 8 port", cat: "Şəbəkə", icon: "🔌", price: null, note: "Gigabit, 120W", desc: "Kameraları və Wi‑Fi nöqtələrini bir kabellə həm şəbəkəyə, həm enerjiyə qoşur.", features: ["8 PoE port", "Gigabit sürət", "120W ümumi güc"] },
  { name: "Wi‑Fi router", cat: "Şəbəkə", icon: "📶", price: null, note: "Dual band, mesh dəstəyi", desc: "Ev və ofis üçün iki diapazonlu Wi‑Fi router.", features: ["Dual band (2.4 + 5 GHz)", "Mesh dəstəyi", "Quraşdırma və sazlanma"] },
  { name: "Wi‑Fi mesh sistemi", cat: "Şəbəkə", icon: "🛰️", price: null, note: "Böyük ev və ofis üçün" },
  { name: "Patch panel + kabel", cat: "Şəbəkə", icon: "🧵", price: null, note: "Cat6, reqlaj ilə" },
  { name: "Rack kabin 12U", cat: "Şəbəkə", icon: "🗃️", price: null, note: "Divar tipli, şüşə qapı", desc: "Server və şəbəkə avadanlığı üçün divar tipli kabin.", features: ["12U həcm", "Şüşə qapı, kilid", "Yığılma və kabel reqlajı"] }
];

// Qalereya — img: assets/gallery/ içindəki şəkil. İndiki SVG-lər nümunədir:
// öz işlərinizin fotolarını (jpg/webp) qoyub yolları dəyişin. cat: xidmət kateqoriyası id-si (filtr üçün)
const GALLERY = [
  { img: "assets/gallery/kamera-ofis.svg",    title: "Ofisdə kamera sistemi",        cat: "tehlukesizlik", desc: "IP kameralar, NVR və monitorda canlı baxış" },
  { img: "assets/gallery/rack-kabin.svg",     title: "Rack kabin yığılması",         cat: "sebeke",        desc: "Patch panel, switch və kabel reqlajı" },
  { img: "assets/gallery/turniket.svg",       title: "Turniket quraşdırılması",      cat: "giris",         desc: "Kart oxuyuculu tripod turniketlər" },
  { img: "assets/gallery/slaqbaum.svg",       title: "Avtomatik şlaqbaum",           cat: "giris",         desc: "Parkinq girişi üçün şlaqbaum" },
  { img: "assets/gallery/sebeke-kabel.svg",   title: "Ofis şəbəkəsinin çəkilməsi",   cat: "sebeke",        desc: "Kabel kanalı, rozetkalar və switch" },
  { img: "assets/gallery/face-id.svg",        title: "Face ID terminal",             cat: "tehlukesizlik", desc: "Üzlə tanıma və işçi davamiyyəti" },
  { img: "assets/gallery/notebook-temir.svg", title: "Notebook təmiri və sazlanması", cat: "temir",        desc: "Profilaktika, hissə dəyişimi, Windows" },
  { img: "assets/gallery/telefon-temir.svg",  title: "Telefon ekranının dəyişdirilməsi", cat: "temir",     desc: "Ekran, batareya, şarj girişi" }
];
