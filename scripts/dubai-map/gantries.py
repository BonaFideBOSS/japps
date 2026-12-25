"""Signs over the main roads: which gantry stands where, and what its plates say.

Every turning off a road with gantries gets one where the ramp begins and one 700 m ahead of it. Names,
Arabic names, route numbers and exit numbers are the mapped ones ("destination", "junction:ref"); a road
that is mapped without destinations shows its own name and number. Frames and plates follow photographs:
bent grey tubes, plates 4 m high at least 6.3 m above the road, the plate of the exit taller than the rest.
"""
import collections
import pickle
import re

import numpy as np
import shapely

import sites
from common import CACHE, NEW_NAMES, PROJ, WORK, pq
from roadsides import LOOKS

CLEAR, HIGH, EXIT = 6.4, 3.4, 4.2  # lower edge of the plates, height of the long one and of the one for the exit
AHEAD = 700.0
BLUE, GREEN, BROWN, WHITE = 0, 1, 2, 3
LONG, TURN, NUMBER = 0, 1, 2  # kinds of plates
SIGHTS = re.compile(r"\b(mall|burj khalifa|global village|miracle garden|zoo|safari|souk|souq|museum|expo city|atlantis|heritage|creek park|beach|opera|dubai frame|ski dubai|dolphinarium|legoland|motiongate|parks and resorts)\b", re.I)
# Where the numbered roads of the Emirates lead, for stretches whose destinations nobody has mapped.
LEADS = {"E11": {"N": ("Al Sharjah", "الشارقة"), "S": ("Abu Dhabi", "أبو ظبي")}, "E311": {"N": ("Al Sharjah", "الشارقة"), "S": ("Abu Dhabi", "أبو ظبي")},
         "E611": {"N": ("Al Sharjah", "الشارقة"), "S": ("Abu Dhabi", "أبو ظبي")}, "E66": {"E": ("Al Ain", "العين"), "W": ("Dubai", "دبي")},
         "E44": {"E": ("Hatta", "حتا"), "S": ("Hatta", "حتا"), "W": ("Dubai", "دبي"), "N": ("Dubai", "دبي")}}
cut = lambda v: [q.strip() for q in re.split("[;|]", v or "") if q.strip()]  # some mappers part them like lanes
number = lambda v: re.sub(r"\s*\(.*", "", v).strip()
arabic_in = re.compile("[\u0600-\u06ff]").search
key = lambda name: re.sub(r"[^a-z0-9]", "", name.lower()).replace("jabalali", "jebelali")
# Slips of the pen in the mapped destinations.
SPELLING = {"Ariport": "Airport", "Buisness": "Business", "Jumeria": "Jumeira", "Juneria": "Jumeira", "Diera": "Deira", "Trafic": "Traffic",
            "Steet": "Street", "Medows": "Meadows", "sofouh": "Sufouh", "Kahil": "Khail", "Hapiness": "Happiness", "Suqueim": "Suqeim",
            "Batuta": "Battuta", "Invetment": "Investment", "Abdilaziz": "Abdulaziz", "Markt": "Mart", "Qouz": "Quoz", "Bahraih": "Bahriah",
            "Muhaisanah": "Muhaisnah", "Nada": "Nadd", "Jebal": "Jebel", "Margam": "Margham", "Garhood": "Garhoud", "Silicone": "Silicon",
            "Armadi": "Amardi", "Hesha": "Hesah", "Sharja": "Sharjah", "Masari": "Marasi", "Rashed": "Rashid", "Warqaa": "Warqa'a", "Nahd": "Nahad",
            "WuheidalAk": "Wuheida, Al", "first": "First", "khail": "Khail", "street": "Street", "springs": "Springs", "park": "Park", "al": "Al"}
