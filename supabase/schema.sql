-- Zenko Plads — rigtige Postgres-tabeller
-- Kør HELE filen i Supabase Dashboard → SQL Editor (én gang).
-- Secret-nøglen må ALDRIG i sitet / GitHub. Den kan ikke køre denne SQL.

drop table if exists
  yard_todos, yard_chats, yard_ks, yard_days, yard_needs, yard_orders, yard_state,
  todos, tfs, slips, ents, ks_reports, orders, messages, plan_blocks, day_logs,
  notices, needs, receipts, field_items, issues, serials, files, push_subs,
  threads, packs, suppliers, employees, projects, assignments
cascade;

create table employees (
  id text primary key,
  name text not null,
  role text not null,
  language text not null,
  pin text not null default '',
  initials text,
  payroll_no text,
  phone text,
  profile_file_id text,
  created_at timestamptz default now()
);

create table projects (
  id text primary key,
  name text not null,
  address text,
  lat double precision,
  lng double precision,
  radius_m int default 160,
  brief text,
  huddle text,
  next_task text,
  status text not null default 'active',
  customer text,
  created_by text,
  udbud_folder_id text,
  drive_root_id text,
  source text,
  ks_type text,
  trade text,
  period text,
  quality_manager text,
  handed_over_at timestamptz,
  archived_at timestamptz,
  reopen_reason text,
  reopen_at timestamptz,
  ledelse_pin text
);

create table assignments (
  employee_id text not null references employees(id) on delete cascade,
  project_id text not null references projects(id) on delete cascade,
  primary key (employee_id, project_id)
);

create table todos (
  id text primary key,
  project_id text,
  assignee_id text,
  assignee_ids jsonb default '[]',
  from_id text,
  title text,
  body text,
  kind text,
  due text,
  done boolean default false,
  done_at timestamptz,
  done_by_id text,
  needs_photo boolean,
  translations jsonb default '{}',
  drive_file_id text,
  photo_file_ids jsonb default '[]',
  lat double precision,
  lng double precision,
  gps_label text,
  source_lang text,
  original text,
  created_at timestamptz,
  reply text,
  history jsonb default '[]',
  done_photo_file_ids jsonb default '[]',
  done_gps_label text,
  done_lat double precision,
  done_lng double precision,
  order_id text,
  from_chat_id text,
  ledelse_status text,
  kunde_status text,
  pdf_path text,
  updated_at timestamptz default now()
);

create table messages (
  id text primary key,
  at timestamptz,
  from_id text,
  to_kind text,
  to_id text,
  to_ids jsonb default '[]',
  project_id text,
  source_lang text,
  original text,
  translations jsonb default '{}',
  via_voice boolean,
  thread_id text,
  photos jsonb default '[]',
  files jsonb default '[]',
  classified_as text,
  classified_at timestamptz,
  handled_at timestamptz,
  hidden_by jsonb default '[]',
  from_agent boolean,
  archived_at timestamptz,
  lat double precision,
  lng double precision,
  gps_label text,
  updated_at timestamptz default now()
);

create table ks_reports (
  id text primary key,
  number text,
  project_id text,
  point text,
  created_at timestamptz,
  status text,
  deviations text,
  approved boolean,
  employee_name text,
  employee_id text,
  crew text,
  process text,
  trade text,
  company text,
  photo_ids jsonb default '[]',
  location text,
  task text,
  from_chat_id text,
  kunde_status text,
  kunde_punkt text,
  trashed_at timestamptz,
  qc_scope text,
  qc_method text,
  source text,
  updated_at timestamptz default now()
);

create table day_logs (
  id text primary key,
  employee_id text not null,
  date text not null,
  project_id text,
  check_in_at timestamptz,
  check_out_at timestamptz,
  pause_started_at timestamptz,
  pause_minutes int default 0,
  photos jsonb default '[]',
  gps_inside boolean,
  check_in_gps jsonb,
  check_out_gps jsonb,
  demo_gps boolean,
  status text,
  work_note text,
  source text,
  payroll_minutes int,
  exception_reason text,
  exception_note text,
  double_booked boolean,
  payroll_no text,
  updated_at timestamptz default now()
);

