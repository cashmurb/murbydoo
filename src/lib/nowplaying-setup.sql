-- Now playing
create table if not exists public.now_playing (
  id          int primary key default 1,
  title       text,
  artist      text,
  kind        text not null default 'embed',
  source_url  text,
  cover_url   text,
  updated_at  timestamptz not null default now(),
  constraint now_playing_single_row check (id = 1),
  constraint now_playing_kind_check check (kind in ('upload', 'embed'))
);

insert into public.now_playing (id) values (1) on conflict (id) do nothing;

create or replace function public.now_playing_touch()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists now_playing_touch on public.now_playing;
create trigger now_playing_touch
  before update on public.now_playing
  for each row execute function public.now_playing_touch();

alter table public.now_playing enable row level security;

drop policy if exists "now playing is public" on public.now_playing;
create policy "now playing is public" on public.now_playing
  for select using (true);

drop policy if exists "the owner sets now playing" on public.now_playing;
create policy "the owner sets now playing" on public.now_playing
  for update to authenticated using (true) with check (true);

notify pgrst, 'reload schema';
