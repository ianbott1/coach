#!/usr/bin/env python3
"""Round 126: real-player modelling for Soccer (the Premier League's twenty; the pyramid below stays generated). See
tools/real/nfl.py for the idea.

Reads public data:
  fpl/<season>/players_raw.csv, teams.csv   github.com/vaastav/Fantasy-Premier-League data/<season>/: every Premier League
                                            man by season, 2021-22 to 2026-27 (the game's 2026; this season so far counts
                                            toward how good he is now, never his history). A man's FPL 'code' is the same
                                            every season. Birth dates; price (the market's read of him); minutes, goals,
                                            assists, clean sheets, saves, conceded; creativity and threat (wide or central)
  big5_player_vals.rds                      JaseZiv/worldfootballR_data data/tm_player_vals: Transfermarkt squads to 2022,
                                            with nationality: matched to FPL by name and birth date, they turn FPL's region
                                            numbers into countries (each region takes the country most of its matched men
                                            have)
and writes src/leagues/epl/15_real.js.

Units: FPL has goalkeepers, defenders, midfielders and forwards. A defender who creates a lot for the clearing he does is
a full-back, otherwise a centre-back; a midfielder who threatens and defends little is a wide man; a forward who creates
more than he shoots plays wide (per 90, over the seasons that have the numbers: is_fb, is_wide, fwd_is_wide).
How good: his price (the market's read), points per 90 steadied by minutes, and how much he plays.
  python3 tools/real/epl.py DATA_DIR
"""
import csv, sys, json, collections, os, datetime, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from common import avoid, LEGENDS

D = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/data/epl'
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'leagues', 'epl', '15_real.js')
SEASONS = ['2021-22', '2022-23', '2023-24', '2024-25', '2025-26', '2026-27']
NOWS = '2026-27'
GAME = {'Leeds': 'Leeds United', 'Man City': 'Manchester City', 'Man Utd': 'Manchester United', 'Newcastle': 'Newcastle United',
        "Nott'm Forest": 'Nottingham Forest', 'Spurs': 'Tottenham Hotspur', 'Wolves': 'Wolverhampton Wanderers',
        'West Ham': 'West Ham United', 'Leicester': 'Leicester City', 'Southampton': 'Southampton', 'Luton': 'Luton Town',
        'Sheffield Utd': 'Sheffield United', 'Burnley': 'Burnley', 'Watford': 'Watford', 'Norwich': 'Norwich City',
        'Ipswich': 'Ipswich Town', 'Hull': 'Hull City', 'Coventry': 'Coventry City'}
TEAMS_PL = ['Arsenal','Aston Villa','Bournemouth','Brentford','Brighton','Chelsea','Coventry City','Crystal Palace','Everton',
            'Fulham','Hull City','Ipswich Town','Leeds United','Liverpool','Manchester City','Manchester United',
            'Newcastle United','Nottingham Forest','Sunderland','Tottenham Hotspur']
POS = ['GK', 'CB', 'FB', 'CM', 'W', 'ST']
KEYS = {'GK': ['sv', 'ga', 'cs', 'min'], 'CB': ['goals', 'ast', 'shots', 'min', 'cs'], 'FB': ['goals', 'ast', 'shots', 'min', 'cs'],
        'CM': ['goals', 'ast', 'shots', 'min'], 'W': ['goals', 'ast', 'shots', 'min'], 'ST': ['goals', 'ast', 'shots', 'min']}
DEPTH = 4
START = datetime.date(2026, 8, 15)
# Transfermarkt's country names to the game's codes (soccer 21_natmix pools; a country with no names there is left out)
TMC = {'England': 'ENG', 'Scotland': 'SCO', 'Wales': 'WAL', 'Ireland': 'IRL', 'Northern Ireland': 'NIR', 'France': 'FRA',
       'Spain': 'ESP', 'Argentina': 'ARG', 'Brazil': 'BRA', 'Portugal': 'POR', 'Netherlands': 'NED', 'Germany': 'GER',
       'Austria': 'AUT', 'Switzerland': 'SUI', 'Denmark': 'DEN', 'Norway': 'NOR', 'Sweden': 'SWE', 'Italy': 'ITA',
       'Nigeria': 'NGA', 'Ghana': 'GHA', 'Senegal': 'SEN', "Cote d'Ivoire": 'CIV', 'Ivory Coast': 'CIV', 'Cameroon': 'CMR',
       'DR Congo': 'COD', 'Mali': 'MLI', 'Serbia': 'SRB', 'Croatia': 'CRO', 'United States': 'USA', 'Australia': 'AUS',
       'New Zealand': 'NZL'}