SIDES = {"north": "شمال", "south": "جنوب", "east": "شرق", "west": "غرب"}
# Names that no sign of the map gives in both languages, or gives with a slip.
ARABIC = {"Admin Offices": "المكاتب الإدارية", "ADCB ATM": "صراف آلي بنك أبوظبي التجاري", "Airport Taxi Access": "مدخل تاكسي المطار",
          "Al Abjar Street": "شارع الأبجر", "Al Ain, Hatta": "العين، حتا", "Al Aweer Police Station": "نقطة شرطة العوير", "Al Huwaylat": "الحويلات",
          "Al Jouri 1 Street": "شارع الجوري 1", "Al Khabaisi": "الخبيصي", "Al Maha Desert Resort & Spa": "منتجع المها الصحراوي",
          "Al Muhaisnah": "محيصنة", "Al Qusais Industries": "القصيص الصناعية", "Al Wajeha Al Bahriah": "الواجهة البحرية",
          "Al Wuheida, Al Twar": "الوحيدة، الطوار", "Conrad Dubai": "كونراد دبي", "Deep Dive Dubai": "ديب دايف دبي", "Deira Island B": "جزيرة ديرة ب",
          "Deira Islands": "جزر ديرة", "Department of Transport and Rescue": "إدارة النقل والإنقاذ", "Dubai Airshow": "معرض دبي للطيران",
          "Dubai Expo Mall": "دبي إكسبو مول", "Dubai Investment Park": "مجمع دبي للاستثمار", "Dubai Investments Park": "مجمع دبي للاستثمار",
          "Dubai World Central Headquarters": "المقر الرئيسي لدبي ورلد سنترال",
          "Dubal Street": "شارع دوبال", "Dubal Street (West)": "شارع دوبال (غرب)", "DWC": "دبي ورلد سنترال", "DXB": "مطار دبي", "Entrance . 3": "مدخل 3",
          "Expo Dubai": "إكسبو دبي", "First Abu Dhabi Bank Station": "محطة بنك أبوظبي الأول", "Fresh Market": "سوق المنتجات الطازجة", "Frond H": "السعفة H",
          "Gate": "بوابة", "Gates": "بوابات", "Jebel Ali Free Zone Street": "شارع المنطقة الحرة لجبل علي", "Jebel Ali Industries": "جبل علي الصناعية",
          "Jebel Ali Race Course": "مضمار جبل علي", "Jumeira Village Street": "شارع قرية جميرا", "Kalba": "كلباء", "Mankhool Street": "شارع المنخول",
          "Ministry of Health & Prevention": "وزارة الصحة ووقاية المجتمع", "Mobility Parking": "مواقف التنقل", "Muscat": "مسقط",
          "NAS Sports Complex": "مجمع ند الشبا الرياضي", "Prime Hospital": "مستشفى برايم", "Ras Al Khor Street": "شارع رأس الخور",
          "Silicon Oasis": "واحة السليكون", "Souk Al Marfa": "سوق المرفأ", "Terminal": "محطة", "The Fresh Market": "سوق المنتجات الطازجة",
          "The Greens": "ذا جرينز", "The Lakes": "البحيرات", "The Springs Meadows": "الينابيع، ميدوز", "Trucks Rest Area": "استراحة الشاحنات", "Umm Hurair St": "شارع أم هرير", "Umm Hurair Street": "شارع أم هرير"}


def tidy(name):
    """A mapped destination as a sign writes it; "" where it says no more than which way the road runs."""
    name = re.sub(r"[A-Za-z]+", lambda m: SPELLING.get(m[0], m[0]), name)
    name = name.replace("Al Wajeha Al Bahrain", "Al Wajeha Al Bahriah")
    name = re.sub(r"(?<=[a-z])[.](?=[A-Z])|(?<=\d)[., ]+(?=\d)", ", ", name)  # "Al Ain.Hatta", "Terminal 1 3"
    name = re.sub(r"(?<=[a-z])(?=\d)", " ", name)  # "Al Sufouh1"
    return "" if name.lower() in SIDES else name


