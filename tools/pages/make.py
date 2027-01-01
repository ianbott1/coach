"""The seven search pages, one for each game, and sitemap.xml: python3 tools/pages/make.py [out folder, default the repository root]
Words are here; pictures are in media/pages/ (pictures.py, card.js). docs/SEARCH-2026-12-31.md says why and what is left to do."""
import os, sys, json, html, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
OUT = sys.argv[1] if len(sys.argv) > 1 else ROOT
SITE = "https://crunchtimecoach.com/"
DAY = "2026-12-31"

P = [
 dict(k="cfb", dir="college-football", file="football-coach.html", n="College Football", c="#F4A63A",
  title="College Football Game: Build a Dynasty | Crunch Time Coach",
  desc="Run a college football program: recruit, work the transfer portal, set the game plan and decide on fourth down. Free in your browser, on a phone or a computer.",
  h1="A college football dynasty you can play in your browser",
  lede="Take over a program, sign your recruits, make the calls on Saturday, and try to still have the job in ten years.",
  play="A long run in the open field. You can watch your games in 3D or as a simple 2D picture.",
  s=[("The job", ["You are the head coach of one of 132 programs. A strong one expects to win now. A weak one gives you time, and less to work with. Miss what is expected two years running and you are fired, and then you choose from whichever programs will still take you.",
      "Your record goes with you, so one bad job isn't the end of a career."]),
     ("What you do in a season", ["Each week you look at the opponent and choose how to play: safe, balanced or with risks. Safe protects a lead. Risks are how a smaller program steals a game it shouldn't win.",
      "During the game you are asked at the moments that matter. Fourth and one near midfield: go, or punt? The officials say he was in bounds: is that worth a challenge and maybe a timeout? In a close finish you can call the plays yourself.",
      "Win enough and there is a bowl game to play, or a place in the twelve-team playoff."]),
     ("And in the summer", ["This is where a dynasty is made. One budget has to cover recruiting, player development, facilities and keeping the players you have. You can't pay for all four. Recruits take two or three years to pay off, players leave through the transfer portal, and you can go shopping there too."])],
  cap=("Fourth and one, and it's your decision.", "The offense, with every player's position and rating. Tap one to open his page.", "What a linebacker is good at, and what each skill does in a game."),
  q=[("Is it really free?", "Yes. There is nothing to buy, there are no ads, and you don't make an account. The game opens on its title screen and Quick start picks you a good first job."),
     ("How long does a season take?", "As long as you like. Watching the key moments of a game takes about two minutes and a full game about ten. You can also go straight to the result, or skip ahead several weeks."),
     ("Does it work on a phone?", "Yes, on a phone, a tablet or a computer, in the browser. The first load is a couple of megabytes, so give it a few seconds on mobile data."),
     ("Where is my dynasty saved?", "In your own browser, on that device, in one of three slots. Clearing your browser's data would erase it, so download a backup file now and then. The same file moves a career to another device."),
     ("Can I call every play?", "Yes. Turn on Call every play for your offense, your defense or both, and you pick every snap from the first one. Leave it off and you set the plan, answer the big decisions, and can call the plays at the end of a close one.")]),
 dict(k="nfl", dir="pro-football", file="football-coach-pro.html", n="Pro Football", c="#E45B4E",
  title="Pro Football GM and Coaching Game, Free | Crunch Time Coach",
  desc="Coach a pro football team and run the front office: the draft, free agency, trades and a hard salary cap, then the two-minute drill. Free, in your browser.",
  h1="Run a pro football team, from the draft to the last drive",
  lede="You're the coach and the general manager. Build the roster under the salary cap, then win the close ones yourself.",
  play="Snow on the field and nobody between him and the end zone.",
  s=[("When the game is close", ["Down five with two minutes left is where this game is at its best. You get the down, the distance, the clock and a look at how they're lined up, and you pick the play: inside zone, quick out, bubble screen, a shot deep, or anything else in the playbook. Then you watch it run. On the other side of the ball you pick the coverage or send the blitz.",
      "Want more than the ending? Turn on Call every play and you pick every snap from kickoff. If you'd rather not, hand the rest of the drive to your coordinator."]),
     ("Building the roster", ["There are 32 teams and one hard salary cap. Every summer you decide who to re-sign, who to let walk, and what to spend in free agency. The worst teams pick first in the draft. You can trade during the season as well.",
      "Players get better into their late twenties and slow down after thirty, so the contract that looks smart today can hurt in three years."]),
     ("Keeping the job", ["The owner sets a target. Fall short two seasons in a row and you're out, looking for a team that will have you. Take over a contender and winning is what they pay you for. Turn a bad team around and you'll have your pick of the jobs."])],
  cap=("Up five with two minutes left. Pick the play from what they're showing you.", "Your offense at a glance. Swap in a backup and see how he compares.", "A quarterback's page: how he throws deep, short and on the run."),
  q=[("Do I have to pay or sign up?", "No. It's free, with no account, no ads and nothing for sale. Open the page and start."),
     ("Is it a coaching game or a GM game?", "Both. You choose the players and the money, and on game day you set the plan and make the big calls. If you only enjoy one side, your staff can take care of most of the other."),
     ("How long is one game?", "About two minutes for the key moments, or about fifteen for the full game. You can also take the result and move on."),
     ("Can I play it on my phone at lunch?", "Yes. It runs in a phone's browser, and a match you leave part way through can wait for you."),
     ("Will I lose my team if I close the page?", "No. It saves as you go, in the browser you play in. Three careers fit side by side. Make a backup file if you plan to clear your browser or change device.")]),
 dict(k="ncaab", dir="college-basketball", file="basketball-coach.html", n="College Basketball", c="#46B583",
  title="College Basketball Coaching Game, Free | Crunch Time Coach",
  desc="Pick any of 365 college basketball programs, recruit, get through your conference and make a run in a 76-team tournament in March. Free, with no sign-up.",
  h1="Take a small college basketball program to the big bracket",
  lede="365 programs, one 76-team tournament, and one loss sends you home.",
  play="The shot went in, a long way from home.",
  s=[("Getting to March", ["Win your conference tournament and you're in. Otherwise your season has to make the case, and every game since November is part of it. If you're close, you sit and wait with your starting five while the bracket is read out a region at a time.",
      "Then it's one game at a time, and small programs do beat big ones."]),
     ("On the bench", ["Before tip-off you read how they like to score. Do you chase them off the three-point line, pack the paint, or trap the man with the ball? Good opponents notice what's hurting them and change, so what worked in the first half may not work in the second.",
      "Late on it gets quicker. Five down with five minutes left: a full-court press forces turnovers and also gives up easy baskets."]),
     ("Between seasons", ["Seniors graduate, stars leave early to turn pro, and other programs call the ones who are left. You choose where the money goes: recruiting, development, facilities, or keeping people happy enough to stay. A good class now is a good team in two years."])],
  cap=("Five down, five minutes left. Press, or stay patient?", "Your starting five. The ratings are only the start of the story.", "What a point guard does well, with a line on what each skill is for."),
  q=[("What does it cost?", "Nothing. No ads, no purchases and no account."),
     ("Can I start with a tiny program?", "Yes, every one of the 365 is open from the start. Little is expected of the small ones, which makes them a good way to build something."),
     ("How much time does a season need?", "There are around thirty games. The key moments of one take about a minute, a full game about twenty, and you can skip ahead through the easy weeks."),
     ("Phone or computer?", "Either. It's a web page, so there's nothing to install."),
     ("Is my career safe?", "It's kept in your browser on the device you play on, not on a server. That means nobody else can see it, and also that wiping your browser wipes it. The title screen can restore a career from a backup file, which you download from inside the game.")]),
 dict(k="nba", dir="pro-basketball", file="basketball-coach-pro.html", n="Pro Basketball", c="#8B9FE8",
  title="Pro Basketball Manager Game, Free | Crunch Time Coach",
  desc="Coach 82 games, manage the salary cap, trades and the draft lottery, and draw up the last shot with a play from your own board. Free in any browser.",
  h1="Coach a pro basketball team, and draw up the last shot",
  lede="82 games, a salary cap, a draft lottery, and a timeout with the season on the line.",
  play="Above the rim, in a 3D match.",
  s=[("One down, 48 seconds left", ["You call time and the board comes out. Clear out for your scorer, run a high pick and roll, post somebody up, or swing it round and find the open man. You also see how they're guarding you, and that should change your mind. Then the play runs in front of you.",
      "Defense works the same way: protect the rim, switch every screen, or trap the ball and hope the open man misses."]),
     ("The long season", ["30 teams play 82 games. The top six in each conference go to the playoffs, and seventh to tenth play in for the last places. After that it's four rounds of best of seven.",
      "You don't have to watch all 82. Skip the quiet weeks, then slow down for the rival you can't stand."]),
     ("The front office", ["One player can change a basketball team, and one bad contract can sink it. Re-sign him, trade him or let him walk: it all has to fit under a hard cap. If the season goes wrong, the worst teams get the best odds in the lottery."])],
  cap=("A play for the last minute, chosen against the way they are defending.", "The five on the floor. Tap a player, or make a change.", "A shooting guard, skill by skill."),
  q=[("Is there a catch?", "No. It's free to play, it has no ads, and it never asks for an email address."),
     ("Do I need to know a lot about basketball?", "No. Quick start gives you a decent team, and every decision has a \u201cleave it to your assistant\u201d button."),
     ("Can I watch the games?", "Yes, in 3D or in a plain 2D view. Watch only crunch time, the key moments, every big basket, or the whole game, which takes about 25 minutes."),
     ("Which devices does it run on?", "Phones, tablets and computers with an up-to-date browser. If 3D is slow on yours, the 2D view shows the same game."),
     ("How do saves work?", "Three careers are stored in your browser. They stay on that device unless you download a backup file and restore it somewhere else.")]),
 dict(k="nhl", dir="pro-hockey", file="hockey-coach-pro.html", n="Pro Hockey", c="#7FC8E8",
  title="Free Hockey Management Game | Crunch Time Coach",
  desc="A hockey management game in your browser: forecheck or trap, ride your goalie or rest him, pull him late, and chase the Cup. Free, with nothing to install.",
  h1="A hockey management game that lets you pull the goalie",
  lede="32 teams, 84 games, and four rounds between you and the Cup.",
  play="In full stride through the neutral zone.",
  s=[("Reading the other bench", ["Hockey games turn on how the two teams play each other. Are they forechecking hard, sitting back in a trap, or working the puck low behind your net? You get a look at the first intermission and choose an answer: long passes to beat the first man, dump and chase, or everyone low in front of the net. They'll adjust to you as well."]),
     ("The last few minutes", ["A goal down, you decide when the goalie comes out. A goal up with a minute left, their net is empty and the faceoff is in your end, and you tell your five how to play it. Level after sixty minutes, it's three on three: send a defenseman forward, or keep the puck and take your chances in a shootout?",
      "Your own goalie is a decision too. Three goals against in two periods can be a bad night or bad luck, and you have to say which."]),
     ("Building the team", ["A salary cap, free agents, trades and a draft with a lottery. Players peak in their late twenties and fade after thirty. Lean on your top line and it plays more and gets hurt more, so depth matters by spring."])],
  cap=("They've pulled their goalie. How do your five defend the last minute?", "The first line, the top pair and the goalie behind them.", "A center's page. Faceoffs, passing and the shot off the pass all count."),
  q=[("Is this hockey game free?", "Yes, all of it. There's no paid version, no ads and no account."),
     ("Do I control the players?", "No, you coach. You set the plan, the lines and the big decisions, and then the players play. You can watch it in 3D or 2D."),
     ("How long does a game take?", "About a minute if you only want the goals, two for the key moments, or about 35 for all sixty minutes of hockey."),
     ("Can I play on an iPhone or an Android phone?", "Yes, open the page in the phone's browser. Nothing comes from an app store."),
     ("What happens to my career if I stop for a month?", "It should still be in its slot. But some browsers, Safari among them, can clear a site's data when you haven't visited for a while, so download a backup file before a long break.")]),
 dict(k="epl", dir="soccer", file="soccer-coach.html", n="Soccer", c="#E9E5DA",
  title="Free English Soccer Manager Game | Crunch Time Coach",
  desc="Manage one of 164 English clubs across seven divisions: transfers, tactics, promotion and relegation, and cup nights. Free online, no download.",
  h1="Manage an English football club, from the bottom of the pyramid to the top",
  lede="164 clubs, seven divisions, and a board that expects better.",
  play="A goal, and the home end knows it.",
  s=[("Up and down", ["The clubs play in seven divisions with promotion and relegation between them. Go up and there's more money and better opposition. Go down and most of that money goes too. You can start at a giant where second place is a failure, or in the regional leagues where nobody has heard of you yet.",
      "There are cups to play for along the way, and European places at the top."]),
     ("On the day", ["Pick a shape, from 4-2-3-1 to 3-5-2, and a way of playing: take the game to them, or sit deep and break. Twenty-five minutes in, you get a look at how the other side is set up. Are they pressing? Going long? Getting in down your left?",
      "At half-time you might overload one flank. Late on and level, you can go for the win or take the point. The other manager is making changes too."]),
     ("Money", ["There's no salary cap here. A club spends what it earns, and a player under contract costs a fee as well as wages. Bigger clubs will come for your best player, and you can take the money or keep him. Miss the board's target two seasons running and you're sacked, and the next offer may be a division down."])],
  cap=("Half-time. Most of your joy is coming down the left. Do you go again?", "A 4-2-3-1, with each man's rating and how much he has left in his legs.", "A centre-back's page: tackling, marking and heading first."),
  q=[("Is it free, or free to start?", "Free. There is no paid tier, no ads, no energy bar and no account."),
     ("Is it in English pounds, with English rules?", "Yes: transfer fees and wages in pounds, three points for a win, cup ties in midweek, and parachute money for clubs that go down."),
     ("Do I have to watch ninety minutes?", "No. Goals only or the key moments take about a minute. A full match is about 50 minutes if you want the lot, and you can go straight to the score."),
     ("Will it run on my phone?", "Yes, in the browser, upright in one hand. The same page works on a laptop."),
     ("Where does it keep my club?", "In your browser's storage on that device, with room for three careers. You can download any of them as a file and restore it on another device.")]),
 dict(k="mlb", dir="pro-baseball", file="baseball-coach-pro.html", n="Pro Baseball", c="#E8A07F",
  title="Free Baseball Manager Game | Crunch Time Coach",
  desc="Manage a baseball team: visit the mound, send the runner, pinch hit in the ninth and challenge ball four, then rebuild in the winter. Free in your browser.",
  h1="Manage a baseball team, one decision in the dugout at a time",
  lede="162 games to find out what you've got, and October to use it.",
  play="He got all of that one.",
  s=[("In the dugout", ["Your starter is rushing and missing up, with a man on third. Do you walk out to him? You can calm him down, change the plan for the next hitters, or fire him up, and you only get so many visits.",
      "There's a runner on first in the eighth, one run down: send him or hold him? Your catcher taps his mask on a close ball four: challenge it, or save it? In the ninth you tell the hitter what to look for."]),
     ("A plan for the night", ["Small ball, or swing for the fences. Your pitchers can attack the zone, work away, or live on spin and changeups. After three innings you see how their hitters are going about it, and you decide whether to stay with it. They'll be changing how they pitch to you."]),
     ("The rest of the year", ["30 teams play 162 games. Division winners and wild cards go to October, where the series get longer as you go. You can move through a quiet week in seconds and slow down when it matters.",
      "Then comes the winter: who to re-sign, who to chase in free agency, and who to draft. The money has a hard limit."])],
  cap=("A mound visit in the third. What does he need to hear?", "Tonight's nine in the field, with the starter on the mound.", "A starting pitcher, down to his changeup and his pickoff move."),
  q=[("How much does it cost to play?", "It's free, with no ads, nothing to unlock and no sign-up."),
     ("Do I have to play all 162 games?", "No. Skip ahead to any point you like, and watch only the games you care about. The key moments of one take about a minute, and a full game about 30."),
     ("Do I bat and pitch myself?", "No. You're the manager. You make the decisions, and the players' own skills decide how they turn out."),
     ("Does it need a good computer?", "No. It runs in the browser on ordinary phones and laptops. The 2D view is there if 3D is too much for yours."),
     ("Can I move my team to another device?", "Yes. Careers live in the browser you play in, three at a time. Download a backup file and restore it on the other device.")]),
]
BY = {p["k"]: p for p in P}
e = lambda s: html.escape(s, quote=True)
ICON = re.search(r'<link rel="icon" href="[^"]*">', open(os.path.join(ROOT, "src", "_head.html"), encoding="utf-8").read()).group(0)

