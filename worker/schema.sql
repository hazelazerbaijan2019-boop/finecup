create table if not exists cards (
  id text primary key,
  name text not null,
  tel text not null unique,
  stamps integer not null default 0,
  rewards integer not null default 0,
  redeemed integer not null default 0,
  total integer not null default 0,
  created_at text not null,
  updated_at text not null
);
create table if not exists events (
  id integer primary key autoincrement,
  card_id text not null,
  kind text not null,
  n integer not null default 1,
  at text not null
);
create index if not exists events_card on events(card_id, at);
create index if not exists events_at on events(at);
create table if not exists pin_fail (
  ip text primary key,
  n integer not null,
  until integer not null
);
