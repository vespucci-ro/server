-- Drop duplicate unique constraints created by repeated schema alter runs.
--
-- Safety checks:
-- 1) Only UNIQUE constraints ending in _key<number> are considered.
-- 2) Matching base UNIQUE constraint ending in _key must exist on same table
--    with identical definition.

DO $$
DECLARE
    rec RECORD;
BEGIN
    FOR rec IN
        SELECT
            n.nspname AS schema_name,
            t.relname AS table_name,
            b.conname AS base_constraint,
            c.conname AS duplicate_constraint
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
                    AND fk_dep.oid IS NULL
        ORDER BY n.nspname, t.relname, c.conname
    LOOP
        RAISE NOTICE 'Dropping duplicate constraint %.%.% (base: %)', rec.schema_name, rec.table_name, rec.duplicate_constraint, rec.base_constraint;
        EXECUTE format(
            'ALTER TABLE %I.%I DROP CONSTRAINT IF EXISTS %I',
            rec.schema_name,
            rec.table_name,
            rec.duplicate_constraint
        );
    END LOOP;
END $$;
