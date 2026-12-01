#!/usr/bin/env python3
"""Round 123: real-player modelling for Pro Basketball (the NBA). See tools/real/nfl.py for the idea.

Reads sportsdataverse's public NBA data (github.com/sportsdataverse/sportsdataverse-data releases):
  rosters_2027.csv               espn_nba_rosters/rosters_2027.csv: the 2026-27 rosters (the game's 2026 season)
  pss_<S>.csv  S=2021..2027      espn_nba_player_season_stats/player_season_stats_<S>.csv: ESPN season S is the
                                 game's year S-1 (2026-27 is 2027 to ESPN, 2026 in the game); 2027 so far counts
                                 toward how good he is now, never his history
and writes src/leagues/nba/15_real.js in the shape core 21_real reads.
  python3 tools/real/nba.py DATA_DIR
"""
import csv, sys, json, math, collections, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from common import avoid, LEGENDS

D = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/data/nba'
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'leagues', 'nba', '15_real.js')
TEAMS = ['Boston','Brooklyn','New York','Philadelphia','Toronto','Chicago','Cleveland','Detroit','Indiana','Milwaukee',
         'Atlanta','Charlotte','Miami','Orlando','Washington','Denver','Minnesota','Oklahoma City','Portland','Utah',
         'Golden State','LA Clippers','LA Lakers','Phoenix','Sacramento','Dallas','Houston','Memphis','New Orleans','San Antonio']
FULL = {'Boston Celtics':'Boston','Brooklyn Nets':'Brooklyn','New York Knicks':'New York','Philadelphia 76ers':'Philadelphia',
        'Toronto Raptors':'Toronto','Chicago Bulls':'Chicago','Cleveland Cavaliers':'Cleveland','Detroit Pistons':'Detroit',
        'Indiana Pacers':'Indiana','Milwaukee Bucks':'Milwaukee','Atlanta Hawks':'Atlanta','Charlotte Hornets':'Charlotte',
        'Miami Heat':'Miami','Orlando Magic':'Orlando','Washington Wizards':'Washington','Denver Nuggets':'Denver',
        'Minnesota Timberwolves':'Minnesota','Oklahoma City Thunder':'Oklahoma City','Portland Trail Blazers':'Portland',
        'Utah Jazz':'Utah','Golden State Warriors':'Golden State','LA Clippers':'LA Clippers','Los Angeles Clippers':'LA Clippers',
        'Los Angeles Lakers':'LA Lakers','Phoenix Suns':'Phoenix','Sacramento Kings':'Sacramento','Dallas Mavericks':'Dallas',
        'Houston Rockets':'Houston','Memphis Grizzlies':'Memphis','New Orleans Pelicans':'New Orleans','San Antonio Spurs':'San Antonio'}
POS = ['PG', 'SG', 'SF', 'PF', 'C']
KEYS = ['pts','reb','ast','stl','blk','tpm','min','fgm','fga','tpa','ftm','fta','to','pf','pm']
CAN = {'PG': ('PG', 'G'), 'SG': ('SG', 'G', 'GF'), 'SF': ('SF', 'F', 'GF'), 'PF': ('PF', 'F', 'FC'), 'C': ('C', 'FC')}
DEPTH = 3
# birth country to the game's codes (core 21_nat NAT_NAME); a country the game has no names for is left out (his name
# then comes from the league's own lists)
NAT = {'USA':'USA','United States':'USA','Canada':'CAN','France':'FRA','Australia':'AUS','Spain':'ESP','Germany':'GER',
       'Nigeria':'NGA','Senegal':'SEN','Switzerland':'SUI','Cameroon':'CMR','Bosnia & Herzegovina':'BIH',
       'Bosnia and Herzegovina':'BIH','England':'GBR','Great Britain':'GBR','Bahamas':'BAH','Serbia':'SRB','Russia':'RUS',
       'Lithuania':'LTU','Belgium':'BEL','Dominican Republic':'DOM','New Zealand':'NZL','Congo':'COD',
       'Democratic Republic of Congo':'COD','DR Congo':'COD','Slovenia':'SLO','Greece':'GRE','Sweden':'SWE','Jamaica':'JAM',
       'South Sudan':'SSD','Czech Republic':'CZE','Czechia':'CZE','Finland':'FIN','Austria':'AUT','Croatia':'CRO',
       'Montenegro':'MNE','Guinea':'GUI','Mali':'MLI','Latvia':'LAT','Denmark':'DEN','Norway':'NOR'}