class Texts:
    """Words for signs from the tags of the mapped ways."""

    def __init__(self, rows, row, arabic):
        ways, nodes = pickle.load(open(CACHE / "osm_ways.pkl", "rb"))[:2]
        want = sorted({int(row[i]) for i in rows if row[i] >= 0})
        t = pq.read_table(WORK / "data/d_segment.parquet", columns=["sources", "id"])
        pick = t.take(want)
        made = {r: sites.made_of(s, i) for r, s, i in zip(want, pick["sources"].to_pylist(), pick["id"].to_pylist())}
        need = set().union(*made.values()) if made else set()
        tags = {w[0]: w[3] for w in ways if w[0] in need}
        self.of = {i: [tags[w] for w in made.get(int(row[i]), ()) if w in tags] for i in rows}
        # What signs all over the country say in both languages, the names of streets and quarters, and the rest by hand.
        said = collections.defaultdict(collections.Counter)
        for w in ways:
            en, ar = (cut(w[3].get("destination:lang:" + v)) for v in ("en", "ar"))
            for e, a in zip(en, ar) if len(en) == len(ar) else ():
                if arabic_in(a) and not arabic_in(e):
                    said[key(tidy(e))][a] += 1
        self.sure = {key(e): a for e, a in ARABIC.items()}
        self.arabic = {key(e): a for e, a in arabic.items()} | {e: c.most_common(1)[0][0] for e, c in said.items()} | self.sure
        self.english = {}
        for e, a in arabic.items():
            self.english.setdefault(a, e)
        exits = [(PROJ(v[0], v[1]), v[2]["ref"]) for v in nodes.values() if v[2].get("highway") == "motorway_junction" and re.fullmatch(r"\d{1,3}[A-Z]?", v[2].get("ref", ""))]
        self.exits, self.numbers = shapely.STRtree(shapely.points([q for q, _ in exits])), [n for _, n in exits]

    def both(self, name, given=""):
        """A destination in English and Arabic, ("", "") if it is none. `given`: Arabic from the same sign."""
        if arabic_in(name):
            return self.english.get(name, ""), name
        e, a = NEW_NAMES.get(name, (tidy(name), given))
        a = self.sure.get(key(e), a)
        if e and not arabic_in(a):
            a = self.arabic.get(key(e), "")
            # "Hessa Street (West)", "(South) Sheikh Zayed Road" and "Al Quoz 3" follow from the name inside.
            m = re.fullmatch(r"(?:\((\w+)\) )?(.+?)(?: \((\w+)\))?", e)
            side, inner = SIDES.get((m[1] or m[3] or "").lower()), self.arabic.get(key(m[2]))
            if not a and side and inner:
                a = f"{inner} ({side})"
            m = re.fullmatch(r"(.+?) (\d[\d, ]*)", e)
            if not a and m and self.arabic.get(key(m[1])):
                a = f"{self.arabic[key(m[1])]} {m[2]}"
        return (e, a) if e else ("", "")

    def names(self, i, most):
        """Destinations of a road as (English, Arabic), its route numbers, and the airport sign."""
        for t in self.of.get(i, ()):
            en = cut(t.get("destination:lang:en")) or cut(t.get("destination"))
            if not en:
                continue
            ar = cut(t.get("destination:lang:ar"))
            pairs = []
            for e, a in zip(en, ar if len(ar) == len(en) else [""] * len(en)):
                pair = self.both(e, a)
                if any(pair) and pair not in pairs:
                    pairs.append(pair)
            refs = [r for r in dict.fromkeys(number(v) for v in cut(t.get("destination:ref"))) if re.fullmatch(r"[ED]\d{1,3}", r)]
            if not pairs and refs:  # "South" on the E 11 is the way to Abu Dhabi
                pairs = [q for q in [LEADS.get(refs[0], {}).get(en[0][:1].upper())] if q]
            if pairs:
                return pairs[:most], refs[:2], "airport" in t.get("destination:symbol", "")
        return [], [], False

    def exit(self, branch, at):
        for t in self.of.get(branch, ()):
            if re.fullmatch(r"\d{1,3}[A-Z]?", t.get("junction:ref", "")):
                return t["junction:ref"]
        k = self.exits.query(shapely.points(at), predicate="dwithin", distance=30)
        return self.numbers[k[0]] if len(k) else ""

    def ref(self, i):
        return next((number(r) for t in self.of.get(i, ()) for r in cut(t.get("ref")) if re.match(r"[ED]\d", r)), "")


