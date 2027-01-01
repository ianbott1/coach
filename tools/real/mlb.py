#!/usr/bin/env python3
"""Round 127: real-player modelling for Pro Baseball (MLB). See tools/real/nfl.py for the idea.

Reads public data:
  bbr/mlb_pbp_<Y>.parquet, mlb_runners_<Y>.parquet, sched_<Y>.parquet   github.com/sportsdataverse/baseballr-data mlb/pbp and
        mlb/schedule, Y=2021..2026: every plate appearance and every runner's move in the regular season (MLB's own feed).
        Summed here into each man's season: AB, H, HR, RBI, R, BB, SB; GS, IP, ER, K, BB, W, L, SV (wins, losses and saves
        worked out from the score: the go-ahead run's pitchers, and the man who finished a win from a lead of three or
        less). His club: the club he played his last game for. 2026 is how good he is now and where he is; never his
        history (the game plays its own 2026)
  bbr/mlb_oaa_<Y>, mlb_catcher_framing_<Y>   baseballr-data mlb/fielding_models: where he fielded (2025-2026)
  retrosheet/seasons/2024..2025 starts, reference/biofile.csv   github.com/chadwickbureau/retrosheet: positions started at
        (2024-2025), birth dates and countries
  reg/people-*.csv   github.com/chadwickbureau/register: MLBAM and Retrosheet ids
and writes src/leagues/mlb/15_real.js. The six relievers kept beside the roster (baseball 11_deep, u.pen) stay generated.
  python3 tools/real/mlb.py DATA_DIR RETRO_DIR
"""
import csv, sys, json, collections, os, datetime, glob
import pyarrow.parquet as pq
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from common import avoid, LEGENDS

D = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/data/mlb'
RS = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/src-data/retrosheet'
OUT = os.environ.get('OUT') or os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'leagues', 'mlb', '15_real.js')
TEAMS = ['Baltimore','Boston','NY Yankees','Tampa Bay','Toronto','Chicago White Sox','Cleveland','Detroit','Kansas City',
         'Minnesota','Houston','LA Angels','Sacramento','Seattle','Texas','Atlanta','Miami','NY Mets','Philadelphia',
         'Washington','Chicago Cubs','Cincinnati','Milwaukee','Pittsburgh','St. Louis','Arizona','Colorado','LA Dodgers',
         'San Diego','San Francisco']
FULL = {'Baltimore Orioles':'Baltimore','Boston Red Sox':'Boston','New York Yankees':'NY Yankees','Tampa Bay Rays':'Tampa Bay',
        'Toronto Blue Jays':'Toronto','Chicago White Sox':'Chicago White Sox','Cleveland Guardians':'Cleveland',
        'Detroit Tigers':'Detroit','Kansas City Royals':'Kansas City','Minnesota Twins':'Minnesota','Houston Astros':'Houston',
        'Los Angeles Angels':'LA Angels','Athletics':'Sacramento','Oakland Athletics':'Sacramento','Sacramento Athletics':'Sacramento',
        'Seattle Mariners':'Seattle','Texas Rangers':'Texas','Atlanta Braves':'Atlanta','Miami Marlins':'Miami',
        'New York Mets':'NY Mets','Philadelphia Phillies':'Philadelphia','Washington Nationals':'Washington',
        'Chicago Cubs':'Chicago Cubs','Cincinnati Reds':'Cincinnati','Milwaukee Brewers':'Milwaukee',
        'Pittsburgh Pirates':'Pittsburgh','St. Louis Cardinals':'St. Louis','Arizona Diamondbacks':'Arizona',
        'Colorado Rockies':'Colorado','Los Angeles Dodgers':'LA Dodgers','San Diego Padres':'San Diego',
        'San Francisco Giants':'San Francisco'}
POS = ['C','1B','2B','3B','SS','LF','CF','RF','DH','SP','SP2','SP3','CL']
HIT = ['ab','h','hr','rbi','r','bb','sb']; PIT = ['gs','ip','er','k','bb','w','l','sv']
NAT = {'USA':'USA','Dominican Republic':'DOM','Venezuela':'VEN','Cuba':'CUB','Puerto Rico':'PUR','Canada':'CAN','Mexico':'MEX',
       'Japan':'JPN','Colombia':'COL','Panama':'PAN','Curacao':'CUW','South Korea':'KOR','Australia':'AUS'}
