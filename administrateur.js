/* ============================================================
   LA PAGE ADMINISTRATEUR
   Les vues, abonnés et vidéos viennent de YouTube (relevés par GitHub),
   les visites viennent du compteur du site. Aucun mot de passe ici.
   ============================================================ */
const RELEVE = "https://raw.githubusercontent.com/glauttusse-oss/taberac/donnees/chaine.json";
const COMPTEUR = "https://taberac.goatcounter.com/counter/";
const OUVERTURE = "2027-01-01"; // le premier jour compté sur le site
const SITE = "https://glauttusse-oss.github.io/taberac/";
const PAGES = [["/taberac/", "Accueil"], ["/taberac/eglise.html", "L’église"], ["/taberac/convictions.html", "Nos convictions"], ["/taberac/videos.html", "Vidéos"], ["/taberac/rejoindre.html", "Nous rejoindre"]];
const MOIS_2026 = /*MOIS*/[]/*FIN*/; // vues de chaque mois de 2026, lues dans YouTube Studio

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const nb = (n) => Number(n).toLocaleString("fr-FR").replace(/\u202f/g, "\u00a0");
const s = (n, mot) => `${nb(n)} ${mot}${n > 1 ? "s" : ""}`;
const sur = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
const courtJour = (j) => { const [, m, d] = j.split("-").map(Number); return `${d === 1 ? "1er" : d} ${nomsMois[m - 1]}`; };
const visites = { total: null, jours: [], pages: [] };
let periode = "2026", type = "tout";

/* ---------- Les chiffres ---------- */
function poser(cle, valeur) {
  $$(`[data-c="${cle}"]`).forEach((e) => {
    const vide = valeur == null;
    e.classList.toggle("attente", vide);
    if (vide) { e.textContent = "En attente"; return; }
    const de = Number(e.dataset.v || 0), debut = performance.now();
    e.dataset.v = valeur;
    if (calme || de === valeur) { e.textContent = nb(valeur); return; }
    (function pas(t) {
      const p = Math.min(1, Math.max(0, (t - debut) / 1300));
      e.textContent = nb(Math.round(de + (valeur - de) * (1 - (1 - p) ** 3)));
      if (p < 1) requestAnimationFrame(pas);
    })(debut);
    setTimeout(() => { e.textContent = nb(valeur); }, 1500);
  });
}
function chiffres() {
  poser("vues", chaine.vues); poser("annee", chaine.annee?.[1]); poser("vues24", chaine.vues24);
  poser("abonnes", chaine.abonnes); poser("videos", chaine.videos); poser("visites", visites.total);
  $("#note24").textContent = chaine.vues24 == null ? "le premier relevé complet arrive demain" : "sur toute la chaîne";
  const a = chaine.abonnes, but = a < 1000 ? 1000 : Math.ceil((a + 1) / 500) * 500;
  $(".jauge i").style.setProperty("--part", (a / but) * 100 + "%");
  $("#reste").textContent = `encore ${nb(but - a)} pour arriver à ${nb(but)}`;
}

