#!/usr/bin/env python3
"""Round 125: real-player modelling for College Basketball. See tools/real/nfl.py for the idea.

Reads sportsdataverse's public data (sportsdataverse-data releases):
  rosters_2027.csv          espn_mens_college_basketball_rosters/rosters_2027.csv: 2026-27 rosters (the game's 2026)
  pss_<S>.csv S=2024..2027  espn_mens_college_basketball_player_season_stats/player_season_stats_<S>.csv: ESPN season S
                            is the game's year S-1; 2027 so far counts toward how good he is now, never his history
and the game's own school list (src/leagues/ncaab/04_teams.js: name, nickname, level), and writes
src/leagues/ncaab/15_real.js. College men carry a class (0 freshman to 3 senior), not an age.

How good: a game score per game, plus his school's level (a mid-major's numbers come against weaker teams: two points of
game score per game for each standard deviation of level), steadied by games; a man with no games yet (a freshman) is
read from the program he chose.
  python3 tools/real/ncaab.py DATA_DIR
"""
import csv, sys, json, re, collections, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from common import avoid, LEGENDS

D = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/data/mbb'
HERE = os.path.dirname(__file__)
OUT = os.path.join(HERE, '..', '..', 'src', 'leagues', 'ncaab', '15_real.js')
src = open(os.path.join(HERE, '..', '..', 'src', 'leagues', 'ncaab', '04_teams.js')).read()
SCHOOLS = json.loads(re.search(r'NCAAB_TEAMS\s*=\s*(\[.*?\]);', src, re.S).group(1))
TEAMS = [t['n'] for t in SCHOOLS]
LVL = {t['n']: t['lvl'] for t in SCHOOLS}
FULL = {(t['n'] + ' ' + t['nick']).lower(): t['n'] for t in SCHOOLS}
mu = sum(LVL.values()) / len(LVL); sd = (sum((v - mu) ** 2 for v in LVL.values()) / len(LVL)) ** 0.5
LZ = {t: (v - mu) / sd for t, v in LVL.items()}
POS = ['PG', 'SG', 'SF', 'PF', 'C']
KEYS = ['pts','reb','ast','stl','blk','tpm','min','fgm','fga','tpa','ftm','fta','to','pf']
CAN = {'PG': ('PG', 'G'), 'SG': ('SG', 'G', 'GF'), 'SF': ('SF', 'F', 'GF'), 'PF': ('PF', 'F', 'FC'), 'C': ('C', 'FC')}
# where a spot looks when its own men are gone: a big before a guard at centre, a guard before a big at the point
FALL = {'C': ('C', 'FC', 'F', 'PF'), 'PF': ('PF', 'F', 'FC', 'C'), 'SF': ('SF', 'F', 'GF', 'G'), 'SG': ('SG', 'G', 'GF', 'F'), 'PG': ('PG', 'G', 'GF')}
CLS = {'Freshman': 0, 'Sophomore': 1, 'Junior': 2, 'Senior': 3, 'Graduate': 3, 'Redshirt Senior': 3}
DEPTH = 3; NOW = 2027
NAT = {'USA':'USA','United States':'USA','Canada':'CAN','England':'GBR','Great Britain':'GBR','France':'FRA','Australia':'AUS',
       'Spain':'ESP','Germany':'GER','Nigeria':'NGA','Senegal':'SEN','Serbia':'SRB','Lithuania':'LTU','Greece':'GRE',
       'Croatia':'CRO','Cameroon':'CMR','Latvia':'LAT','Finland':'FIN','Sweden':'SWE','Denmark':'DEN','Norway':'NOR',
       'New Zealand':'NZL','Bahamas':'BAH','Jamaica':'JAM','Montenegro':'MNE','Bosnia & Herzegovina':'BIH','Slovenia':'SLO',
       'Czech Republic':'CZE','Czechia':'CZE','Mali':'MLI','South Sudan':'SSD','Belgium':'BEL','Dominican Republic':'DOM'}

def f(x):
    try: return float(x)
    except Exception: return 0.0
