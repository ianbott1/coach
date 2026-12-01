#!/usr/bin/env python3
"""Round 125: real-player modelling for College Football. See tools/real/nfl.py for the idea.

Reads cfbfastR-data (raw.githubusercontent.com/sportsdataverse/cfbfastR-data/main):
  rosters_2026.csv            rosters/csv/cfb_rosters_2026.csv: 2026 rosters (year = class 1-4)
  ps_<S>.csv S=2023..2026     player_stats/csv/player_stats_<S>.csv: every play's players by role (passer, rusher,
                              receiver, interception, sack, break-up, forced fumble, touchdown); summed by season. 2026
                              so far counts toward how good he is now, never his history (the game plays its own 2026)
and the game's own school list (src/leagues/cfb/05_league.js), and writes src/leagues/cfb/15_real.js.

How good: the skill men on their numbers per game (yards, touchdowns, picks; the front seven sacks and forced fumbles; the
secondary break-ups and picks), plus his school's level (the same numbers come harder in the SEC than the Sun Belt); the
public data has no tackles and nothing for the line, so linemen, and anyone without numbers, are read from the program
he plays for and his class (seniors start). There is no recruiting data here: a freshman star reads as his program.
  python3 tools/real/cfb.py DATA_DIR
"""
import csv, sys, json, re, collections, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from common import avoid, LEGENDS

D = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/data/cfb'
HERE = os.path.dirname(__file__)
OUT = os.path.join(HERE, '..', '..', 'src', 'leagues', 'cfb', '15_real.js')
src = open(os.path.join(HERE, '..', '..', 'src', 'leagues', 'cfb', '05_league.js')).read()
seg = src[src.index('teams:['):]
T3 = re.findall(r'\["([^"]+)",(\d+),"([^"]*)"\]', seg[:seg.index('\n],')])
TEAMS = [t[0] for t in T3]; ELO = {t[0]: int(t[1]) for t in T3}
mu = sum(ELO.values()) / len(ELO); sd = (sum((v - mu) ** 2 for v in ELO.values()) / len(ELO)) ** 0.5
LZ = {t: (v - mu) / sd for t, v in ELO.items()}
ALIAS = {'Mississippi State':'Mississippi St','San Diego State':'San Diego St','Washington State':'Washington St',
         'Florida Atlantic':'FAU','Northern Illinois':'Northern Ill','San José State':'San Jose State','San Jose State':'San Jose State',
         "Hawai'i":'Hawaii','Hawaii':'Hawaii','Georgia Southern':'Georgia South','Coastal Carolina':'Coastal Car',
         'Georgia State':'Ga State','Western Michigan':'Western Mich','Central Michigan':'Central Mich',
         'Eastern Michigan':'Eastern Mich','Jacksonville State':'Jacksonville St','Western Kentucky':'Western Ky',
         'Middle Tennessee':'Middle Tenn','New Mexico State':'New Mexico St','Florida International':'FIU','FIU':'FIU'}
def school(n): return n if n in ELO else ALIAS.get(n)
POS = ['QB','RB','WR','WR2','OT','EDGE','DT','LB','CB','S']
KEYS = {'QB':['cmp','att','pyd','ptd','int','car','ryd','rtd'],'RB':['car','ryd','rtd'],'WR':['rec','cyd','ctd'],
        'WR2':['rec','cyd','ctd'],'OT':['pan','ska'],'EDGE':['tkl','sck','tfl'],'DT':['tkl','sck','tfl'],
        'LB':['tkl','tfl','pd','ints'],'CB':['tkl','pd','ints'],'S':['tkl','pd','ints']}
DEPTH = 4; NOW = 2026
UNKNOWN = {'tkl', 'tfl', 'pan', 'ska'}     # not in the public data: left out of his seasons (null), not written as 0

def f(x):
    try: return float(x)
    except Exception: return 0.0
def grp_of(pos, wt):
    w = f(wt)
    if pos == 'QB': return 'QB'
    if pos in ('RB', 'FB'): return 'RB'
    if pos in ('WR', 'TE'): return 'REC'
    if pos in ('OL', 'OT', 'G', 'C', 'OG', 'T'): return 'OT'
    if pos in ('DE', 'EDGE', 'OLB'): return 'EDGE'
    if pos in ('DT', 'NT'): return 'DT'
    if pos == 'DL': return 'DT' if w >= 290 else 'EDGE'
    if pos in ('LB', 'ILB', 'MLB'): return 'LB'
    if pos == 'CB': return 'CB'
    if pos in ('S', 'FS', 'SS'): return 'S'
    if pos == 'DB': return 'S' if w >= 200 else 'CB'
    return None
