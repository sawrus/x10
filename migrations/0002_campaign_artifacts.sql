CREATE TABLE IF NOT EXISTS profile_campaign_artifacts (
    profile_id TEXT NOT NULL,
    code TEXT NOT NULL CHECK(code IN ('campfire', 'ruins', 'beacon')),
    discovered_at TEXT NOT NULL,
    viewed_at TEXT,
    PRIMARY KEY(profile_id, code),
    FOREIGN KEY(profile_id) REFERENCES profiles(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_profile_campaign_artifacts_profile
    ON profile_campaign_artifacts(profile_id, discovered_at);

INSERT OR IGNORE INTO profile_campaign_artifacts (profile_id, code, discovered_at, viewed_at)
SELECT id, 'campfire', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), NULL
FROM profiles;