def f(x):
    try: return float(x)
    except Exception: return 0.0
def norm(s): return ''.join(c for c in unicodedata.normalize('NFKD', s or '') if not unicodedata.combining(c)).lower().strip()

# ---- every season's men, by FPL code
seasons = {}
for S in SEASONS:
    fn = os.path.join(D, 'fpl', S, 'players_raw.csv')
    if not os.path.exists(fn): continue
    teams = {r['id']: r['name'] for r in csv.DictReader(open(os.path.join(D, 'fpl', S, 'teams.csv')))}
    seasons[S] = {}
    for r in csv.DictReader(open(fn)):
        r['_club'] = GAME.get(teams.get(r['team'], ''), teams.get(r['team'], ''))
        seasons[S][r['code']] = r
cur = seasons[NOWS]

# ---- FPL regions to countries, from Transfermarkt's squads matched by name and birth date
reg = collections.defaultdict(collections.Counter)
try:
    import pyreadr
    tm = list(pyreadr.read_r(os.path.join(D, 'big5_player_vals.rds')).values())[0]
    tm = tm[tm['comp_name'] == 'Premier League']
    nat = {}
    for _, t in tm.iterrows():
        if t['player_dob'] and t['player_nationality']:
            nat[(norm(t['player_name']), str(t['player_dob'])[:10])] = str(t['player_nationality']).split()[0] if False else str(t['player_nationality'])
    for S, M in seasons.items():
        for r in M.values():
            k = (norm(r['first_name'] + ' ' + r['second_name']), r.get('birth_date', '')[:10])
            k2 = (norm(r['web_name']), r.get('birth_date', '')[:10])
            n = nat.get(k) or nat.get(k2)
            if n and r.get('region'): reg[r['region']][n] += 1
except Exception as e:
    print('no Transfermarkt nationalities:', e)
REGION = {rg: c.most_common(1)[0][0] for rg, c in reg.items() if c.most_common(1)[0][1] >= 2}
print('regions placed:', len(REGION), '| e.g.', sorted(REGION.items(), key=lambda x: -sum(reg[x[0]].values()))[:6])

# ---- the twenty clubs' men now
men = {}
for code, r in cur.items():
    if r['_club'] not in TEAMS_PL or r.get('status') in ('u',) and f(r['minutes']) == 0 and f(r['now_cost']) < 45: continue
    try: b = datetime.date.fromisoformat(r['birth_date'][:10]); age = (START - b).days // 365
    except Exception: age = 24
    country = REGION.get(r.get('region'))
    men[code] = {'id': code, 'team': r['_club'], 'et': int(r['element_type']), 'age': age, 'nat': TMC.get(country) if country else None,
                 'r': r, 'lines': {}}
    for S, M in seasons.items():
        x = M.get(code)
        if not x or f(x['minutes']) <= 0: continue
        g = int(f(x.get('starts'))) or max(1, round(f(x['minutes']) / 80))
        men[code]['lines'][S] = (x['_club'], {'g': g, 'min': f(x['minutes']), 'goals': f(x['goals_scored']), 'ast': f(x['assists']),
            'cs': f(x['clean_sheets']), 'sv': f(x['saves']), 'ga': f(x['goals_conceded']), 'pts': f(x['total_points']),
            'cre': f(x['creativity']), 'thr': f(x['threat']), 'inf': f(x['influence']),
            'cbi': f(x.get('clearances_blocks_interceptions')), 'has_cbi': 'clearances_blocks_interceptions' in x,
            # round 130 (engine 43's attributes): the numbers a shape is read from
            'xg': f(x.get('expected_goals')), 'xa': f(x.get('expected_assists')), 'xgc': f(x.get('expected_goals_conceded')),
            'tck': f(x.get('tackles')), 'rec': f(x.get('recoveries')), 'dc': f(x.get('defensive_contribution')),
            'yc': f(x.get('yellow_cards')), 'rc': f(x.get('red_cards')), 'ps': f(x.get('penalties_saved')),
            'has_x': 'expected_goals' in x, 'has_t': 'tackles' in x, 'apps': max(1, int(f(x.get('starts'))) or round(f(x['minutes']) / 70))})