def plan(R, net, LEN, street_of, at, arabic, goes):
    """Gantries by road: distance along it, colour, what is ahead and what turns off."""
    kind, through, side = R["kind"].astype(int), R["through"], net["side"]
    oneway, link = (net["flag"] & 1) > 0, (net["flag"] & 2) > 0
    forks = [g for g in net["gores"] if g["way"] > 0 and not link[g["road"]] and kind[g["road"]] <= 2 and LOOKS[side[g["road"]]] is not None
             and LOOKS[side[g["road"]]].plates and link[g["branch"]]]
    forks.sort(key=lambda g: (kind[g["road"]], g["road"], g["start"][1]))

    def walk(i, s, far, d):
        """The place `far` metres along (1) or against (-1) the traffic, and the roads on the way."""
        seen = [i]
        while True:
            room = LEN[i] - s if d > 0 else s
            if room >= far:
                return i, s + d * far, seen
            far -= room
            j, e = through[i, 1 if d > 0 else 0]
            if j < 0 or e != (0 if d > 0 else 1) or not oneway[j] or link[j] or kind[j] > kind[seen[0]] + 1 or j in seen:
                return None
            i, s = int(j), 0.0 if d > 0 else float(LEN[j])
            seen.append(i)

    follow = {}
    for g in forks:
        i, line = g["road"], [g["road"]]
        for _ in range(14):
            j, e = through[line[-1], 1]
            if j < 0 or e != 0 or link[j] or int(j) in line:
                break
            line.append(int(j))
        follow[i] = line
    words = Texts({*(q for v in follow.values() for q in v), *(g["branch"] for g in forks)}, R["row"], arabic)
    out, placed = {}, []
    for near in (True, False):
        for g in forks:
            i, s = g["start"]
            spot = walk(i, s + g["gap"][0], 12.0, -1) if near else walk(i, s, AHEAD, -1)
            if spot is None:
                continue
            j, t, _ = spot
            p, u, z = at(j, t)
            look = LOOKS[side[j]]
            if z < -0.05 or z > 0.02 or look is None or not look.plates or any(np.hypot(*(p - q)) < 260 and u @ o > 0.7 for q, o in placed):
                continue
            lines, refs, flight = words.names(g["branch"], 3)
            if not lines and not refs:
                continue
            ref = words.ref(i)
            ahead, onward = next(((n, r) for q in follow[i] for n, r, _ in [words.names(q, 2)] if n), ([], []))
            if not ahead and ref in LEADS:
                w = "N" if abs(u[1]) >= abs(u[0]) and u[1] > 0 else "S" if abs(u[1]) >= abs(u[0]) else "E" if u[0] > 0 else "W"
                w = w if w in LEADS[ref] else ("N" if u[1] > 0 else "S")
                ahead = [LEADS[ref][w]] if w in LEADS[ref] else []
            if not ahead and street_of[i]:
                ahead = [words.both(str(street_of[i]))]
            onward = [ref] if ref else onward[:1]
            colour = {"blue": BLUE, "green": GREEN}.get(look.plates, BLUE if ref.startswith("E") else GREEN)
            placed.append((p, u))
            sight = bool(lines) and all(SIGHTS.search(e or "") for e, _ in lines)
            out.setdefault(j, []).append(dict(s=float(t), colour=colour, ahead=ahead, refs=onward, turn=lines, turn_refs=refs, flight=flight, turn_colour=BROWN if sight else colour,
                                              side=g["side"], away=0 if near else int(AHEAD), number=words.exit(g["branch"], at(i, s)[0])))
    # Streets that end in a choice of ways: `goes` holds the mapped destinations of each and how far they turn right.
    for i, ways in goes.items():
        t = max(LEN[i] - 70, LEN[i] * 0.4)
        p, u, z = at(i, t)
        if LEN[i] < 25 or abs(z) > 0.02 or any(np.hypot(*(p - q)) < 110 and u @ o > 0.7 for q, o in placed):
            continue
        plates = []
        for labels, turn in ways:
            names = [q for q in dict.fromkeys(words.both(q) for v, ty in labels if "route_ref" not in ty for q in cut(v)) if any(q)][:2]
            refs = [r for r in dict.fromkeys(number(v) for v, ty in labels if "route_ref" in ty) if re.fullmatch(r"[ED]\d{1,3}", r)][:1]
            if names and all(q[2] != names for q in plates):
                colour = BROWN if all(SIGHTS.search(e) for e, _ in names) else BLUE if refs and refs[0][0] == "E" else GREEN
                plates.append((colour, refs, names, turn))
        if plates:
            placed.append((p, u))
            out.setdefault(i, []).append(dict(s=float(t), side=1, ways=plates))
    return out


