CREATE TABLE test_sessions (
    id            BIGSERIAL PRIMARY KEY,
    user_id       BIGINT NOT NULL REFERENCES users(id),
    exam_id       BIGINT NOT NULL REFERENCES exams(id),
    start_time    TIMESTAMP NOT NULL,
    end_time      TIMESTAMP,
    score         DECIMAL(5,2),
    correct_count INTEGER,
    total_count   INTEGER,
    status        VARCHAR(20) NOT NULL DEFAULT 'ONGOING',
    created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMP
);

CREATE TABLE answers (
    id             BIGSERIAL PRIMARY KEY,
    session_id     BIGINT NOT NULL REFERENCES test_sessions(id) ON DELETE CASCADE,
    question_id    BIGINT NOT NULL REFERENCES questions(id),
    user_answer    VARCHAR(255),
    is_correct     BOOLEAN,
    time_spent_sec INTEGER,
    created_at     TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMP,
    UNIQUE(session_id, question_id)
);

CREATE INDEX idx_sessions_user ON test_sessions(user_id);
CREATE INDEX idx_sessions_exam ON test_sessions(exam_id);
CREATE INDEX idx_sessions_status ON test_sessions(status);
CREATE INDEX idx_answers_session ON answers(session_id);
CREATE INDEX idx_answers_question ON answers(question_id);
CREATE INDEX idx_answers_correct ON answers(is_correct);