# ---- how good: price, points per 90 (steadied), how much he plays; last season and this one
def season_val(m):
    num = mins = 0.0
    for w, S in ((1.0, NOWS), (1.0, '2025-26'), (0.5, '2024-25')):
        if S in m['lines']: s = m['lines'][S][1]; num += w * s['pts']; mins += w * s['min']
    return (num / mins * 90 if mins >= 270 else None), mins
by = collections.defaultdict(list)
for m in men.values(): by[m['et']].append(m)
def zf(v):
    v = [x for x in v if x is not None]
    if len(v) < 2: return lambda x: 0.0
    a = sum(v) / len(v); b = (sum((x - a) ** 2 for x in v) / len(v)) ** 0.5 or 1
    return lambda x: (x - a) / b if x is not None else -1.0
for et, L in by.items():
    for m in L: m['p90'], m['mins'] = season_val(m); m['price'] = f(m['r']['now_cost'])
    zp, zr, zm = zf([m['price'] for m in L]), zf([m['p90'] for m in L]), zf([m['mins'] for m in L])
    for m in L:
        k = min(1.0, m['mins'] / 1500.0)
        m['q'] = 0.55 * zp(m['price']) + 0.25 * (k * zr(m['p90']) + (1 - k) * -0.5) + 0.2 * zm(m['mins'])

# ---- round 128: the Football League's 72 from EA SPORTS FC 27's player file (github.com/LakshmiKanth11/EA_FC_ANALYSIS,
# data/players.csv: 19,789 men with club, position, birth date, nationality and EA's overall rating). EA's overall is one
# scale across the divisions, so every man's q is read on it: a Premier League man's is his overall nudged by how his
# FPL numbers stand (3 points a standard deviation; a man EA lacks is put at 72 + 4 a standard deviation); a Football
# League man's is his overall. EA has no season numbers, so a Football League man's history starts with the game.
EA_ALIAS = {'Man Utd': 'Manchester United', 'Man City': 'Manchester City', 'Wolves': 'Wolverhampton Wanderers', 'Sheffield Utd': 'Sheffield United',
            'West Brom': 'West Bromwich Albion', 'QPR': 'Queens Park Rangers', 'Sheffield Wed': 'Sheffield Wednesday', 'MK Dons': 'Milton Keynes Dons',
            'Stockport': 'Stockport County', 'Bromley FC': 'Bromley', 'Accrington': 'Accrington Stanley', 'Spurs': 'Tottenham Hotspur',
            'Nott\'m Forest': 'Nottingham Forest', 'Newcastle Utd': 'Newcastle United', 'Leeds': 'Leeds United', 'West Ham': 'West Ham United',
            'Bolton': 'Bolton Wanderers', 'Norwich': 'Norwich City', 'Preston': 'Preston North End', 'Cambridge Utd': 'Cambridge United',
            'Doncaster': 'Doncaster Rovers', 'Huddersfield': 'Huddersfield Town', 'Peterborough': 'Peterborough United', 'Wycombe': 'Wycombe Wanderers',
            'Colchester': 'Colchester United', 'Northampton': 'Northampton Town', 'Rotherham': 'Rotherham United', 'Rotherham Utd': 'Rotherham United', 'Shrewsbury': 'Shrewsbury Town', 'Charlton Ath': 'Charlton Athletic'}
EA_POS = {'GK': 'GK', 'CB': 'CB', 'LB': 'FB', 'RB': 'FB', 'LWB': 'FB', 'RWB': 'FB', 'CDM': 'CM', 'CM': 'CM', 'CAM': 'CM',
          'LM': 'W', 'RM': 'W', 'LW': 'W', 'RW': 'W', 'ST': 'ST', 'CF': 'ST'}
