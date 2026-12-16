CREATE TABLE feeds (
  url TEXT PRIMARY KEY NOT NULL,
  content TEXT NOT NULL,
  fetched_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
