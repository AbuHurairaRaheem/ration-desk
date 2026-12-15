-- Ration Desk (Level 2) - Neon Postgres schema
-- Run this in the Neon SQL Editor (per PDF Part 10).

create table if not exists families (
  cnic text primary key,
  name text not null,
  phone text not null,
  area text not null,
  members integer not null,
  income integer not null,
  status text not null check (status in ('eligible', 'review', 'not_eligible')),
  created_at timestamptz not null default now()
);

create table if not exists stock (
  item text primary key check (item in ('flour','rice','sugar','oil','daal')),
  quantity integer not null default 0 check (quantity >= 0)
);

insert into stock (item, quantity) values
  ('flour', 0), ('rice', 0), ('sugar', 0), ('oil', 0), ('daal', 0)
on conflict (item) do nothing;

create table if not exists distributions (
  id bigserial primary key,
  cnic text not null references families(cnic),
  date date not null,
  month text not null,
  slip text not null unique,
  package_size text not null check (package_size in ('Small','Large')),
  flour integer not null,
  rice integer not null,
  sugar integer not null,
  oil integer not null,
  daal integer not null,
  created_at timestamptz not null default now()
);

create unique index if not exists distributions_cnic_month_idx on distributions (cnic, month);

create table if not exists slip_counter (
  id integer primary key default 1 check (id = 1),
  next_slip integer not null default 1
);

insert into slip_counter (id, next_slip) values (1, 1)
on conflict (id) do nothing;