# ESPN's names for the schools the game calls otherwise
ALIAS = {'UAlbany Great Danes':'Albany','Queens University Royals':'Queens','South Carolina Upstate Spartans':'USC Upstate',
         'California Baptist Lancers':'Cal Baptist','Cal State Bakersfield Roadrunners':'CSU Bakersfield',
         'Cal State Northridge Matadors':'CSUN','Long Beach State Beach':'Long Beach State','Long Beach State 49ers':'Long Beach State',
         'Delaware Blue Hens':'Delaware','Florida International Panthers':'FIU','IU Indianapolis Jaguars':'IU Indy',
         'Pennsylvania Quakers':'Penn','Massachusetts Minutemen':'UMass','North Carolina Central Eagles':'NC Central',
         'Grand Canyon Lopes':'Grand Canyon','Grand Canyon Antelopes':'Grand Canyon',"Hawai'i Rainbow Warriors":'Hawaii',
         'San José State Spartans':'San Jose State','UNLV Rebels':'UNLV','Long Island University Sharks':'LIU',
         'Southeast Missouri State Redhawks':'Southeast Missouri','American University Eagles':'American',
         'East Tennessee State Buccaneers':'ETSU','LSU New Orleans Privateers':'New Orleans','New Orleans Privateers':'New Orleans',
         'SE Louisiana Lions':'Southeastern Louisiana','Southeastern Louisiana Lions':'Southeastern Louisiana',
         'UT Rio Grande Valley Vaqueros':'UTRGV','Grambling Tigers':'Grambling State','Grambling State Tigers':'Grambling State',
         'App State Mountaineers':'Appalachian State','UL Monroe Warhawks':'Louisiana-Monroe'}
def school(name): return FULL.get((name or '').lower()) or ALIAS.get(name or '')

men = {}
for x in csv.DictReader(open(os.path.join(D, 'rosters_2027.csv'))):
    t = school(x['team_display_name'])
    if not t: continue
    men[x['athlete_id']] = {'id': x['athlete_id'], 'team': t, 'pos': x['position_abbreviation'] or 'F',
                            'cls': CLS.get(x['experience_display_value']), 'S': {}, 'nat': NAT.get(x['birth_place_country'])}
for S in range(2024, NOW + 1):
    fn = os.path.join(D, 'pss_%d.csv' % S)
    if not os.path.exists(fn): continue
    for r in csv.DictReader(open(fn)):
        a = r['athlete_id']
        if a not in men: continue
        Z = men[a]['S'].setdefault(S, {'t': school(r['team_display_name'])})
        Z[r['category'] + ':' + r['stat_name']] = r['display_value'] if '-' in r['stat_name'] else f(r['value'])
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
        L[S] = (Z['t'] or m['team'], {'g': g, 'pts': Z.get('totals:points', 0), 'reb': Z.get('totals:totalRebounds', 0),
             'ast': Z.get('totals:assists', 0), 'stl': Z.get('totals:steals', 0), 'blk': Z.get('totals:blocks', 0), 'tpm': tpm,
             'min': round(Z.get('averages:avgMinutes', 0) * g), 'fgm': fgm, 'fga': fga, 'tpa': tpa, 'ftm': ftm, 'fta': fta,
             'to': Z.get('totals:turnovers', 0), 'pf': Z.get('totals:fouls', 0)})
    m['lines'] = L
    if m['cls'] is None: m['cls'] = max(0, min(3, len([S for S in L if S < NOW])))   # seasons before this one

def gs(s):
    return (s['pts'] + 0.7 * s['reb'] + 1.0 * s['ast'] + 1.4 * s['stl'] + 1.0 * s['blk'] - 0.7 * (s['fga'] - s['fgm'])
            - 0.4 * (s['fta'] - s['ftm']) - 1.0 * s['to'])
for m in men.values():
    num = den = 0.0
    for w, S in ((1.0, NOW), (1.0, NOW - 1), (0.5, NOW - 2)):
        if S in m['lines']:
            t, s = m['lines'][S]; num += w * (gs(s) + 2.0 * LZ.get(t, 0) * s['g']); den += w * s['g']
    m['rate'] = num / den if den else None; m['gp'] = den