CSS = """:root{--ink:#10131C;--panel:#191E2C;--line:#2A3145;--bone:#E9E5DA;--muted:#A6AFC2;--sodium:#F4A63A;--cond:'Barlow Condensed',Impact,sans-serif;--body:'Barlow',system-ui,sans-serif}
*{box-sizing:border-box;margin:0;padding:0}html{background:var(--ink)}
body{color:var(--bone);font-family:var(--body);font-size:17px;line-height:1.55;-webkit-font-smoothing:antialiased}
.w{max-width:1040px;margin:0 auto;padding:0 18px 56px}
.top{display:flex;align-items:center;min-height:56px}.top a{color:var(--bone);text-decoration:none;font-size:15px;padding:12px 0}.top b{font-family:var(--cond);font-size:22px;text-transform:uppercase}
h1{font-family:var(--cond);font-weight:700;font-size:clamp(36px,6vw,62px);line-height:1;text-wrap:balance;max-width:17em}
.lede{font-size:20px;line-height:1.4;margin:14px 0 20px;max-width:36em}
.go{display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px;margin-bottom:24px}
.btn{display:inline-block;background:var(--sodium);color:#14100A;font-family:var(--cond);font-weight:700;font-size:24px;line-height:1;text-decoration:none;padding:16px 26px;border-radius:6px}.btn:hover{background:#FFBC5C}
.go a:not(.btn){color:var(--bone);text-underline-offset:4px;padding:8px 0}a:focus-visible{outline:3px solid var(--c);outline-offset:3px}
figure img{display:block;width:100%;height:auto;border-radius:8px}figcaption{color:var(--muted);font-size:15px;line-height:1.4;margin-top:8px}
h2{font-family:var(--cond);font-weight:700;font-size:32px;line-height:1.05;margin-bottom:10px;text-wrap:balance}
.txt{display:grid;gap:34px;margin:40px 0}.txt section{max-width:42em}.txt p+p{margin-top:12px}
.shots{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;align-items:start;margin:44px 0}.shots img{border:1px solid var(--line)}
.faq{margin:44px 0;max-width:42em}.faq h3{font-size:18px;font-weight:600;line-height:1.35;margin-top:20px}.faq p{color:#CDD2DD}
.rest{border-top:1px solid var(--line);margin-top:44px;padding-top:24px}.rest ul{list-style:none;display:flex;flex-wrap:wrap;gap:4px 22px}.rest a{display:inline-block;color:var(--bone);text-underline-offset:4px;padding:9px 0}
footer{color:var(--muted);font-size:14px;margin-top:24px;max-width:46em}
@media(min-width:860px){.txt.three{grid-template-columns:repeat(2,1fr);gap:34px 48px}.txt.three section:first-child{grid-column:1/-1}}
@media(max-width:700px){.shots{grid-template-columns:1fr;gap:28px}.lede{font-size:18px}}"""

