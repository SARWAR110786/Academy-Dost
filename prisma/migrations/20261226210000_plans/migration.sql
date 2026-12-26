-- The three plans. The yearly price is ten months.
insert into "Plan" (id, name, "maxStudents", "monthlyPrice", active, position) values
  ('small', 'Small', 100, 3000, true, 1), ('standard', 'Standard', 400, 5000, true, 2), ('large', 'Large', null, 8000, true, 3)
on conflict do nothing;

alter table "Institute" add column "limitPassedAt" timestamp(3), add column "cancelledAt" timestamp(3), add column "endsAt" timestamp(3), add column "refundDue" double precision;
-- The plan this payment was for, so a refund can count every month at its own price.
alter table "InstitutePayment" add column "planId" text;

grant select on "Plan" to academydost_owner;
create policy owner_reads on "Plan" for select to academydost_owner using (true);

-- Remembers the day an institute passed the student limit of its plan, and forgets it when they fit again.
create function check_student_limit(p_institute text) returns void language plpgsql security definer set search_path = '' as $$
declare most int; now_active int;
begin
  select case when i."planId" is not null then p."maxStudents" else i."studentLimit" end into most
    from public."Institute" i left join public."Plan" p on p.id = i."planId" where i.id = p_institute;
  select count(*) into now_active from public."Student" s where s."instituteId" = p_institute and s.status = 'ACTIVE';
  update public."Institute" set "limitPassedAt" = case when most is not null and now_active > most then coalesce("limitPassedAt", (now() at time zone 'utc')) end
    where id = p_institute and ("limitPassedAt" is not null) is distinct from (most is not null and now_active > most);
end $$;

create function student_limit_before() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'ACTIVE' and exists (select 1 from public."Institute" i where i.id = new."instituteId" and i."limitPassedAt" < (now() at time zone 'utc') - interval '7 days') then
    raise exception 'student limit reached' using errcode = 'check_violation';
  end if;
  return new;
end $$;
create function student_limit_after() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform public.check_student_limit(coalesce(new."instituteId", old."instituteId"));
  return null;
end $$;
create function institute_limit_after() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform public.check_student_limit(new.id);
  return null;
end $$;

create trigger student_limit_new before insert on "Student" for each row execute function student_limit_before();
create trigger student_limit_back before update of status on "Student" for each row when (old.status is distinct from new.status) execute function student_limit_before();
create trigger student_limit_count after insert or delete on "Student" for each row execute function student_limit_after();
create trigger student_limit_recount after update of status on "Student" for each row when (old.status is distinct from new.status) execute function student_limit_after();
create trigger institute_limit after update of "planId", "studentLimit" on "Institute" for each row execute function institute_limit_after();

revoke all on function check_student_limit(text), student_limit_before(), student_limit_after(), institute_limit_after() from public;
do $$ begin
  revoke all on function check_student_limit(text), student_limit_before(), student_limit_after(), institute_limit_after() from anon, authenticated, service_role;
exception when undefined_object then null; end $$;
