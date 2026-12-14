-- Դավիթ Ավագյան — ստոմատոլոգիական կայքի տվյալների բազա
-- Գործարկել Supabase → SQL Editor-ում մեկ անգամ (ամբողջությամբ)։

create extension if not exists pgcrypto;

-- ───────── Աղյուսակներ ─────────
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  name text not null default 'Դավիթ Ավագյան',
  role text not null default 'Ստոմատոլոգ',
  about text not null default '',
  phone text not null default '',
  address text not null default '',
  email text not null default '',
  slot_step int not null default 30 check (slot_step between 5 and 120),
  break_start time,
  break_end time,
  horizon_days int not null default 30 check (horizon_days between 7 and 120),
  min_notice_minutes int not null default 60 check (min_notice_minutes >= 0)
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price_from int not null default 0 check (price_from >= 0),
  price_to int not null default 0 check (price_to >= 0),
  duration_min int not null default 60 check (duration_min between 5 and 480),
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.schedule (
  weekday int primary key check (weekday between 0 and 6), -- 0 = կիրակի
  is_working boolean not null default true,
  start_time time not null default '10:00',
  end_time time not null default '19:00'
);

create table if not exists public.days_off (
  day date primary key,
  note text not null default ''
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  service_id uuid references public.services(id) on delete set null,
  service_name text not null,
  price_from int not null default 0,
  price_to int not null default 0,
  duration_min int not null,
  day date not null,
  start_time time not null,
  patient_name text not null check (char_length(patient_name) between 2 and 80),
  phone text not null check (char_length(phone) between 6 and 30),
  note text not null default '' check (char_length(note) <= 500),
  status text not null default 'new' check (status in ('new','confirmed','done','cancelled')),
  cancelled_by text,
  source text not null default 'site',
  created_at timestamptz not null default now()
);
create index if not exists bookings_day_idx on public.bookings(day);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'news' check (kind in ('news','greeting','promo')),
  title text not null,
  body text not null default '',
  day date not null default current_date,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  author text not null check (char_length(author) between 2 and 60),
  body text not null check (char_length(body) between 3 and 800),
  stars int not null check (stars between 1 and 5),
  approved boolean not null default false,
  reply text not null default '',
  created_at timestamptz not null default now()
);

-- ───────── Սկզբնական տվյալներ ─────────
insert into public.settings (id, about, break_start, break_end)
values (1, 'Ժամանակակից ստոմատոլոգիա՝ առանց ցավի և սթրեսի։ Հերթագրվեք առցանց՝ ընտրեք ծառայությունը, տեսեք մոտավոր արժեքը և ձեզ հարմար ազատ ժամը։', '14:00', '15:00')
on conflict (id) do nothing;

insert into public.schedule (weekday, is_working, start_time, end_time) values
 (0,false,'10:00','15:00'),(1,true,'10:00','19:00'),(2,true,'10:00','19:00'),(3,true,'10:00','19:00'),
 (4,true,'10:00','19:00'),(5,true,'10:00','19:00'),(6,true,'10:00','15:00')
on conflict (weekday) do nothing;

insert into public.services (name, description, price_from, price_to, duration_min, sort)
select * from (values
 ('Խորհրդատվություն և զննում','Բերանի խոռոչի զննում, բուժման պլան և արժեքի հաշվարկ։',5000,0,30,1),
 ('Պրոֆեսիոնալ մաքրում','Ուլտրաձայնային մաքրում, Air Flow և փայլեցում։',15000,20000,60,2),
 ('Կարիեսի բուժում և լցոնում','Լուսապոլիմեր լցոն՝ ատամի գույնին համապատասխան։',15000,30000,60,3),
 ('Արմատախողովակների բուժում','Էնդոդոնտիկ բուժում՝ մեկ կամ մի քանի այցով։',30000,60000,90,4),
 ('Ատամի հեռացում','Պարզ և բարդ հեռացում՝ տեղային անզգայացմամբ։',10000,40000,60,5),
 ('Ատամների սպիտակեցում','Կլինիկական սպիտակեցում մեկ այցով։',60000,100000,90,6),
 ('Պսակ (կերամիկա)','Պսակի պատրաստում և տեղադրում, մի քանի այց։',40000,90000,60,7),
 ('Իմպլանտի տեղադրում','Խորհրդատվությունից և նկարից հետո՝ անհատական պլան։',250000,400000,90,8)
) v where not exists (select 1 from public.services);

-- ───────── Օգնական ֆունկցիաներ ─────────
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Զբաղված ժամեր (առանց հիվանդների անձնական տվյալների)
create or replace function public.busy_slots(p_from date, p_to date)
returns table(day date, start_time time, duration_min int)
language sql stable security definer set search_path = public as $$
  select b.day, b.start_time, b.duration_min from public.bookings b
  where b.day between p_from and p_to and b.status <> 'cancelled';
$$;

-- Հերթագրում՝ ստուգումներով (կրկնակի ամրագրում չի լինի)
create or replace function public.create_booking(
  p_service uuid, p_day date, p_time time, p_name text, p_phone text, p_note text default ''
) returns table(code text, day date, start_time time, service_name text)
language plpgsql security definer set search_path = public, extensions as $$
declare
  s public.services; st public.settings; w public.schedule;
  v_end time; v_code text; v_now timestamp := (now() at time zone 'Asia/Yerevan');