men = {}
for x in csv.DictReader(open(os.path.join(D, 'rosters_2026.csv'))):
    t = school(x['team'])
    if not t: continue
    g = grp_of(x['position'], x['weight'])
    if not g: continue
    y = int(f(x['year'])) if x['year'] not in ('', 'NA') and int(f(x['year'])) < 10 else None
    men[x['athlete_id']] = {'id': x['athlete_id'], 'team': t, 'grp': g, 'cls': max(0, min(3, y - 1)) if y else None, 'S': {}}

ROLES = ['completion', 'incompletion', 'interception_thrown', 'rush', 'reception', 'sack', 'interception', 'pass_breakup',
         'fumble_forced', 'touchdown', 'sack_taken']
for S in range(2023, NOW + 1):
    fn = os.path.join(D, 'ps_%d.csv' % S)
    if not os.path.exists(fn): continue
    for r in csv.DictReader(open(fn)):
        team = school(r['team']); opp = school(r['opponent'])
        seen = set()
        def add(pid, k, v=1.0, side=None):
            m = men.get(pid)
            if not m: return
            Z = m['S'].setdefault(S, {'g': set(), 't': collections.Counter()})
            Z[k] = Z.get(k, 0.0) + v
            if pid not in seen:
                Z['g'].add(r['game_id']); seen.add(pid)
                tt = side if side else team
                if tt: Z['t'][tt] += 1
        td = r['touchdown_player_id']
        if r['completion_player_id'] not in ('', 'NA'):
            p = r['completion_player_id']; add(p, 'cmp'); add(p, 'att'); add(p, 'pyd', f(r['completion_yds']))
            if td not in ('', 'NA'): add(p, 'ptd')          # a passing touchdown names the passer: his, and the receiver's
        if r['reception_player_id'] not in ('', 'NA'):
            p = r['reception_player_id']; add(p, 'rec'); add(p, 'cyd', f(r['reception_yds']))
            if td not in ('', 'NA') and r['completion_player_id'] not in ('', 'NA'): add(p, 'ctd')
        if r['incompletion_player_id'] not in ('', 'NA'): add(r['incompletion_player_id'], 'att')
        if r['interception_thrown_player_id'] not in ('', 'NA'): p = r['interception_thrown_player_id']; add(p, 'att'); add(p, 'int')
        if r['rush_player_id'] not in ('', 'NA'):
            p = r['rush_player_id']; add(p, 'car'); add(p, 'ryd', f(r['rush_yds']))
            if td == p: add(p, 'rtd')
        # the defence's men play for the other side
        for role, k in (('sack', 'sck'), ('interception', 'ints'), ('pass_breakup', 'pd'), ('fumble_forced', 'ff')):
            p = r[role + '_player_id']
            if p not in ('', 'NA'): add(p, k, 1.0, opp)
for m in men.values():
    L = {}
    for S, Z in m['S'].items():
        g = len(Z['g'])
        if not g: continue
        tt = Z['t'].most_common(1)[0][0] if Z['t'] else m['team']
        s = {k: v for k, v in Z.items() if k not in ('g', 't')}; s['g'] = g
        L[S] = (tt, s)
    m['lines'] = L
    if m['cls'] is None: m['cls'] = max(0, min(3, len([S for S in L if S < NOW])))

def val(grp, s):
    G = lambda k: s.get(k, 0.0)
    return {'QB': G('pyd') + 20 * G('ptd') - 45 * G('int') + G('ryd') + 20 * G('rtd'),
            'RB': G('ryd') + 0.8 * G('cyd') + 12 * (G('rtd') + G('ctd')),
            'REC': G('cyd') + 15 * G('ctd'),
            'EDGE': 4 * G('sck') + 2 * G('ff') + G('pd'), 'DT': 4 * G('sck') + 2 * G('ff') + G('pd'),
            'LB': 2.5 * G('sck') + 3 * G('ints') + G('pd') + 2 * G('ff'),
            'CB': 1.5 * G('pd') + 4 * G('ints'), 'S': G('pd') + 3 * G('ints') + G('ff')}.get(grp)