def fitted(v, width):
    """The same gantry with as many plates as the road is wide enough for, from the way to the left to that to the right."""
    if "ways" not in v:
        return v
    keep = sorted(v["ways"], key=lambda q: abs(q[3]))[:max(min(int(width // 5), 3), 1)]
    return v | dict(ways=sorted(keep, key=lambda q: q[3]))


def way(v, turn=None):
    """The arrow of a plate: "l", "s" or "r". Exits leave on their side of the road, other ways turn by so many degrees."""
    if turn is None:
        return "l" if v["side"] < 0 else "r"
    return "l" if turn < -30 else "r" if turn > 30 else "s"


def frame(v, width, first, lane, lanes):
    """One gantry over a carriageway, seen by the driver: x runs to the right from the middle of the road.
    Returns whether it spans all lanes, and plates as (kind, x, width, foot, height, colour, arrows, first arrow)."""
    # Middle of lane l from the left, lanes count from the right-hand edge of the asphalt.
    right = width / 2
    if "ways" in v:
        n = len(v["ways"])
        portal = n > 1 or width > 13
        room = (width + 0.6) / n if portal else 5.6
        long = np.floor(min(room - 0.3, 6.4) * 8) / 8
        x = [-width / 2 - 0.3 + room * (l + 0.5) for l in range(n)] if portal else [width / 2 + 0.4 - long / 2]
        return portal, [(TURN, q, long, CLEAR - 0.5, 3.0, w[0], 0, 0.0) for q, w in zip(x, v["ways"])]
    x = lambda l: right - first - lane * (lanes - l - 0.5)
    off = 1 if lanes < 4 else 2 if v["away"] == 0 and lanes > 5 else 1
    need = max([len(e) * 0.27 for e, _ in v["turn"]] + [len(a) * 0.24 for _, a in v["turn"]] + [2.6]) + (1.6 if v["turn_refs"] else 0) + 0.8
    turn = float(np.round(np.clip(max(need, lane * off - 0.2), 3.4, 7.2) * 8) / 8)
    plates = []
    # The plate of the exit hangs over the lanes on its side, and may reach past the edge line.
    tip = right - first + 1.6 if v["side"] > 0 else -(right - first) - 1.6
    middle = tip - turn / 2 if v["side"] > 0 else tip + turn / 2
    plates.append((TURN, middle, turn, CLEAR, EXIT, v["turn_colour"], 0, 0.0))
    if v["number"]:
        plates.append((NUMBER, middle + turn / 2 - 1.0, 2.0, CLEAR + EXIT + 0.04, 0.72, WHITE, 0, 0.0))
    portal = bool(v["ahead"]) and lanes >= 3
    if portal:
        a, b = (x(0) - lane / 2 + 0.3, middle - turn / 2 - 0.12) if v["side"] > 0 else (middle + turn / 2 + 0.12, x(lanes - 1) + lane / 2 - 0.3)
        b = a + np.floor((b - a) * 8) / 8
        under = [l for l in range(lanes) if a + 0.8 < x(l) < b - 0.8]
        if b - a > 5 and under:
            plates.insert(0, (LONG, (a + b) / 2, b - a, CLEAR, HIGH, v["colour"], len(under), x(under[0]) - (a + b) / 2))
        else:
            portal = False
    return portal, plates