NOW = 2027                      # ESPN's current season (the game's 2026)

def f(x):
    try: return float(x)
    except Exception: return 0.0

men = {}
for x in csv.DictReader(open(os.path.join(D, 'rosters_2027.csv'))):
    t = FULL.get(x['team_display_name'])
    if not t: continue
    a = int(f(x['age'])) if x['age'] else 22 + int(f(x['experience_years']))
    men[x['athlete_id']] = {'id': x['athlete_id'], 'team': t, 'pos': x['position_abbreviation'] or 'F', 'age': a,
                            'exp': int(f(x['experience_years'])), 'S': {}, 'nat': NAT.get(x['birth_place_country'])}
for S in range(2021, NOW + 1):
    fn = os.path.join(D, 'pss_%d.csv' % S)
    if not os.path.exists(fn): continue
    for r in csv.DictReader(open(fn)):
        a = r['athlete_id']
        if a not in men: continue
        Z = men[a]['S'].setdefault(S, {'t': FULL.get(r['team_display_name'])})
        k = r['category'] + ':' + r['stat_name']
        Z[k] = r['display_value'] if '-' in r['stat_name'] else f(r['value'])
def pair(v):
    try: a, b = str(v).split('-'); return f(a), f(b)
    except Exception: return 0.0, 0.0
for m in men.values():
    L = {}
    for S, Z in m['S'].items():
        g = int(Z.get('averages:gamesPlayed', 0))
        if not g: continue
        fgm, fga = pair(Z.get('totals:fieldGoalsMade-fieldGoalsAttempted'))
        tpm, tpa = pair(Z.get('totals:threePointFieldGoalsMade-threePointFieldGoalsAttempted'))
        ftm, fta = pair(Z.get('totals:freeThrowsMade-freeThrowsAttempted'))
        s = {'g': g, 'pts': Z.get('totals:points', 0), 'reb': Z.get('totals:totalRebounds', 0), 'ast': Z.get('totals:assists', 0),
             'stl': Z.get('totals:steals', 0), 'blk': Z.get('totals:blocks', 0), 'tpm': tpm,
             'min': round(Z.get('averages:avgMinutes', 0) * g), 'fgm': fgm, 'fga': fga, 'tpa': tpa, 'ftm': ftm, 'fta': fta,
             'to': Z.get('totals:turnovers', 0), 'pf': Z.get('totals:fouls', 0)}
        L[S] = (Z['t'] or m['team'], s)
    m['lines'] = L

# how good: a game score per game (points, boards, assists, stocks, less misses and turnovers), steadied by games
def gs(s):
    return (s['pts'] + 0.7 * s['reb'] + 1.0 * s['ast'] + 1.4 * s['stl'] + 1.0 * s['blk'] - 0.7 * (s['fga'] - s['fgm'])
            - 0.4 * (s['fta'] - s['ftm']) - 1.0 * s['to'])
for m in men.values():
    num = den = 0.0
    for w, S in ((1.0, NOW), (1.0, NOW - 1), (0.5, NOW - 2)):
        if S in m['lines']: s = m['lines'][S][1]; num += w * gs(s); den += w * s['g']
    m['rate'] = num / den if den else None; m['gp'] = den