EA_NAT = dict(TMC, **{'Republic of Ireland': 'IRL', 'Holland': 'NED', 'Korea Republic': None})
src5 = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'leagues', 'epl', '05_league.js')).read()
import re as _re
_seg = src5[src5.index('teams:'):]; GAME_T = _re.findall(r'\["([^"]+)",(\d+),"([^"]*)"\]', _seg[:_seg.index(']],') + 2])
TEAMS_EFL = [t[0] for t in GAME_T if t[2] in ('CH', 'L1', 'L2')]
ea = []
fn = os.path.join(D, 'fc27', 'lk.csv')
if os.path.exists(fn):
    for x in csv.DictReader(open(fn, encoding='utf-8-sig')):
        c = EA_ALIAS.get(x['club'], x['club'])
        x['_club'] = c; ea.append(x)
def ea_year(b):
    try: return int(b.split('-')[2])
    except Exception: return None
ea_by = {}
for x in ea:
    y = ea_year(x['birthdate']); ea_by[(norm(x['common_name'] or (x['first_name'] + ' ' + x['last_name'])), y)] = x
    ea_by[(norm(x['first_name'] + ' ' + x['last_name']), y)] = x
def ea_iso(b):
    try: d, mo, y = b.split('-'); return '%s-%s-%s' % (y, mo, d)
    except Exception: return None
ea_day = collections.defaultdict(list)
for x in ea:
    if 'women' not in x.get('gender', '').lower(): ea_day[ea_iso(x['birthdate'])].append(x)
def toks(n): return set(t for t in norm(n).replace('.', ' ').replace('-', ' ').split() if len(t) > 2)
def ea_by_day(r, club):
    # a second match: the same birth day, and the same club or a shared name (web names like "B.Fernandes", "Rúben")
    C = ea_day.get((r.get('birth_date') or '')[:10]) or []
    T = toks(r['first_name'] + ' ' + r['second_name'] + ' ' + r['web_name'])
    hit = [x for x in C if toks(x['common_name'] + ' ' + x['first_name'] + ' ' + x['last_name']) & T]
    if len(hit) != 1: hit = [x for x in C if x['_club'] == club]
    return hit[0] if len(hit) == 1 else None
for m in men.values():
    r = m['r']; y = int(r['birth_date'][:4]) if (r.get('birth_date') or '')[:4].isdigit() else None
    e = ea_by.get((norm(r['first_name'] + ' ' + r['second_name']), y)) or ea_by.get((norm(r['web_name']), y)) or ea_by_day(r, m['team'])
    m['ovr'] = float(e['overall_rating']) if e else None
    m['q'] = (m['ovr'] + 3 * m['q']) if e else (72 + 4 * m['q'])
_un = sorted([m for m in men.values() if m['ovr'] is None], key=lambda m: -(m.get('mins') or 0))
print('Premier League men matched to EA:', len(men) - len(_un), 'of', len(men), '| unmatched, most minutes:',
      [(m['r']['web_name'], m['team'][:8], int(m.get('mins') or 0)) for m in _un[:25]])
efl_men = {}
for x in ea:
    if x['_club'] not in TEAMS_EFL or 'women' in x.get('gender', '').lower(): continue     # "Women's Football" (Birmingham's and Charlton's women were in)
    P0 = EA_POS.get(x['position'])
    if not P0: continue
    y = ea_year(x['birthdate'])
    efl_men['x' + x['player_id']] = {'id': 'x' + x['player_id'], 'team': x['_club'], 'unit': P0, 'age': (2026 - y) if y else 25,
                                     'nat': EA_NAT.get(x['nationality']), 'q': float(x['overall_rating'] or 50), 'lines': {},
                                     'name': x['common_name'] or (x['first_name'] + ' ' + x['last_name'])}
print('Football League men from EA:', len(efl_men), 'at', len({m['team'] for m in efl_men.values()}), 'of', len(TEAMS_EFL), 'clubs')

