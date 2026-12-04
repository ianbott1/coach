# Coach: a note for a new tester

Seven sports-management games on one engine. Nothing to install, nothing to sign up for, and they run in a browser
on a laptop or a phone. Pick whichever sport you actually follow, because the useful reports come from people who
know what the numbers should look like.

- College Football Coach: https://ianbott1.github.io/coach/football-coach.html
- Pro Football Coach: https://ianbott1.github.io/coach/football-coach-pro.html
- College Basketball Coach: https://ianbott1.github.io/coach/basketball-coach.html
- Pro Basketball Coach: https://ianbott1.github.io/coach/basketball-coach-pro.html
- Pro Hockey Coach: https://ianbott1.github.io/coach/hockey-coach-pro.html
- Soccer Coach: https://ianbott1.github.io/coach/soccer-coach.html
- Pro Baseball Coach: https://ianbott1.github.io/coach/baseball-coach-pro.html

The aim is to beat Football Manager: about twenty attributes a player driving what actually happens, and full
matches worth watching rather than text play-by-play. So the thing I most need to know is whether the games look
and feel right to someone who watches the real sport.

## What to do first, about forty minutes

1. Start a new career and pick a team you know well.
2. Set the match to "Full game", which soccer calls "Full match", and watch one all the way through rather than
   simming it. Watch how the players move, not just the score.
3. Open a box score and a season table. Check the numbers against what you would expect from the real league.
4. Reload the page mid-career. Your save lives in the browser, and it should come back exactly as you left it.

Then keep going for a season if you are enjoying it. Most of what I want to hear about turns up in the second half
of a season, when the standings, the leaders and the awards start to mean something.

## What makes a report I can act on

Four things, and the first two matter most:

- **Which game, and the build.** The build is at the foot of the title screen, like "Build e305541". On a phone you
  have to scroll down for it.
- **What you expected against what you saw.** "A backup catcher batting .340 over a full season" tells me more than
  "the hitting is off". Numbers, names and a screenshot if you have one.
- **Whether it happens again.** If you can make it happen twice, say how.
- **Your save, if something is badly wrong.** Press "?" inside a career and then "Download a backup". It writes a
  small .coach file that restores your exact career, which means I can look at the same thing you saw.

If a banner says a newer version is out, reload the page before reporting anything.

## Known already, so please do not spend time on these

- Three box scores run wider than a phone screen and need a sideways swipe (pro basketball, college basketball, both
  football games).
- College basketball has some bench players finishing a season with no rebounds, and the three-point leader averages
  a little low.
- In soccer the backup keeper rarely starts: about one start in forty games, and in most seasons none at all. That
  may be too rare, but it is not nothing.
- College football's Group of Six players win a few too few all-conference places.
- Baseball's fourth and fifth starters keep a fat ERA tail.

Everything else is fair game, including things that are just ugly or confusing rather than broken. If something
annoyed you, that is worth sending even if it works exactly as designed.