START = datetime.date(2026, 4, 1)
NOW = 2026
NOAB = {'walk', 'intent_walk', 'hit_by_pitch', 'sac_fly', 'sac_bunt', 'sac_fly_double_play', 'sac_bunt_double_play',
        'catcher_interf', 'truncated_pa'}
HITS = {'single', 'double', 'triple', 'home_run'}

# ---- every season from MLB's feed
B = collections.defaultdict(lambda: collections.defaultdict(float))     # (mlbam, year) -> hitting
P = collections.defaultdict(lambda: collections.defaultdict(float))     # (mlbam, year) -> pitching
GM = collections.defaultdict(set)                                       # (mlbam, year) -> games he batted in (-mlbam: pitched in)
last_team = {}                                                           # (mlbam, year) -> (date, club)
for Y in range(2021, NOW + 1):
    sch = {r['game_pk']: r for r in pq.read_table(os.path.join(D, 'bbr', 'sched_%d.parquet' % Y)).to_pylist() if r['game_type'] == 'R'}
    pbp = [r for r in pq.read_table(os.path.join(D, 'bbr', 'mlb_pbp_%d.parquet' % Y)).to_pylist() if r['game_pk'] in sch]
    run = [r for r in pq.read_table(os.path.join(D, 'bbr', 'mlb_runners_%d.parquet' % Y)).to_pylist() if r['game_pk'] in sch]
    pbp.sort(key=lambda r: (r['game_pk'], r['at_bat_index']))
    def club(g, half): s = sch[g]; return FULL.get(s['home_team_name'] if half == 'bottom' else s['away_team_name'])
    def fclub(g, half): s = sch[g]; return FULL.get(s['away_team_name'] if half == 'bottom' else s['home_team_name'])
    games = collections.defaultdict(list)
    for r in pbp:
        games[r['game_pk']].append(r)
        b, p, et = r['batter_id'], r['pitcher_id'], r['event_type'] or ''
        if not et: continue
        S = B[(b, Y)]; S['pa'] += 1
        if et not in NOAB: S['ab'] += 1
        if et in HITS: S['h'] += 1
        if et == 'home_run': S['hr'] += 1
        if et in ('walk', 'intent_walk'): S['bb'] += 1; P[(p, Y)]['bb'] += 1
        if et == 'hit_by_pitch': S['hbp'] += 1
        if et.startswith('strikeout'): P[(p, Y)]['k'] += 1
        S['rbi'] += r['rbi'] or 0
        d = sch[r['game_pk']]['game_date']
        GM[(b, Y)].add(r['game_pk']); GM[(-p, Y)].add(r['game_pk'])
        for who, c in ((b, club(r['game_pk'], r['half_inning'])), (p, fclub(r['game_pk'], r['half_inning']))):
            if c and ((who, Y) not in last_team or d >= last_team[(who, Y)][0]): last_team[(who, Y)] = (d, c)
    for r in run:
        rid = r['runner_id']; GM[(rid, Y)].add(r['game_pk'])
        if r['end_base'] == 'score' and not r['is_out']:
            B[(rid, Y)]['r'] += 1
            if r['earned'] and r['responsible_pitcher_id']: P[(r['responsible_pitcher_id'], Y)]['er'] += 1
        if (r['event_type'] or '').startswith('stolen_base') or (r['movement_reason'] or '').startswith('r_stolen_base'):
            if not r['is_out']: B[(rid, Y)]['sb'] += 1
    # outs by pitcher, starts, and the decisions (worked out from the score, in the order the game was played)
    for g, L in games.items():
        s = sch[g]; hs, as_ = s['home_score'], s['away_score']
        if hs is None or as_ is None or hs == as_: continue
        win_home = hs > as_
        prev_outs = {}; first = {}; seq = {'top': [], 'bottom': []}; gouts = collections.Counter(); h = a = 0; go = None
        for i, r in enumerate(L):
            half = r['half_inning']; p = r['pitcher_id']; key = (r['inning'], half)
            o = r['outs'] or 0; po = prev_outs.get(key, 0)
            if o > po: P[(p, Y)]['outs'] += o - po; gouts[p] += o - po
            prev_outs[key] = o
            if half not in first: first[half] = p; P[(p, Y)]['gs'] += 1
            if not seq[half] or seq[half][-1][0] != p: seq[half].append((p, i, h, a))      # in at this play, at this score
            h2, a2 = r['home_score'] or 0, r['away_score'] or 0
            ahead = (h2 > a2) if win_home else (a2 > h2)
            if not ahead: go = None
            elif go is None: go = i                                                        # the lead they never gave up
            h, a = h2, a2
        wh, lh = ('top', 'bottom') if win_home else ('bottom', 'top')                    # home pitches the top
        if go is None or not seq[wh] or not seq[lh]: continue
        on = lambda side: [x for x in seq[side] if x[1] <= go][-1][0] if [x for x in seq[side] if x[1] <= go] else seq[side][0][0]
        wp, lp = on(wh), on(lh)
        starter = seq[wh][0][0]
        if wp == starter and gouts[starter] < 15 and len(seq[wh]) > 1:                    # a starter needs five innings
            rel = [x[0] for x in seq[wh][1:]]; wp = max(rel, key=lambda q: gouts[q])
        P[(wp, Y)]['w'] += 1; P[(lp, Y)]['l'] += 1
        cl, ci, eh, ea = seq[wh][-1]
        lead = (eh - ea) if win_home else (ea - eh)
        if cl != wp and len(seq[wh]) > 1 and (1 <= lead <= 3 or gouts[cl] >= 9): P[(cl, Y)]['sv'] += 1
    print(Y, 'games', len(games))
