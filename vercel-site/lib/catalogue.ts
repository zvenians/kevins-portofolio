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
  "Food & drink|Kuliner|Restauration|Gastronomía",
  "Stays|Penginapan|Hébergement|Alojamiento",
];
// Audience and problem / interface decision / verified interaction
const notes: Record<string, [number, string, string, string, string]> = {
  "ksyncode-manga": [
    0,
    "#ec916c",
    "A reading shelf for manga and an anime schedule.|Rak baca manga dan jadwal tayang anime dalam satu situs.|Une bibliothèque de mangas et un calendrier des anime.|Una biblioteca de manga y un calendario de anime.",
    "Each cover shows the genre and whether the story is a one-shot.|Setiap sampul dilengkapi genre dan penanda cerita sekali tamat.|Chaque couverture indique le genre et le format du récit.|Cada portada indica el género y si la historia es autoconclusiva.",
    "Open Last Signal and read all six pages.|Buka Last Signal dan baca keenam halamannya.|Ouvrez Last Signal et lisez ses six pages.|Abre Last Signal y lee sus seis páginas.",
  ],
  "klikara-studio": [
    0,
    "#f9d6b7",
    "A photo booth for phones and laptops.|Photobooth untuk HP dan laptop.|Un photomaton pour téléphone et ordinateur.|Una cabina de fotos para móviles y ordenadores.",
    "Start with the camera or pick existing photos from the gallery.|Mulai dari kamera atau pilih foto yang sudah ada di galeri.|Utilisez la caméra ou choisissez des photos dans la galerie.|Usa la cámara o elige fotos de la galería.",
    "Choose a frame and download a photo strip for printing.|Pilih bingkai lalu unduh setrip foto yang siap dicetak.|Choisissez un cadre et téléchargez la bande de photos à imprimer.|Elige un marco y descarga la tira de fotos para imprimirla.",
  ],
  "ksyncode-rumah-makan-padang": [
    8,
    "#f4b66d",
    "Build a plate of nasi Padang dish by dish.|Racik sepiring nasi Padang, lauk demi lauk.|Composez une assiette de nasi Padang plat par plat.|Prepara un plato de nasi Padang paso a paso.",
    "The plate and its price stay together while you choose rice, sides and sambal.|Isi piring dan harganya terlihat saat memilih nasi, lauk, dan sambal.|Le prix reste visible pendant le choix du riz, des accompagnements et du sambal.|El precio sigue visible al elegir arroz, acompañamientos y sambal.",
    "Check the price of one portion before adding it to the basket.|Cek harga per bungkus sebelum masuk keranjang.|Vérifiez le prix d’une portion avant de l’ajouter au panier.|Comprueba el precio de la ración antes de añadirla a la cesta.",
  ],
  "ksyncode-topup": [
    3,
    "#aaa6ef",
    "A top-up calculator for twelve games.|Kalkulator isi ulang untuk dua belas game.|Un calculateur de recharge pour douze jeux.|Una calculadora de recargas para doce juegos.",
    "Players can start with a budget or a target amount of game currency.|Pemain bisa mulai dari anggaran atau jumlah mata uang game yang diinginkan.|Les joueurs partent d’un budget ou d’une quantité de monnaie virtuelle.|El jugador elige un presupuesto o una cantidad de moneda virtual.",
    "Compare bundles and payment fees in a simulated checkout.|Bandingkan kombinasi paket dan biaya pembayaran dalam simulasi transaksi.|Comparez les lots et les frais dans une simulation de paiement.|Compara paquetes y comisiones en un pago simulado.",
  ],
  "ksyncode-loundry": [
    2,
    "#a2d9fa",
    "A laundry pickup planner for Balikpapan.|Penjadwalan jemput cucian di Balikpapan.|Un service de collecte de linge à Balikpapan.|Un servicio de recogida de ropa en Balikpapan.",
    "Count the items in the basket to estimate the weight without a scale.|Hitung isi keranjang untuk menaksir berat cucian tanpa timbangan.|Comptez les pièces du panier pour estimer le poids sans balance.|Cuenta las prendas de la cesta para estimar el peso sin báscula.",
    "Choose a pickup time and explore the order tracker.|Pilih waktu jemput dan coba pelacakan cucian.|Choisissez un créneau et consultez le suivi de la commande.|Elige una hora de recogida y consulta el seguimiento.",
  ],
  "ksyncode-tambang": [
    2,
    "#efba49",
    "Heavy equipment rental for mining projects in Kalimantan.|Sewa alat berat untuk proyek tambang di Kalimantan.|Location d’engins miniers à Kalimantan.|Alquiler de maquinaria minera en Kalimantan.",
    "Compare equipment before moving a unit into a rental list.|Bandingkan alat sebelum memasukkan unit ke daftar sewa.|Comparez les engins avant de les ajouter à la liste de location.|Compara las máquinas antes de añadirlas a la lista de alquiler.",
    "Estimate rental costs for the planned working hours.|Hitung perkiraan sewa sesuai jumlah jam kerja.|Estimez le coût selon les heures de travail prévues.|Calcula el alquiler según las horas de trabajo previstas.",
  ],
  "ksyncode-travel": [
    4,
    "#8fceeb",
    "An Indonesian trip planner for tickets and stays.|Perencana perjalanan di Indonesia untuk tiket dan penginapan.|Un outil pour réserver transports et séjours en Indonésie.|Un planificador de viajes y alojamiento en Indonesia.",
    "Switch between flights, trains, buses and ferries from one search form.|Pilih pesawat, kereta, bus, atau kapal dari satu formulir pencarian.|Passez de l’avion au train, au bus ou au bateau dans un seul formulaire.|Elige entre avión, tren, autobús y barco desde un mismo formulario.",
    "Compare departure times and try a sample booking.|Bandingkan jam keberangkatan dan coba simulasi pemesanan.|Comparez les départs et simulez une réservation.|Compara las salidas y simula una reserva.",
  ],
  "ksyncode-dental": [
    5,
    "#b8dbe0",
    "A dental clinic visit planner for Balikpapan.|Perencana kunjungan ke klinik gigi di Balikpapan.|Un outil de préparation des visites dentaires à Balikpapan.|Un planificador de consultas dentales en Balikpapan.",
    "Start with a treatment, then compare costs and doctor schedules.|Pilih perawatan lalu lihat perkiraan biaya dan jadwal dokter.|Choisissez un soin, puis consultez les tarifs et les horaires.|Elige un tratamiento y consulta los costes y horarios.",
    "Explore the appointment flow for two clinic locations.|Coba simulasi janji temu di dua lokasi klinik.|Simulez une prise de rendez-vous dans deux cabinets.|Simula una cita en dos clínicas.",
  ],
  "ksyncode-guest-house": [
    9,
    "#e2caad",
    "Rooms by the hour, night or month in Balikpapan.|Kamar per jam, harian, dan bulanan di Balikpapan.|Des chambres à l’heure, à la nuit ou au mois à Balikpapan.|Habitaciones por hora, noche o mes en Balikpapan.",
    "Choose the length of a stay before checking dates and guest count.|Tentukan durasi menginap sebelum memilih tanggal dan jumlah tamu.|Choisissez la durée du séjour avant les dates et le nombre de voyageurs.|Elige la duración de la estancia antes de indicar fechas y huéspedes.",
    "Browse room photos and simulate a stay.|Lihat foto kamar dan coba simulasi pemesanan.|Parcourez les photos et simulez un séjour.|Explora las fotos y simula una estancia.",
  ],
  "ksyncode-kost": [
    9,
    "#b9c6a9",
    "Compare rooms for monthly stays in Balikpapan.|Bandingkan kamar kost bulanan di Balikpapan.|Comparez des chambres au mois à Balikpapan.|Compara habitaciones por mes en Balikpapan.",
    "Photos, amenities and rent appear together for each room type.|Foto, fasilitas, dan tarif tampil bersama untuk tiap tipe kamar.|Photos, équipements et loyer figurent sur chaque fiche.|Cada ficha reúne fotos, servicios y alquiler.",
    "Estimate the move-in cost before arranging a visit.|Hitung biaya masuk sebelum menjadwalkan survei.|Estimez les frais d’entrée avant de prévoir une visite.|Calcula los costes iniciales antes de programar una visita.",
  ],
  "ksyncode-market-ipo": [
    3,
    "#aecaf9",
    "Running shoes, windbreakers and gear for the way home.|Sepatu lari, jaket angin, dan perlengkapan setelah olahraga.|Chaussures de course, coupe-vent et accessoires pour le retour.|Zapatillas, cortavientos y accesorios para después de correr.",
    "The shop separates new arrivals from the post-run collection.|Koleksi terbaru dan perlengkapan setelah lari punya etalase masing-masing.|La boutique distingue les nouveautés de la sélection après-course.|La tienda separa las novedades de la colección para después de correr.",
    "Compare prices and try a simulated purchase.|Bandingkan harga dan coba simulasi belanja.|Comparez les prix et simulez un achat.|Compara precios y simula una compra.",
  ],
  "ksyncode-kpop": [
    6,
    "#ef95b1",
    "A shared calendar for Indonesian K-pop fans.|Kalender acara untuk penggemar K-pop di Indonesia.|Un calendrier pour les fans de K-pop en Indonésie.|Un calendario para fans del K-pop en Indonesia.",
    "Choose a favourite group and browse upcoming broadcasts.|Pilih grup favorit dan lihat jadwal penampilan berikutnya.|Choisissez un groupe et consultez ses prochaines émissions.|Elige un grupo y consulta sus próximas actuaciones.",
    "Check the source of an event or add it to your calendar.|Cek sumber acara atau simpan jadwal ke kalender.|Vérifiez la source d’un événement ou ajoutez-le au calendrier.|Consulta la fuente de un evento o añádelo al calendario.",
  ],
  "ksyncode-material": [
    3,
    "#f0c099",
    "A building supply shop for home renovation in Balikpapan.|Toko bahan bangunan untuk renovasi rumah di Balikpapan.|Un magasin de matériaux pour les rénovations à Balikpapan.|Tienda de materiales para reformas en Balikpapan.",
    "Browse supplies by task, from painting to plumbing.|Telusuri bahan sesuai pekerjaan, dari mengecat sampai memasang pipa.|Parcourez les rayons par travaux, de la peinture à la plomberie.|Busca por tarea, desde pintura hasta fontanería.",
    "Check the unit price and add materials to an order.|Cek harga satuan dan tambahkan bahan ke pesanan.|Consultez le prix unitaire et ajoutez des matériaux à la commande.|Consulta el precio unitario y añade materiales al pedido.",
  ],
  "ksyncode-maritime": [
    4,
    "#95d1d2",
    "Find a sailing for cargo between Indonesian islands.|Cari kapal untuk mengirim barang antarpulau di Indonesia.|Trouvez un départ pour le fret entre les îles indonésiennes.|Busca salidas de carga entre las islas de Indonesia.",
    "Select two ports and the date the cargo is ready.|Pilih pelabuhan asal, tujuan, dan tanggal siap muat.|Indiquez les deux ports et la date de disponibilité du fret.|Elige los dos puertos y la fecha en que la carga estará lista.",
    "Look up departures, check rates or try cargo tracking.|Lihat jadwal kapal, cek tarif, atau coba pelacakan kargo.|Consultez les départs, les tarifs ou le suivi du fret.|Consulta salidas, tarifas o el seguimiento de la carga.",
  ],
  "ksyncode-brownies": [
    8,
    "#f7b6bd",
    "A bakery where customers can mix flavours in one box.|Toko kue yang membolehkan pembeli mencampur rasa dalam satu kotak.|Une pâtisserie où composer un coffret de plusieurs saveurs.|Una pastelería para combinar varios sabores en una caja.",
    "Browse the menu by slice or build a gift box.|Pilih kue per potong atau racik satu kotak untuk hadiah.|Choisissez des parts à l’unité ou composez un coffret cadeau.|Elige porciones sueltas o prepara una caja de regalo.",
    "Filter the cakes and compare prices per slice.|Saring jenis kue dan bandingkan harga per potong.|Filtrez les gâteaux et comparez les prix à la part.|Filtra los pasteles y compara el precio por porción.",
  ],
  "ksyncode-restaurant": [
    8,
    "#efbc91",
    "A digital seafood menu for a restaurant in Balikpapan.|Buku menu digital untuk restoran seafood di Balikpapan.|Une carte numérique de fruits de mer à Balikpapan.|Una carta digital de mariscos en Balikpapan.",
    "Each spread pairs a photograph with ingredients and prices.|Tiap halaman menyandingkan foto hidangan, bahan, dan harga.|Chaque double page réunit photo, ingrédients et prix.|Cada página reúne la foto del plato, sus ingredientes y el precio.",
    "Jump to a section or turn through all six pages.|Buka daftar isi atau balik keenam halaman menu satu per satu.|Utilisez le sommaire ou feuilletez les six pages.|Usa el índice o recorre las seis páginas.",
  ],
  "dreamcomestrue": [
    0,
    "#dccbaf",
    "A preview of a wedding and event planner’s portfolio.|Pratinjau portofolio perencana pernikahan dan acara.|Aperçu du portfolio d’une équipe d’organisation de mariages.|Vista previa del portafolio de un equipo de bodas y eventos.",
    "Couples can explore past events before a consultation.|Calon pengantin bisa melihat contoh acara sebelum berkonsultasi.|Les couples peuvent parcourir les événements avant un rendez-vous.|Las parejas pueden explorar eventos antes de una consulta.",
    "Browse the gallery and find the consultation form.|Lihat galeri dan temukan jalur konsultasi.|Parcourez la galerie et accédez à la consultation.|Recorre la galería y accede a la consulta.",
  ],
  "rs-ksyncode": [
    5,
    "#9dd7c8",
    "A hospital appointment search for families in Balikpapan.|Pencarian jadwal dokter untuk keluarga di Balikpapan.|Recherche de consultations hospitalières à Balikpapan.|Buscador de citas hospitalarias en Balikpapan.",
    "Start with a doctor’s name, a specialty or a visit date.|Mulai dari nama dokter, spesialisasi, atau tanggal kunjungan.|Commencez par un nom, une spécialité ou une date.|Busca por nombre, especialidad o fecha de visita.",
    "Explore the appointment flow and find the emergency contact.|Coba alur janji temu dan temukan kontak IGD.|Explorez la prise de rendez-vous et repérez le contact des urgences.|Explora las citas y localiza el contacto de urgencias.",
  ],
  "28-coffee": [
    8,
    "#d6b295",
    "Choose a 28 Coffee location in Balikpapan.|Pilih kedai 28 Coffee di Balikpapan.|Choisissez un café 28 Coffee à Balikpapan.|Elige una sucursal de 28 Coffee en Balikpapan.",
    "A photo tour introduces each branch before the menu.|Foto tiap cabang memperkenalkan suasana kedai sebelum pengunjung membuka menu.|Les photos présentent chaque adresse avant la carte.|Las fotos presentan cada local antes de la carta.",
    "Compare drink sizes and prices before ordering.|Bandingkan ukuran dan harga minuman sebelum memesan.|Comparez les formats et les prix avant de commander.|Compara tamaños y precios antes de pedir.",
  ],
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
    8,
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
  "ksyncode-manga": "The reader, release calendar and personal shelf share one navigation bar.|Pembaca, kalender rilis, dan rak pribadi terhubung lewat satu bilah navigasi.|La liseuse, le calendrier et la bibliothèque partagent une barre de navigation.|El lector, el calendario y la biblioteca comparten una barra de navegación.",
  "klikara-studio": "The browser assembles the strip on the user’s device.|Browser menyusun setrip langsung di perangkat pengguna.|Le navigateur compose la bande sur l’appareil de la personne.|El navegador compone la tira en el dispositivo del usuario.",
  "ksyncode-rumah-makan-padang": "The same selection drives the plate preview and price calculation.|Pilihan menu yang sama menentukan tampilan piring dan total harga.|La sélection alimente à la fois l’aperçu de l’assiette et le calcul du prix.|La misma selección determina la vista del plato y el precio.",
  "ksyncode-topup": "The calculator uses the denomination list for the selected game.|Kalkulator memakai daftar nominal dari game yang dipilih.|Le calcul utilise les montants proposés pour le jeu choisi.|El cálculo usa los importes disponibles para el juego elegido.",
  "ksyncode-loundry": "Basket quantities feed the weight estimator before scheduling.|Jumlah pakaian di keranjang menjadi dasar taksiran berat sebelum penjadwalan.|Les quantités du panier servent à estimer le poids avant la réservation.|Las cantidades de la cesta permiten calcular el peso antes de reservar.",
  "ksyncode-tambang": "The estimator combines the selected units with hourly rates.|Kalkulator menggabungkan pilihan unit dan tarif per jam.|Le calcul associe les engins retenus à leur tarif horaire.|El cálculo combina las máquinas elegidas con las tarifas por hora.",
  "ksyncode-travel": "Each travel tab adapts the search fields to the type of trip.|Setiap tab menyesuaikan kolom pencarian dengan jenis perjalanan.|Chaque onglet adapte les champs au trajet choisi.|Cada pestaña adapta los campos al tipo de viaje.",
  "ksyncode-dental": "The booking interface groups treatments, doctors and locations.|Antarmuka pemesanan mengelompokkan perawatan, dokter, dan lokasi.|Le formulaire associe soins, praticiens et lieux.|El formulario agrupa tratamientos, profesionales y ubicaciones.",
  "ksyncode-guest-house": "The stay selector sets the time unit used in the booking form.|Pilihan durasi mengatur satuan waktu pada formulir pemesanan.|La durée choisie détermine l’unité de temps du formulaire.|La duración elegida define la unidad de tiempo del formulario.",
  "ksyncode-kost": "Room selections carry through to the comparison view.|Pilihan kamar diteruskan ke tampilan perbandingan.|Les chambres choisies alimentent le comparateur.|Las habitaciones elegidas pasan al comparador.",
  "ksyncode-market-ipo": "Product cards pair each colour with its current and previous prices.|Kartu produk menampilkan warna, harga promo, dan harga awal.|Les fiches associent chaque coloris au prix actuel et au prix initial.|Las fichas muestran cada color junto al precio actual y al anterior.",
  "ksyncode-kpop": "Each event links its date, venue and source to a calendar action.|Setiap agenda menyatukan tanggal, lokasi, sumber, dan tombol kalender.|Chaque entrée relie la date, le lieu et la source au calendrier.|Cada evento enlaza la fecha, el lugar y la fuente con el calendario.",
  "ksyncode-material": "Product cards use the correct sales unit for each material.|Kartu produk menyesuaikan satuan jual dengan jenis bahan.|Chaque fiche précise l’unité de vente du matériau.|Cada ficha muestra la unidad de venta del material.",
  "ksyncode-maritime": "Tabs switch between the route search, tracking and rate forms.|Tab memisahkan formulir pencarian rute, pelacakan, dan tarif.|Des onglets séparent la recherche de trajets, le suivi et les tarifs.|Las pestañas separan la búsqueda de rutas, el seguimiento y las tarifas.",
  "ksyncode-brownies": "Category buttons narrow the menu without leaving the page.|Tombol kategori menyaring menu langsung di halaman yang sama.|Les boutons filtrent la carte sur place.|Los botones de categoría filtran el menú en la misma página.",
  "ksyncode-restaurant": "The page counter follows the active menu section.|Nomor halaman mengikuti bagian menu yang sedang dibuka.|Le numéro de page suit la rubrique ouverte.|El número de página sigue la sección abierta.",
  "dreamcomestrue": "The preview marks which content still awaits approval.|Penanda pratinjau memberi tahu pengunjung bahwa konten masih menunggu persetujuan.|Un bandeau signale que le contenu attend une validation.|Un aviso indica que el contenido está pendiente de aprobación.",
  "rs-ksyncode": "The search form combines a name field with specialty and date filters.|Kolom nama dokter dilengkapi filter spesialisasi dan tanggal.|Le formulaire combine le nom et les filtres de spécialité et de date.|El formulario combina el nombre con filtros de especialidad y fecha.",
  "28-coffee": "The branch selector pairs each photograph with the location name.|Pemilih kedai memasangkan foto dengan nama cabang.|Le sélecteur associe chaque photo au nom du café.|El selector asocia cada foto al nombre del local.",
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