create table tfs (
  id text primary key,
  number text,
  project_id text,
  title text,
  question text,
  created_at timestamptz,
  status text,
  answered boolean,
  answer text,
  answered_at timestamptz,
  answered_by text,
  photo_ids jsonb default '[]',
  from_chat_id text,
  ledelse_status text,
  ledelse_replies jsonb default '[]',
  kunde_status text,
  trashed_at timestamptz,
  share_token text,
  source text,
  pdf_path text,
  updated_at timestamptz default now()
);

create table slips (
  id text primary key,
  number text,
  project_id text,
  title text,
  location text,
  body text,
  master_solution text,
  customer_price text,
  hours_est double precision,
  materials_est text,
  photo_ids jsonb default '[]',
  created_at timestamptz,
  status text,
  forwarded boolean,
  paid boolean,
  from_chat_id text,
  ledelse_status text,
  ledelse_replies jsonb default '[]',
  kunde_status text,
  trashed_at timestamptz,
  source text,
  pdf_path text,
  updated_at timestamptz default now()
);

create table offers (
  id text primary key,
  number text,
  project_id text,
  title text,
  location text,
  body text,
  master_solution text,
  customer_price text,
  hours_est double precision,
  materials_est text,
  photo_ids jsonb default '[]',
  created_at timestamptz,
  status text,
  forwarded boolean,
  paid boolean,
  from_chat_id text,
  ledelse_status text,
  ledelse_replies jsonb default '[]',
  kunde_status text,
  trashed_at timestamptz,
  source text,
  pdf_path text,
  updated_at timestamptz default now()
);

create table ents (
  id text primary key,
  number text,
  project_id text,
  title text,
  body text,
  location text,
  note_he text,
  created_at timestamptz,
  status text,
  photo_ids jsonb default '[]',
  from_chat_id text,
  ledelse_status text,
  ledelse_replies jsonb default '[]',
  kunde_status text,
  materials_est text,
  hours_est double precision,
  trashed_at timestamptz,
  source text,
  pdf_path text,
  updated_at timestamptz default now()
);

create table issues (
  id text primary key,
  employee_id text,
  project_id text,
  kind text,
  body text,
  urgent boolean,
  order_draft text,
  created_at timestamptz,
  status text,
  updated_at timestamptz default now()
);

create table plan_blocks (
  id text primary key,
  employee_id text,
  employee_ids jsonb default '[]',
  project_id text,
  title text,
  start_at timestamptz,
  end_at timestamptz,
  created_at timestamptz,
  created_by text,
  source text,
  place text,
  comment text,
  days jsonb default '[]',
  todo_id text,
  updated_at timestamptz default now()
);

create table notices (
  id text primary key,
  at timestamptz,
  kind text,
  title text,
  body text,
  to_ids jsonb default '[]',
  from_id text,
  ref_id text,
  project_id text,
  read_by jsonb default '[]'
);

create table needs (
  id text primary key,
  chat_id text,
  project_id text,
  from_id text,
  keywords jsonb default '[]',
  text text,
  at timestamptz,
  status text,
  updated_at timestamptz default now()
);

create table orders (
  id text primary key,
  number text,
  project_id text,
  need_id text,
  chat_id text,
  from_id text,
  product text,
  spec text,
  qty double precision,
  unit text,
  in_udbud boolean,
  cite text,
  file text,
  delivery_address text,
  expected_date text,
  supplier_email text,
  supplier_name text,
  nab text,
  customer text,
  cvr text,
  ordered_by text,
  ordered_at timestamptz,
  status text,
  mail_mode text,
  drive_file_id text,
  todo_id text,
  ks_report_id text,
  warning text,
  lines jsonb default '[]',
  phone text,
  driver_note text,
  thread jsonb default '[]',
  share_status text,
  public_path text,
  contact_employee_id text,
  updated_at timestamptz default now()
);

