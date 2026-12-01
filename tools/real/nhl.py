#!/usr/bin/env python3
"""Round 124: real-player modelling for Pro Hockey (the NHL). See tools/real/nfl.py for the idea.

Reads public data:
  rosters_2027.csv     sportsdataverse-data nhl_rosters/rosters_2027.csv: game rosters, 2026-27 so far (his club: his
                       latest game)
  box_<S>.csv          sportsdataverse-data nhl_player_boxscores/player_box_<S>.csv, S=2022..2027: every man's line in
                       every game; file S is the NHL's (S-1)-S season, the game's year S-1 (2026-27 is the game's 2026);
                       2027 so far counts toward how good he is now, never his history
  births.csv           rfordatascience/tidytuesday data/2024/2024-01-09/nhl_player_births.csv: birth dates and
                       countries for every man who had played by early 2024; a man who came in later is given 18
                       or 19 at his first season
and writes src/leagues/nhl/15_real.js.
  python3 tools/real/nhl.py DATA_DIR
"""
import csv, sys, json, math, collections, os, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from common import avoid, LEGENDS

D = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/data/nhl'
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'leagues', 'nhl', '15_real.js')
TEAMS = ['Boston','Buffalo','Detroit','Florida','Montreal','Ottawa','Tampa Bay','Toronto','Carolina','Columbus','New Jersey',
         'NY Islanders','NY Rangers','Philadelphia','Pittsburgh','Washington','Chicago','Colorado','Dallas','Minnesota',
         'Nashville','St. Louis','Utah','Winnipeg','Anaheim','Calgary','Edmonton','Los Angeles','San Jose','Seattle',
         'Vancouver','Vegas']
ABBR = {'BOS':'Boston','BUF':'Buffalo','DET':'Detroit','FLA':'Florida','MTL':'Montreal','OTT':'Ottawa','TBL':'Tampa Bay',
        'TOR':'Toronto','CAR':'Carolina','CBJ':'Columbus','NJD':'New Jersey','NYI':'NY Islanders','NYR':'NY Rangers',
        'PHI':'Philadelphia','PIT':'Pittsburgh','WSH':'Washington','CHI':'Chicago','COL':'Colorado','DAL':'Dallas',
        'MIN':'Minnesota','NSH':'Nashville','STL':'St. Louis','UTA':'Utah','ARI':'Utah','WPG':'Winnipeg','ANA':'Anaheim',
        'CGY':'Calgary','EDM':'Edmonton','LAK':'Los Angeles','SJS':'San Jose','SEA':'Seattle','VAN':'Vancouver','VGK':'Vegas'}
POS = ['C', 'LW', 'RW', 'D', 'D2', 'G']
SK = ['goals', 'ast', 'pts', 'sog']; GK = ['sv', 'ga', 'so']
DEPTH = 4
NOW = 2027
START = datetime.date(2026, 10, 1)
# birth countries the game has names for (core 21_nat); the hockey league maps the rest itself
NATS = {'CAN','USA','SWE','RUS','BLR','FIN','CZE','SVK','SUI','GER','AUT','DEN','NOR','LAT','SLO','FRA','AUS'}

def f(x):
    try: return float(x)
    except Exception: return 0.0
def toi(s):
    try: m, sec = str(s).split(':'); return int(m) * 60 + int(sec)
    except Exception: return 0

births = {x['player_id']: x for x in csv.DictReader(open(os.path.join(D, 'births.csv')))}
last = {}
for x in csv.DictReader(open(os.path.join(D, 'rosters_2027.csv'))):
    if x['player_id'] not in last or x['game_date'] > last[x['player_id']]['game_date']: last[x['player_id']] = x
men = {}
for pid, x in last.items():
    t = ABBR.get(x['team_abbr'])
    if not t: continue
    pc = x['position_code']; grp = {'C': 'C', 'L': 'LW', 'R': 'RW', 'D': 'D', 'G': 'G'}.get(pc)
    if not grp: continue
    men[pid] = {'id': pid, 'team': t, 'grp': grp, 'S': collections.defaultdict(lambda: collections.defaultdict(float)), 'tg': {}}
# every game, summed by season (and his club that season: where he played most)
for S in range(2022, NOW + 1):
    fn = os.path.join(D, 'box_%d.csv' % S)
    if not os.path.exists(fn): continue
    for r in csv.DictReader(open(fn)):
        m = men.get(r['player_id'])
        if not m: continue
        Z = m['S'][S]; Z['g'] += 1
        if m['grp'] == 'G':
            sa = f(r['shots_against']); sv = f(r['saves'])
            if sa <= 0 and toi(r['toi']) < 600: Z['g'] -= 1; continue      # dressed, didn't play
            Z['sa'] += sa; Z['sv'] += sv; Z['ga'] += f(r['goals_against'])
            if sa > 0 and f(r['goals_against']) == 0 and toi(r['toi']) >= 3000: Z['so'] += 1
            if r.get('starter') in ('TRUE', 'True', 'true', '1'): Z['gs'] += 1
        else:
            Z['goals'] += f(r['goals']); Z['ast'] += f(r['assists']); Z['pts'] += f(r['points']); Z['sog'] += f(r['shots_on_goal'])
            Z['toi'] += toi(r['toi'])
        m['tg'].setdefault(S, collections.Counter())[ABBR.get(r['team_abbrev'], m['team'])] += 1
def age_of(m):
    b = births.get(m['id'])
    if b and b['birth_date']:
        try: d = datetime.date.fromisoformat(b['birth_date']); return (START - d).days // 365
        except Exception: pass
    first = min([S for S in m['S'] if m['S'][S]['g'] > 0] or [NOW])
    return 19 + (NOW - first) - (1 if first >= NOW - 1 else 0)     # most come in at 18 or 19 (Schaefer, 18 in 2025-26)