# ---- units: centre-backs and full-backs, central and wide; then four deep at each, best first
def per90(m):
    # his per-90 creativity, threat and defensive actions (clearances, blocks, interceptions: in the data from 2025-26),
    # over the seasons that have them, weighted by minutes
    c = t = d = mn = dm = 0.0
    for S in (NOWS, '2025-26', '2024-25'):
        if S in m['lines']:
            s = m['lines'][S][1]; c += s['cre']; t += s['thr']; mn += s['min']
            if s.get('has_cbi'): d += s['cbi']; dm += s['min']
    if mn < 90: return None
    return {'cre': c / mn * 90, 'thr': t / mn * 90, 'cbi': d / dm * 90 if dm >= 90 else None}
def is_fb(m):
    # a full-back creates a lot for the clearing he does (Robertson 24.6 creativity to 3.3 clearances a game; van Dijk 5.7
    # to 8.7); with no numbers, the ones the market prices as attackers
    v = per90(m)
    if not v or v['cbi'] is None: return v is not None and v['cre'] > 12
    return v['cre'] / (v['cbi'] + 1.0) > 1.6
def is_wide(m):
    # a wide man threatens and creates and does little defending (Saka, Palmer); a central one defends (Rice 3.7 a game)
    v = per90(m)
    if not v: return False
    return v['thr'] >= 0.5 * v['cre'] and (v['cbi'] is None or v['cbi'] < 2.5) and v['thr'] + v['cre'] > 25
def fwd_is_wide(m):
    v = per90(m)
    return bool(v) and v['cre'] > 1.15 * v['thr']          # a forward who creates more than he shoots plays wide (Foden)
clubs = collections.defaultdict(list)
for m in men.values(): clubs[m['team']].append(m)
slots = {t: {P: [] for P in POS} for t in TEAMS_PL}
for t in TEAMS_PL:
    L = clubs[t]
    gk = sorted([m for m in L if m['et'] == 1], key=lambda m: -m['q'])
    de = [m for m in L if m['et'] == 2]; mi = [m for m in L if m['et'] == 3]; fw = sorted([m for m in L if m['et'] == 4], key=lambda m: -m['q'])
    fb = [m for m in de if is_fb(m)]; cb = [m for m in de if not is_fb(m)]
    wm = [m for m in mi if is_wide(m)] + [m for m in fw if fwd_is_wide(m)]; cm = [m for m in mi if not is_wide(m)]
    fw = [m for m in fw if not fwd_is_wide(m)]
    for P, G in (('GK', gk), ('CB', cb), ('FB', fb), ('CM', cm), ('W', wm), ('ST', fw)):
        slots[t][P] = sorted(G, key=lambda m: -m['q'])[:DEPTH]
    # a unit short of men takes the best left of the nearest unit (a forward short: the most threatening wide man left)
    used = {m['id'] for P in POS for m in slots[t][P]}
    near = {'ST': ('W', 'CM'), 'W': ('CM', 'ST', 'FB'), 'CM': ('W', 'CB'), 'FB': ('CB', 'W'), 'CB': ('FB', 'CM'), 'GK': ()}
    pool = {'GK': gk, 'CB': cb, 'FB': fb, 'CM': cm, 'W': wm, 'ST': fw}
    for P in POS:
        for Q in near[P]:
            while len(slots[t][P]) < DEPTH:
                left = [m for m in sorted(pool[Q], key=lambda m: -m['q']) if m['id'] not in used]
                if not left: break
                slots[t][P].append(left[0]); used.add(left[0]['id'])
ALL_T = TEAMS_PL + TEAMS_EFL
GAME_N = [t[0] for t in GAME_T]     # a season's club as the game lists them (Leicester's, Burnley's, Southampton's seasons aren't 'elsewhere')
assert GAME_N[:len(TEAMS_PL)] == TEAMS_PL
for t in TEAMS_EFL:
    slots[t] = {P: [] for P in POS}
    L = sorted([m for m in efl_men.values() if m['team'] == t], key=lambda m: -m['q'])
    used = set()
    for P in POS:
        slots[t][P] = [m for m in L if m['unit'] == P][:DEPTH]; used |= {m['id'] for m in slots[t][P]}
    near = {'ST': ('W', 'CM'), 'W': ('CM', 'ST', 'FB'), 'CM': ('W', 'CB'), 'FB': ('CB', 'W'), 'CB': ('FB', 'CM'), 'GK': ()}
    for P in POS:
        for Q in near[P]:
            while len(slots[t][P]) < DEPTH:
                left = [m for m in L if m['unit'] == Q and m['id'] not in used]
                if not left: break
                slots[t][P].append(left[0]); used.add(left[0]['id'])