/* ---------- Un graphique en barres ---------- */
function barres(ou, points, mot) {
  const zone = $(ou), max = Math.max(...points.map((p) => p.n), 1);
  const ordre = 10 ** Math.floor(Math.log10(max)), haut = [1, 2, 3, 4, 5, 6, 8, 10].map((k) => k * ordre).find((k) => k >= max);
  const plein = max < 4 ? 4 : haut, reperes = [0.5, 1].map((k) => k * plein);
  const record = points.findIndex((p) => p.n === max);
  zone.innerHTML = `<div class="zone">${reperes.map((r) => `<div class="repere" style="--y:${(r / plein) * 100}%"><span>${nb(r)}</span></div>`).join("")}
    ${points.map((p, i) => `<div class="barre" tabindex="0" role="img" aria-label="${p.long} : ${s(p.n, mot)}" data-b="${p.long}<br><strong>${s(p.n, mot)}</strong>" style="--h:${(p.n / plein) * 100}%"><i></i>${p.n && (i === record || i === points.length - 1) ? `<b class="max">${nb(p.n)}</b>` : ""}</div>`).join("")}</div>
    <div class="dates ${points.length > 7 ? "serre" : ""}">${points.map((p) => `<span>${p.court}</span>`).join("")}</div>`;
}
const vide = (ou, texte) => { $(ou).innerHTML = `<p class="vide">${texte}</p>`; };
const bulle = $("#bulle");
function montrer(e) {
  const b = e.target.closest?.("[data-b]");
  bulle.hidden = !b;
  if (!b) return;
  bulle.innerHTML = b.dataset.b;
  const r = b.getBoundingClientRect(), i = b.querySelector("i").getBoundingClientRect();
  bulle.style.left = Math.min(innerWidth - bulle.offsetWidth / 2 - 8, Math.max(bulle.offsetWidth / 2 + 8, r.left + r.width / 2)) + "px";
  bulle.style.top = Math.max(70, i.top) + "px";
}
["pointerover", "focusin"].forEach((g) => document.addEventListener(g, montrer));
addEventListener("scroll", () => { bulle.hidden = true; }, { passive: true });

/* ---------- Les vues de la chaîne ---------- */
function joursChaine() { // le total du jour moins le total de la veille
  const j = chaine.jours || [], depart = chaine.depart?.["2027"];
  return j.map((x, i) => ({ long: courtJour(x[0]), court: String(Number(x[0].slice(8))), n: Math.max(0, x[1] - (i ? j[i - 1][1] : depart ?? x[1])) })).slice(-31);
}
function graphiqueVues() {
  $("#chaine details").hidden = false;
  if (!MOIS_2026.length) { periode = "jours"; $("#chaine .choix").hidden = true; }
  let points;
  if (periode === "2026") {
    points = MOIS_2026.map((n, i) => ({ long: `${nomsMois[i]} 2026`, court: nomsMois[i].slice(0, [5, 6].includes(i) ? 4 : 3), n }));
    const m = points.reduce((a, b) => (b.n > a.n ? b : a), points[0]);
    $("#phrase-vues").textContent = `${nb(chaine.annees["2026"])} vues en 2026. Le meilleur mois : ${m.long.split(" ")[0]}, avec ${nb(m.n)} vues.`;
  } else {
    points = joursChaine();
    const total = points.reduce((a, p) => a + p.n, 0);
    $("#phrase-vues").textContent = total ? `${s(total, "vue")} sur les ${points.length} derniers jours relevés.` : "Le relevé de 2027 vient de commencer. Une barre s’ajoutera chaque jour, toute seule.";
    if (!total) { $("#chaine details").hidden = true; return vide("#graphe-vues", "YouTube met parfois un ou deux jours à publier ses nouveaux chiffres."); }
  }
  barres("#graphe-vues", points, "vue");
  $("#table-vues").innerHTML = `<table>${points.map((p) => `<tr><th scope="row">${p.long}</th><td>${nb(p.n)}</td></tr>`).join("")}</table>`;
}

/* ---------- Les dernières vidéos ---------- */
function classement() {
  const liste = chaine.liste.filter((v) => type === "tout" || v.court === (type === "court")).slice(0, 10);
  const max = Math.max(...liste.map((v) => v.vues), 1), m = liste.find((v) => v.vues === max);
  $("#phrase-videos").textContent = m ? `La plus regardée : « ${m.titre} », avec ${s(max, "vue")}.` : "";
  $("#classement").innerHTML = liste.map((v) => `<li><a href="https://www.youtube.com/watch?v=${sur(v.id)}" target="_blank" rel="noopener">
    <img src="${v.court ? `images/shorts/${sur(v.id)}.webp` : `https://i.ytimg.com/vi/${sur(v.id)}/mqdefault.jpg`}" data-id="${sur(v.id)}" alt="">
    <span><strong>${sur(v.titre)}</strong><small>${v.court ? "Short" : "Vidéo"}, ${sur(v.date)}</small>
    <span class="mesure"><i style="--l:${(v.vues / max) * 100}%"></i><b>${s(v.vues, "vue")}</b></span></span></a></li>`).join("");
  $$("#classement img").forEach((i) => i.addEventListener("error", () => {
    if (i.src.includes("ytimg")) i.src = "images/icone.png";  else i.src = `https://i.ytimg.com/vi/${i.dataset.id}/mqdefault.jpg`;
  }));
}

