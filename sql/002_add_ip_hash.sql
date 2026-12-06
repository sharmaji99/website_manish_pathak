-- Enables per-visitor rate limiting. Run once in phpMyAdmin after contact_submissions.sql.
ALTER TABLE consultations
    ADD COLUMN ip_hash CHAR(64) NULL AFTER requirement,
    ADD INDEX idx_ip_hash_created (ip_hash, created_at);
