/* ============================================================
   1. LES CULTES DE LA SEMAINE
   jour : 0 = dimanche, 1 = lundi, 2 = mardi, 3 = mercredi,
          4 = jeudi, 5 = vendredi, 6 = samedi
   Pour changer une heure, changez seulement les chiffres.
   ============================================================ */
const cultes = [
  { jour: 3, debut: "16:30", fin: "18:30", nom: "Prière" },
  { jour: 5, debut: "16:30", fin: "18:30", nom: "Prédication" },
  { jour: 0, debut: "09:30", fin: "13:30", nom: "Grand culte dominical" },
];

// Les jours SANS culte (année-mois-jour). Pour en ajouter un : ["2027-01-01", "2027-05-07"]
const sansCulte = ["2027-01-01"];

const MINUTE = 60 * 1000;
const JOUR = 24 * 60 * MINUTE;
const nomsJours = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
const nomsMois = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/* ============================================================
   2. TROUVER LE PROCHAIN RENDEZ-VOUS
   On calcule toujours à l'heure de Kinshasa, même si le
   visiteur est dans un autre pays.
   ============================================================ */
// La date à Kinshasa, écrite comme 2027-01-01
function dateKin(date) { return new Date(date.getTime() + 60 * MINUTE).toISOString().slice(0, 10); }

function prochainRendezVous(maintenant) {
  const kin = new Date(maintenant.getTime() + 60 * MINUTE); // Kinshasa = heure universelle + 1
  const minuit = Date.UTC(kin.getUTCFullYear(), kin.getUTCMonth(), kin.getUTCDate()) - 60 * MINUTE;
  const liste = [];

  for (let i = 0; i <= 21; i++) {
    const jour = (kin.getUTCDay() + i) % 7;
    if (sansCulte.includes(dateKin(new Date(minuit + i * JOUR)))) continue;
    cultes.filter((c) => c.jour === jour).forEach((c) => {
      const enMinutes = (h) => { const [a, b] = h.split(":").map(Number); return a * 60 + b; };
      liste.push({
        debut: new Date(minuit + i * JOUR + enMinutes(c.debut) * MINUTE),
        fin: new Date(minuit + i * JOUR + enMinutes(c.fin) * MINUTE),
        nom: c.nom,
      });
    });
  }
  return liste.filter((r) => r.fin > maintenant).sort((a, b) => a.debut - b.debut)[0];
}

function ecrireDate(date) {
  const k = new Date(date.getTime() + 60 * MINUTE);
  const minutes = k.getUTCMinutes();
  const heure = k.getUTCHours() + "h" + (minutes ? String(minutes).padStart(2, "0") : "");
  return `${nomsJours[k.getUTCDay()]} ${k.getUTCDate() === 1 ? "1er" : k.getUTCDate()} ${nomsMois[k.getUTCMonth()]}, ${heure}`;
}

/* ============================================================
   3. AFFICHER LE PROCHAIN CULTE (vérifié chaque minute)
   ============================================================ */
function mettreAJour() {
  if (!document.getElementById("prochain-date")) return; // cette page n'a pas le bandeau
  const maintenant = new Date();
  const r = prochainRendezVous(maintenant);
  const enCours = r.debut <= maintenant;
  document.getElementById("prochain-titre").textContent = enCours ? "En ce moment à l’église" : "Prochain culte";
  document.getElementById("prochain-date").textContent = ecrireDate(r.debut);
  document.getElementById("prochain-nom").textContent = r.nom;

  // Dans l'emploi du temps : le jour d'aujourd'hui et le prochain culte sont marqués
  const jourKin = (date) => new Date(date.getTime() + 60 * MINUTE).getUTCDay();
  document.querySelectorAll(".jour").forEach((j) => j.classList.toggle("auj", Number(j.dataset.jour) === jourKin(maintenant)));
  document.querySelectorAll(".signe").forEach((s) => s.remove());
  const signe = document.createElement("span");
  signe.className = "signe";
  signe.textContent = enCours ? "En ce moment" : "Prochain culte";
  document.querySelector(`.jour[data-jour="${jourKin(r.debut)}"] .culte`)?.prepend(signe);

  // Aujourd'hui est un jour sans culte : on le dit aussi dans l'emploi du temps
  if (sansCulte.includes(dateKin(maintenant))) {
    const pause = signe.cloneNode();
    pause.textContent = "Pas de culte aujourd’hui";
    const bloc = document.querySelector(`.jour[data-jour="${jourKin(maintenant)}"] .culte`);
    bloc?.prepend(pause);
    bloc?.classList.add("sans");
  }
}
setInterval(mettreAJour, MINUTE);

