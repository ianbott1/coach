-- One row for each browser, day, game and thing done. No names, addresses or IPs.
CREATE TABLE IF NOT EXISTS hits(day TEXT NOT NULL, id TEXT NOT NULL, game TEXT NOT NULL, e TEXT NOT NULL, PRIMARY KEY(day,id,game,e)) WITHOUT ROWID;
