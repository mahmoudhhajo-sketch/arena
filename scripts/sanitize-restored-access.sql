-- Run against a RESTORED database, with the application stopped, before reopening it.
-- Conservatively remove every device linkage: an old backup cannot prove that
-- consent has not since been withdrawn. Never run this as normal maintenance.
BEGIN;
UPDATE game_records
SET payload = payload - 'deviceId' - 'userAgent' - 'clubId' - 'clubName' - 'consentAt' - 'consentVersion'
WHERE kind = 'security-access';
DELETE FROM game_records
WHERE kind = 'security-access'
AND (payload->>'date')::timestamptz < now() - interval '90 days';
COMMIT;