def page(p):
    k, url = p["k"], SITE + p["dir"] + "/"
    src = "page-" + k
    play, mom = f'../{p["file"]}?from={src}', f'../{p["file"]}?from={src}#moment'
    name = "Crunch Time Coach: " + p["n"]
    from PIL import Image
    def img(n, alt, lazy=True):
        w, h = Image.open(os.path.join(ROOT, "media", "pages", f"{k}-{n}.webp")).size
        return f'<img src="../media/pages/{k}-{n}.webp" width="{w}" height="{h}" alt="{e(alt)}"' + (' loading="lazy">' if lazy else ' fetchpriority="high">')
    ld = {"@context": "https://schema.org", "@type": "VideoGame", "name": name, "url": url, "description": p["desc"], "image": f"{SITE}media/pages/{k}-card.jpg",
          "genre": ["Sports", "Management"], "gamePlatform": "Web browser", "playMode": "SinglePlayer", "inLanguage": "en", "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}}
    alts = (f"A decision card in {name}", f"The team page in {name}", f"A player's skills in {name}")
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(p["title"])}</title>
<meta name="description" content="{e(p["desc"])}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Crunch Time Coach"><meta property="og:url" content="{url}">
<meta property="og:title" content="{e(p["title"])}"><meta property="og:description" content="{e(p["desc"])}">
<meta property="og:image" content="{SITE}media/pages/{k}-card.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{e(name)}: a picture from the game">
<meta name="twitter:card" content="summary_large_image">
{ICON}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700&family=Barlow:wght@400;600&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
<script type="application/ld+json">{json.dumps(ld)}</script>
<style>{CSS}</style></head>
<body style="--c:{p["c"]}"><div class="w">
<nav class="top" aria-label="Crunch Time Coach"><a href="../"><b>Crunch Time Coach</b> &nbsp;All seven games</a></nav>
<main>
<h1>{e(p["h1"])}</h1>
<p class="lede">{e(p["lede"])}</p>
<div class="go"><a class="btn" href="{play}">Play {e(p["n"])}</a><a href="{mom}">Or try one close finish first</a></div>
<figure>{img("play", p["play"], False)}<figcaption>{e(p["play"])}</figcaption></figure>
<div class="txt three">
{"".join(f'<section><h2>{e(h)}</h2>{"".join(f"<p>{e(x)}</p>" for x in ps)}</section>' + chr(10) for h, ps in p["s"])}</div>
<div class="shots">
{"".join(f'<figure>{img(n, a)}<figcaption>{e(c)}</figcaption></figure>' + chr(10) for n, a, c in zip(("call", "team", "player"), alts, p["cap"]))}</div>
<section class="faq"><h2>Questions</h2>
{"".join(f"<h3>{e(q)}</h3><p>{e(a)}</p>" + chr(10) for q, a in p["q"])}</section>
<div class="go"><a class="btn" href="{play}">Play {e(p["n"])}</a></div>
</main>
<nav class="rest" aria-label="The other six games"><h2>The other six games</h2><ul>{"".join(f'<li><a href="../{o["dir"]}/">{e(o["n"])}</a></li>' for o in P if o is not p)}</ul></nav>
<footer>Crunch Time Coach is an independent game. It isn't connected with, or approved by, any league, team, club or school. The players' names are made up.</footer>
</div>
<script>/* somebody who came by one of our own links keeps that link's word (the play counter's ?from=) */
(function(){{var q=/[?&]from=([a-z0-9-]{{1,20}})(?:&|$)/i.exec(location.search);if(q)document.querySelectorAll('a[href*="?from="]').forEach(function(a){{a.href=a.href.replace(/from=[a-z0-9-]+/,"from="+q[1])}})}})()</script>
</body></html>
"""

for p in P:
    d = os.path.join(OUT, p["dir"]); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(page(p))
urls = [SITE] + [SITE + p["dir"] + "/" for p in P]
open(os.path.join(OUT, "sitemap.xml"), "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{u}</loc><lastmod>{DAY}</lastmod></url>\n" for u in urls) + "</urlset>\n")
for p in P: print(p["dir"], len(p["title"]), len(p["desc"]))
