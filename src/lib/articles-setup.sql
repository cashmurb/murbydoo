alter table public.articles add column if not exists body text;
alter table public.articles add column if not exists slug text;
alter table public.articles add column if not exists status text not null default 'published';
alter table public.articles add column if not exists published_at timestamptz;
alter table public.articles add column if not exists updated_at timestamptz not null default now();

alter table public.articles drop constraint if exists articles_status_check;
alter table public.articles add constraint articles_status_check
  check (status in ('draft', 'published'));

create unique index if not exists articles_slug_key on public.articles (slug)
  where slug is not null;

update public.articles
  set published_at = coalesce(published_at, now()),
      status = coalesce(status, 'published')
  where published_at is null;

create or replace function public.articles_touch()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists articles_touch on public.articles;
create trigger articles_touch
  before update on public.articles
  for each row execute function public.articles_touch();

alter table public.articles enable row level security;

drop policy if exists "articles are public" on public.articles;
drop policy if exists "published articles are public" on public.articles;
create policy "published articles are public" on public.articles
  for select using (status = 'published');

drop policy if exists "the owner reads everything" on public.articles;
create policy "the owner reads everything" on public.articles
  for select to authenticated using (true);

drop policy if exists "the owner writes articles" on public.articles;
create policy "the owner writes articles" on public.articles
  for insert to authenticated with check (true);

drop policy if exists "the owner edits articles" on public.articles;
create policy "the owner edits articles" on public.articles
  for update to authenticated using (true) with check (true);

drop policy if exists "the owner deletes articles" on public.articles;
create policy "the owner deletes articles" on public.articles
  for delete to authenticated using (true);

notify pgrst, 'reload schema';