/* ============================================================
   4. LE MENU SUR TÉLÉPHONE
   ============================================================ */
const bouton = document.querySelector(".bouton-menu");
const menu = document.getElementById("menu");
function ouvrirMenu(ouvert) {
  menu.classList.toggle("ouvert", ouvert);
  bouton.setAttribute("aria-expanded", ouvert);
  bouton.textContent = ouvert ? "Fermer" : "Menu";
}
bouton.addEventListener("click", () => ouvrirMenu(!menu.classList.contains("ouvert")));
menu.addEventListener("click", () => ouvrirMenu(false));

/* ============================================================
   5. LES VIDÉOS (la liste est dans videos.js)
   ============================================================ */
// Les nouvelles vidéos de YouTube passent devant ; celles de videos.js gardent leur beau titre
function ranger(liste, courtes) {
  const connues = new Map(liste.map((v) => [v.id, v]));
  const ailleurs = new Set([...videos, ...courts].map((v) => v.id));
  const recentes = chaine.liste.filter((v) => v.court === courtes && (connues.has(v.id) || !ailleurs.has(v.id)));
  const ids = new Set(recentes.map((v) => v.id));
  return [...recentes.map((v) => ({ ...v, ...connues.get(v.id), vues: v.vues })), ...liste.filter((v) => !ids.has(v.id))];
}
const ecrireNombre = (n) => Number(n).toLocaleString("fr-FR").replace(/\u202f/g, "\u00a0");
const ecrireVues = (v) => (v.vues > 1 ? `, ${ecrireNombre(v.vues)} vues` : "");
// Un titre YouTube est écrit comme du texte, jamais comme du code
const propre = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function remplirVideos(grille, genre) {
  const choix = ranger(videos, false).filter((v) => genre === "tout" || v.genre === genre).slice(0, Number(grille.dataset.nombre) || undefined);
  grille.replaceChildren(...choix.map((v) => {
    const ligne = document.createElement("li");
    ligne.innerHTML = `
      <a class="video" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">
        <span class="vignette"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy">${v.duree ? `<span class="duree">${v.duree}</span>` : ""}</span>
        <strong>${propre(v.titre)}</strong>
        <small>${propre(v.par)}, ${v.date}${ecrireVues(v)}</small>
      </a>`;
    ligne.querySelector("img").addEventListener("error", (e) => e.target.remove()); // pas de connexion : on garde le fond bleu
    ligne.querySelector("a").addEventListener("click", (e) => regarder(e, v));
    return ligne;
  }));
}

// Les shorts : la rangée de vidéos debout
function remplirCourts(rail) {
  rail.replaceChildren(...ranger(courts, true).slice(0, 14).map((v) => {
    const ligne = document.createElement("li");
    ligne.innerHTML = `
      <a class="video" href="https://www.youtube.com/shorts/${v.id}" target="_blank" rel="noopener">
        <span class="vignette"><img src="images/shorts/${v.id}.webp" alt="" loading="lazy"></span>
        <strong>${propre(v.titre)}</strong>
        <small>${propre(v.par)}${ecrireVues(v)}</small>
      </a>`;
    // Un short tout neuf n'a pas encore sa photo dans le dossier : on prend celle de YouTube
    const photo = ligne.querySelector("img");
    photo.addEventListener("error", () => {
      if (photo.src.includes("ytimg")) photo.remove();
      else photo.src = `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`;
    });
    ligne.querySelector("a").addEventListener("click", (e) => regarder(e, v, true));
    return ligne;
  }));
}

