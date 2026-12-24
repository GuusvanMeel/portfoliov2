-- 0003_project_versions.sql
-- Gives a project more than one version (spec 008, contracts/database-change.md).
-- Applied manually in the Supabase SQL editor, after 0002. This file is meant for the test AND the
-- live project. For the live project, follow the release steps in supabase/README.md.
-- The newest version stays in the columns that exist already. These columns add its name and the
-- older versions. It only adds: the previous version of the site keeps working. Safe to run again.

begin;

alter table public.projects
  add column if not exists version_name text not null default '',
  add column if not exists older_versions jsonb not null default '[]'::jsonb
    constraint projects_older_versions_is_list check (jsonb_typeof(older_versions) = 'array');

-- The API only knows the new columns after it has read the schema again.
notify pgrst, 'reload schema';

commit;