for k, S in P.items(): S['ip'] = S['outs'] / 3.0

# ---- people: ids, ages, countries; where he plays
reg = {}
for fn in glob.glob(os.path.join(D, 'reg', 'people-*.csv')):
    for r in csv.DictReader(open(fn)):
        if r['key_mlbam']: reg[int(r['key_mlbam'])] = r
bio = {r['PLAYERID']: r for r in csv.DictReader(open(os.path.join(RS, 'reference', 'biofile.csv')))}
proj = {r['batter']: r for r in pq.read_table(os.path.join(D, 'bbr', 'mlb_batter_projection_2026.parquet')).to_pylist()}
def age_of(m):
    r = reg.get(m); b = bio.get(r['key_retro']) if r else None
    if b and b['BIRTHDATE']:
        try: mo, d, y = b['BIRTHDATE'].split('/'); return (START - datetime.date(int(y), int(mo), int(d))).days // 365
        except Exception: pass
    if r and r['birth_year']: return 2026 - int(r['birth_year'])
    if m in proj and proj[m]['age']: return int(proj[m]['age'])
    return 26
fld = collections.defaultdict(collections.Counter)
PN = {1: 'P', 2: 'C', 3: '1B', 4: '2B', 5: '3B', 6: 'SS', 7: 'LF', 8: 'CF', 9: 'RF', 10: 'DH'}
for Y in (2025, 2026):
    for r in pq.read_table(os.path.join(D, 'bbr', 'mlb_oaa_%d.parquet' % Y)).to_pylist():
        fld[int(r['fielder_id'])][PN.get(int(r['position']), '?')] += (r['opportunities'] or 0) * (2 if Y == 2026 else 1)
    for r in pq.read_table(os.path.join(D, 'bbr', 'mlb_catcher_framing_%d.parquet' % Y)).to_pylist():
        fld[int(r['catcher_id'])]['C'] += (r['takes'] or 0) / 10 * (2 if Y == 2026 else 1)