// En ligne, la vidéo s'ouvre dans la page. Sur l'ordinateur (fichier local), YouTube refuse : on ouvre YouTube.
function regarder(evenement, v, debout) {
  if (!location.protocol.startsWith("http")) return;
  evenement.preventDefault();
  const boite = document.createElement("dialog");
  boite.className = debout ? "lecteur debout" : "lecteur";
  boite.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1" title="${propre(v.titre)}" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe><button type="button">Fermer la vidéo</button>`;
  boite.querySelector("button").addEventListener("click", () => boite.close());
  boite.addEventListener("close", () => boite.remove());
  document.body.append(boite);
  boite.showModal();
}

/* ============================================================
   6. LES CHIFFRES QUI COMPTENT
   ============================================================ */
function compter(element) {
  const but = () => Number(element.dataset.compte); // peut changer pendant que ça compte
  const depart = performance.now();
  (function avancer(temps) {
    const part = Math.min(1, Math.max(0, (temps - depart) / 1600));
    element.textContent = ecrireNombre(Math.round(but() * (1 - (1 - part) ** 3)));
    if (part < 1) requestAnimationFrame(avancer);
  })(depart);
}

/* Les chiffres de la chaîne : ceux de chaine.js, puis ceux que GitHub vient de relever sur YouTube */
const CHIFFRES = "https://raw.githubusercontent.com/glauttusse-oss/taberac/donnees/chaine.json";
function ecrireChiffres() {
  const valeurs = { vues: chaine.vues, vues24: chaine.vues24, vues2026: chaine.annees?.["2026"], annee: chaine.annee?.[1], abonnes: chaine.abonnes, videos: chaine.videos };
  document.querySelectorAll("[data-chiffre]").forEach((e) => {
    const n = valeurs[e.dataset.chiffre];
    if (e.closest("dl")) e.parentElement.hidden = !n;
    if (!n) return;
    e.dataset.compte = n;
    e.textContent = ecrireNombre(n);
  });
  const jour = new Date(chaine.maj);
  document.querySelectorAll("[data-maj]").forEach((e) => {
    e.textContent = jour.toLocaleString("fr-FR", { timeZone: "Africa/Kinshasa", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).replace(/^1 /, "1er ").replace(/ (?=\d\d:)/, " ").replace(":", "h");
  });
}
function remplirTout() {
  ecrireChiffres();
  document.querySelectorAll("[data-courts]").forEach(remplirCourts);
  const filtre = document.querySelector('[data-filtre][aria-pressed="true"]')?.dataset.filtre;
  document.querySelectorAll("[data-videos]").forEach((g) => remplirVideos(g, g.dataset.videos === "tout" && filtre ? filtre : g.dataset.videos));
}
async function actualiser() {
  try {
    const reponse = await fetch(CHIFFRES);
    if (!reponse.ok) return;
    const neuf = await reponse.json();
    if (!neuf.liste?.length || neuf.maj <= chaine.maj) return;
    chaine = { ...chaine, ...neuf };
    remplirTout();
  } catch { /* pas de connexion : on garde les derniers chiffres connus */ }
}

/* ============================================================
   7. LES BLOCS APPARAISSENT QUAND ON DESCEND
   ============================================================ */
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
const guetteur = new IntersectionObserver((blocs) => {
  blocs.forEach((bloc) => {
    if (!bloc.isIntersecting) return;
    bloc.target.classList.add("vu");
    if (bloc.target.dataset.compte && !calme) compter(bloc.target);
    guetteur.unobserve(bloc.target);
  });
}, { threshold: 0.15 });

/* ============================================================
   8. LA PYRAMIDE : une marche allume son mot dans le verset
   ============================================================ */
function allumer(marche) {
  document.querySelectorAll("[data-marche]").forEach((b) => b.classList.toggle("allume", b.dataset.marche === marche));
  document.querySelectorAll("[data-mot]").forEach((m) => m.classList.toggle("allume", m.dataset.mot === marche));
}

/* ============================================================
   9. PENDANT LE DÉFILEMENT : menu, barre rouge, sept âges
   ============================================================ */
const entete = document.querySelector(".entete");
function auDefilement() {
  const hauteur = document.documentElement.scrollHeight - innerHeight;
  entete.classList.toggle("descendu", scrollY > 40);
  entete.style.setProperty("--avance", hauteur > 0 ? scrollY / hauteur : 0);

  // Les sept âges s'allument de bas en haut, de Paul jusqu'à Élie
  const montee = document.querySelector(".montee");
  if (!montee) return;
  const place = montee.getBoundingClientRect();
  const part = (innerHeight * 0.95 - place.top) / (place.height * 0.55 + innerHeight * 0.3);
  const allumes = Math.min(7, Math.max(0, Math.floor(part * 7.99)));
  [...montee.children].forEach((age, i) => age.classList.toggle("atteint", 7 - i <= allumes));
}
addEventListener("scroll", auDefilement, { passive: true });
addEventListener("resize", auDefilement);

/* ============================================================
   10. TOUT METTRE EN MARCHE
   ============================================================ */
function demarrer() {
  mettreAJour();
  document.querySelectorAll("[data-jusqua]").forEach((b) => { b.hidden = dateKin(new Date()) > b.dataset.jusqua; });
  remplirTout();
  actualiser();
  setInterval(actualiser, 10 * MINUTE);

  // La nuée bouge seulement quand on la voit ; elle reste fixe si le téléphone demande moins d'animations
  const films = new IntersectionObserver((vus) => vus.forEach((f) => (f.isIntersecting && !calme ? f.target.play().catch(() => {}) : f.target.pause())));
  document.querySelectorAll("main video").forEach((f) => films.observe(f));
  if (calme) document.querySelectorAll(".vague").forEach((v) => v.pauseAnimations());
  document.querySelectorAll(".apparait, .pyramide, .jour, [data-compte]").forEach((bloc) => guetteur.observe(bloc));
  document.querySelectorAll("[data-marche]").forEach((b) => {
    ["click", "mouseenter", "focus"].forEach((geste) => b.addEventListener(geste, () => allumer(b.dataset.marche)));
  });

  // Les boutons Tout / Prédications / Louange
  document.querySelectorAll("[data-filtre]").forEach((b, i, tous) => b.addEventListener("click", () => {
    tous.forEach((x) => x.setAttribute("aria-pressed", x === b));
    remplirVideos(document.querySelector(".toutes-videos .grille-videos"), b.dataset.filtre);
  }));

  // Les trois passages de la Bible
  document.querySelectorAll("[data-passage]").forEach((b, i, tous) => b.addEventListener("click", () => {
    tous.forEach((x) => {
      x.setAttribute("aria-pressed", x === b);
      document.getElementById(x.dataset.passage).hidden = x !== b;
    });
  }));

  // Sur l'accueil, la lumière et la pyramide suivent doucement la souris
  const accueil = document.querySelector(".accueil");
  if (accueil && !calme) accueil.addEventListener("pointermove", (e) => {
    const x = e.clientX / innerWidth, y = e.clientY / innerHeight;
    accueil.style.setProperty("--sx", x * 100 + "%");
    accueil.style.setProperty("--sy", y * 100 + "%");
    accueil.style.setProperty("--px", (0.5 - x) * 26 + "px");
    accueil.style.setProperty("--py", (0.5 - y) * 18 + "px");
  });

  // Le formulaire prépare un message WhatsApp, il n'envoie rien tout seul
  document.getElementById("ecrire")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const texte = `Shalom, je suis ${f.get("nom")}.\nSujet : ${f.get("sujet")}\n\n${f.get("message")}`;
    window.open("https://wa.me/243826787512?text=" + encodeURIComponent(texte), "_blank", "noopener");
  });
  auDefilement();
}
demarrer();
