-- Makes the daily backup. It can read every table and change nothing.
do $$ begin create role academydost_backup nologin; exception when duplicate_object then null; end $$;
grant usage on schema public to academydost_backup;
do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' and tablename <> '_prisma_migrations' loop
    execute format('grant select on %I to academydost_backup', t);
    execute format('create policy backup_reads on %I for select to academydost_backup using (true)', t);
  end loop;
end $$;
