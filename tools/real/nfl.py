#!/usr/bin/env python3
"""Round 123: real-player modelling for Pro Football (Ian, Dec 1: invented names, ratings and career stats modelled on
real players; 95% accuracy and fast over 100%).

Reads nflverse's public data (github.com/nflverse/nflverse-data releases):
  roster_2026.csv                 rosters/roster_2026.csv: every man on a roster in 2026, by week (his last week)
  stats_player_reg_2026.csv       stats_player/stats_player_reg_2026.csv: 2026 so far (how good he is now, not his history)
  snaps_2025.csv, snaps_2026.csv  snap_counts/: who plays (the line's measure, with where he was drafted)
  stats_player_reg_2025.csv       stats_player/stats_player_reg_2025.csv: 2025 regular season, offence and defence
  pss.csv                         player_stats/player_stats_season.csv: 2020-2024 offence
  player_stats_def_season.csv     player_stats/player_stats_def_season.csv: 2020-2024 defence
and writes src/leagues/nfl/15_real.js: each club's men at the game's ten spots, four deep, in the order the data rates
them, each with his rank at his spot across the league, his age and his real seasons in the game's stat keys.

The game keeps its own ratings: at a new career the generated league's ratings at a spot are handed out by these
ranks (core 21_real), so the league's spread is the calibrated one and who is good is who is good.

  python3 tools/real/nfl.py DATA_DIR      (DATA_DIR holds the four csv files)
"""
import csv, sys, json, math, collections, datetime, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from common import avoid, LEGENDS

D = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/data/nfl'
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'leagues', 'nfl', '15_real.js')
ABBR = {'BUF':'Buffalo','MIA':'Miami','NE':'New England','NYJ':'NY Jets','BAL':'Baltimore','CIN':'Cincinnati','CLE':'Cleveland',
        'PIT':'Pittsburgh','HOU':'Houston','IND':'Indianapolis','JAX':'Jacksonville','TEN':'Tennessee','DEN':'Denver',
        'KC':'Kansas City','LV':'Las Vegas','LAC':'LA Chargers','DAL':'Dallas','NYG':'NY Giants','PHI':'Philadelphia',
        'WAS':'Washington','CHI':'Chicago','DET':'Detroit','GB':'Green Bay','MIN':'Minnesota','ATL':'Atlanta',
        'CAR':'Carolina','NO':'New Orleans','TB':'Tampa Bay','ARI':'Arizona','LA':'LA Rams','SF':'San Francisco','SEA':'Seattle',
        # older abbreviations in the season files
        'OAK':'Las Vegas','SD':'LA Chargers','STL':'LA Rams','LAR':'LA Rams','WSH':'Washington'}
TEAMS = ['Buffalo','Miami','New England','NY Jets','Baltimore','Cincinnati','Cleveland','Pittsburgh','Houston','Indianapolis',
         'Jacksonville','Tennessee','Denver','Kansas City','Las Vegas','LA Chargers','Dallas','NY Giants','Philadelphia',
         'Washington','Chicago','Detroit','Green Bay','Minnesota','Atlanta','Carolina','New Orleans','Tampa Bay','Arizona',
         'LA Rams','San Francisco','Seattle']
POS = ['QB','RB','WR','WR2','OT','EDGE','DT','LB','CB','S']          # the game's spots (football 10_players POS)
KEYS = {'QB':['cmp','att','pyd','ptd','int','car','ryd','rtd'],'RB':['car','ryd','rtd'],'WR':['rec','cyd','ctd'],
        'WR2':['rec','cyd','ctd'],'OT':['pan','ska'],'EDGE':['tkl','sck','tfl'],'DT':['tkl','sck','tfl'],
        'LB':['tkl','tfl','pd','ints'],'CB':['tkl','pd','ints'],'S':['tkl','pd','ints']}
