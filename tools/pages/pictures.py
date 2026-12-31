"""The pictures on the seven search pages, into media/pages/: python3 tools/pages/pictures.py <folder of stills and screenshots>
Stills are frames of our own trailer (media/coach-trailer.mp4); screenshots are the published games at phone width, cut to
the part that shows. No school, club or league name is left in a picture: the college basketball shirt had one, painted out,
as on the front page. Then make.py, then card.js for the pictures a shared link shows."""
import sys, os
from PIL import Image, ImageDraw
S = sys.argv[1]; O = os.path.join(os.path.dirname(__file__), "..", "..", "media", "pages")
STILL = {"cfb": ("39.6", (0, 104, 1280, 720)), "nfl": ("8.9", (0, 104, 1280, 720)), "ncaab": ("46.8", (440, 215, 1240, 600)), "nba": ("15.4", (0, 104, 1280, 720)),
         "nhl": ("26.9", (0, 104, 1280, 720)), "epl": ("23.0", (0, 104, 1280, 720)), "mlb": ("33.2", (0, 104, 1280, 720))}
CARD = {"cfb": "football-coach~3fourth-Fourth_and_1_at_their_50", "nfl": "football-coach-pro~snap-First_and_10_at_your_own_34", "ncaab": "basketball-coach~3chase-Down_5_five_minutes_left",
        "nba": "basketball-coach-pro~bset-Down_1_48_seconds_left", "nhl": "hockey-coach-pro~drawd-Up_1_a_minute_left", "epl": "soccer-coach~flank-Half_time_the_flanks", "mlb": "baseball-coach-pro~visit-3rd_inning_down_2"}
for k, (t, box) in STILL.items():
    im = Image.open(f"{S}/f/{t}.png").convert("RGB")
    if k == "ncaab":
        ImageDraw.Draw(im).rectangle((689, 363, 722, 374), fill=im.getpixel((688, 380)))
    im.crop(box).resize((1280, 616), Image.LANCZOS).save(f"{O}/{k}-play.webp", quality=80, method=6)
    for n, f in (("call", f"{S}/c/{CARD[k]}.png"), ("team", f"{S}/{k}-line.png"), ("player", f"{S}/{k}-attr.png")):
        a = Image.open(f).convert("RGB")
        if n == "call": a = a.crop((0, 10, a.width, a.height))
        a.save(f"{O}/{k}-{n}.webp", quality=82, method=6)