rank = {}
for P in POS:
    L = sorted([m for t in ALL_T for m in slots[t][P]], key=lambda m: -m['q'])
    for i, m in enumerate(L): rank[(P, m['id'])] = i
# round 126: real players' names, so no invented name is one (core 21_real realTaken)
nm_all = {r['first_name'] + ' ' + r['second_name'] for M in seasons.values() for r in M.values()} | {x['first_name'] + ' ' + x['last_name'] for x in ea if x['_club'] in TEAMS_PL + TEAMS_EFL} | {x['common_name'] for x in ea if x['_club'] in TEAMS_PL + TEAMS_EFL and ' ' in (x['common_name'] or '')}
try:
    nm_all |= set(str(x) for x in tm['player_name'])
except Exception: pass
data = {'eng': 41, 'v': 2, 'season': 2026,
        'src': 'vaastav/Fantasy-Premier-League (2021-22 to 2026-27 so far); Transfermarkt squads via worldfootballR_data for nationalities; EA SPORTS FC 27 players (LakshmiKanth11/EA_FC_ANALYSIS) for the Football League and one scale across divisions',
        'n': {P: sum(len(slots[t][P]) for t in ALL_T) for P in POS}, 'clubs': {}, 'div': 1}
data['avoid'] = avoid(nm_all | set(LEGENDS['soccer']))
# ---- round 130 (engine 43): each Premier League man's shape from his own numbers, per 90 over his seasons (the last
# three, the latest heaviest), each against the others at his unit (standard deviations), shrunk by minutes (full at
# 1,800), held to 2.5 either way. Only what the data shows: pace, strength, first touch, dribbling, heading, long
# shots, command and distribution have no column and stay drawn (core 21_real REAL_SHAPE).
def shape_raw(m):
    acc = collections.Counter(); mins = 0.0; xmin = tmin = 0.0
    for w, S in ((1.0, NOWS), (1.0, '2025-26'), (0.6, '2024-25'), (0.3, '2023-24')):
        if S not in m['lines']: continue
        s = m['lines'][S][1]; mins += w * s['min']
        for k in ('goals', 'ast', 'cre', 'thr', 'cbi', 'yc', 'rc', 'sv', 'ga', 'ps'): acc[k] += w * s.get(k, 0)
        acc['apps'] += w * s.get('apps', 1)
        if s.get('has_x'): xmin += w * s['min']; acc['xg'] += w * s['xg']; acc['xa'] += w * s['xa']; acc['xgc'] += w * s['xgc']
        if s.get('has_t'): tmin += w * s['min']; acc['tck'] += w * s['tck']; acc['rec'] += w * s['rec']; acc['dc'] += w * s['dc']
    if mins < 90: return None
    p = lambda k, mm=None: acc[k] / (mm or mins) * 90
    r = {'mins': mins, 'goals': p('goals'), 'ast': p('ast'), 'cre': p('cre'), 'thr': p('thr'), 'cbi': p('cbi'), 'card': (acc['yc'] + 3 * acc['rc']) / mins * 90,
         'sv': p('sv'), 'per': mins / max(1, acc['apps'])}
    if xmin >= 90: r['fx'] = (acc['goals'] * xmin / mins - acc['xg']) / xmin * 90; r['xa'] = acc['xa'] / xmin * 90; r['stop'] = (acc['xgc'] - acc['ga'] * xmin / mins) / xmin * 90
    if tmin >= 90: r['tck'] = acc['tck'] / tmin * 90; r['rec'] = acc['rec'] / tmin * 90; r['dc'] = acc['dc'] / tmin * 90
    o = m['r']; r['set'] = (2.0 if o.get('corners_and_indirect_freekicks_order') == '1' else 1.0 if o.get('corners_and_indirect_freekicks_order') == '2' else 0) + (1.0 if o.get('direct_freekicks_order') == '1' else 0)
    r['pen'] = 1.0 if o.get('penalties_order') == '1' else 0.5 if o.get('penalties_order') == '2' else 0
    return r
