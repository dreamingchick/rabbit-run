CREATE TABLE sessions (id TEXT PRIMARY KEY, player_id TEXT NOT NULL, seed INTEGER NOT NULL, character TEXT NOT NULL, skill INTEGER NOT NULL, created_at INTEGER NOT NULL, used INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE INDEX sessions_player ON sessions(player_id,created_at);
--> statement-breakpoint
CREATE TABLE records (player_id TEXT NOT NULL, character TEXT NOT NULL, nickname TEXT NOT NULL, distance REAL NOT NULL, stage INTEGER NOT NULL, skill INTEGER NOT NULL, hearts INTEGER NOT NULL, accepted_at INTEGER NOT NULL, PRIMARY KEY(player_id,character));
--> statement-breakpoint
CREATE INDEX records_distance ON records(distance DESC,accepted_at ASC);
