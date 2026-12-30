import type { Entry } from "./catalogue";

// Editorial strings follow the same EN, ID, FR, ES order as the public catalogue.
const pages: Record<string, [string, string]> = {
  home: [
    "ksyncode — Kevin Simatupang, Web Developer in Balikpapan|ksyncode — Kevin Simatupang, Web Developer Balikpapan|ksyncode — Kevin Simatupang, développeur web à Balikpapan|ksyncode — Kevin Simatupang, desarrollador web en Balikpapan",
    "Explore Kevin Simatupang’s web development portfolio at ksyncode. See school systems, 3D product catalogues and live dashboards built in Balikpapan, Indonesia.|Portofolio Kevin Simatupang di ksyncode. Lihat jasa pembuatan website di Balikpapan, desain UI/UX, sistem informasi sekolah, katalog 3D, dan dashboard bisnis.|Découvrez les projets web de Kevin Simatupang à Balikpapan, des portails scolaires aux catalogues 3D et aux tableaux de bord interactifs.|Explora los proyectos web de Kevin Simatupang en Balikpapan, desde portales escolares hasta catálogos 3D y paneles interactivos.",
  ],
  about: [
    "Kevin Simatupang — The developer behind ksyncode|Kevin Simatupang — Pengembang web di balik ksyncode|Kevin Simatupang — Le développeur de ksyncode|Kevin Simatupang — El desarrollador de ksyncode",
    "Meet Kevin Simatupang, the web developer behind ksyncode in Balikpapan. See how he designs interfaces and connects them to databases and APIs.|Kenali Kevin Simatupang, pengembang web di balik ksyncode di Balikpapan. Pelajari cara Kevin merancang antarmuka, menghubungkan API, dan mengelola data.|Kevin Simatupang développe des sites à Balikpapan avec ksyncode. Découvrez sa démarche de conception et son travail sur les API et les bases de données.|Kevin Simatupang desarrolla sitios web en Balikpapan con ksyncode. Conoce su proceso de diseño y su trabajo con API y bases de datos.",
  ],
  work: [
    "Web development portfolio and case studies|Portofolio website dan aplikasi web|Portfolio web et études de cas|Portafolio de desarrollo web y casos prácticos",
    "Browse ksyncode projects by industry. See the interface, technology and live website for each project, from ticketing to fleet tracking.|Jelajahi proyek ksyncode berdasarkan kategori. Lihat tampilan, teknologi, dan situs asli untuk pemesanan tiket, pelacakan armada, pendidikan, dan bisnis.|Parcourez les réalisations de ksyncode par secteur et découvrez les interfaces et les technologies de chaque projet, de la billetterie au suivi de flotte.|Explora los proyectos de ksyncode por sector y descubre las interfaces y tecnologías de cada sitio, desde la venta de entradas hasta el seguimiento de flotas.",
  ],
  services: [
    "Website design and web development in Balikpapan|Jasa pembuatan website dan aplikasi web di Balikpapan|Création de sites web à Balikpapan|Diseño y desarrollo web en Balikpapan",
    "Explore ksyncode’s UI/UX design, company websites, school portals, custom information systems, API integration, automation and technical SEO services.|Jasa desain UI/UX, website company profile, portal sekolah, sistem informasi, integrasi API, otomatisasi bisnis, dan SEO teknis dari ksyncode.|Découvrez les services de ksyncode en conception UX, sites vitrines, portails scolaires, intégration d’API, automatisation et référencement technique.|Conoce los servicios de ksyncode en diseño UX, sitios corporativos, portales educativos, integración de API, automatización y SEO técnico.",
  ],
  lab: [
    "Interactive web demos and data visualisation|Demo aplikasi web dan visualisasi data|Démos web et visualisation de données|Demos web y visualización de datos",
    "Try interactive web interfaces and explore data through working demos in the ksyncode Lab.|Coba langsung demo aplikasi web, antarmuka interaktif, dan visualisasi data di Lab ksyncode.|Essayez des interfaces interactives et explorez des données dans les démonstrations du Lab ksyncode.|Prueba interfaces interactivas y explora datos con las demostraciones del Lab de ksyncode.",
  ],
  "academic-support": [
    "Academic mentoring for research, data and code|Konsultasi akademik, analisis data, dan pemrograman|Accompagnement en recherche, données et programmation|Asesoría académica, análisis de datos y programación",
    "Bring your research question, dataset or code to an academic mentoring session. Choose a topic and discuss your next steps with ksyncode.|Diskusikan metode riset, analisis data, atau kendala pemrograman bersama ksyncode. Pilih topik dan siapkan pertanyaan untuk sesi konsultasi.|Choisissez un sujet et préparez vos questions de recherche, vos données ou votre code pour une séance avec ksyncode.|Elige un tema y prepara tus preguntas de investigación, tus datos o tu código para una sesión con ksyncode.",
  ],
  capabilities: [
    "Web development skills and technology stack|Keahlian web developer dan teknologi|Compétences et technologies web|Competencias y tecnologías web",
    "See the frontend, backend and database tools ksyncode uses, including React, Next.js, TypeScript, Laravel and PostgreSQL.|Lihat teknologi frontend, backend, dan basis data yang digunakan ksyncode, termasuk React, Next.js, TypeScript, Laravel, dan PostgreSQL.|Découvrez les outils web et les bases de données de ksyncode, dont React, Next.js, TypeScript, Laravel et PostgreSQL.|Descubre las herramientas web y bases de datos de ksyncode, entre ellas React, Next.js, TypeScript, Laravel y PostgreSQL.",
  ],
  process: [
    "How we build websites|Proses pembuatan website|Les étapes de création d’un site|Cómo creamos un sitio web",
    "Follow the stages of a ksyncode web project from the first brief through interface design, development and testing.|Ikuti tahapan proyek ksyncode dari pembahasan kebutuhan hingga desain antarmuka, pengembangan, dan pengujian website.|Suivez un projet web de ksyncode, de la définition des besoins à la conception des interfaces, au développement et aux tests.|Sigue las etapas de un proyecto web de ksyncode, desde los requisitos hasta el diseño de interfaces, el desarrollo y las pruebas.",
  ],
  contact: [
    "Contact ksyncode for a web project|Kontak ksyncode untuk konsultasi website|Contacter ksyncode pour un projet web|Contacta con ksyncode para tu proyecto web",
    "Tell ksyncode about your website or application. Share who will use it and what you need to build or improve.|Hubungi ksyncode untuk membahas pembuatan atau perbaikan website. Ceritakan jenis proyek, calon pengguna, dan fitur yang dibutuhkan.|Présentez votre projet de site ou d’application à ksyncode. Indiquez son public et les fonctionnalités à créer ou à améliorer.|Cuéntale a ksyncode qué sitio o aplicación necesitas, quién lo usará y qué funciones quieres crear o mejorar.",
  ],
};

export function searchCopy(page: string, item: Entry | undefined, t: (key: string) => string) {
  if (item) {
    return {
      title: item.name + " — " + t("Case study|Studi kasus|Étude de cas|Caso práctico") + " · ksyncode",
      description: [item.name + ".", t(item.problem), t(item.outcome)].join(" "),
    };
  }
  const [title, description] = pages[page];
  return {
    title: t(title) + (["home", "about", "contact"].includes(page) ? "" : " — ksyncode"),
    description: t(description),
  };
}
