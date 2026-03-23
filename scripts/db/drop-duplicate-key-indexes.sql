-- Drop duplicated Sequelize-style key indexes created by repeated schema alter runs.
--
-- Safety checks:
-- 1) Only indexes ending in _key<number> are considered.
-- 2) A base index (ending in _key) with identical definition must exist.
-- 3) Constraint-backed indexes are skipped.

DO $$
DECLARE
    rec RECORD;
BEGIN
    FOR rec IN
        WITH all_indexes AS (
            SELECT
                n.nspname AS schema_name,
                t.relname AS table_name,
                i.relname AS index_name,
                regexp_replace(
                    pg_get_indexdef(i.oid),
                    'INDEX\\s+"?[^"]+"?\\s+ON\\s+',
                    'INDEX ON '
                ) AS normalized_def,
                i.oid AS index_oid
            FROM pg_class i
            JOIN pg_index ix ON ix.indexrelid = i.oid
            JOIN pg_class t ON t.oid = ix.indrelid
            JOIN pg_namespace n ON n.oid = t.relnamespace
            WHERE i.relkind = 'i'
              AND n.nspname NOT IN ('pg_catalog', 'information_schema')
        )
        SELECT
            d.schema_name,
            d.table_name,
            d.index_name AS duplicate_index,
            b.index_name AS base_index
        FROM all_indexes d
        JOIN all_indexes b
          ON b.schema_name = d.schema_name
         AND b.table_name = d.table_name
         AND b.normalized_def = d.normalized_def
         AND b.index_name = regexp_replace(d.index_name, '_key[0-9]+$', '_key')
        LEFT JOIN pg_constraint c ON c.conindid = d.index_oid
        WHERE d.index_name ~ '_key[0-9]+$'
          AND c.oid IS NULL
        ORDER BY d.schema_name, d.table_name, d.index_name
    LOOP
        RAISE NOTICE 'Dropping duplicate index %.% (base: %)', rec.schema_name, rec.duplicate_index, rec.base_index;
        EXECUTE format('DROP INDEX IF EXISTS %I.%I', rec.schema_name, rec.duplicate_index);
    END LOOP;
END $$;