retro2m = {r['key_retro']: m for m, r in reg.items() if r['key_retro']}
for Y in (2024, 2025):
    for fn in glob.glob(os.path.join(RS, 'seasons', str(Y), '%d*.EV[AN]' % Y)):
        for line in open(fn, encoding='latin-1'):
            if line.startswith('start,'):
                p = line.split(','); m = retro2m.get(p[1])
                if m: fld[m][PN.get(int(p[5]), '?')] += 4
def plays(m): return [p for p, n in fld.get(m, collections.Counter()).most_common() if p not in ('P', '?') and n >= 20]

# ---- who is where now: his last 2026 club; hitters and pitchers by what he did
men = {}
for (m, Y), (d, c) in last_team.items():
    if Y != NOW or c not in TEAMS: continue
    b, p = B.get((m, NOW), {}), P.get((m, NOW), {})
    pa, ip = b.get('pa', 0), p.get('ip', 0)
    if pa < 15 and ip < 5: continue
    kind = 'P' if ip >= 5 and (pa < 150 or ip > pa / 4) else 'H'      # a two-way man (Ohtani) bats here: he can't do both
    r = reg.get(m); b0 = bio.get(r['key_retro']) if r else None
    men[m] = {'m': m, 'id': 'm%d' % m, 'team': c, 'kind': kind, 'age': age_of(m),
              'nat': NAT.get(b0['BIRTH.COUNTRY']) if b0 else None,
              'name': (r['name_first'] + ' ' + r['name_last']) if r else str(m)}

# ---- how good. Hitters: OPS's place in each season's league, by plate appearances (this season, last, half the one
# before); pitchers: runs allowed and strikeouts less walks per batter faced against the league, by innings
def ops(S):
    pa = S['ab'] + S['bb'] + S['hbp']
    if S['ab'] < 1 or pa < 1: return None
    tb = S['h'] + S['hr'] * 3   # the feed has no doubles here; home runs weigh the slugging (good enough for a rank)
    return (S['h'] + S['bb'] + S['hbp']) / pa + tb / S['ab']
lgh, lgp = {}, {}
for Y in range(2021, NOW + 1):
    v = [ops(S) for (m, y), S in B.items() if y == Y and S['ab'] >= 200]; a = sum(v) / len(v)
    lgh[Y] = (a, (sum((x - a) ** 2 for x in v) / len(v)) ** 0.5)
    v = [((S['k'] - S['bb']) / max(1, S['outs'] + S['k'] * 0 + 1), S['er'] / max(1, S['ip']) * 9) for (m, y), S in P.items() if y == Y and S['ip'] >= 40]
    lgp[Y] = (sum(x[0] for x in v) / len(v), sum(x[1] for x in v) / len(v))
for m in men.values():
    num = den = 0.0
    for Y, wt in ((NOW, 1.0), (NOW - 1, 1.0), (NOW - 2, 0.5)):
        if m['kind'] == 'H':
            S = B.get((m['m'], Y))
            if S and S['ab'] >= 20:
                o = ops(S); pa = S['pa']; num += wt * pa * (o - lgh[Y][0]) / lgh[Y][1]; den += wt * pa
        else:
            S = P.get((m['m'], Y))
            if S and S['ip'] >= 5:
                era = S['er'] / S['ip'] * 9; kb = (S['k'] - S['bb']) / max(1, S['outs'] + 1)
                v = (lgp[Y][1] - era) / 1.2 * 0.5 + (kb - lgp[Y][0]) / 0.12 * 0.5
                num += wt * S['ip'] * v; den += wt * S['ip']
    full = 400.0 if m['kind'] == 'H' else 100.0
    k = min(1.0, den / full)
    m['q'] = k * (num / den if den else 0) + (1 - k) * -0.8
    S = P.get((m['m'], NOW), {})
    m['gs'], m['sv'], m['ip'] = S.get('gs', 0), S.get('sv', 0), S.get('ip', 0)

clubs = collections.defaultdict(list)
for m in men.values(): clubs[m['team']].append(m)
slots = {t: {p: [] for p in POS} for t in TEAMS}
NEAR = {'C': (), '1B': ('3B', 'LF', 'RF'), '2B': ('SS', '3B'), 'SS': ('2B', '3B'), '3B': ('SS', '2B', '1B'),
        'LF': ('RF', 'CF'), 'CF': ('LF', 'RF'), 'RF': ('LF', 'CF'), 'DH': ()}
