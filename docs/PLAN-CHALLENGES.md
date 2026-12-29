# Coach's challenges (Ian, 27 December 2026, note 44)

"We should add coaches challenges for things like turnovers and coaches that may or may not be in bounds and then you can watch the replay to see"

Design, settled 28 December before any code:
- **Engine 60.8, off until Ian says yes.** It changes results. 60.7 is the football linemen and 61 is taken, so challenges cannot be on without the linemen.
- **The rule, read in the 2026 books.** Two challenges a game and a third if one is won; a timeout in hand is needed and a lost one costs it. In the pros (rule 15-1) a fumble recovered by an opponent, an interception, a score,
  a failed fourth down and everything after the two-minute warning are looked at from upstairs, so a coach can challenge "ruled down by contact" but never a turnover called against him. In college he can challenge both.
- **The truth is in the picture.** What the drive rolled is what happened; the officials' ruling is laid over it from separate dice (`54_challenge.js`), and the game's own dice move only when a wrong call is left to stand. The ball is out before he is down, or it is not.
  The replay is two slow looks off the match's own frames (`97_review3d.js`). The card and the caption give nothing away.
- **First build:** the fumble against down by contact (built). **Second:** the catch at the sideline, which needs new running: nobody is thrown to within two and a half yards of it today.
- **After it:** the drive ends there with the other side's ball, or goes on from the spot; a challenge lost costs the timeout. Points hold; fumbles lost fall a little, because a side sometimes misses its challenge.
  The computer's coach challenges too, and "leave it to your assistant" does what he would.
- **Tests:** results below 60.8 unchanged; the two answers lead to different games; turnovers and points over 1,000 games against the build before; the knee, the foot and the ball read off the drawn men; no words that tell.
