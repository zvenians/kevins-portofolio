import selection from "../curated/featured-projects.json";
import { projects, languages, genres, demos, localizedPath as url, type Entry } from "./catalogue";
import { services, stack, processSteps } from "./chapters";
import { escapeHtml as e } from "./content";
import { canonicalOrigin } from "./site-origin";
import { searchCopy } from "./search";
import { homeShareImage } from "./share-image";

const labels: Record<string, string> = {
  home: "ksyncode",
  work: "Work|Karya|Projets|Proyectos",
  services: "Services|Layanan|Services|Servicios",
  about: "About|Tentang|À propos|Estudio",
  lab: "Lab",
  "academic-support": "Academic Support|Dukungan Akademik|Soutien universitaire|Apoyo académico",
  contact: "Contact|Kontak|Contact|Contacto",
  process: "Process|Proses|Méthode|Proceso",
  capabilities: "Capabilities|Keahlian|Compétences|Capacidades",
};
const number = (n: number) => String(n).padStart(2, "0");
const logo =
  '<img src="/sync/emerald-128.png" srcset="/sync/emerald-128.png 128w, /sync/emerald-512.png 512w" sizes="52px" width="48" height="48" alt=""><span>ksyncode</span>';
export function render(lang: string, path: string) {
  const t = (key: string) => {
    const a = key.split("|");
    return a[languages.indexOf(lang)] || a[0];
  };
  const u = (key: string) => url(lang, key);
  const page = path.split("/")[0];
  const item = projects.find((p) => "work/" + p.slug === path);
  const name = item?.name || t(labels[page]);
  const copy = searchCopy(page, item, t);
  const title = e(copy.title);
  const description = e(copy.description);
  const intro = t(
    "Kevin Simatupang is the web developer behind ksyncode in Balikpapan, Indonesia. He builds websites and information systems for schools, businesses and communities.|Kevin Simatupang adalah web developer di balik ksyncode di Balikpapan. Ia merancang antarmuka dan membangun website serta sistem informasi untuk sekolah, bisnis, dan komunitas.|Kevin Simatupang est le développeur web de ksyncode à Balikpapan, en Indonésie. Il crée des sites et des systèmes d’information pour les écoles, les entreprises et les associations.|Kevin Simatupang es el desarrollador web de ksyncode en Balikpapan, Indonesia. Crea sitios web y sistemas de información para escuelas, empresas y comunidades.",
  );
  const origin = canonicalOrigin();
  const canonical = origin + u(path);
  const social =
    origin +
    (item ? "/project-shots/" + item.gallery[0].variants.at(-1)!.file : homeShareImage);
  const imageAlt = item
    ? e(item.name)
    : t("ksyncode homepage|Beranda ksyncode|Accueil de ksyncode|Inicio de ksyncode") +
      " — Beyond the Interface, Symphony of Faith";
  const imageMeta = item
    ? ""
    : '<meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">';
  const org = {
    "@type": "Organization",
    "@id": origin + "/#ksyncode",
    name: "ksyncode",
    url: origin + "/",
    logo: origin + "/sync/emerald-512.png",
  };
  const site = {
    "@type": "WebSite",
    "@id": origin + "/#website",
    name: "ksyncode",
    url: origin + "/",
    inLanguage: languages,
    publisher: { "@id": org["@id"] },
  };
  const profile = page === "home" || page === "about";
  const developer = {
    "@type": "Person",
    "@id": origin + "/about#kevin-simatupang",
    name: "Kevin Simatupang",
    jobTitle: t("Web developer|Pengembang web|Développeur web|Desarrollador web"),
    url: origin + u("about"),
    worksFor: { "@id": org["@id"] },
  };
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      org,
      site,
      ...(profile ? [developer] : []),
      {
        "@type": page === "about" ? "AboutPage" : page === "contact" ? "ContactPage" : "WebPage",
        "@id": canonical + "#page",
        name: copy.title,
        description: copy.description,
        url: canonical,
        image: social,
        isPartOf: { "@id": site["@id"] },
        inLanguage: lang,
        ...(page === "home" && { mentions: { "@id": developer["@id"] } }),
        mainEntity: item
          ? { "@type": "CreativeWork", name: item.name, creator: { "@id": org["@id"] }, url: canonical, image: social }
          : { "@id": page === "about" ? developer["@id"] : org["@id"] },
      },
    ],
  };
  const nav = (full = false) =>
    [
      "work",
      "services",
      "about",
      "lab",
      "academic-support",
      ...(full ? ["process", "capabilities", "contact"] : []),
    ]
      .map(
        (k) =>
          `<a href="${u(k)}" ${page === k ? 'aria-current="page"' : ""}>${t(labels[k])}</a>`,
      )
      .join("");
  const start = t(
    "Start a project|Mulai proyek|Lancer un projet|Iniciar proyecto",
  );
  const detail = t("View case study|Lihat detail|Voir l’étude|Ver caso");
  const live = t(
    "Visit live website|Kunjungi website|Visiter le site|Visitar sitio",
  );
  const action = (p: Entry) =>
    `<a class="live" href="/visit/${p.slug}" target="_blank" rel="noopener noreferrer">${live} ↗</a>`;
  const cta = (key: string, text: string) =>
    `<a class="cta" href="${u(key)}">${text} <span>↗</span></a>`;
  const heading = (key: string, n: string) =>
    `<div class="chapter"><small>( ${n} )</small><h2><a href="${u(key)}">${t(labels[key])}</a></h2></div>`;
  const studentLabels = [
    "Student dashboard · Synthetic demo|Dasbor murid · Data simulasi|Tableau de bord élève · Données fictives|Panel del estudiante · Datos ficticios",
    "Student dashboard on mobile · Synthetic demo|Dasbor murid di ponsel · Data simulasi|Élève sur mobile · Données fictives|Panel móvil · Datos ficticios",
    "Student dashboard on tablet · Synthetic demo|Dasbor murid di tablet · Data simulasi|Élève sur tablette · Données fictives|Panel en tableta · Datos ficticios",
    "Learning progress · Synthetic demo|Perkembangan belajar · Data simulasi|Progression · Données fictives|Progreso · Datos ficticios",
    "Class timetable · Synthetic demo|Jadwal kelas · Data simulasi|Emploi du temps · Données fictives|Horario · Datos ficticios",
  ];
  const labelFor = (p: Entry, i: number) => p.slug==="ypab-academic" ? t(studentLabels[i] || studentLabels[0]) : p.gallery[i].label;
  const img = (
    p: Entry,
    i = 0,
    priority = false,
    size = "(max-width:750px) 90vw, 50vw",
  ) => {
    const a = p.gallery[i].variants,
      v = a.at(-1)!;
    return `<img draggable="false" width="${v.w}" height="${v.h}" src="/project-shots/${v.file}" srcset="${a.map((x) => "/project-shots/" + x.file + " " + x.w + "w").join(",")}" sizes="${size}" alt="${e(p.name)} · ${e(labelFor(p,i))}" ${priority ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
  };
  const card = (p: Entry, i: number) =>
    `<article data-id="${p.slug}" data-genre="${p.genre}" style="--tone:${p.tint}"><a class="shot" href="${u("work/" + p.slug)}">${img(p, 0, page === "work" && i === 0, page === "home" ? "(max-width:760px) 90vw, 43vw" : "(max-width:700px) 88vw, 44vw")}</a><div class="caption"><small>${number((page === "home" ? i : p.i) + 1)} / ${t(genres[p.genre])}</small><h3><a href="${u("work/" + p.slug)}">${e(p.name)}</a></h3><p>${e(t(p.problem))}</p><div class="links"><a href="${u("work/" + p.slug)}">${detail} →</a>${action(p)}</div></div></article>`;
  const work = `<div class="tools"><div>${["Exhibition|Pameran|Exposition|Exposición", "Grid|Kisi|Grille|Cuadrícula", "Index|Indeks|Index|Índice"].map((l, i) => `<button data-view="${i}">${t(l)}</button>`).join("")}</div><input type="search" aria-label="${t("Search|Cari|Rechercher|Buscar")}" placeholder="${t("Search|Cari|Rechercher|Buscar")}…"><select aria-label="${t("Category|Kategori|Catégorie|Categoría")}"><option value="">${t("All|Semua|Tous|Todo")}</option>${genres.map((g, i) => `<option value="${i}">${t(g)}</option>`).join("")}</select></div><section class="collection grid">${projects.map(card).join("")}</section><div class="controls" hidden><button data-move="-1" aria-label="${t("Previous|Sebelumnya|Précédent|Anterior")}">←</button><output></output><button data-move="1" aria-label="${t("Next|Berikutnya|Suivant|Siguiente")}">→</button></div><p hidden role="status">${t("No matches|Tidak ada hasil|Aucun résultat|Sin resultados")}</p>`;
  function study(p: Entry) {
    const next = projects[(projects.indexOf(p) + 1) % projects.length];
    const captions: Record<string, string> = {
      "1440": "Desktop",
      "390": "Mobile|Ponsel|Mobile|Móvil",
      "768": "Tablet|Tablet|Tablette|Tableta",
    };
    return `<div class="study layout-${p.genre}" style="--tone:${p.tint}" data-id="${p.slug}"><small>${number(p.i + 1)} / ${t(genres[p.genre])}</small><h1>${e(p.name)}</h1><p>${e(t(p.problem))}</p><div class="links">${action(p)} <a href="#gallery">${t("Gallery|Galeri|Galerie|Galería")} ↓</a></div><button class="shot" data-photo="0">${img(p, 0, true, "90vw")}</button></div><div class="walk"><figure>${img(p, Math.min(1, p.gallery.length - 1))}<small>${e(p.name)} / ${t("Interface walkthrough|Tur antarmuka|Parcours|Recorrido")}</small></figure><section class="facts">${[
      ["Architecture|Arsitektur|Architecture|Arquitectura", p.architecture],
      ["Approach|Pendekatan|Approche|Enfoque", p.approach],
      ["Result|Hasil|Résultat|Resultado", p.outcome],
      ["Stack", p.technologies.join(" · ")],
    ]
      .map(([k, v]) => `<div><small>${t(k)}</small><p>${e(t(v))}</p></div>`)
      .join(
        "",
      )}</section></div><section class="photos" id="gallery">${p.gallery.map((g, i) => `<button data-photo="${i}">${img(p, i)}<small>${number(i + 1)} / ${p.slug==="ypab-academic" ? labelFor(p,i) : t(captions[g.label] || g.label)} ↗</small></button>`).join("")}</section><dialog aria-label="${e(p.name)}"><button data-close aria-label="${t("Close|Tutup|Fermer|Cerrar")}">×</button><div></div><output></output><button aria-label="${t("Previous|Sebelumnya|Précédent|Anterior")}" data-step="-1">←</button><button data-zoom>Zoom +</button><button aria-label="${t("Next|Berikutnya|Suivant|Siguiente")}" data-step="1">→</button></dialog><section class="next"><small>${t("Next project|Proyek selanjutnya|Projet suivant|Próximo proyecto")}</small>${card(next, 0)}</section>`;
  }
  const list = (key: string, rows: string[][]) =>
    `<section class="rows ${key}">${rows
      .map(([label, copy], i) => {
        const p =
          key === "services" && projects.find((p) => p.i === services[i][2]);
        return `<details ${key === "process" ? "open" : `name="${key}" ${!i ? "open" : ""}`} style="--step:${i}"><summary><small>${number(i + 1)}</small>${t(label)}<svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><path d="M4 16h24M16 4v24" stroke="currentColor" stroke-width="2"/></svg></summary><div><p>${t(copy)}</p>${p ? `<a href="${u("work/" + p.slug)}">${img(p, 0, false, "180px")}${e(p.name)} ↗</a>` : ""}</div></details>`;
      })
      .join("")}</section>`;
  const groups: Record<string, string> = {
    "Business Systems":
      "Business systems|Sistem bisnis|Systèmes de gestion|Sistemas de gestión",
    "Creative Experiments":
      "Creative experiments|Eksperimen kreatif|Expériences créatives|Experimentos creativos",
    "Data & Automation":
      "Data & automation|Data dan otomatisasi|Données et automatisation|Datos y automatización",
    "Digital Products":
      "Digital products|Produk digital|Produits numériques|Productos digitales",
    "Visual Communication":
      "Visual communication|Komunikasi visual|Communication visuelle|Comunicación visual",
    Websites: "Websites|Situs web|Sites web|Sitios web",
  };
  const support = "academic-support";
  const consult = t("Start a consultation|Mulai konsultasi|Demander conseil|Iniciar consulta");
  const guidance = t("Bring a research question, a dataset or a piece of code. Get guidance on your next step.|Bawa pertanyaan riset, data, atau kode Anda. Diskusikan langkah berikutnya bersama kami.|Une question de recherche, des données ou du code ? Parlons de la prochaine étape.|¿Una pregunta de investigación, datos o código? Hablemos del siguiente paso.");
  const invitation = `<section class="ink mentoring">${heading(support, "06")}<div><p>${guidance}</p>${cta(support, consult)}</div></section>`;
  const first = demos[0];
  const lab = `<section class="experiments">${first ? `<figure class="monitor"><small>ksyncode / Lab</small><a href="/work/${first.slug}?launch=1"><img alt="" width="800" height="500" loading="lazy" src="${e(first.shot)}?v=20261216"><span>${e(first.name)} ↗</span></a></figure>` : ""}<section class="playlist">${Array.from(
    new Set(demos.map((d) => d.category)),
  )
    .map(
      (category, i) =>
        `<div><small>${number(i+1)} /</small><h3>${e(t(groups[category] || category))}</h3>${demos
          .filter((d) => d.category === category)
          .map(
            (d) =>
              `<a href="/work/${d.slug}?launch=1"><img alt="" width="420" height="262" loading="lazy" src="${e(d.shot)}?v=20261216">${e(d.name)} ↗</a>`,
          )
          .join("")}</div>`,
    )
    .join(
      "",
    )}<div><a href="/demos#library">${t("Full library|Pustaka lengkap|Bibliothèque|Biblioteca")} ↗</a><a href="/nova">NOVA ↗</a><a href="${u(support)}">${t(labels[support])} ↗</a></div></section></section>`;

  const contact = `<form method="post" action="/api/inquiry">${[
    ["name", "Name|Nama|Nom|Nombre", "text"],
    ["email", "Email|Email|Courriel|Correo", "email"],
    [
      "type",
      "Project type|Jenis proyek|Type de projet|Tipo de proyecto",
      "text",
    ],
    [
      "existing",
      "Company / existing site|Perusahaan / situs saat ini|Entreprise / site|Empresa / sitio",
      "text",
    ],
    [
      "audience",
      "Who will use it?|Siapa penggunanya?|Pour quel public ?|¿Para quién?",
      "text",
    ],
    [
      "scope",
      "What should change?|Apa yang ingin diubah?|Que faut-il changer ?|¿Qué debe cambiar?",
      "textarea",
    ],
  ]
    .map(
      ([key, label, type]) =>
        `<label>${t(label)}${type === "textarea" ? '<textarea name="scope" maxlength="2500" required></textarea>' : `<input name="${key}" type="${type}" autocomplete="${["name", "email"].includes(key) ? key : "off"}" maxlength="160" ${key === "type" ? 'list="categories"' : ""} required>`}</label>`,
    )
    .join(
      "",
    )}<datalist id="categories">${["Company profile|Profil perusahaan|Profil d’entreprise|Perfil de empresa", "School website|Situs sekolah|Site scolaire|Sitio escolar", "Information system|Sistem informasi|Système d’information|Sistema de información", "Dashboard|Dasbor|Tableau de bord|Panel", "E-commerce", "Automation|Otomatisasi|Automatisation|Automatización", "Creative website|Situs kreatif|Site créatif|Sitio creativo", "Other|Lainnya|Autre|Otro"].map((x) => `<option value="${t(x)}"></option>`).join("")}</datalist><details><summary>${t("Budget & timing (optional)|Biaya dan jadwal (opsional)|Budget et délai (facultatif)|Presupuesto y plazo (opcional)")}</summary><label>${t("Budget range|Kisaran anggaran|Budget|Presupuesto")}<input name="budget" maxlength="160"></label><label>${t("Target date|Tanggal target|Date cible|Fecha prevista")}<input name="time" type="date"></label></details><p>${t("Used to answer your inquiry. Leave out passwords and private records.|Data digunakan untuk menjawab pertanyaan. Jangan sertakan sandi atau catatan pribadi.|Pour répondre à votre demande. Évitez mots de passe et données privées.|Para responder a tu consulta. Omite claves y datos privados.")}</p><button class="cta">${t("Send inquiry|Kirim permintaan|Envoyer|Enviar")} ↗</button><output data-ok="${t("Sent|Terkirim|Envoyé|Enviado")}" data-error="${t("Not sent. Retry or contact us on WhatsApp.|Belum terkirim. Coba lagi atau hubungi melalui WhatsApp.|Échec. Réessayez ou utilisez WhatsApp.|No enviado. Reintenta o usa WhatsApp.")}"></output></form>`;
  const about = `<section class="intro"><small>${page === "home" ? `<a href="${u("about")}">ksyncode / ${t(labels.about)} ↗</a>` : "ksyncode / Balikpapan, Indonesia"}</small><p>${intro}</p></section>`;
  const priority = ["project-konser", "galilea-web-portal", "pokdakan-raharja-mandiri"];
  const featured = [...new Set([...priority, ...selection.map((p) => p.slug)])]
    .map((slug) => projects.find((p) => p.slug === slug))
    .filter((p): p is Entry => !!p);
  const additions = [
    "baraflow",
    "ksyncode-jemput", "ksyncode-thrift", "ksyncode-rental",
    "ksyncode-church", "konstruksiksyn", "rsa-palangkaraya",
  ].map(slug => projects.find(p => p.slug === slug)).filter((p): p is Entry => !!p);
  featured.splice(4, 0, ...additions.filter(p => !featured.includes(p)));
  const categories = ["All|Semua|Tous|Todos", ...genres].map((label, i) => {
    const count = featured.filter(p => !i || p.genre === i - 1).length;
    return count ? `<button type="button" data-category="${i ? i - 1 : ""}" aria-pressed="${!i}" aria-controls="selected-sites">${t(label)} <span>${count}</span></button>` : "";
  }).join("");
  const filters = `<div class="site-filters" hidden role="group" aria-label="${t("Website category|Kategori website|Catégorie de site|Categoría del sitio")}">${categories}</div>`;
  const flow = `<div class="flow"><svg viewBox="0 0 900 100" preserveAspectRatio="none" aria-hidden="true">${[12, 50, 88].map((y) => `<path pathLength="1" d="M0 ${y} H200 Q241 ${y} 280 50 H580 Q630 50 700 ${y} H900"/>`).join("")}</svg>${["Input|Masukan|Entrée|Entrada", "Processing|Pemrosesan|Traitement|Procesamiento", "Integration|Integrasi|Intégration|Integración", "Product|Produk|Produit|Producto"].map((l) => `<small>${t(l)}</small>`).join("")}</div>`;
  const hero = featured.slice(0, 4);
  const scenes = hero
    .map(
      (p, i) =>
        `<a class="panel" data-id="${p.slug}" href="${u("work/" + p.slug)}" style="--i:${i};--tone:${p.tint}" aria-label="${e(p.name)}"><div data-tab="${number(i+1)}">${img(p, 0, i === 0, i ? "35vw" : "(max-width:700px) 80vw, 46vw")}</div><small>${number(i + 1)} / ${e(p.name.split(" —")[0])} ↗</small></a>`,
    )
    .join("");
  const folderIcon = '<svg aria-hidden="true" viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M2 17V4Q2 2 4 2H9L12 5H20Q22 5 22 7V9M2 17L4 9H23L21 17Q21 18 19 18H4Q2 18 2 17Z"/></svg>';
  const rack = `<div class="rack">${scenes}<div class="folder-name" aria-hidden="true">${folderIcon}<span>${e(hero[0].name)}</span><b>01 / 04</b></div></div>`;
  const home = `<div class="reel"><section class="hero"><div class="type"><small>Digital Development<br>&amp; Creative Engineering</small><h1><span><b>Beyond</b></span><span><b><em>the</em> Interface<i>.</i></b></span></h1><div class="links">${cta("work", t("Explore work|Jelajahi karya|Voir les projets|Ver proyectos"))}<a href="${u("contact")}">${start} ↗</a></div></div>${rack}<div class="rail"><a href="#selected">↓ &nbsp; ${t("Selected work|Karya pilihan|Sélection|Selección")}</a>${hero.map((p, i) => `<button data-film="${i}" aria-pressed="${!i}">${folderIcon}<small data-number="${number(i+1)}">${number(i + 1)} / ${e(p.name.split(" —")[0])}</small></button>`).join("")}</div></section></div><div class="ink" id="selected"><div class="showhead">${heading("work", "01")}${cta("work", t("All projects|Semua proyek|Tous les projets|Todos los proyectos") + " (" + projects.length + ")")}</div>${filters}<div class="runway"><section class="frames" id="selected-sites">${featured.map(card).join("")}</section></div></div>${about}${flow}${heading("services", "02")}${list(
    "services",
    services.map(([a, b]) => [a, b]),
  )}${heading("capabilities", "03")}${list("capabilities", stack)}<div class="ink">${heading("process", "04")}${list("process", processSteps)}</div>${heading("lab", "05")}${lab}${invitation}`;
  const body =
    page === "home"
      ? home
      : item
        ? study(item)
        : `<h1>${name}.</h1>${
            (
              {
                work,
                services:
                  flow +
                  list(
                    "services",
                    services.map(([a, b]) => [a, b]),
                  ),
                capabilities: flow + list("capabilities", stack),
                about:
                  about +
                  rack +
                  flow +
                  heading("process", "01") +
                  list("process", processSteps) +
                  heading("capabilities", "02") +
                  list("capabilities", stack),
                [support]: `<p class="guide">${guidance}</p><div id="academic-app"><a href="https://wa.me/6287810933977">${consult} ↗</a></div>`,
                contact,
                lab,
                process: list("process", processSteps),
              } as Record<string, string>
            )[page]
          }`;
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${description}"><link rel="canonical" href="${canonical}">${languages.map((l) => `<link rel="alternate" hreflang="${l}" href="${origin + url(l, path)}">`).join("")}<link rel="alternate" hreflang="x-default" href="${origin + url("en", path)}"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:url" content="${canonical}"><meta property="og:type" content="website"><meta property="og:site_name" content="ksyncode"><meta property="og:image" content="${social}">${imageMeta}<meta property="og:image:alt" content="${imageAlt}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}"><meta name="twitter:image" content="${social}"><meta name="twitter:image:alt" content="${imageAlt}"><meta name="theme-color" content="#f2f1e9"><link rel="icon" href="/sync/emerald-64.png" type="image/png" sizes="64x64"><link rel="preload" href="/fonts/geist-variable.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/sync/studio.css?v=8"><script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script><script type="module" src="/sync/studio.js?v=8"></script></head><body><a class="skip" href="#content">${t("Skip to content|Ke konten|Aller au contenu|Ir al contenido")}</a><div id="progress"></div><header><a class="brand" href="${u("home")}">${logo}</a><nav>${nav()}<a href="${u("contact")}">${t(labels.contact)} ↗</a></nav><select aria-label="${t("Language|Bahasa|Langue|Idioma")}">${languages.map((l) => `<option value="${url(l, path)}" ${lang === l ? "selected" : ""}>${l.toUpperCase()}</option>`).join("")}</select><button class="menu" aria-expanded="false">Menu</button></header><aside hidden class="directory"><nav>${nav(true)}</nav><figure></figure></aside><div id="bridge" aria-hidden="true"></div><main tabindex="-1" id="content" class="${page}${item ? " case" : ""}">${body}</main><footer>${page === "contact" ? "" : `<h2>${t("Have something in mind?|Punya ide?|Un projet en tête ?|¿Tienes una idea?")}</h2>${cta("contact", start)}`}<nav>${nav(true)}<a href="https://wa.me/6287810933977" rel="noopener noreferrer">WhatsApp ↗</a><button data-motion>${t("Motion|Gerak|Mouvement|Movimiento")}</button></nav><a class="brand" href="${u("home")}">${logo.replace("52px", "20vw")}</a></footer></body></html>`;
}
