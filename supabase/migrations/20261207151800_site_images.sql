begin;

create table if not exists public.site_images (
  key text primary key check (key in (
    'header-logo',
    'home-logo',
    'footer-logo',
    'home-casting',
    'about-portrait'
  )),
  image_url text not null check (char_length(btrim(image_url)) between 1 and 2048),
  alt_text text not null check (char_length(btrim(alt_text)) between 1 and 200),
  storage_path text unique,
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists site_images_set_updated_at on public.site_images;
create trigger site_images_set_updated_at
before update on public.site_images
for each row execute function public.set_updated_at();

alter table public.site_images enable row level security;

drop policy if exists "Anyone can read site images" on public.site_images;
create policy "Anyone can read site images"
on public.site_images
for select
to anon, authenticated
using (true);

drop policy if exists "Admins can manage site images" on public.site_images;
create policy "Admins can manage site images"
on public.site_images
for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

revoke all on public.site_images from anon, authenticated;
grant select on public.site_images to anon, authenticated;
grant insert, update, delete on public.site_images to authenticated;

notify pgrst, 'reload schema';

commit;