# the data's positions to the game's groups (receivers fill WR and WR2 together: the game has no tight end yet)
GROUP = {'QB':'QB','RB':'RB','FB':'RB','WR':'REC','TE':'REC','T':'OT','G':'OT','C':'OT','OL':'OT','DE':'EDGE','OLB':'EDGE',
         'DT':'DT','NT':'DT','DL':'DT','ILB':'LB','MLB':'LB','LB':'LB','CB':'CB','DB':'CB','FS':'S','SS':'S','S':'S','SAF':'S'}
DEPTH = 4
START = datetime.date(2026, 9, 1)

def f(x):
    try: return float(x)
    except Exception: return 0.0

# ---- who is where: each man's last week on a 2025 roster
last = {}
for x in csv.DictReader(open(os.path.join(D, 'roster_2026.csv'))):
    g = x['gsis_id']
    if not g: continue
    if g not in last or int(x['week']) > int(last[g]['week']): last[g] = x
men = {}
for g, x in last.items():
    if x['status'] in ('CUT', 'RET'): continue
    pos = x['depth_chart_position'] or x['position']
    grp = GROUP.get(pos) or GROUP.get(x['position'])
    if not grp or x['team'] not in ABBR: continue
    try: b = datetime.date.fromisoformat(x['birth_date'])
    except Exception: b = None
    age = (START - b).days // 365 if b else None
    if age is None:
        ye = int(f(x['years_exp'])); age = 22 + ye
    if age > 41: continue          # past the game's oldest (40, a season begun at 41 is his last)
    men[g] = {'id': g, 'team': ABBR[x['team']], 'grp': grp, 'pos': pos, 'age': age, 'status': x['status'],
              'draft': int(f(x['draft_number'])) or 300, 'exp': int(f(x['years_exp'])), 'seasons': {}}

# ---- their seasons, in the game's keys
def line(r, d):
    """one season row (offence and/or defence) to the game's stat keys"""
    return {'g': int(f(r.get('games'))), 'cmp': f(r.get('completions')), 'att': f(r.get('attempts')),
            'pyd': f(r.get('passing_yards')), 'ptd': f(r.get('passing_tds')),
            'int': f(r.get('passing_interceptions') or r.get('interceptions')),
            'car': f(r.get('carries')), 'ryd': f(r.get('rushing_yards')), 'rtd': f(r.get('rushing_tds')),
            'rec': f(r.get('receptions')), 'cyd': f(r.get('receiving_yards')), 'ctd': f(r.get('receiving_tds')),
            'tkl': f(d.get('def_tackles_solo')) + f(d.get('def_tackle_assists')), 'sck': f(d.get('def_sacks')),
            'tfl': f(d.get('def_tackles_for_loss')), 'pd': f(d.get('def_pass_defended')), 'ints': f(d.get('def_interceptions')),
            'qbh': f(d.get('def_qb_hits')), 'epa': f(r.get('passing_epa')) + f(r.get('rushing_epa')) + f(r.get('receiving_epa'))}
for r in csv.DictReader(open(os.path.join(D, 'pss.csv'))):
    if r['season_type'] != 'REG' or r['player_id'] not in men: continue
    men[r['player_id']]['seasons'].setdefault(int(r['season']), {})['o'] = r
for r in csv.DictReader(open(os.path.join(D, 'player_stats_def_season.csv'))):
    if r.get('season_type', 'REG') != 'REG' or r['player_id'] not in men: continue
    S = men[r['player_id']]['seasons'].setdefault(int(r['season']), {})
    S['d'] = r; S.setdefault('team_d', r.get('team') or r.get('recent_team'))
for r in csv.DictReader(open(os.path.join(D, 'stats_player_reg_2025.csv'))):
    if r['player_id'] not in men: continue
    men[r['player_id']]['seasons'][2025] = {'o': r, 'd': r}
# 2026 so far: it counts toward how good he is now, never his history (the game plays its own 2026)
for r in csv.DictReader(open(os.path.join(D, 'stats_player_reg_2026.csv'))):
    if r['player_id'] not in men or int(f(r.get('games'))) > 20: continue
    men[r['player_id']]['seasons'][2026] = {'o': r, 'd': r}