for t in TEAMS:
    H = sorted([m for m in clubs[t] if m['kind'] == 'H'], key=lambda m: -m['q'])
    used = set()
    for d in range(2):
        for p in ('C', 'SS', 'CF', '2B', '3B', 'RF', 'LF', '1B', 'DH'):
            pick = None
            if p != 'DH':
                pick = next((m for m in H if m['id'] not in used and plays(m['m'])[:1] == [p]), None) \
                    or next((m for m in H if m['id'] not in used and p in plays(m['m'])), None) \
                    or next((m for m in H if m['id'] not in used and any(q in plays(m['m']) for q in NEAR[p])), None)
            if not pick: pick = next((m for m in H if m['id'] not in used and (p == 'DH' or not plays(m['m']))), None)
            if pick: slots[t][p].append(pick); used.add(pick['id'])
    Pp = [m for m in clubs[t] if m['kind'] == 'P']
    st = sorted([m for m in Pp if m['gs'] >= 8], key=lambda m: -m['q'])
    rp = [m for m in Pp if m not in st]
    closer = sorted(rp, key=lambda m: (-m['sv'], -m['q']))[:1]
    rp = sorted([m for m in rp if m not in closer], key=lambda m: -m['q'])
    longman = sorted(rp, key=lambda m: -m['ip'])[:1]; rp = [m for m in rp if m not in longman]
    slots[t]['SP'] = st[0:1] + st[3:4]; slots[t]['SP2'] = st[1:2] + st[4:5]; slots[t]['SP3'] = st[2:3] + longman
    slots[t]['CL'] = closer + rp[:1]
rank = {}
for p in POS:
    L = sorted([m for t in TEAMS for m in slots[t][p]], key=lambda m: -m['q'])
    for i, m in enumerate(L): rank[(p, m['id'])] = i
nm_all = {b['FIRST'].split()[0] + ' ' + b['LAST'] for b in bio.values() if (b['PLAY.LASTGAME'] or '')[-4:] >= '1980' and b['FIRST']} | \
         {r['name_first'] + ' ' + r['name_last'] for r in reg.values() if (r['mlb_played_last'] or '0') >= '1980'}
data = {'eng': 40, 'v': 1, 'season': 2026,
        'src': 'sportsdataverse/baseballr-data (MLB feed play-by-play 2021-2026; fielding 2025-2026); Retrosheet (starts 2024-2025, biofile); Chadwick register',
        'n': {p: sum(len(slots[t][p]) for t in TEAMS) for p in POS}, 'clubs': {}}
data['avoid'] = avoid(nm_all | set(LEGENDS['baseball']))
for t in TEAMS:
    C = []
    for p in POS:
        for m in slots[t][p]:
            Hh = []
            for Y in range(2021, NOW):
                S = (B if m['kind'] == 'H' else P).get((m['m'], Y))
                if not S or (m['kind'] == 'H' and S['pa'] < 1) or (m['kind'] == 'P' and S['outs'] < 1): continue
                tt = last_team.get((m['m'], Y), (None, None))[1]
                g = max(1, round(S['pa'] / 4.1)) if m['kind'] == 'H' else int(S['gs'] + max(0, round((S['ip'] - S['gs'] * 5.5) / 1.1)))
                Hh.append([Y, TEAMS.index(tt) if tt in TEAMS else -1, g] + [round(S[k]) for k in (HIT if m['kind'] == 'H' else PIT)])
            C.append([POS.index(p), rank[(p, m['id'])], m['age'], m['id'], Hh] + ([m['nat']] if m['nat'] else []))
    data['clubs'][t] = C
