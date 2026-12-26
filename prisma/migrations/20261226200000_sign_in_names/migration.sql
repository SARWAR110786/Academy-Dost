-- Sign in with a phone number or a roll number.
-- The app cannot search for these itself: this function returns only the accounts that match exactly what was typed.
-- A roll number needs its institute (address or code), unless the number itself starts with the institute's code.
create function sign_in_accounts(p_kind text, p_value text, p_institute text)
returns table (id text, name text, email text, password text, role text, status text, "instituteId" text, "instituteStatus" text, "instituteName" text, "rollNo" text)
language sql stable security definer set search_path = '' as $$
  select u.id, u.name, u.email, u.password, u.role::text, u.status::text, u."instituteId", i.status::text, i.name, s."admissionNo"
  from public."User" u
  join public."Institute" i on i.id = u."instituteId"
  left join public."Student" s on s."userId" = u.id
  where length(p_value) between 1 and 60
    and (p_institute = '' or i.slug = lower(p_institute) or i.code = upper(p_institute))
    and case p_kind
      when 'phone' then length(p_value) = 10 and right(regexp_replace(u.phone, '\D', '', 'g'), 10) = p_value
      when 'roll' then upper(s."admissionNo") = upper(p_value) and (p_institute <> '' or i.code = split_part(upper(p_value), '-', 1))
      else false
    end
  order by u."createdAt", u.id
  limit 10
$$;
revoke all on function sign_in_accounts(text, text, text) from public;
do $$ begin
  revoke all on function sign_in_accounts(text, text, text) from anon, authenticated, service_role;
exception when undefined_object then null; end $$;
grant execute on function sign_in_accounts(text, text, text) to academydost_app;

create index "User_phone_sign_in" on "User" (right(regexp_replace(phone, '\D', '', 'g'), 10));
create index "Student_roll_sign_in" on "Student" (upper("admissionNo"));

-- An institute can also be found by its short code, one at a time, like by its address.
create policy by_code on "Institute" for select to academydost_app using (code = (select nullif(current_setting('app.institute_code', true), '')));