/* ---------- Les visites du site ---------- */
async function lire(chemin, options = "") {
  const r = await fetch(COMPTEUR + encodeURIComponent(chemin) + ".json" + options);
  if (r.status === 404) return 0; // aucune visite pour l'instant
  if (!r.ok) throw Error(r.status);
  return Number(String((await r.json()).count).replace(/\D/g, ""));
}
async function lireVisites() {
  const aujourdhui = dateKin(new Date()), dates = [];
  for (let t = Date.now(); dates.length < 14 && dateKin(new Date(t)) >= OUVERTURE; t -= JOUR) dates.unshift(dateKin(new Date(t)));
  visites.total = await lire("TOTAL");
  visites.pages = (await Promise.all(PAGES.map(async ([c, n]) => ({ n, v: (await lire(c)) + (c === "/taberac/" ? await lire("/taberac/index.html") : 0) })))).sort((a, b) => b.v - a.v);
  visites.jours = [];
  for (const d of dates) visites.jours.push({ long: courtJour(d), court: String(Number(d.slice(8))), n: await lire("TOTAL", `?start=${d}&end=${dateKin(new Date(new Date(d + "T12:00:00Z").getTime() + JOUR))}`) });
  poser("visites", visites.total);
  $("#visites-jour").textContent = `dont ${nb(visites.jours.at(-1).n)} aujourd’hui`;
  $("#phrase-site").textContent = `${s(visites.total, "visite")} depuis l’ouverture du compteur, le 1er janvier 2027.`;
  barres("#graphe-site", visites.jours, "visite");
  const max = Math.max(...visites.pages.map((p) => p.v), 1);
  $("#pages").innerHTML = visites.pages.map((p) => `<li><span>${p.n}</span><span><i style="--l:${(p.v / max) * 100}%"></i></span><b>${nb(p.v)}</b></li>`).join("");
}

/* ---------- Le prochain culte ---------- */
function rendezVous() {
  const m = new Date(), r = prochainRendezVous(m), ici = r.debut <= m;
  $("#aujourdhui").textContent = m.toLocaleDateString("fr-FR", { timeZone: "Africa/Kinshasa", weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(/ 1 /, " 1er ").replace(/^./, (c) => c.toUpperCase());
  $("#rdv-titre").textContent = ici ? "En ce moment à l’église" : "Prochain culte";
  $("#rdv-nom").textContent = r.nom; $("#rdv-date").textContent = ecrireDate(r.debut) + ", heure de Kinshasa";
  const min = Math.max(0, Math.round((r.debut - m) / MINUTE)), j = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60);
  $("#rebours").textContent = ici ? "Le culte est en cours" : "Dans " + [j && s(j, "jour"), h && s(h, "heure"), !j && min % 60 && s(min % 60, "minute")].filter(Boolean).join(" et ");
}

/* ---------- Annoncer un culte ---------- */
const suivants = [];
function preparer() {
  let t = new Date();
  for (let i = 0; i < 4; i++) { const r = prochainRendezVous(t); suivants.push(r); t = new Date(r.fin.getTime() + 1000); }
  $("#quel").innerHTML = suivants.map((r, i) => `<option value="${i}">${r.nom}, ${ecrireDate(r.debut)}</option>`).join("");
  ecrireAnnonce();
}
function ecrireAnnonce() {
  const r = suivants[$("#quel").value], theme = $("#theme").value.trim();
  const direct = [0, 5].includes(new Date(r.debut.getTime() + 60 * MINUTE).getUTCDay());
  $("#texte").value = ["Shalom, peuple de Dieu !", "", `${r.nom} : ${ecrireDate(r.debut).replace(/^./, (c) => c.toLowerCase())}, heure de Kinshasa.`, ...(theme ? [`Thème : ${theme}`] : []), "", "Église Tabernacle des Rachetés de Christ, Kimbanseke, Kinshasa.", ...(direct ? ["En direct sur YouTube : https://www.youtube.com/@pasteurmangitv2929/live"] : []), `Notre site : ${SITE}`].join("\n");
}
$("#quel").addEventListener("change", ecrireAnnonce);
$("#theme").addEventListener("input", ecrireAnnonce);
$("#envoyer").addEventListener("click", () => open("https://wa.me/?text=" + encodeURIComponent($("#texte").value), "_blank", "noopener"));
$("#copier").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("#texte").value); } catch { $("#texte").select(); document.execCommand("copy"); }
  $("#copie").textContent = "Message copié. Collez-le dans le groupe.";
  setTimeout(() => { $("#copie").textContent = ""; }, 5000);
});

