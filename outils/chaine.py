"""Lit la chaîne PASTEUR MANGI TV et écrit chaine.json, que le site affiche.
Lancé tout seul par GitHub (voir .github/workflows/youtube.yml). Aucun mot de passe, aucune clé."""
import datetime as dt, json, pathlib, re, sys, time, urllib.request
import xml.etree.ElementTree as ET

CHAINE = "UCUdhRih3OwMsbbA2XKlTN2Q"
DEPART = {"2027": 78623}            # total des vues le 1er janvier de chaque année
ANNEES = {"2026": 29752}            # total exact de 2026, lu dans YouTube Studio le 1er janvier 2027
ICI = pathlib.Path(__file__).resolve().parent.parent


def lire(adresse):
    for essai in range(3):
        try:
            r = urllib.request.Request(adresse, headers={
                "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/142 Safari/537.36",
                "Accept-Language": "en", "Cookie": "SOCS=CAI; PREF=hl=en"})
            return urllib.request.urlopen(r, timeout=30).read().decode("utf-8", "replace")
        except OSError as e:
            print("essai", essai + 1, adresse, e, file=sys.stderr)
            time.sleep(5 * (essai + 1))
    return ""


def nombre(texte):
    m = re.match(r"([\d.,]+)\s*([KM]?)", texte)
    if not m: return None
    if m[2]: return int(float(m[1].replace(",", "")) * {"K": 1000, "M": 1000000}[m[2]])
    return int(re.sub(r"\D", "", m[1]))


def compteurs(page):
    """Total des vues, abonnés et vidéos, tels que YouTube les écrit sur la page « À propos »."""
    trouve = {}
    for bloc in re.finditer(r'"aboutChannelViewModel":', page):
        morceau = page[bloc.end():bloc.end() + 12000]
        for cle, nom in (("vues", "viewCountText"), ("abonnes", "subscriberCountText"), ("videos", "videoCountText")):
            m = re.search(rf'"{nom}":"([^"]+)"', morceau)
            if m and nombre(m[1]): trouve.setdefault(cle, nombre(m[1]))
    return trouve


NOMS = {m.lower(): m for m in "Dieu Jésus Jésus-Christ Christ Seigneur Saint-Esprit Esprit Parole Bible Église Message Mangi Jules Héritier Billy Israël Élie Paul Kinshasa Cène".split()}
MOIS = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split()


def phrase(t):
    """Un titre tout en majuscules devient une phrase normale."""
    t = re.sub(r"\s+", " ", t).strip(" .:|-")
    if sum(c.isupper() for c in t) > sum(c.islower() for c in t):
        t = " ".join(NOMS.get(m.strip(",.;!?").lower(), m.lower()) for m in t.split(" "))
    return t[:1].upper() + t[1:]


def titre_et_orateur(brut):
    parts = [p.strip() for p in re.split(r"\s*\|+\s*|\s+I{2,3}(?=\s|$)\s*", brut) if p.strip()] or [brut]
    orateur, theme = "", ""
    for p in parts:
        p = re.sub(r"^louange,\s*", "", p, flags=re.I)
        m = re.search(r"TH[EÈ]ME\s*:?\s*(.+)", p, re.I)
        if m: theme = m[1]
        m = re.match(r"(R[EÉ]V|PAST|FR[EÈ]RE|FR|SR|SŒUR)\w*\.?\s+(.*)", p, re.I)
        if m:
            sorte = {"R": "Rév.", "P": "Pasteur", "F": "Fr", "S": "Sr"}[p[0].upper()]
            orateur = sorte + " " + re.sub(r"^(pasteur|pastor|past)\.?\s+", "", m[2], flags=re.I).title().replace("Heritier", "Héritier")
    if not theme:
        reste = [p for p in parts if not re.match(r"(?:louange,\s*)?(R[EÉ]V|PAST|FR\b|SR\b)", p, re.I)]
        dates = [p for p in reste if re.search(r"\d{4}", p)]
        theme = next((p for p in reste if p not in dates), None) or (reste or parts)[0]
    if re.fullmatch(r"(pr[eé]dication|pri[eè]re|culte|exhortation)s?", theme, re.I): theme = parts[0]
    return phrase(theme), orateur or "PASTEUR MANGI TV"


