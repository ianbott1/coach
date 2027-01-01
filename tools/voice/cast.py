"""The fourteen people at the desk: who each is, and how he or she should sound (Ian, 31 December 2026: accents should fit each analyst's background "where appropriate without being racist").
   So each is an ordinary, educated broadcaster first; an accent is light, the one a real broadcaster from there has, and never the joke. Invented people: no voice copies a real person.
   key: league and part (W asks, A answers). say: how the voice is described to a model that makes voices from words. SMP: what each sample says, all of it from the games."""
B="Clear, relaxed, natural television sports broadcaster, close microphone, no music. "
CAST={
 "nfl-W":("Claire Hollis",B+"American woman, mid forties, warm low alto, poised and dry, neutral Midwestern American accent."),
 "nfl-A":("Curtis Boone",B+"Black American man, mid forties, former offensive lineman, big deep chest voice, easy and good humored, natural American speech from Georgia, light."),
 "cfb-W":("Savannah Pruitt",B+"American woman, late twenties, bright friendly voice, quick to smile, a light Tennessee accent."),
 "cfb-A":("Hal Dempsey",B+"American man, mid sixties, former head coach, gravelly, unhurried, a light Alabama accent."),
 "nba-W":("Simone Baptiste",B+"Black American woman, mid thirties, smooth confident mezzo voice, polished network delivery, neutral American accent."),
 "nba-A":("Dre Langston",B+"Black American man, mid forties, former point guard, medium baritone, quick, lively, a natural light Chicago accent."),
 "ncaab-W":("Maeve Corrigan",B+"American woman, late thirties, crisp and bright, a little wry, a very light Boston accent."),
 "ncaab-A":("Walt Kessler",B+"American man, about sixty, former college coach, a teacher's voice, slightly nasal tenor, light Indiana accent."),
 "nhl-W":("Kirsten Dahl",B+"American woman, mid forties, cool, even, measured voice, a light Minnesota accent."),
 "nhl-A":("Gord Lachance",B+"Canadian man, early fifties, former defenseman, husky low voice, plain spoken, a light Ontario Canadian accent."),
 "epl-W":("Anika Rao",B+"British woman, early thirties, British Indian, warm and assured, an ordinary modern London accent."),
 "epl-A":("Terry Colborne",B+"English man, about fifty, former midfielder, friendly rough edged voice, a light Yorkshire accent."),
 "mlb-W":("Elena Duarte",B+"Latina American woman, early thirties, lively warm voice, born in Miami, fluent American English with only a trace of Miami."),
 "mlb-A":("Rafael Ibarra",B+"Latino man, mid fifties, former catcher, warm deep raspy voice, fluent English with a light, natural Caribbean Spanish accent, easy to understand."),
}
W=["Hello everyone, and welcome to the pre-game show.","You could not slide a sheet of paper between them.","What a finish that was. I need to sit down."]
SMP={
 "nfl":["Look at that hole! I could have run through that!","That is the line. Give those big men some credit.","Sometimes the punt is a good play. Make them go the long way."],
 "cfb":["That is a huge stop! They held when it mattered!","Those are the ones who carry a team late in a year.","The best coaches win it right here, in that room, with a marker in their hand."],
 "nba":["Oh my goodness! He tried to tear it off!","You have to go over that screen. You have to.","That is a lot of nights and a lot of buckets."],
 "ncaab":["He read that like a book!","These are free points. You have to take them.","He has no idea how hard this is supposed to be."],
 "nhl":["What a shot! He picked his spot and hit it!","Know where he is. Every shift.","That hurts. That really hurts, and he will do it again."],
 "epl":["Oh, that is glorious! Absolutely glorious!","You do not get up there without being ruthless.","He has got to hit the target from there. He knows it."],
 "mlb":["He crushed that! No doubt about it!","The catcher knows it. Watch the throw over.","Everybody goes through it. You keep swinging."] }
def sample(k):
    l,p=k.split("-"); return SMP[l] if p=="A" else (["Hello everyone, and welcome to the match."]+W[1:] if l=="epl" else W)