v = [m['rate'] for m in men.values() if m['rate'] is not None and m['gp'] >= 10]
mu = sum(v) / len(v); sd = (sum((x - mu) ** 2 for x in v) / len(v)) ** 0.5
for m in men.values():
    young = 0.3 if m['age'] <= 21 else 0.0          # a teenager on a roster was drafted high
    if m['rate'] is None: m['q'] = -1.2 + young
    else:
        w = min(1.0, m['gp'] / 30.0)
        m['q'] = w * (m['rate'] - mu) / sd + (1 - w) * (-0.9 + young)

# each club's fifteen: three deep at the five spots, the scarcest spot chosen first at each depth
clubs = collections.defaultdict(list)
for m in men.values(): clubs[m['team']].append(m)
slots = {t: {P: [] for P in POS} for t in TEAMS}
for t in TEAMS:
    left = sorted(clubs[t], key=lambda m: -m['q'])
    for d in range(DEPTH):
        for P in ('C', 'PG', 'PF', 'SG', 'SF'):
            pick = next((m for m in left if m['pos'] in CAN[P]), None) or (left[0] if left else None)
            if pick: slots[t][P].append(pick); left.remove(pick)
rank = {}
for P in POS:
    L = sorted([m for t in TEAMS for m in slots[t][P]], key=lambda m: -m['q'])
    for i, m in enumerate(L): rank[(P, m['id'])] = i
# round 126: real players' names, so no invented name is one (core 21_real realTaken)
nm_all = {x['display_name'] for x in csv.DictReader(open(os.path.join(D, 'rosters_2027.csv')))} | {n for m in [] for n in m}
for S in range(2021, NOW + 1):
    fn = os.path.join(D, 'pss_%d.csv' % S)
    if os.path.exists(fn): nm_all |= {r['athlete_display_name'] for r in csv.DictReader(open(fn))}
data = {'eng': 36, 'v': 1, 'season': 2026, 'src': 'sportsdataverse-data (ESPN): 2026-27 rosters; seasons 2020-21 to 2025-26, and 2026-27 so far for how good he is now',
        'n': {P: sum(len(slots[t][P]) for t in TEAMS) for P in POS}, 'clubs': {}}
data['avoid'] = avoid(nm_all | set(LEGENDS['basketball']))
for t in TEAMS:
    C = []
    for P in POS:
        for m in slots[t][P]:
            H = []
            for S in sorted(x for x in m['lines'] if x < NOW):
                tt, s = m['lines'][S]
                H.append([S - 1, TEAMS.index(tt) if tt in TEAMS else TEAMS.index(m['team']), s['g']] + [round(s.get(k, 0)) for k in KEYS[:-1]])
            C.append([POS.index(P), rank[(P, m['id'])], m['age'], 'b' + m['id'], H] + ([m['nat']] if m['nat'] else []))
    data['clubs'][t] = C
open(OUT, 'w').write('/* round 123 (generated by tools/real/nba.py from sportsdataverse-data; do not edit by hand): each club\'s real\n'
    '   men at the five spots, three deep: [spot, rank at the spot across the league (0 best), age, id, seasons [year, club,\n'
    '   games, pts reb ast stl blk tpm min fgm fga tpa ftm fta to pf], birth country if the game has names for it].\n'
    '   core 21_real (engine 36). */\n'
    'const REAL_DATA=' + json.dumps(data, separators=(',', ':')) + ';\n')
print('wrote', OUT, os.path.getsize(OUT), 'bytes;', sum(len(c) for c in data['clubs'].values()), 'men;', data['n'])
nm = {}
for x in csv.DictReader(open(os.path.join(D, 'rosters_2027.csv'))): nm[x['athlete_id']] = x['display_name']
for P in POS:
    L = sorted([(rank[(P, m['id'])], t, nm.get(m['id']), m['age']) for t in TEAMS for m in slots[t][P]])[:8]
    print(P, [f"{n} ({t[:8]},{a})" for r, t, n, a in L])
