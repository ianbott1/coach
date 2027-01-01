# The move to crunchtimecoach.com (31 December 2026)

Coach is **Crunch Time Coach** at crunchtimecoach.com, which Ian owns (Cloudflare). **Done on 31 December 2026 with Ian's yes: new name live 6:13 PM
Central, new address with Enforce HTTPS on at 6:16 PM.** Step 8 (Google) was done minutes later: never delete the google-site-verification TXT record in Cloudflare. Step 9 (links) is Ian's.
GitHub Pages stays the host: it knows its new name, and answers every old ianbott1.github.io/coach link with a redirect to the
same page at the new address. Releases stay as they are: a push to main.

## What players notice
- Saved careers start fresh at the new address, because a browser keeps saves per address (Ian, 31 December: "We can probably clear
  careers"). Nothing is deleted; they sit unseen in the old address's storage and would be back if the move were undone. A way of carrying
  them over was half built and dropped on that word.
- Nicknames on The Moment's leaderboard too: a nickname belongs to the browser that took it, so a player picks a new one. And the counter
  sees a returning player as a new person.
- Home screen icons of the old address open the new one inside a browser frame. Better to delete the icon and add the new one.

## What was changed
- Names: `LEAGUE.text.gameName` is "Crunch Time Coach: Pro Hockey", `gameShort()` (95_card.js) gives "Pro Hockey"; the page titles, title screens, front page, season
  card, 3D photo, search pages (tools/pages/make.py), link pictures (tools/pages/card.js), icon name "Crunch Time".
- Addresses: counter and leaderboard work from both (15_tally.js, and `FROM` in both Workers, **which have to be deployed first**).
- **version.json: the switch for kept pages is now `"keep"`, and `"app"` stays `"off"` for good.** A worker may not answer an opening with a
  redirected page, so a phone that keeps the old games would show an error on every old link. The old workers read `"app"` through the
  redirect, see "off", let the browser follow it and remove themselves. **One case fails once, seen in real Chrome:** the old worker is installed but
  never kept the game being opened. It fetches the game itself, the answer is a redirected one, and the browser shows an error; the worker removes itself
  meanwhile, so the second try works. It can't be repaired from here (the browser won't update a worker through a redirect), and only touches people who
  opened the old site between 2:39 and 6:15 PM on 31 December. test/old-address.js doesn't cover it. test/old-address.js installs the published old site, moves the address and opens it all.

## The switch, in this order
1. Ian's yes. Merge main into the branch if it has moved, `python3 tools/pages/make.py`, `python3 build.py site`, copy to the root as in CLAUDE.md.
2. Deploy both Workers (`coach-moment` with names.js; `coach-counts` keeping its secret KEY). They accept the old address as before.
3. Push to main. The new name is live at the old address. Check it.
4. GitHub, repository Settings, Pages, Custom domain: `crunchtimecoach.com`, Save. It commits a file `CNAME` to main: pull it, never delete it. From here old links redirect.
5. Straight after, Cloudflare DNS for crunchtimecoach.com, every record **DNS only** (grey cloud; GitHub can't get its certificate through the proxy):
   A @ 185.199.108.153, .109.153, .110.153, .111.153; AAAA @ 2606:50c0:8000::153, 8001, 8002, 8003; CNAME www to ianbott1.github.io.
6. Wait for the certificate, then tick **Enforce HTTPS**. Until then the site can be unreachable or unprotected: usually minutes, GitHub says up to 24 hours. So
   choose a quiet hour. http and https are two addresses to a browser, so nobody should start a career before this is ticked.
7. Check: old link, old link with `?from=` and `#moment`, www, http, the counter and the leaderboard from a real browser, then a real iPhone.
8. Google Search Console: new **Domain** property crunchtimecoach.com (a TXT record in Cloudflare), submit sitemap.xml. Keep the old property and its google file.
9. Twitter, YouTube: new links. Old ones keep working through the redirect.

**Going back:** empty the Custom domain field. The old address answers again at once, with the old careers; careers begun at the new one are then the ones out of reach.

## Open
- The trailer still says COACH. and the old address at its end. Needs rendering again on the Mac (tools/trailer/comp.js, `fin`).
- Checked live in Chrome on the Mac: front page, old links with `?from=` and `#moment`, http and www (all lead to https://crunchtimecoach.com), hockey's Moment,
  the leaderboard's answer, the counter (test rows deleted). Not checked: Safari or a real phone.