by = collections.defaultdict(list)
for m in men.values(): by[m['grp']].append(m)
for grp, L in by.items():
    for m in L:
        num = den = 0.0
        if grp != 'OT':
            for w, S in ((1.0, NOW), (1.0, NOW - 1), (0.5, NOW - 2)):
                if S in m['lines']:
                    t, s = m['lines'][S]; v = val(grp, s)
                    if v is not None: num += w * v; den += w * s['g']
        m['rate'] = num / den if den else None; m['gp'] = den
    v = [m['rate'] for m in L if m['rate'] is not None and m['gp'] >= 4]
    if len(v) > 1:
        a = sum(v) / len(v); b = (sum((x - a) ** 2 for x in v) / len(v)) ** 0.5 or 1
    else: a, b = 0, 1
    for m in L:
        prior = 0.8 * LZ[m['team']] + 0.25 * (m['cls'] - 1.5)          # the program he plays for, and his class
        if m['rate'] is None: m['q'] = prior - 0.3
        else:
            w = min(1.0, m['gp'] / 10.0) * 0.7
            m['q'] = w * ((m['rate'] - a) / b + 0.5 * LZ[m['team']]) + (1 - w) * prior

clubs = {t: collections.defaultdict(list) for t in TEAMS}
for m in men.values(): clubs[m['team']][m['grp']].append(m)
slots = {t: {} for t in TEAMS}
for t in TEAMS:
    G = clubs[t]
    for g in G: G[g].sort(key=lambda m: -m['q'])
    for P in POS:
        if P in ('WR', 'WR2'): R = G.get('REC', []); k = 0 if P == 'WR' else 1; slots[t][P] = R[k::2][:DEPTH]
        else: slots[t][P] = G.get(P, [])[:DEPTH]
rank = {}
for P in POS:
    L = sorted([m for t in TEAMS for m in slots[t][P]], key=lambda m: -m['q'])
    for i, m in enumerate(L): rank[(P, m['id'])] = i
# round 126: real players' names, so no invented name is one (core 21_real realTaken)
nm_all = {x['first_name'] + ' ' + x['last_name'] for x in csv.DictReader(open(os.path.join(D, 'rosters_2026.csv')))}
data = {'eng': 38, 'v': 1, 'season': 2026, 'college': 1, 'tier': 1,
        'src': 'cfbfastR-data: 2026 rosters; play-by-play player stats 2023-2025, and 2026 so far for how good he is now',
        'n': {P: sum(len(slots[t][P]) for t in TEAMS) for P in POS}, 'clubs': {}}
data['avoid'] = avoid(nm_all | set(LEGENDS['football']))
for t in TEAMS:
    C = []
    for P in POS:
        for m in slots[t][P]:
            H = []
            for S in sorted(x for x in m['lines'] if x < NOW):
                tt, s = m['lines'][S]
                H.append([S, TEAMS.index(tt) if tt in TEAMS else TEAMS.index(m['team']), s['g']] + [None if k in UNKNOWN else round(s.get(k, 0)) for k in KEYS[P]])
            C.append([POS.index(P), rank[(P, m['id'])], m['cls'], 'f' + m['id'], H])
    data['clubs'][t] = C
open(OUT, 'w').write('/* round 125 (generated by tools/real/cfb.py from cfbfastR-data; do not edit by hand): each school\'s real men at\n'
    '   the ten spots, four deep: [spot, rank at the spot across the country (0 best), class (0 freshman to 3 senior), id,\n'
    '   seasons [year, school, games, the spot\'s stat keys...]] (no tackles or line numbers in the public data: null, left\n'
    '   out). core 21_real (engine 38). */\nconst REAL_DATA=' + json.dumps(data, separators=(',', ':')) + ';\n')
full = sum(1 for t in TEAMS if sum(len(v) for v in slots[t].values()) >= 36)
print('wrote', OUT, os.path.getsize(OUT), 'bytes;', sum(len(c) for c in data['clubs'].values()), 'men;', data['n'], ';', full, 'of', len(TEAMS), 'schools with 36+')
nm = {x['athlete_id']: x['first_name'] + ' ' + x['last_name'] for x in csv.DictReader(open(os.path.join(D, 'rosters_2026.csv')))}
for P in ('QB', 'RB', 'WR', 'EDGE', 'CB'):
    L = sorted([(rank[(P, m['id'])], t, nm.get(m['id']), m['cls']) for t in TEAMS for m in slots[t][P]])[:8]
    print(P, [f"{n} ({t[:9]},{c})" for r, t, n, c in L])
