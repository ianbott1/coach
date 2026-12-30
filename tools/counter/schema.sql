-- One row for each browser, day, game and thing done. No names, addresses or IPs.
CREATE TABLE IF NOT EXISTS hits(day TEXT NOT NULL, id TEXT NOT NULL, game TEXT NOT NULL, e TEXT NOT NULL, PRIMARY KEY(day,id,game,e)) WITHOUT ROWID;
-- Where a browser first came from: a site's name, a word from one of Ian's own links, or "direct". Written once.
CREATE TABLE IF NOT EXISTS came(id TEXT NOT NULL PRIMARY KEY, day TEXT NOT NULL, src TEXT NOT NULL) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS hits_id ON hits(id);
