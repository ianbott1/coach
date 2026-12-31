-- The Moment's weekly leaderboard. who: one line for each browser that chose a nickname. id is a random number only that browser and this table know; sk is the nickname with its case, accents, digits-for-letters and doubles taken off, so that two people can't look alike.
-- bad: 1 hides somebody from every board (set by hand: README).
CREATE TABLE IF NOT EXISTS who(id TEXT PRIMARY KEY, name TEXT NOT NULL, sk TEXT NOT NULL UNIQUE, bad INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL) WITHOUT ROWID;
-- One line for each scored day. n the day's number, r and c the two parts of the score (the result's, the calls'), a the answers given, so that it can be played through again (check.js).
CREATE TABLE IF NOT EXISTS score(id TEXT NOT NULL, g TEXT NOT NULL, w INTEGER NOT NULL, n INTEGER NOT NULL, r INTEGER NOT NULL, c INTEGER NOT NULL, a TEXT, PRIMARY KEY(id,g,w,n)) WITHOUT ROWID;
-- Each coach's week in one game: the best five days added up, how many days there were and how many were won. Kept as scores come in, so that a board reads its own lines and no others.
CREATE TABLE IF NOT EXISTS week(g TEXT NOT NULL, w INTEGER NOT NULL, id TEXT NOT NULL, t INTEGER NOT NULL, d INTEGER NOT NULL, x INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY(g,w,id)) WITHOUT ROWID;
