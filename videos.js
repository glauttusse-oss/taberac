/* ============================================================
   LA LISTE DES VIDÉOS
   Pour ajouter une vidéo : copiez une ligne, collez-la en haut,
   et changez les informations.
   id : les 11 caractères après « watch?v= » dans l'adresse YouTube
   genre : "predication", "louange", "veillee" ou "eglise"
   ============================================================ */
const videos = [
  { id: "co8c1oOOQR4", genre: "veillee", titre: "Grande Veillée de Sainte Cène", par: "Tabernacle des Rachetés de Christ", date: "30 et 31 décembre 2026", duree: "6:12:38" },
  { id: "aiaQ4TRWYss", genre: "eglise", titre: "Découvrez notre église", par: "Tabernacle des Rachetés de Christ", date: "29 décembre 2026", duree: "1:31" },
  { id: "Pvdxv5SZTmM", genre: "predication", titre: "Une vie consacrée, une vie cachée en Christ", par: "Rév. Jules Mangi", date: "27 décembre 2026", duree: "1:48:33" },
  { id: "IMqBt7a_05k", genre: "louange", titre: "Ekoyebana", par: "Fr Billy", date: "27 décembre 2026", duree: "5:09" },
  { id: "T-JmOAAKkuo", genre: "predication", titre: "La fête des Tabernacles, n° 7", par: "Rév. Jules Mangi", date: "23 décembre 2026", duree: "29:23" },
  { id: "lhaMtOV9CEg", genre: "predication", titre: "La fête des Tabernacles, n° 5 : la ville sainte", par: "Rév. Jules Mangi", date: "6 décembre 2026", duree: "2:40:20" },
  { id: "os-Lmw7F0JY", genre: "louange", titre: "Prière et adoration", par: "Rév. Jules Mangi", date: "6 décembre 2026", duree: "30:43" },
  { id: "cF1nSdz1g5M", genre: "predication", titre: "Le Tabernacle, n° 1", par: "Rév. Jules Mangi", date: "20 novembre 2026", duree: "1:28:32" },
  { id: "Z0wFu1zXYs0", genre: "predication", titre: "La foi de Bartimée l’aveugle", par: "Pasteur Franck", date: "6 novembre 2026", duree: "1:35:48" },
  { id: "XID3BhtEwCo", genre: "predication", titre: "Discerner le corps du Seigneur, n° 5", par: "Rév. Jules Mangi", date: "30 août 2026", duree: "1:57:34" },
  { id: "ta82KnPehC0", genre: "predication", titre: "La bonne nouvelle, n° 2", par: "Pasteur Matello", date: "31 mai 2026", duree: "2:11:14" },
  { id: "MTCafEdNaZ8", genre: "louange", titre: "Louanges et adoration", par: "Fr Billy", date: "2026", duree: "9:25" },
  { id: "ohd1Z2fv6lA", genre: "predication", titre: "L’amour parfait", par: "Rév. Jules Mangi", date: "17 mai 2026", duree: "1:52:13" },
  { id: "O9Ukc0nsjLc", genre: "louange", titre: "Louange et adoration", par: "Fr Billy", date: "17 mai 2026", duree: "44:54" },
  { id: "nS40zTp8gPk", genre: "louange", titre: "Cimente-nous", par: "Sr Jeanne", date: "2026", duree: "8:06" },
  { id: "OZwRQTZLG1Y", genre: "louange", titre: "Lipata", par: "Fr Billy Isangou", date: "2026", duree: "5:18" },
];

/* Les vidéos à ne pas montrer sur le site (par exemple un direct coupé) : on écrit leur id */
const cachees = ["xJdgqby5_bY", "51G0ZnPONJk"];

/* ============================================================
   LES SHORTS (vidéos debout). La photo de chaque short est dans
   images/shorts, et porte le même nom que son id.
   ============================================================ */
const courts = [
  { id: "lr6y6LkEVQM", titre: "Nouvelle année : soyez déterminés !", par: "Rév. Jules Mangi" },
  { id: "nAXHO6lqm70", titre: "Tournez la page !", par: "Rév. Jules Mangi" },
  { id: "uiMXUEsyOyw", titre: "Échec à nos ennemis en 2027 !", par: "Rév. Jules Mangi" },
  { id: "TkoqW56mWC0", titre: "Bénédictions pour 2027", par: "Rév. Jules Mangi" },
  { id: "iLniCwH6-vg", titre: "Le plan de Dieu n’échoue jamais !", par: "Pasteur Héritier Mangi" },
  { id: "_H7E2RrqnJM", titre: "100 combats, 100 victoires !", par: "Pasteur Héritier Mangi" },
  { id: "0BMuVso_nYI", titre: "Nul ne tiendra devant toi en 2027 !", par: "Pasteur Héritier Mangi" },
];
