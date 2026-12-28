# Coach's challenges (Ian, 27 December 2026, note 44)

"We should add coaches challenges for things like turnovers and coaches that may or may not be in bounds and then you can watch the replay to see"

Design, settled 28 December before any code:
- **Engine 60.8, off until Ian says yes.** It changes results. 60.7 is the football linemen and 61 is taken, so challenges cannot be on without the linemen.
- **Two ways in, one mechanism.** Check the pro rule in the 2026 rulebook (rule 15) before building: as far as I know turnovers and scores go to the booth by themselves and a coach challenges the other rulings
  (down by contact, incomplete, out of bounds). College, 2026: two challenges a game, a third if one of the first two is won, a timeout in hand needed, and the timeout kept if he wins (NCAA replay case book).
- **The truth is in the picture.** The dice settle it when the play happens and it is kept with the drive; the ball is out before the knee is down, or it is not. The replay is the existing one
  (`m3Replay`, `97_proof3d.js`; read `proof-call` and `call-truth` first). The card and the caption give nothing away.
- **First build:** the fumble against down by contact (`fbFumble` already has the punch and the fall). **Second:** the catch at the sideline, which needs new running: nobody is thrown to within two and a half yards of it today.
- **After it:** a ruling put right gives the ball back at the spot by the road a recovered onside kick takes; a challenge lost costs the timeout. Wrong rulings go both ways, so turnovers and points a game hold.
  The computer's coach challenges too, and "leave it to your assistant" does what he would.
- **Tests:** results below 60.8 unchanged; the two answers lead to different games; turnovers and points over 1,000 games against the build before; the knee, the foot and the ball read off the drawn men; no words that tell.
