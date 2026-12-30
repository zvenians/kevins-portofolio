import index from "../curated/edition/index.json";
import media from "../curated/edition/media.json";
import publication from "../curated/edition/publication.json";
import fallback from "../generated/fallback.json";
import { publicHttps } from "./content";

export const languages = ["en", "id", "fr", "es"];
export const pages = [
  "home",
  "work",
  "services",
  "about",
  "lab",
  "contact",
  "capabilities",
  "academic-support",
  "process",
];
export const genres = [
  "Culture|Budaya|Culture|Cultura",
  "Education|Pendidikan|Éducation|Educación",
  "Operations|Operasional|Opérations|Operaciones",
  "Commerce|Niaga|Commerce|Comercio",
  "Transport|Transportasi|Transport|Transporte",
  "Healthcare|Kesehatan|Santé|Salud",
  "Community|Komunitas|Communauté|Comunidad",
  "Architecture|Arsitektur|Architecture|Arquitectura",
];
// Audience and problem / interface decision / verified interaction
const notes: Record<string, [number, string, string, string, string]> = {
  baraflow: [
    3,
    "#f6c557",
    "A 3D demo catalogue of four mining pumps.|Demo katalog 3D untuk empat model pompa tambang.|Catalogue de démonstration de quatre pompes minières en 3D.|Catálogo de demostración de cuatro bombas mineras en 3D.",
    "Scroll to take the pump apart, then select a component to see what it does.|Gulir untuk membongkar pompa, lalu pilih komponen untuk melihat fungsinya.|Faites défiler pour démonter la pompe, puis sélectionnez une pièce pour découvrir son rôle.|Desplázate para desmontar la bomba y selecciona una pieza para conocer su función.",
    "Compare flow rate, head and motor power using fictional product data.|Bandingkan debit, tinggi angkat, dan daya motor dengan data produk fiktif.|Comparez débit, hauteur de refoulement et puissance du moteur sur des données fictives.|Compara caudal, altura de elevación y potencia del motor con datos ficticios.",
  ],
  "ksyncode-jemput": [
    4,
    "#a6def9",
    "School pickups in Balikpapan.|Antar jemput sekolah di Balikpapan.|Trajets scolaires à Balikpapan.|Transporte escolar en Balikpapan.",
    "Pair each pickup area with a school.|Pasangkan area jemput dengan sekolah tujuan.|Associer quartier et école.|Combinar barrio y escuela.",
    "Check the estimated fare before booking.|Cek perkiraan tarif sebelum memesan.|Estimer le tarif avant de réserver.|Consultar la tarifa antes de reservar.",
  ],
  "ksyncode-thrift": [
    3,
    "#f2c5af",
    "Vintage streetwear sold by the piece.|Koleksi streetwear vintage satuan.|Sélection de streetwear vintage à la pièce.|Moda urbana vintage por pieza.",
    "Show size and condition beside each price.|Tampilkan ukuran dan kondisi di dekat harga.|Afficher taille et état près du prix.|Mostrar talla y estado junto al precio.",
    "Browse a look and find each item.|Lihat satu gaya dan telusuri tiap itemnya.|Retrouver les pièces de chaque tenue.|Encontrar las prendas de cada conjunto.",
  ],
  "ksyncode-rental": [
    4,
    "#e9b990",
    "Car rental with or without a driver.|Sewa mobil dengan sopir atau lepas kunci.|Location de voitures avec ou sans chauffeur.|Alquiler de coches con o sin conductor.",
    "Put pickup location and dates next to the car.|Letakkan lokasi dan tanggal sewa di samping mobil.|Réunir lieu et dates près du véhicule.|Mostrar lugar y fechas junto al coche.",
    "Compare seats, transmission and daily rates.|Bandingkan kapasitas, transmisi, dan tarif harian.|Comparer places, boîte et tarif journalier.|Comparar plazas, cambio y tarifa diaria.",
  ],
  "ksyncode-church": [
    6,
    "#ebd5bc",
    "A guide for first-time visitors.|Panduan untuk yang baru pertama kali ke gereja.|Guide pour une première visite.|Guía para la primera visita.",
    "Lead with the next service and location.|Tampilkan jadwal ibadah terdekat dan lokasinya.|Afficher le prochain culte et son adresse.|Mostrar el próximo culto y su ubicación.",
    "Plan a visit or find the online service.|Rencanakan kunjungan atau cari ibadah daring.|Préparer une visite ou suivre le culte en ligne.|Planificar la visita o ver el culto en línea.",
  ],
  "konstruksiksyn": [
    7,
    "#d9c6ae",
    "Residential design and construction in East Kalimantan.|Desain dan pembangunan rumah di Kalimantan Timur.|Conception et construction à Kalimantan Est.|Diseño y construcción en Kalimantan Oriental.",
    "Pair each house with its floor area and style.|Sandingkan foto rumah dengan luas dan gaya desainnya.|Associer surface et style à chaque maison.|Mostrar superficie y estilo de cada casa.",
    "Explore a project or open the 3D studio.|Jelajahi proyek atau buka studio 3D.|Explorer un projet ou ouvrir le studio 3D.|Explorar un proyecto o abrir el estudio 3D.",
  ],
  "rsa-palangkaraya": [
    5,
    "#b9dce3",
    "Hospital visit planner with sample schedules.|Simulasi kunjungan rumah sakit dengan jadwal contoh.|Simulation de visite avec horaires fictifs.|Simulación de visita con horarios ficticios.",
    "Connect doctor search with clinic schedules.|Hubungkan pencarian dokter dengan jadwal poli.|Relier recherche de médecins et horaires.|Vincular la búsqueda médica con los horarios.",
    "Find a clinic and plan a sample visit.|Cari poli dan susun contoh rencana kunjungan.|Trouver un service et simuler une visite.|Buscar una especialidad y simular una visita.",
  ],
  "project-konser": [
    0,
    "#eeddb0",
    "Concert audiences need two ways in.|Penonton konser perlu dua pilihan akses.|Deux accès pour un concert.|Dos accesos para un concierto.",
    "Separate venue seats from livestream passes.|Pisahkan tiket kursi dan siaran langsung.|Séparer salle et diffusion en ligne.|Separar sala y transmisión.",
    "Select a ticket and review the reservation before payment.|Pilih tiket dan periksa pesanan sebelum membayar.|Choisir un billet et vérifier la réservation avant paiement.|Elegir entrada y revisar la reserva antes del pago.",
  ],
  "naomi-rouli": [
    0,
    "#dac5ad",
    "A photo archive for one reader.|Arsip foto untuk satu pembaca.|Une archive pour une lectrice.|Un archivo para una lectora.",
    "Pair photographs with short passages.|Padukan foto dengan teks singkat.|Associer images et textes courts.|Combinar imágenes y textos breves.",
    "Scroll through nine chapters with a position indicator.|Telusuri sembilan bab dengan penanda posisi.|Parcourir neuf chapitres avec un repère de lecture.|Recorrer nueve capítulos con indicador de lectura.",
  ],
  "digital-wedding-invitation": [
    0,
    "#d7bbac",
    "Wedding guests need a personal invitation.|Tamu memerlukan undangan pribadi.|Une invitation personnelle pour chaque invité.|Una invitación personal para cada invitado.",
    "Open with a named envelope.|Mulai dengan amplop bernama.|Ouvrir sur une enveloppe nominative.|Abrir con un sobre personalizado.",
    "Open the sample invitation to read the event details.|Buka contoh undangan untuk membaca rincian acara.|Ouvrir le modèle et lire le programme.|Abrir la muestra y consultar el programa.",
  ],
  "bunayya-school": [
    1,
    "#f7d18f",
    "Parents comparing early education options.|Orang tua membandingkan pendidikan usia dini.|Comparer les écoles maternelles en famille.|Comparar centros de educación infantil.",
    "Give each campus its own page.|Berikan halaman tersendiri untuk tiap kampus.|Une page par école.|Una página por centro.",
    "Compare both campuses and open admissions in two languages.|Bandingkan kedua kampus dan buka informasi pendaftaran dalam dua bahasa.|Comparer deux écoles et consulter les admissions en deux langues.|Comparar dos centros y consultar admisiones en dos idiomas.",
  ],
  "home-care": [
    5,
    "#f0b9bc",
    "Families looking for care at home.|Keluarga mencari perawatan di rumah.|Trouver des soins à domicile.|Buscar atención domiciliaria.",
    "Connect service information to a booking flow.|Hubungkan informasi layanan ke alur pemesanan.|Relier les soins à la réservation.|Vincular servicios y reservas.",
    "Explore care options and the simulated booking interface.|Jelajahi jenis perawatan dan simulasi pemesanan.|Explorer les soins et la simulation de réservation.|Explorar cuidados y reservas simuladas.",
  ],
  "majelis-galilea": [
    2,
    "#f19c9c",
    "Members need current congregation news.|Jemaat membutuhkan kabar terkini.|Les membres cherchent les actualités.|La comunidad busca novedades.",
    "Separate notices from staff access.|Pisahkan pengumuman dan akses pengurus.|Séparer annonces et accès interne.|Separar avisos y acceso interno.",
    "Read public notices without signing into the staff area.|Baca pengumuman tanpa masuk ke area pengurus.|Lire les annonces sans connexion.|Leer los avisos sin iniciar sesión.",
  ],
  "galilea-digital-archive": [
    2,
    "#adc7bf",
    "A congregation needs a shared photo library.|Jemaat membutuhkan pustaka foto bersama.|Une photothèque communautaire.|Una fototeca comunitaria.",
    "Separate browsing from contributions.|Pisahkan penelusuran dan kontribusi.|Séparer lecture et contribution.|Separar consulta y colaboración.",
    "Browse the archive and see where upload access begins.|Telusuri arsip dan lihat jalur akses unggahan.|Parcourir les archives et repérer le dépôt.|Explorar el archivo y localizar la carga.",
  ],
  griseldalasut: [
    0,
    "#eab6c1",
    "A portfolio for prospective students.|Portofolio bagi calon siswa.|Un portfolio pour les futurs élèves.|Un portafolio para futuros estudiantes.",
    "Use a portrait and oversized name as the entry point.|Buka dengan potret dan nama berukuran besar.|Ouvrir avec un portrait et un grand titre.|Abrir con un retrato y un gran título.",
    "Move from the profile to work samples and registration.|Beralih dari profil ke karya dan pendaftaran.|Passer du profil aux travaux puis à l’inscription.|Pasar del perfil a las obras y la inscripción.",
  ],
  "project-skripsi": [
    1,
    "#dcc695",
    "Campus users share limited rooms.|Pengguna kampus berbagi ruang terbatas.|Des salles partagées sur le campus.|Salas compartidas en el campus.",
    "Route requests according to user role.|Arahkan permintaan sesuai peran pengguna.|Orienter les demandes selon le rôle.|Dirigir solicitudes según el rol.",
    "Choose a role on the reservation demo sign-in screen.|Pilih peran pada halaman masuk demo reservasi.|Choisir un rôle dans la démo de réservation.|Elegir un rol en la demo de reservas.",
  ],
  "pokdakan-raharja-mandiri": [
    3,
    "#aac9ee",
    "Partners evaluating a fish farming cooperative.|Mitra menilai kelompok budidaya ikan.|Découvrir une coopérative aquacole.|Conocer una cooperativa acuícola.",
    "Show facilities alongside partnership terms.|Tampilkan fasilitas dan syarat kemitraan.|Présenter installations et conditions.|Mostrar instalaciones y condiciones.",
    "Search articles and reach the partnership form.|Cari artikel dan buka formulir kerja sama.|Rechercher des articles et ouvrir le formulaire de partenariat.|Buscar artículos y abrir el formulario de colaboración.",
  ],
  "ypab-school-profile": [
    1,
    "#ffc86f",
    "Families comparing school levels.|Keluarga membandingkan jenjang sekolah.|Comparer les cycles scolaires.|Comparar niveles escolares.",
    "Group programmes by level.|Kelompokkan program menurut jenjang.|Classer les programmes par cycle.|Agrupar programas por nivel.",
    "Review primary and secondary programmes alongside fees.|Tinjau program SD hingga SMA beserta biaya.|Consulter les cycles et les frais de scolarité.|Consultar programas y costes escolares.",
  ],
  "galilea-web-portal": [
    6,
    "#acd5a7",
    "Worshippers need songs and schedules.|Jemaat memerlukan lagu dan jadwal ibadah.|Retrouver chants et horaires.|Encontrar cantos y horarios.",
    "Put a hymn reader next to worship information.|Tempatkan pembaca lagu di dekat informasi ibadah.|Relier recueil de chants et programme.|Vincular himnario y programa.",
    "Find a hymn and open the reading view.|Cari lagu dan buka tampilan baca.|Trouver un chant et ouvrir la lecture.|Buscar un canto y abrir la lectura.",
  ],
  "atlas-logistics-command-center": [
    2,
    "#9fcaff",
    "Dispatchers track vehicles in motion.|Petugas memantau kendaraan bergerak.|Suivre une flotte en mouvement.|Seguir una flota en movimiento.",
    "Link fleet status to a spatial view.|Hubungkan status armada dengan peta.|Relier les états à la carte.|Vincular estados y mapa.",
    "Switch between a simulated fleet map and a 3D camera.|Beralih antara peta simulasi armada dan kamera 3D.|Alterner carte simulée et caméra 3D.|Alternar mapa simulado y cámara 3D.",
  ],
  "cafe-project": [
    3,
    "#e4af82",
    "Guests choosing a drink before visiting.|Pelanggan memilih minuman sebelum berkunjung.|Choisir une boisson avant la visite.|Elegir una bebida antes de la visita.",
    "Connect brew guides with the menu.|Hubungkan panduan seduh dengan menu.|Relier préparation et carte.|Relacionar preparación y carta.",
    "Filter drinks and add a selection to the sample cart.|Saring minuman dan tambahkan pilihan ke keranjang demo.|Filtrer les boissons et tester le panier.|Filtrar bebidas y probar la cesta.",
  ],
  "ypab-academic": [
    1,
    "#abc6e1",
    "A restricted workspace for academic records.|Ruang terbatas untuk data akademik.|Un espace scolaire privé.|Un espacio académico privado.",
    "Keep academic access separate from public admissions.|Pisahkan akses akademik dari pendaftaran umum.|Séparer accès scolaire et admissions.|Separar acceso académico y admisiones.",
    "A student can check progress and class times. All records pictured are synthetic.|Murid bisa melihat perkembangan belajar dan jadwal kelas. Semua data di gambar adalah simulasi.|Les élèves consultent leur progression et leurs horaires. Données fictives.|El alumnado consulta su progreso y horario. Datos ficticios.",
  ],
  "ypab-spmb": [
    1,
    "#ecda89",
    "New applicants need to track an application.|Pendaftar baru perlu memantau permohonan.|Suivre une demande d’admission.|Seguir una solicitud de admisión.",
    "Separate registration from status lookup.|Pisahkan pendaftaran dan pengecekan status.|Séparer dépôt et suivi.|Separar registro y seguimiento.",
    "Open the demo form and locate the code and PIN instructions.|Buka formulir demo dan temukan petunjuk kode serta PIN.|Consulter le formulaire et les instructions du code et du PIN.|Consultar el formulario y las instrucciones del código y PIN.",
  ],
};
const technical:Record<string,string>={
  baraflow: "JavaScript connects scroll position to the 3D view. A C renderer runs in the browser via WebAssembly.|JavaScript mengatur tampilan 3D sesuai posisi gulir. Mesin render berbasis C berjalan di browser lewat WebAssembly.|JavaScript relie le défilement à la vue 3D. Le moteur de rendu en C fonctionne dans le navigateur via WebAssembly.|JavaScript vincula el desplazamiento con la vista 3D. El motor en C se ejecuta en el navegador mediante WebAssembly.",
  "ksyncode-jemput": "The fare simulator uses two linked selectors.|Simulasi tarif memakai dua pilihan yang saling terkait.|Deux menus liés déterminent le tarif.|Dos menús vinculados determinan la tarifa.",
  "ksyncode-thrift": "Category filters and price sorting share one catalogue.|Filter kategori dan urutan harga memakai katalog yang sama.|Un catalogue commun pour filtrer et trier par prix.|Un catálogo con filtros y orden por precio.",
  "ksyncode-rental": "The search form combines location, service and rental period.|Form pencarian menggabungkan lokasi, layanan, dan masa sewa.|La recherche combine lieu, service et durée.|La búsqueda combina lugar, servicio y duración.",
  "ksyncode-church": "The weekly agenda groups events by activity.|Agenda mingguan mengelompokkan acara berdasarkan jenis kegiatan.|Le calendrier classe les rendez-vous par activité.|La agenda semanal agrupa eventos por actividad.",
  "konstruksiksyn": "The 3D studio uses Three.js.|Studio 3D menggunakan Three.js.|Le studio 3D utilise Three.js.|El estudio 3D usa Three.js.",
  "rsa-palangkaraya": "A persistent notice identifies the simulation.|Penanda simulasi membedakan data contoh dari jadwal resmi.|Un bandeau identifie les données fictives.|Un aviso identifica los datos de ejemplo.",
  "project-konser": "PostgreSQL isolates demo orders. Stock checks precede finance review and ticket issuance.|PostgreSQL memisahkan pesanan demo. Pemeriksaan stok mendahului tinjauan keuangan dan penerbitan tiket.|PostgreSQL isole les commandes de démonstration. Le contrôle du stock précède la validation et l’émission.|PostgreSQL aísla pedidos de prueba. Se verifica el stock antes de validar y emitir entradas.",
  "naomi-rouli": "IntersectionObserver tracks chapters. Pointer capture keeps the photo rail responsive during a drag.|IntersectionObserver melacak bab. Pointer capture menjaga respons galeri saat digeser.|IntersectionObserver suit les chapitres. La capture du pointeur maintient le défilement des photos.|IntersectionObserver sigue capítulos. La captura del puntero mantiene el arrastre de fotos.",
  "digital-wedding-invitation": "React and Motion sequence the invitation. Verification and RSVP use simulated data.|React dan Motion mengatur adegan undangan. Verifikasi dan konfirmasi kehadiran memakai data simulasi.|React et Motion orchestrent l’invitation. Vérification et réponse sont simulées.|React y Motion coordinan la invitación. Verificación y confirmación son simuladas.",
  "bunayya-school": "Structured content feeds static campus pages and downloadable brochures.|Konten terstruktur mengisi halaman statis kampus dan brosur unduhan.|Les contenus structurés alimentent les pages statiques et les brochures.|Los contenidos estructurados alimentan páginas estáticas y folletos.",
  "home-care": "The standalone preview stores simulated orders locally and prints receipts without a Laravel session.|Pratinjau mandiri menyimpan pesanan simulasi di peramban dan mencetak bukti tanpa sesi Laravel.|La démo conserve les commandes localement et imprime les reçus sans session Laravel.|La demo guarda pedidos locales e imprime recibos sin sesión Laravel.",
  "majelis-galilea": "A Vercel proxy connects the admin interface to Apps Script role checks and Sheets records.|Proksi Vercel menghubungkan panel dengan pemeriksaan peran Apps Script dan data Sheets.|Un proxy Vercel relie l’administration aux rôles Apps Script et aux données Sheets.|Un proxy de Vercel conecta administración, permisos de Apps Script y datos de Sheets.",
  "galilea-digital-archive": "Firebase verifies identity. Next.js coordinates resumable transfers through the Drive API.|Firebase memeriksa identitas. Next.js mengatur transfer yang dapat dilanjutkan lewat API Drive.|Firebase vérifie l’identité. Next.js gère les transferts avec reprise via Drive.|Firebase verifica la identidad. Next.js coordina transferencias reanudables con Drive.",
  "griseldalasut": "Static HTML carries the portfolio. Tailwind sets breakpoints and JavaScript handles interactions.|HTML statis memuat karya. Tailwind mengatur tata letak responsif dan JavaScript menangani interaksi.|HTML porte le portfolio, Tailwind adapte la mise en page et JavaScript gère les interactions.|HTML presenta el portafolio, Tailwind adapta el diseño y JavaScript gestiona la interacción.",
  "project-skripsi": "Laravel transactions guard against conflicting bookings. The Vue sandbox keeps examples in the browser.|Transaksi Laravel mencegah jadwal bertabrakan. Simulasi Vue menyimpan contoh di peramban.|Les transactions Laravel évitent les conflits. Vue conserve les exemples localement.|Las transacciones Laravel evitan conflictos. Vue guarda ejemplos locales.",
  "pokdakan-raharja-mandiri": "Next.js serves the public catalogue alongside a separate editing interface.|Next.js menyajikan katalog publik dan panel pengelolaan terpisah.|Next.js sert le catalogue public et une interface de gestion distincte.|Next.js sirve el catálogo público y un editor separado.",
  "ypab-school-profile": "Python generates the school pages. JavaScript handles interaction after delivery.|Python menghasilkan halaman sekolah. JavaScript menangani interaksi di peramban.|Python génère les pages. JavaScript gère les interactions.|Python genera las páginas. JavaScript gestiona la interacción.",
  "galilea-web-portal": "JavaScript connects reader views to news and Apps Script endpoints.|JavaScript menghubungkan tampilan baca dengan berita dan layanan Apps Script.|JavaScript relie la lecture aux actualités et à Apps Script.|JavaScript conecta la lectura con noticias y Apps Script.",
  "atlas-logistics-command-center": "Separate map, routing and WebGL quality modules let the camera change without replacing route data.|Modul peta, rute dan kualitas WebGL terpisah agar kamera dapat bergerak tanpa mengganti data rute.|Les modules de carte, itinéraire et qualité WebGL isolent les mouvements de caméra.|Los módulos de mapa, ruta y calidad WebGL aíslan los cambios de cámara.",
  "cafe-project": "The browser reads menu data separately from editorial content and keeps cart state locally.|Peramban membaca data menu terpisah dari artikel dan mengelola keranjang secara lokal.|Le navigateur sépare carte et articles et gère le panier localement.|El navegador separa carta y artículos y gestiona la cesta localmente.",
  "ypab-academic": "The Rust and SQL system places a sign-in boundary before the academic workspace. The public demo uses synthetic data.|Sistem Rust dan SQL mewajibkan autentikasi sebelum mengakses ruang akademik. Demo menggunakan data sintetis.|Rust et SQL protègent un espace avec authentification. Données synthétiques en démo.|Rust y SQL sustentan un espacio autenticado. La demo usa datos sintéticos.",
  "ypab-spmb": "The public form explains how applicants return with a registration code and PIN. No application is submitted here.|Formulir menjelaskan cara kembali dengan kode pendaftaran dan PIN. Portofolio ini tidak mengirim formulir.|Le formulaire explique le suivi par code et PIN. Aucun dossier envoyé ici.|El formulario explica el seguimiento con código y PIN. Aquí no se envían solicitudes."
};
const denied = new Set<string>(publication.suppressed);
export const demos = fallback.projects.filter(
  (p) =>
    p.visibility === "public" &&
    p.publication === "curated" &&
    !denied.has(p.slug),
);
export const projects = index.flatMap((p, i) => {
  if (denied.has(p.slug)) return [];
  const gallery = media[p.slug as keyof typeof media];
  if (
    !notes[p.slug] ||
    !gallery?.length ||
    !publicHttps(p.liveUrl) ||
    index.findIndex((q) => q.slug === p.slug) !== i ||
    gallery.some(
      (g) =>
        g.role !== "public" ||
        !g.variants.length ||
        g.variants.some(
          (v) =>
            !v.file.startsWith(p.slug + "-") ||
            !/^[-a-z0-9]+-[a-f0-9]{16}\.webp$/.test(v.file),
        ),
    )
  )
    throw Error("Invalid exhibition record");
  const [genre, tint, ...copy] = notes[p.slug];
  const overrides = (publication.updates as Record<string, string[]>)[p.slug];
  const [problem, approach, outcome] = copy.map((value, j) =>
    overrides?.[j]
      ? [overrides[j], ...value.split("|").slice(1)].join("|")
      : value,
  );
  return [{ ...p, architecture:technical[p.slug], i, genre, tint, problem, approach, outcome, gallery }];
});
export type Entry = (typeof projects)[number];
export const routes = [...pages, ...projects.map((p) => "work/" + p.slug)];

export function localizedPath(lang: string, path: string) {
  const prefix = lang === "en" ? "" : "/" + lang;
  return path === "home" ? prefix || "/" : prefix + "/" + path;
}
