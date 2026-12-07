CREATE TABLE study_resume_fields (
  owner_id TEXT NOT NULL,
  field TEXT NOT NULL,
  digest TEXT NOT NULL,
  payload TEXT NOT NULL,
  PRIMARY KEY (owner_id, field)
);