SHAPE_OF = {}
for P in POS:
    L = [(m, shape_raw(m)) for t in ALL_T for m in slots[t][P]]; L = [(m, r) for m, r in L if r]
    Z = {k: zf([r.get(k) for m, r in L]) for k in ('goals', 'ast', 'cre', 'thr', 'cbi', 'card', 'sv', 'per', 'fx', 'xa', 'stop', 'tck', 'rec', 'dc')}
    z = lambda r, k: Z[k](r[k]) if k in r else None
    for m, r in L:
        sh = {}
        def put(key, *parts):
            v = [(w, z(r, k)) for w, k in parts]; v = [(w, x) for w, x in v if x is not None]
            if v: sh[key] = sum(w * x for w, x in v) / sum(w for w, x in v)
        if P == 'GK':
            put('ref', (1, 'sv')); put('han', (1, 'stop')); put('cmp', (1, 'stop'))
        else:
            put('fin', (0.35, 'goals'), (0.65, 'fx')); put('vis', (0.6, 'xa'), (0.4, 'cre')); put('pas', (0.4, 'ast'), (0.6, 'cre'))
            if P in ('FB', 'W'): put('crs', (1, 'cre'))
            put('tck', (1, 'tck')) if 'tck' in r else put('tck', (0.5, 'cbi')); put('mrk', (1, 'cbi')); put('ant', (1, 'rec')) if 'rec' in r else None
            put('pos', (1, 'dc')) if 'dc' in r else put('pos', (0.5, 'cbi')); put('agg', (1, 'card')); put('sta', (1, 'per'))
            if P in ('W', 'ST', 'CM') and 'rec' in r: put('wrk', (1, 'rec'))
            if r['set']: sh['set'] = r['set']
            if 'fx' in r: sh['cmp'] = 0.5 * Z['fx'](r['fx']) + r['pen']
        k = min(1.0, r['mins'] / 1800.0)
        SHAPE_OF[m['id']] = ','.join('%s:%.1f' % (key, max(-2.5, min(2.5, v * k))) for key, v in sorted(sh.items()) if abs(v * k) >= 0.05)
for t in ALL_T:
    C = []
    for P in POS:
        for m in slots[t][P]:
            H = []
            for S in sorted(x for x in m['lines'] if x != NOWS):
                tt, s = m['lines'][S]; y = int(S[:4])
                H.append([y, GAME_N.index(tt) if tt in GAME_N else -1, s['g']] + [None if k == 'shots' else round(s.get(k, 0)) for k in KEYS[P]])
            C.append([POS.index(P), rank[(P, m['id'])], m['age'], 'e' + m['id'], H] + ([m['nat'] or None, SHAPE_OF[m['id']]] if SHAPE_OF.get(m['id']) else [m['nat']] if m['nat'] else []))
    data['clubs'][t] = C
open(OUT, 'w').write('/* round 126 (generated by tools/real/epl.py from public data; do not edit by hand): each Premier League club\'s\n'
    '   real men at the six units, four deep: [unit, rank at the unit across the league (0 best), age, id, seasons [year,\n'
    '   club (-1: a club outside the twenty), games (starts), the unit\'s stat keys; shots null: not in the data], birth\n'
    '   country if the game has names for it (null: none), his shape (engine 43: attribute:standard deviations, from his own\n'
    '   numbers)]. The pyramid below the twenty stays generated. core 21_real (engine 39). */\n'
    'const REAL_DATA=' + json.dumps(data, separators=(',', ':')) + ';\n')
print('wrote', OUT, os.path.getsize(OUT), 'bytes;', sum(len(c) for c in data['clubs'].values()), 'men;', data['n'],
      '; with a country', sum(1 for t in ALL_T for e in data['clubs'][t] if len(e) > 5))
for P in POS:
    L = sorted([(rank[(P, m['id'])], t, m['r']['web_name'] if 'r' in m else m['name'], m['age']) for t in ALL_T for m in slots[t][P]])[:8]
    print(P, [f"{n} ({t[:9]},{a})" for r, t, n, a in L])