v = [m['rate'] for m in men.values() if m['rate'] is not None and m['gp'] >= 8]
mu2 = sum(v) / len(v); sd2 = (sum((x - mu2) ** 2 for x in v) / len(v)) ** 0.5
for m in men.values():
    prior = -0.6 + 0.6 * LZ.get(m['team'], 0)              # the program he chose
    if m['rate'] is None: m['q'] = prior
    else:
        w = min(1.0, m['gp'] / 20.0)
        m['q'] = w * (m['rate'] - mu2) / sd2 + (1 - w) * prior

clubs = collections.defaultdict(list)
for m in men.values(): clubs[m['team']].append(m)
slots = {t: {P: [] for P in POS} for t in TEAMS}
for t in TEAMS:
    left = sorted(clubs[t], key=lambda m: -m['q'])
    for d in range(DEPTH):
        for P in ('C', 'PG', 'PF', 'SG', 'SF'):
            pick = next((m for k in FALL[P] for m in left if m['pos'] == k), None) or (left[0] if left else None)
            if pick: slots[t][P].append(pick); left.remove(pick)
rank = {}
for P in POS:
    L = sorted([m for t in TEAMS for m in slots[t][P]], key=lambda m: -m['q'])
    for i, m in enumerate(L): rank[(P, m['id'])] = i
# round 126: real players' names, so no invented name is one (core 21_real realTaken)
nm_all = {x['display_name'] for x in csv.DictReader(open(os.path.join(D, 'rosters_2027.csv')))}
data = {'eng': 38, 'v': 1, 'season': 2026, 'college': 1, 'tier': 1,
        'src': 'sportsdataverse-data (ESPN): 2026-27 rosters; seasons 2023-24 to 2025-26, and 2026-27 so far for how good he is now',
        'n': {P: sum(len(slots[t][P]) for t in TEAMS) for P in POS}, 'clubs': {}}
data['avoid'] = avoid(nm_all | set(LEGENDS['basketball']))
for t in TEAMS:
    C = []
    for P in POS:
        for m in slots[t][P]:
            H = []
            for S in sorted(x for x in m['lines'] if x < NOW):
                tt, s = m['lines'][S]
                H.append([S - 1, TEAMS.index(tt) if tt in TEAMS else TEAMS.index(m['team']), s['g']] + [round(s.get(k, 0)) for k in KEYS])
            C.append([POS.index(P), rank[(P, m['id'])], m['cls'], 'c' + m['id'], H] + ([m['nat']] if m['nat'] else []))
    data['clubs'][t] = C
open(OUT, 'w').write('/* round 125 (generated by tools/real/ncaab.py from sportsdataverse-data; do not edit by hand): each school\'s\n'
    '   real men at the five spots, three deep: [spot, rank at the spot across the country (0 best), class (0 freshman to 3\n'
    '   senior), id, seasons [year, school, games, pts reb ast stl blk tpm min fgm fga tpa ftm fta to pf], birth country\n'
    '   if the game has names for it]. core 21_real (engine 38). */\nconst REAL_DATA=' + json.dumps(data, separators=(',', ':')) + ';\n')
filled = sum(1 for t in TEAMS if sum(len(v) for v in slots[t].values()) >= 13)
print('wrote', OUT, os.path.getsize(OUT), 'bytes;', sum(len(c) for c in data['clubs'].values()), 'men;', data['n'], ';', filled, 'of', len(TEAMS), 'schools with 13+')
nm = {}
for x in csv.DictReader(open(os.path.join(D, 'rosters_2027.csv'))): nm[x['athlete_id']] = x['display_name']
for P in POS:
    L = sorted([(rank[(P, m['id'])], t, nm.get(m['id']), m['cls']) for t in TEAMS for m in slots[t][P]])[:8]
    print(P, [f"{n} ({t[:10]},{c})" for r, t, n, c in L])