create table receipts (
  id text primary key,
  order_id text,
  project_id text,
  employee_id text,
  source text,
  photo_file_ids jsonb default '[]',
  at timestamptz,
  gps_label text,
  lat double precision,
  lng double precision,
  note text,
  guessed_product text,
  guessed_qty double precision,
  match text,
  warning text,
  drive_file_id text
);

create table field_items (
  id text primary key,
  project_id text,
  project_name text,
  employee_id text,
  employee_name text,
  kind text,
  name text,
  mime_type text,
  note text,
  taken_at timestamptz,
  status text,
  classified_as text,
  classified_at timestamptz,
  classified_by text,
  report_id text,
  drive_file_id text,
  drive_url text,
  drive_folder_id text,
  gps_label text,
  lat double precision,
  lng double precision,
  bytes int,
  updated_at timestamptz default now()
);

create table threads (
  id text primary key,
  title text,
  root_id text,
  project_id text,
  created_at timestamptz,
  saved_at timestamptz
);

create table packs (
  id text primary key,
  number text,
  project_id text,
  title text,
  created_at timestamptz,
  status text,
  slip_ids jsonb default '[]'
);

create table suppliers (
  id text primary key,
  name text,
  email text
);

create table serials (
  kind text primary key,
  next int not null,
  year int not null default 2026
);

create table files (
  id text primary key,
  project_id text,
  kind text,
  path text not null,
  name text,
  mime text,
  url text,
  bytes int,
  created_at timestamptz default now()
);

create table push_subs (
  endpoint text primary key,
  p256dh text not null,
  auth text not null,
  employee_id text not null,
  role text,
  enabled boolean default true
);

create index todos_project_idx on todos (project_id);
create index messages_project_idx on messages (project_id);
create index ks_project_idx on ks_reports (project_id);
create index days_employee_idx on day_logs (employee_id, date);
create index orders_project_idx on orders (project_id);

insert into storage.buckets (id, name, public, file_size_limit)
values ('plads', 'plads', true, 52428800)
on conflict (id) do update set public = true;

do $$
declare t text;
begin
  foreach t in array array[
    'employees','projects','assignments','todos','messages','ks_reports','day_logs',
    'tfs','slips','offers','ents','issues','plan_blocks','notices','needs','orders','receipts',
    'field_items','threads','packs','suppliers','serials','files','push_subs'
  ]
  loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists zenko_all on %I', t);
    execute format('create policy zenko_all on %I for all using (true) with check (true)', t);
    execute format('grant all on table %I to anon, authenticated, service_role', t);
  end loop;
end $$;

grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;

drop policy if exists plads_select on storage.objects;
drop policy if exists plads_insert on storage.objects;
drop policy if exists plads_update on storage.objects;
drop policy if exists plads_delete on storage.objects;
create policy plads_select on storage.objects for select using (bucket_id = 'plads');
create policy plads_insert on storage.objects for insert with check (bucket_id = 'plads');
create policy plads_update on storage.objects for update using (bucket_id = 'plads');
create policy plads_delete on storage.objects for delete using (bucket_id = 'plads');

notify pgrst, 'reload schema';

-- Seed (kun admins, ingen sager)
insert into employees (id, name, role, language, pin, initials, payroll_no) values
  ('emp-ole', 'Ole', 'mester', 'da', '1307', 'OL', null),
  ('emp-emilia', 'Emilia', 'mester', 'da', '2580', 'EM', null)
on conflict (id) do update set name = excluded.name, role = excluded.role, language = excluded.language, pin = excluded.pin, initials = excluded.initials, payroll_no = excluded.payroll_no;
