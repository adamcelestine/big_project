-- 1. Profiles: one row per signed-up user (students and admins)
create table public.profiles (
id uuid primary key references auth.users(id) on delete cascade,
full_name text not null,
email text not null unique,
register_no text unique,
department text,
year smallint check (year between 1 and 5),
phone text,
role text not null default 'student' check (role in
('student','admin')),
is_active boolean not null default true,
created_at timestamptz not null default now(),
updated_at timestamptz not null default now()
);
-- 2. Events
create table public.events (
id uuid primary key default gen_random_uuid(),
title text not null,
description text,
category text not null check (category in
('workshop','hackathon','seminar','cultural','sports','other')),
venue text not null,
start_at timestamptz not null,
end_at timestamptz not null,
registration_deadline timestamptz not null,
capacity integer not null check (capacity > 0),
banner_url text,
status text not null default 'draft' check (status in
('draft','published','cancelled','completed')),
created_by uuid references public.profiles(id) on delete set
null,
created_at timestamptz not null default now(),
updated_at timestamptz not null default now(),
check (end_at > start_at),
check (registration_deadline <= start_at)
);
-- 3. Enrollments: links students and events
create table public.enrollments (
id uuid primary key default gen_random_uuid(),
student_id uuid not null references public.profiles(id) on delete
cascade,
event_id uuid not null references public.events(id) on delete restrict,
status text not null default 'registered' check (status in
('registered','waitlisted','cancelled','attended')),
enrolled_at timestamptz not null default now(),
updated_at timestamptz not null default now(),
unique (student_id, event_id)
);
create index on public.enrollments (event_id);
create index on public.events (start_at);
-- 4. Create a profile automatically when someone signs up
create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as
$$
begin
insert into public.profiles (id, full_name, email)
values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''),
new.email);
return new;
end;
$$;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
-- 5. Lock tables to the browser: only the Express server (secret key) reads and writes
alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.enrollments enable row level security;
