CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  message TEXT NOT NULL,
  color TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  parentId TEXT REFERENCES notes(id)
);
CREATE INDEX IF NOT EXISTS notes_created ON notes(createdAt DESC);
