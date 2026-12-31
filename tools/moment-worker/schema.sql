-- One row for each browser and Moment: n the day's number, b the try it was won on (10 is ten or more), 0 not won. id is a random number made for that one Moment.
CREATE TABLE IF NOT EXISTS res(n INTEGER NOT NULL, game TEXT NOT NULL, id TEXT NOT NULL, b INTEGER NOT NULL, PRIMARY KEY(n,game,id)) WITHOUT ROWID;
-- How many of each, kept by the two triggers, so that an answer reads eleven rows however many have played.
CREATE TABLE IF NOT EXISTS tot(n INTEGER NOT NULL, game TEXT NOT NULL, b INTEGER NOT NULL, c INTEGER NOT NULL, PRIMARY KEY(n,game,b)) WITHOUT ROWID;
CREATE TRIGGER IF NOT EXISTS res_new AFTER INSERT ON res BEGIN INSERT INTO tot(n,game,b,c) VALUES(NEW.n,NEW.game,NEW.b,1) ON CONFLICT(n,game,b) DO UPDATE SET c=c+1; END;
CREATE TRIGGER IF NOT EXISTS res_won AFTER UPDATE OF b ON res BEGIN UPDATE tot SET c=c-1 WHERE n=OLD.n AND game=OLD.game AND b=OLD.b; INSERT INTO tot(n,game,b,c) VALUES(NEW.n,NEW.game,NEW.b,1) ON CONFLICT(n,game,b) DO UPDATE SET c=c+1; END;