open(OUT, 'w').write('/* round 127 (generated by tools/real/mlb.py from public data; do not edit by hand): each club\'s real men at the\n'
    '   thirteen spots, two deep (the three starters with the fourth, fifth and long man behind them; the closer and his\n'
    '   set-up man): [spot, rank at the spot across the league (0 best), age, id, seasons [year, club (-1 elsewhere), games,\n'
    '   ab h hr rbi r bb sb | gs ip er k bb w l sv], birth country if the game has names for it]. core 21_real (engine 40). */\n'
    'const REAL_DATA=' + json.dumps(data, separators=(',', ':')) + ';\n')
print('wrote', OUT, os.path.getsize(OUT), 'bytes;', sum(len(c) for c in data['clubs'].values()), 'men;', data['n'])
for p in POS:
    L = sorted([(rank[(p, m['id'])], t, m['name'], m['age']) for t in TEAMS for m in slots[t][p]])[:7]
    print(p, [f"{n} ({t[:8]},{a})" for r, t, n, a in L])
# a check against what's known: 2025's leaders
for k in ('hr', 'sb'):
    L = sorted(((S[k], m) for (m, y), S in B.items() if y == 2025), reverse=True)[:3]
    print('2025', k, [(int(v), (reg.get(m) or {}).get('name_last')) for v, m in L])
for k in ('sv', 'w', 'k'):
    L = sorted(((S[k], m) for (m, y), S in P.items() if y == 2025), reverse=True)[:3]
    print('2025', k, [(int(v), (reg.get(m) or {}).get('name_last')) for v, m in L])

# ---- 1 January 2027 (run with OUT=somewhere else to keep 15_real.js): the game's own first season is 2027 from engine 60.9995 on, so the real 2026 is a season behind
# him: 17_real27.js, by id, [his age on 1 April 2027, his 2026 as a season above, his games (a pitcher's [games, outs])].
# 15_real.js stays as it is, for The Moment's games and older careers. His games: every game he batted, ran or pitched in
# (a man who only fielded is not in the feed's plays; off by a few at most, printed below against MLB's own 2025 figures)
# The men and clubs are 15_real.js's as it stands (the feed is corrected now and then, and a later run picks a few others).
g1 = lambda i, k, Y: [len(GM[(-i, Y)]), int(P[(i, Y)]['outs'])] if k == 'P' else min(162, len(GM[(i, Y)]))
js = open(os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'leagues', 'mlb', '15_real.js')).read(); D15 = json.loads(js[js.index('{'):js.rindex('}') + 1])
R27 = {}; none = []
for t, C in D15['clubs'].items():
    for e in C:
        i = int(e[3][1:]); k = 'P' if e[0] >= 9 else 'H'; S = (B if k == 'H' else P).get((i, NOW)); g = g1(i, k, NOW)
        if not S: none.append(e[3]); R27[e[3]] = [e[2] + 1]; continue
        R27[e[3]] = [e[2] + 1, [NOW, TEAMS.index(t), g if k == 'H' else g[0]] + [round(S[q]) for q in (HIT if k == 'H' else PIT)], g]
print('men', len(R27), 'without a 2026', none)
OUT2 = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'leagues', 'mlb', '17_real27.js')
open(OUT2, 'w').write('/* 1 January 2027 (generated by tools/real/mlb.py; do not edit by hand): each of REAL_DATA\'s men a year on: [age on\n'
    '   1 April 2027, his real 2026 in the same order as a season there, his games (a pitcher\'s [games, outs])]. core 21_real */\n'
    'const REAL_27=' + json.dumps(R27, separators=(',', ':')) + ';\n')
print('wrote', OUT2, os.path.getsize(OUT2), 'bytes')
js = open(os.path.join(os.path.dirname(OUT2), '16_realg.js')).read(); RG = json.loads(js[js.index('{'):js.rindex('}') + 1])
off = collections.Counter()
for C in D15['clubs'].values():
    for e in C:
        for h, x in zip(e[4], RG.get(e[3]) or []):
            if h[0] == 2025 and x is not None:
                g = g1(int(e[3][1:]), 'P' if e[0] >= 9 else 'H', 2025); off[('P', x[0] - g[0], x[1] - g[1]) if e[0] >= 9 else ('H', x - g)] += 1
print('2025 games, MLB less ours:', off.most_common(25))