begin
  select * into s from public.services where id = p_service and active;
  if not found then raise exception 'SERVICE_NOT_FOUND'; end if;
  select * into st from public.settings where id = 1;
  select * into w from public.schedule where weekday = extract(dow from p_day)::int;
  if not found or not w.is_working then raise exception 'DAY_CLOSED'; end if;
  if exists (select 1 from public.days_off where days_off.day = p_day) then raise exception 'DAY_CLOSED'; end if;
  if p_day > (v_now::date + st.horizon_days) then raise exception 'TOO_FAR'; end if;
  if (p_day + p_time) < v_now + make_interval(mins => st.min_notice_minutes) then raise exception 'TOO_LATE'; end if;
  v_end := p_time + make_interval(mins => s.duration_min);
  if p_time < w.start_time or v_end > w.end_time or v_end <= p_time then raise exception 'OUT_OF_HOURS'; end if;
  if st.break_start is not null and st.break_end is not null and p_time < st.break_end and v_end > st.break_start then
    raise exception 'OUT_OF_HOURS'; end if;

  perform pg_advisory_xact_lock(hashtext('booking-' || p_day::text));
  if exists (
    select 1 from public.bookings b where b.day = p_day and b.status <> 'cancelled'
      and p_time < b.start_time + make_interval(mins => b.duration_min) and v_end > b.start_time
  ) then raise exception 'SLOT_TAKEN'; end if;

  loop
    v_code := upper(substr(translate(encode(gen_random_bytes(8),'base64'),'+/=0O1IL',''),1,5));
    exit when char_length(v_code) = 5 and not exists (select 1 from public.bookings where bookings.code = v_code);
  end loop;

  insert into public.bookings (code, service_id, service_name, price_from, price_to, duration_min, day, start_time, patient_name, phone, note)
  values (v_code, s.id, s.name, s.price_from, s.price_to, s.duration_min, p_day, p_time, trim(p_name), trim(p_phone), coalesce(trim(p_note),''));
  return query select v_code, p_day, p_time, s.name;
end $$;

-- Հիվանդի կողմից չեղարկում (կոդ + հեռախոսի վերջին 4 թվանշանը)
create or replace function public.cancel_booking(p_code text, p_phone_last4 text)
returns boolean language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update public.bookings set status = 'cancelled', cancelled_by = 'patient'
  where code = upper(trim(p_code)) and status in ('new','confirmed')
    and right(regexp_replace(phone,'\D','','g'),4) = right(regexp_replace(p_phone_last4,'\D','','g'),4);
  get diagnostics n = row_count;
  return n > 0;
end $$;

revoke all on function public.create_booking(uuid,date,time,text,text,text) from public;
grant execute on function public.create_booking(uuid,date,time,text,text,text) to anon, authenticated;
grant execute on function public.busy_slots(date,date) to anon, authenticated;
grant execute on function public.cancel_booking(text,text) to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ───────── Իրավունքներ (RLS-ը որոշում է, թե ինչ է թույլատրված) ─────────
grant usage on schema public to anon, authenticated;
grant select on public.settings, public.services, public.schedule, public.days_off, public.announcements, public.reviews to anon, authenticated;
grant insert on public.reviews to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- ───────── Անվտանգություն (RLS) ─────────
alter table public.admins enable row level security;
alter table public.settings enable row level security;
alter table public.services enable row level security;
alter table public.schedule enable row level security;
alter table public.days_off enable row level security;
alter table public.bookings enable row level security;
alter table public.announcements enable row level security;
alter table public.reviews enable row level security;

drop policy if exists admins_self on public.admins;
create policy admins_self on public.admins for select using (user_id = auth.uid());

drop policy if exists pub_read on public.settings;   create policy pub_read on public.settings for select using (true);
drop policy if exists adm_all on public.settings;    create policy adm_all on public.settings for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists pub_read on public.services;   create policy pub_read on public.services for select using (active or public.is_admin());
drop policy if exists adm_all on public.services;    create policy adm_all on public.services for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists pub_read on public.schedule;   create policy pub_read on public.schedule for select using (true);
drop policy if exists adm_all on public.schedule;    create policy adm_all on public.schedule for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists pub_read on public.days_off;   create policy pub_read on public.days_off for select using (true);
drop policy if exists adm_all on public.days_off;    create policy adm_all on public.days_off for all using (public.is_admin()) with check (public.is_admin());

-- Գրանցումները տեսնում է միայն ադմինը (հիվանդը գրանցվում է create_booking-ով)
drop policy if exists adm_all on public.bookings;    create policy adm_all on public.bookings for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists pub_read on public.announcements; create policy pub_read on public.announcements for select using (active or public.is_admin());
drop policy if exists adm_all on public.announcements;  create policy adm_all on public.announcements for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists pub_read on public.reviews;    create policy pub_read on public.reviews for select using (approved or public.is_admin());
drop policy if exists pub_insert on public.reviews;  create policy pub_insert on public.reviews for insert with check (approved = false and reply = '');
drop policy if exists adm_all on public.reviews;     create policy adm_all on public.reviews for all using (public.is_admin()) with check (public.is_admin());

-- ───────── Ադմինի նշանակում ─────────
-- 1) Supabase → Authentication → Users → Add user (էլ. փոստ + գաղտնաբառ)
-- 2) Գործարկել (փոխարինելով էլ. փոստը).
-- insert into public.admins (user_id) select id from auth.users where email = 'doctor@example.com';