/* ---------- L'état des services ---------- */
function etat(lignes) { $("#etat").innerHTML = lignes.map(([bon, t]) => `<li class="${bon ? "" : "alerte"}">${t}</li>`).join(""); }
function ilYa(date) { const m = Math.round((Date.now() - new Date(date)) / MINUTE); return m < 2 ? "à l’instant" : m < 60 ? `il y a ${m} minutes` : m < 1440 ? `il y a ${s(Math.round(m / 60), "heure")}` : `il y a ${s(Math.round(m / 1440), "jour")}`; }

/* ---------- Tout relire ---------- */
function dessiner() { chiffres(); graphiqueVues(); classement(); }
async function relire() {
  const b = $("#actualiser"); b.setAttribute("aria-busy", "true"); b.textContent = "Lecture…";
  let yt = false, site = false;
  await Promise.all([
    fetch(RELEVE, { cache: "no-store" }).then(async (r) => { if (r.ok) { chaine = { ...chaine, ...(await r.json()) }; yt = true; } }).catch(() => {}),
    lireVisites().then(() => { site = true; }).catch(() => {}),
  ]);
  dessiner();
  $("#site h3").hidden = visites.total == null;
  if (!site && visites.total == null) { $("#phrase-site").textContent = ""; vide("#graphe-site", "Le compteur compte déjà les visites, mais il ne les envoie pas encore à cette page."); }
  const frais = Date.now() - new Date(chaine.maj) < 26 * 60 * MINUTE;
  etat([[navigator.onLine, "Site en ligne"], [yt && frais, `Chiffres YouTube relevés ${ilYa(chaine.maj)}`], [site, site ? "Compteur de visites en marche (jusqu’à 4 heures de retard)" : "Visites du site pas encore reliées"]]);
  b.removeAttribute("aria-busy"); b.textContent = "Actualiser";
}
$("#actualiser").addEventListener("click", relire);
$$("[data-periode]").forEach((b, i, t) => b.addEventListener("click", () => { t.forEach((x) => x.setAttribute("aria-pressed", x === b)); periode = b.dataset.periode; graphiqueVues(); }));
$$("[data-type]").forEach((b, i, t) => b.addEventListener("click", () => { t.forEach((x) => x.setAttribute("aria-pressed", x === b)); type = b.dataset.type; classement(); }));

/* Le menu suit la lecture */
const liens = $$(".cote nav a");
const vu = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) liens.forEach((a) => (a.hash === "#" + x.target.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"))); }), { rootMargin: "-20% 0px -65% 0px" });
liens.forEach((a) => vu.observe($(a.hash)));

if (!calme) $(".tete video").play().catch(() => {});
rendezVous(); setInterval(rendezVous, MINUTE);
preparer(); dessiner(); relire(); setInterval(relire, 15 * MINUTE);
