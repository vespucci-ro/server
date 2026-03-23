-- Preview duplicate unique constraints created by repeated schema alter runs.
--
-- Reports constraints ending in _key<number> that have the same table and
-- constraint definition as an existing base constraint ending in _key.

SELECT
    n.nspname AS schema_name,
    t.relname AS table_name,
    b.conname AS base_constraint,
    c.conname AS duplicate_constraint,
  CASE WHEN fk_dep.oid IS NULL THEN false ELSE true END AS has_fk_dependency,
    pg_get_constraintdef(c.oid) AS constraint_def
FROM pg_constraint c
JOIN pg_class t ON t.oid = c.conrelid
JOIN pg_namespace n ON n.oid = t.relnamespace
JOIN pg_constraint b
  ON b.conrelid = c.conrelid
 AND b.contype = c.contype
 AND b.conname = regexp_replace(c.conname, '_key[0-9]+$', '_key')
 AND pg_get_constraintdef(b.oid) = pg_get_constraintdef(c.oid)
LEFT JOIN pg_depend dep ON dep.refobjid = c.conindid AND dep.objid <> c.oid
LEFT JOIN pg_constraint fk_dep ON fk_dep.oid = dep.objid AND fk_dep.contype = 'f'
WHERE c.contype = 'u'
  AND c.conname ~ '_key[0-9]+$'
ORDER BY n.nspname, t.relname, b.conname, c.conname;