for m in men.values():
    m['age'] = age_of(m)
    b = births.get(m['id']); c = b['birth_country'] if b else None
    m['nat'] = c if c in NATS else None

# how good: skaters on points and ice time (a coach's trust), defencemen more on ice time; goalies on saves above the
# league's rate; this season so far and last count fully, the one before half
lg = collections.Counter()
for m in men.values():
    if m['grp'] == 'G':
        for S in (NOW, NOW - 1, NOW - 2):
            Z = m['S'].get(S)
            if Z: lg['sa'] += Z['sa']; lg['sv'] += Z['sv']
LGSV = lg['sv'] / lg['sa'] if lg['sa'] else 0.9
for m in men.values():
    a = b = c = den = 0.0
    for w, S in ((1.0, NOW), (1.0, NOW - 1), (0.5, NOW - 2)):
        Z = m['S'].get(S)
        if not Z or not Z['g']: continue
        den += w * Z['g']
        if m['grp'] == 'G': a += w * (Z['sv'] - LGSV * Z['sa']); b += w * Z['sa']
        else: a += w * (Z['goals'] + 0.7 * Z['ast']); b += w * Z['toi'] / 60.0
    m['gp'] = den
    if m['grp'] == 'G': m['m1'] = a / math.sqrt(b) if b else None; m['m2'] = den
    else: m['m1'] = a / den if den else None; m['m2'] = b / den if den else None
def zf(L, k):
    v = [m[k] for m in L if m[k] is not None and m['gp'] >= 10]
    if len(v) < 2: return lambda x: 0.0
    mu = sum(v) / len(v); sd = (sum((x - mu) ** 2 for x in v) / len(v)) ** 0.5 or 1
    return lambda x: (x - mu) / sd if x is not None else -1.5
by = collections.defaultdict(list)
for m in men.values(): by['F' if m['grp'] in ('C', 'LW', 'RW') else m['grp']].append(m)
for grp, L in by.items():
    z1, z2 = zf(L, 'm1'), zf(L, 'm2')
    w1 = {'F': 0.6, 'D': 0.4, 'G': 0.8}[grp]
    for m in L:
        q = w1 * z1(m['m1']) + (1 - w1) * z2(m['m2']) if m['gp'] else -1.6
        k = min(1.0, m['gp'] / 30.0)
        m['q'] = k * q + (1 - k) * (-1.0 + (0.4 if m['age'] <= 21 else 0.0))

clubs = {t: collections.defaultdict(list) for t in TEAMS}
for m in men.values(): clubs[m['team']][m['grp']].append(m)
slots = {t: {} for t in TEAMS}
for t in TEAMS:
    G = clubs[t]
    for g in G: G[g].sort(key=lambda m: -m['q'])
    for P in POS:
        if P in ('D', 'D2'):
            R = G.get('D', []); k = 0 if P == 'D' else 1
            slots[t][P] = R[k::2][:DEPTH]
        else:
            slots[t][P] = G.get(P, [])[:DEPTH if P != 'G' else 3]
rank = {}
for P in POS:
    L = sorted([m for t in TEAMS for m in slots[t][P]], key=lambda m: -m['q'])
    for i, m in enumerate(L): rank[(P, m['id'])] = i
# round 126: real players' names, so no invented name is one (core 21_real realTaken)
nm_all = {x['full_name'] for x in last.values()} | {b['first_name'] + ' ' + b['last_name'] for b in births.values()}
data = {'eng': 37, 'v': 1, 'season': 2026,
        'src': 'sportsdataverse-data (NHL game rosters 2026-27; box scores 2021-22 to 2025-26, and 2026-27 so far for how good he is now); tidytuesday 2024-01-09 (birth dates, countries)',
        'n': {P: sum(len(slots[t][P]) for t in TEAMS) for P in POS}, 'clubs': {}}
data['avoid'] = avoid(nm_all | set(LEGENDS['hockey']))
for t in TEAMS:
    C = []
    for P in POS:
        for m in slots[t][P]:
            H = []
            for S in sorted(x for x in m['S'] if x < NOW and m['S'][x]['g'] > 0):
                Z = m['S'][S]; tt = m['tg'][S].most_common(1)[0][0] if S in m['tg'] else m['team']
                keys = GK if P == 'G' else SK
                H.append([S - 1, TEAMS.index(tt) if tt in TEAMS else TEAMS.index(m['team']), int(Z['g'])] + [round(Z[k]) for k in keys])
            C.append([POS.index(P), rank[(P, m['id'])], m['age'], 'h' + m['id'], H] + ([m['nat']] if m['nat'] else []))
    data['clubs'][t] = C
open(OUT, 'w').write('/* round 124 (generated by tools/real/nhl.py from public data; do not edit by hand): each club\'s real men at\n'
    '   the six spots, four deep (goalies three): [spot, rank at the spot across the league (0 best), age, id, seasons\n'
    '   [year, club, games, goals ast pts sog | sv ga so], birth country if the game has names for it]. core 21_real\n'
    '   (engine 37). */\nconst REAL_DATA=' + json.dumps(data, separators=(',', ':')) + ';\n')
print('wrote', OUT, os.path.getsize(OUT), 'bytes;', sum(len(c) for c in data['clubs'].values()), 'men;', data['n'], 'league sv', round(LGSV, 4))
nm = {pid: x['full_name'] for pid, x in last.items()}
for P in POS:
    L = sorted([(rank[(P, m['id'])], t, nm.get(m['id']), m['age']) for t in TEAMS for m in slots[t][P]])[:8]
    print(P, [f"{n} ({t[:7]},{a})" for r, t, n, a in L])
