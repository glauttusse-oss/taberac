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

const MINUTE = 60 * 1000;
const JOUR = 24 * 60 * MINUTE;
const nomsJours = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
const nomsMois = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/* ============================================================
   2. TROUVER LE PROCHAIN RENDEZ-VOUS
   On calcule toujours à l'heure de Kinshasa, même si le
   visiteur est dans un autre pays.
   ============================================================ */
function prochainRendezVous(maintenant) {
  const kin = new Date(maintenant.getTime() + 60 * MINUTE); // Kinshasa = heure universelle + 1
  const minuit = Date.UTC(kin.getUTCFullYear(), kin.getUTCMonth(), kin.getUTCDate()) - 60 * MINUTE;
  const liste = [];

  for (let i = 0; i <= 7; i++) {
    const jour = (kin.getUTCDay() + i) % 7;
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
function remplirVideos(grille, genre) {
  const choix = videos.filter((v) => genre === "tout" || v.genre === genre).slice(0, Number(grille.dataset.nombre) || undefined);
  grille.replaceChildren(...choix.map((v) => {
    const ligne = document.createElement("li");
    ligne.innerHTML = `
      <a class="video" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">
        <span class="vignette"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy"><span class="duree">${v.duree}</span></span>
        <strong>${v.titre}</strong>
        <small>${v.par}, ${v.date}</small>
      </a>`;
    ligne.querySelector("img").addEventListener("error", (e) => e.target.remove()); // pas de connexion : on garde le fond bleu
    ligne.querySelector("a").addEventListener("click", (e) => regarder(e, v));
    return ligne;
  }));
}

// En ligne, la vidéo s'ouvre dans la page. Sur l'ordinateur (fichier local), YouTube refuse : on ouvre YouTube.
function regarder(evenement, v) {
  if (!location.protocol.startsWith("http")) return;
  evenement.preventDefault();
  const boite = document.createElement("dialog");
  boite.className = "lecteur";
  boite.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1" title="${v.titre}" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe><button type="button">Fermer la vidéo</button>`;
  boite.querySelector("button").addEventListener("click", () => boite.close());
  boite.addEventListener("close", () => boite.remove());
  document.body.append(boite);
  boite.showModal();
}

/* ============================================================
   6. LES CHIFFRES QUI COMPTENT
   ============================================================ */
function compter(element) {
  const but = Number(element.dataset.compte);
  const depart = performance.now();
  (function avancer(temps) {
    const part = Math.min(1, Math.max(0, (temps - depart) / 1600));
    element.textContent = Math.round(but * (1 - (1 - part) ** 3));
    if (part < 1) requestAnimationFrame(avancer);
  })(depart);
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
   9. PENDANT LE DÉFILEMENT : menu, barre dorée, sept âges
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
  document.querySelectorAll("[data-videos]").forEach((g) => remplirVideos(g, g.dataset.videos));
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
