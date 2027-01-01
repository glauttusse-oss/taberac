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