for m in men.values():
    out = {}
    for y, S in m['seasons'].items():
        o, d = S.get('o', {}), S.get('d', {})
        L = line(o, d)
        if not L['g']: L['g'] = int(f(d.get('games')))
        t = ABBR.get(o.get('recent_team') or o.get('team') or d.get('team') or d.get('recent_team') or S.get('team_d') or '', None)
        if L['g'] and t: out[y] = (t, L)
    m['lines'] = out

# ---- snap counts (2025): who plays, for every spot; the line's only measure besides where he was drafted
pfr = {x['pfr_id']: g for g, x in last.items() if x.get('pfr_id')}
snap = collections.defaultdict(float); sgames = collections.defaultdict(int)
for fn in ('snaps_2025.csv', 'snaps_2026.csv'):
    if not os.path.exists(os.path.join(D, fn)): continue
    for r in csv.DictReader(open(os.path.join(D, fn))):
        if r['game_type'] != 'REG': continue
        g = pfr.get(r['pfr_player_id'])
        if not g: continue
        share = max(f(r['offense_pct']), f(r['defense_pct'])); snap[g] += share
        if share > 0 and fn == 'snaps_2025.csv': sgames[g] += 1
for g, m in men.items():
    m['snap'] = snap.get(g, 0.0)
    if m['grp'] == 'OT' and sgames.get(g):
        m['lines'][2025] = (m['team'], {'g': sgames[g]})
# ---- how good: his own numbers, per game, steadied by games played, and where he was drafted
def score(m):
    L = m['lines']
    def rate(fn, yrs=(2026, 2025, 2024)):
        num = den = 0.0
        for w, y in zip((1.0, 1.0, 0.5), yrs):
            if y in L: g = L[y][1]['g']; num += w * fn(L[y][1]); den += w * g
        return (num / den if den else 0.0), den
    grp = m['grp']
    fn = {'QB': lambda s: s['epa'] + 0.002 * s['pyd'],
          'RB': lambda s: s['ryd'] + 0.8 * s['cyd'] + 12 * (s['rtd'] + s['ctd']),
          'REC': lambda s: s['cyd'] + 15 * s['ctd'],
          'EDGE': lambda s: 4 * s['sck'] + s['qbh'] + 1.5 * s['tfl'] + 0.15 * s['tkl'],
          'DT': lambda s: 4 * s['sck'] + s['qbh'] + 1.5 * s['tfl'] + 0.25 * s['tkl'],
          'LB': lambda s: 0.5 * s['tkl'] + 1.5 * s['tfl'] + 2.5 * s['sck'] + s['pd'] + 3 * s['ints'],
          'CB': lambda s: 1.5 * s['pd'] + 4 * s['ints'] + 0.2 * s['tkl'],
          'S': lambda s: 0.35 * s['tkl'] + s['pd'] + 3 * s['ints']}.get(grp)
    prior = -math.log(m['draft']) + 0.12 * min(m['exp'], 8) - (0.25 * (m['age'] - 32) if m['age'] > 32 else 0) - (0.8 if m['status'] == 'DEV' else 0)
    if fn is None: return None, prior, 0.0          # the line: no numbers of its own (games played below)
    r, g = rate(fn)
    return r, prior, g
for m in men.values(): m['raw'], m['prior'], m['gp'] = score(m)
# the line's men: games played over two seasons count where nothing else does
for m in men.values():
    if m['grp'] == 'OT':
        g = sum(L[1]['g'] for y, L in m['lines'].items() if y >= 2025)
        m['raw'] = None; m['gp'] = g
def z(vals):
    v = [x for x in vals if x is not None]
    if len(v) < 2: return lambda x: 0.0
    mu = sum(v) / len(v); sd = (sum((x - mu) ** 2 for x in v) / len(v)) ** 0.5 or 1
    return lambda x: (x - mu) / sd
