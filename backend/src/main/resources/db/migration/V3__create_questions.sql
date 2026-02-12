CREATE TABLE questions (
    id               BIGSERIAL PRIMARY KEY,
    content          TEXT NOT NULL,
    type             VARCHAR(20) NOT NULL,
    difficulty_level INTEGER NOT NULL CHECK (difficulty_level BETWEEN 1 AND 5),
    options          JSONB,
    correct_answer   VARCHAR(255) NOT NULL,
    explanation      TEXT,
    image_url        VARCHAR(500),
    topic_id         BIGINT NOT NULL REFERENCES topics(id),
    created_at       TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMP
);

CREATE INDEX idx_questions_topic ON questions(topic_id);
CREATE INDEX idx_questions_type ON questions(type);
CREATE INDEX idx_questions_difficulty ON questions(difficulty_level);