def videos_du_flux(flux):
    esp = {"a": "http://www.w3.org/2005/Atom", "y": "http://www.youtube.com/xml/schemas/2015", "m": "http://search.yahoo.com/mrss/"}
    liste = []
    for e in ET.fromstring(flux).findall("a:entry", esp):
        brut = e.findtext("a:title", "", esp)
        vues = e.find(".//m:statistics", esp)
        quand = dt.datetime.fromisoformat(e.findtext("a:published", "", esp)) + dt.timedelta(hours=1)  # heure de Kinshasa
        titre, par = titre_et_orateur(brut)
        liste.append({
            "id": e.findtext("y:videoId", "", esp), "brut": brut, "titre": titre, "par": par,
            "date": f"{quand.day}{'er' if quand.day == 1 else ''} {MOIS[quand.month - 1]} {quand.year}", "quand": quand.isoformat(),
            "court": "/shorts/" in e.find("a:link", esp).get("href"),
            "genre": "louange" if re.search(r"louange|adoration|chant|cantique|worship", brut, re.I) else "predication",
            "vues": int(vues.get("views")) if vues is not None else 0})
    return liste


def main():
    maintenant = dt.datetime.now(dt.timezone.utc)
    sortie = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ICI / "chaine.json")
    d = json.loads(sortie.read_text("utf-8")) if sortie.exists() else {}
    flux = lire(f"https://www.youtube.com/feeds/videos.xml?channel_id={CHAINE}")
    c = compteurs(lire(f"https://www.youtube.com/channel/{CHAINE}/about?hl=en"))
    if not flux and not c: sys.exit("YouTube ne répond pas : on garde les anciens chiffres.")
    d.update(c)

    if flux:
        nouvelles = videos_du_flux(flux)
        connues = {v["id"]: v for v in d.get("liste", [])}
        connues.update({v["id"]: v for v in nouvelles})
        meilleures = {}  # un direct coupé laisse plusieurs vidéos du même titre : on garde la plus vue
        for v in connues.values():
            if v["brut"] not in meilleures or v["vues"] > meilleures[v["brut"]]["vues"]: meilleures[v["brut"]] = v
        d["liste"] = sorted(meilleures.values(), key=lambda v: v["quand"], reverse=True)[:60]

    # Les vues des dernières 24 heures : le total de maintenant, moins le total d'il y a 24 heures
    if "vues" in c:
        h = [x for x in d.get("histoire", []) if maintenant - dt.datetime.fromisoformat(x[0]) < dt.timedelta(hours=50)]
        vieux = [x for x in h if maintenant - dt.datetime.fromisoformat(x[0]) >= dt.timedelta(hours=24)]
        d["vues24"] = max(0, c["vues"] - vieux[-1][1]) if vieux else None
        d["histoire"] = h + [[maintenant.isoformat(timespec="seconds"), c["vues"]]]
        an = str((maintenant + dt.timedelta(hours=1)).year)
        depart = d.setdefault("depart", dict(DEPART))
        depart.setdefault(an, c["vues"])
        d["annee"] = [an, c["vues"] - depart[an]]
        # Une ligne par jour (heure de Kinshasa) : [date, total des vues, abonnés, vidéos], pour la page administrateur
        jour = str((maintenant + dt.timedelta(hours=1)).date())
        d["jours"] = [x for x in d.get("jours", []) if x[0] != jour][-400:] + [[jour, c["vues"], d.get("abonnes"), d.get("videos")]]
    d["annees"] = ANNEES
    d["maj"] = maintenant.isoformat(timespec="seconds")
    sortie.write_text(json.dumps(d, ensure_ascii=False, indent=1), "utf-8")
    print("vues", d.get("vues"), "| 24 h", d.get("vues24"), "| abonnés", d.get("abonnes"), "| vidéos", d.get("videos"), "| liste", len(d.get("liste", [])))
    if not c: print("::warning::Le total des vues n'a pas pu être lu cette fois.")


if __name__ == "__main__": main()