by = collections.defaultdict(list)
for m in men.values(): by[m['grp']].append(m)
for grp, L in by.items():
    zr = z([m['raw'] for m in L if m['raw'] is not None and m['gp'] >= 4]); zp = z([m['prior'] for m in L])
    zg = z([m['gp'] for m in L]); zs = z([m['snap'] for m in L])
    for m in L:
        p = zp(m['prior'])
        if grp == 'OT': m['q'] = 0.5 * zs(m['snap']) + 0.5 * p; continue
        elif m['raw'] is None or m['gp'] < 1: m['q'] = 0.5 * p - 0.8
        else:
            w = min(1.0, m['gp'] / 12.0) * 0.8           # numbers count for more the more he played
            m['q'] = w * zr(m['raw']) + (1 - w) * (0.5 * p - 0.4)
        m['q'] = 0.8 * m['q'] + 0.2 * zs(m['snap'])      # who plays

# ---- each club's men at the game's spots, four deep (receivers: best at WR, next at WR2, and so on)
clubs = {t: collections.defaultdict(list) for t in TEAMS}
for m in men.values(): clubs[m['team']][m['grp']].append(m)
slots = {t: {} for t in TEAMS}
for t in TEAMS:
    G = clubs[t]
    for grp in G: G[grp].sort(key=lambda m: -m['q'])
    for P in POS:
        if P in ('WR', 'WR2'):
            R = G.get('REC', []); k = 0 if P == 'WR' else 1
            slots[t][P] = R[k::2][:DEPTH]
        else:
            slots[t][P] = G.get(P, [])[:DEPTH]
# each spot's rank across the league (all depths), best first
rank = {}
for P in POS:
    L = [m for t in TEAMS for m in slots[t][P]]
    L.sort(key=lambda m: -m['q'])
    for i, m in enumerate(L): rank[(P, m['id'])] = i
# round 126: real players' names, so no invented name is one (core 21_real realTaken)
nm_all = {x['full_name'] for x in csv.DictReader(open(os.path.join(D, 'roster_2026.csv')))} | {r['player_display_name'] for r in csv.DictReader(open(os.path.join(D, 'pss.csv')))}
data = {'eng': 36, 'v': 2, 'season': 2026, 'src': 'nflverse-data (rosters 2026 to week 12; player stats 2020-2025, and 2026 so far for how good he is now)', 'n': {}, 'clubs': {}}
data['avoid'] = avoid(nm_all | set(LEGENDS['football']))
for P in POS: data['n'][P] = sum(len(slots[t][P]) for t in TEAMS)
for t in TEAMS:
    C = []
    for P in POS:
        for m in slots[t][P]:
            H = []
            for y in sorted(y for y in m['lines'] if y <= 2025):
                tt, L = m['lines'][y]
                H.append([y, TEAMS.index(tt), L['g']] + [round(L[k]) for k in KEYS[P] if k in L] if P != 'OT' else [y, TEAMS.index(tt), L['g']])
            C.append([POS.index(P), rank[(P, m['id'])], m['age'], m['id'], H])
    data['clubs'][t] = C
js = ('/* round 123 (generated by tools/real/nfl.py from nflverse-data; do not edit by hand): each club\'s real men at the\n'
      '   game\'s ten spots, four deep: [spot, rank at the spot across the league (0 best), age on Sept 1 2026, id, seasons\n'
      '   [year, club, games, the spot\'s stat keys...]]. core 21_real turns them into players at a new career (engine 36). */\n'
      'const REAL_DATA=' + json.dumps(data, separators=(',', ':')) + ';\n')
open(OUT, 'w').write(js)
print('wrote', OUT, len(js), 'bytes;', sum(len(c) for c in data['clubs'].values()), 'men;', data['n'])
for P in ('QB', 'WR', 'EDGE', 'CB'):
    L = sorted([(rank[(P, m['id'])], t, m['id'], m['age']) for t in TEAMS for m in slots[t][P]])[:6]
    print(P, L)
