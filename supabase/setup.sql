-- Safe to rerun: preserves existing posts and admins; inserts only missing seed records.
begin;

do $$
begin
  if not exists (
    select 1
    from auth.users
    where lower(email) = lower('happylifecd27@gmail.com')
  ) then
    raise exception 'Create happylifecd27@gmail.com in Supabase Auth before running this setup script.';
  end if;
end;
$$;

do $$
begin
  if to_regclass('public.posts') is not null then
    execute 'drop policy if exists "Anyone can read published posts" on public.posts';
    execute 'drop policy if exists "Admins can manage posts" on public.posts';
  end if;
  if to_regclass('public.admin_users') is not null then
    execute 'drop policy if exists "Users can read their own admin role" on public.admin_users';
  end if;
  if to_regclass('public.gallery_items') is not null then
    execute 'drop policy if exists "Anyone can read published gallery items" on public.gallery_items';
    execute 'drop policy if exists "Admins can manage gallery items" on public.gallery_items';
  end if;
  if to_regclass('public.site_images') is not null then
    execute 'drop policy if exists "Anyone can read site images" on public.site_images';
    execute 'drop policy if exists "Admins can manage site images" on public.site_images';
  end if;
  if to_regclass('public.contact_submissions') is not null then
    execute 'drop policy if exists "Anyone can submit contact messages" on public.contact_submissions';
    execute 'drop policy if exists "Admins can read contact submissions" on public.contact_submissions';
  end if;
end;
$$;

drop policy if exists "Anyone can view Autumn media" on storage.objects;
drop policy if exists "Admins can upload Autumn media" on storage.objects;
drop policy if exists "Admins can update Autumn media" on storage.objects;
drop policy if exists "Admins can delete Autumn media" on storage.objects;

create table if not exists public.posts (
  id text primary key default gen_random_uuid()::text,
  title text not null check (char_length(btrim(title)) between 1 and 160),
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  excerpt text not null check (char_length(btrim(excerpt)) between 1 and 320),
  content text not null
    check (char_length(btrim(content)) between 1 and 100000),
  category text not null check (char_length(btrim(category)) between 1 and 50),
  author text not null check (char_length(btrim(author)) between 1 and 80),
  published_at date not null default current_date,
  image_url text not null check (char_length(btrim(image_url)) > 0),
  image_alt text not null check (char_length(btrim(image_alt)) between 1 and 200),
  featured boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.gallery_items (
  id text primary key default gen_random_uuid()::text,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  alt_text text not null check (char_length(btrim(alt_text)) between 1 and 200),
  caption text not null default '' check (char_length(caption) <= 300),
  media_type text not null check (media_type in ('image', 'video')),
  media_url text not null check (char_length(btrim(media_url)) between 1 and 2048),
  storage_path text unique,
  position integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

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

create table if not exists public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  first_name text not null check (char_length(btrim(first_name)) between 1 and 80),
  last_name text not null check (char_length(btrim(last_name)) between 1 and 80),
  email text not null check (char_length(btrim(email)) between 3 and 254),
  message text not null check (char_length(btrim(message)) between 10 and 3000),
  created_at timestamptz not null default now()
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

drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at
before update on public.posts
for each row execute function public.set_updated_at();

drop trigger if exists gallery_items_set_updated_at on public.gallery_items;
create trigger gallery_items_set_updated_at
before update on public.gallery_items
for each row execute function public.set_updated_at();

drop trigger if exists site_images_set_updated_at on public.site_images;
create trigger site_images_set_updated_at
before update on public.site_images
for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

alter table public.posts enable row level security;
alter table public.admin_users enable row level security;
alter table public.gallery_items enable row level security;
alter table public.site_images enable row level security;
alter table public.contact_submissions enable row level security;

create policy "Anyone can read published posts"
on public.posts
for select
to anon, authenticated
using (published or (select public.is_admin()));

create policy "Admins can manage posts"
on public.posts
for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "Users can read their own admin role"
on public.admin_users
for select
to authenticated
using (user_id = (select auth.uid()));

create policy "Anyone can read published gallery items"
on public.gallery_items
for select
to anon, authenticated
using (published or (select public.is_admin()));

create policy "Admins can manage gallery items"
on public.gallery_items
for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "Anyone can read site images"
on public.site_images
for select
to anon, authenticated
using (true);

create policy "Admins can manage site images"
on public.site_images
for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "Anyone can submit contact messages"
on public.contact_submissions
for insert
to anon, authenticated
with check (true);

create policy "Admins can read contact submissions"
on public.contact_submissions
for select
to authenticated
using ((select public.is_admin()));

revoke all on public.posts from anon, authenticated;
grant select on public.posts to anon, authenticated;
grant insert, update, delete on public.posts to authenticated;

revoke all on public.gallery_items from anon, authenticated;
grant select on public.gallery_items to anon, authenticated;
grant insert, update, delete on public.gallery_items to authenticated;
revoke all on public.site_images from anon, authenticated;
grant select on public.site_images to anon, authenticated;
grant insert, update, delete on public.site_images to authenticated;
revoke all on public.contact_submissions from anon, authenticated;
grant insert on public.contact_submissions to anon, authenticated;
grant select on public.contact_submissions to authenticated;

revoke all on public.admin_users from anon, authenticated;
grant select on public.admin_users to authenticated;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'autumn-media',
  'autumn-media',
  true,
  104857600,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm']
)
on conflict (id) do update
set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Anyone can view Autumn media"
on storage.objects
for select
to public
using (bucket_id = 'autumn-media');

create policy "Admins can upload Autumn media"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'autumn-media'
  and (select public.is_admin())
);

create policy "Admins can update Autumn media"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'autumn-media'
  and (select public.is_admin())
)
with check (
  bucket_id = 'autumn-media'
  and (select public.is_admin())
);

create policy "Admins can delete Autumn media"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'autumn-media'
  and (select public.is_admin())
);

insert into public.posts (
  id,
  title,
  slug,
  excerpt,
  content,
  category,
  author,
  published_at,
  image_url,
  image_alt,
  featured,
  published,
  updated_at
)
values
(
  'scene-francaise',
  'Cinema in chiaroscuro: a generation beyond labels',
  'cinema-en-clair-obscur',
  'A portrait of the performers reshaping their craft with instinct, singular elegance and new ways of telling the world stories.',
  'Some presences do not look for the light. They shift it. Some actors choose precision over effect, inner movement over a gesture learned by heart.

For them, cinema is not a destination but an open conversation: with a character, a director, and sometimes the silence between takes.

In Paris, in the light of late afternoon, we talk about acting as a space for freedom, the need to stay open, and what style reveals when there is no need to impress.

Perhaps elegance begins there: in the ability to inhabit uncertainty without disguising it.',
  'Film',
  'Editorial Team',
  '2026-10-13',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1800&q=88',
  'An editorial portrait in soft light',
  true,
  true,
  '2026-10-13T10:00:00Z'
),
(
  'art-intention',
  'The art of intention: dressing who you are',
  'art-de-l-intention',
  'A conversation about clothing as an intimate language, quiet creativity and the beauty of choices made with intention.',
  'Before the clothes, there is an intention. A mood, a memory, something not always easy to name but carried with us all the same.

In Paris, Cyril composes silhouettes that read like sentences. Nothing is entirely left to chance, and nothing feels forced. He talks about texture, patience and the quiet emotion of a piece that falls just right.

We speak about making and seeing, but also about what remains when a trend has passed. His answer is simple: time, craft and the freedom to begin again.',
  'Fashion',
  'Camille Durand',
  '2026-06-20',
  'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1400&q=85',
  'A contemporary silhouette on a Paris street',
  false,
  true,
  '2026-06-20T10:00:00Z'
),
(
  'lumiere-automne',
  'September light, and all it promises',
  'lumiere-de-septembre',
  'In Louise studio, vintage fabrics find a new life and colors shift with the seasons.',
  'Louise studio sits at the back of a courtyard, behind a door that creaks just enough to announce that you are stepping somewhere else.

On the long tables, fabrics wait. Some come from forgotten ateliers; others have spent years in a family wardrobe. Louise looks at them like landscapes, searching for a fold, a trace, the beginning of a shape.

As autumn approaches, the colors deepen. Nothing is spectacular. That is exactly what makes the place so precious.',
  'People',
  'Elise Martin',
  '2026-09-04',
  'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85',
  'A fashion portrait in warm tones',
  false,
  true,
  '2026-09-04T10:00:00Z'
),
(
  'objets-qui-restent',
  'The objects we keep close',
  'objets-que-l-on-garde',
  'A photographer reflects on the everyday objects that quietly come to tell the story of a life.',
  'On her desk: a notebook with a worn cover, a chipped glass and a photograph whose colors have almost disappeared.

Maya does not collect. She keeps. The distinction matters to her: every object holds a story of its own, and another that begins when someone notices it.

We photographed these small traces in the slow light of a Sunday. One thing became clear: the things that matter most are rarely the ones we planned to keep.',
  'Culture',
  'Editorial Team',
  '2026-05-14',
  'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1200&q=85',
  'A quiet interior filled with natural light',
  false,
  true,
  '2026-05-14T10:00:00Z'
)
on conflict do nothing;

insert into public.gallery_items (
  id,
  title,
  alt_text,
  caption,
  media_type,
  media_url,
  position,
  published
)
values
(
  'gallery-default-1',
  'In motion',
  'A fashion silhouette on a city street',
  'In motion',
  'image',
  'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1200&q=90',
  0,
  true
),
(
  'gallery-default-2',
  'Objects of note',
  'A still life inspired by beauty and fashion',
  'Objects of note',
  'image',
  'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=90',
  1,
  true
),
(
  'gallery-default-3',
  'Beyond the frame',
  'Contemporary architecture framed by trees',
  'Beyond the frame',
  'image',
  'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=90',
  2,
  true
),
(
  'gallery-default-4',
  'The printed page',
  'Magazines and carefully composed images',
  'The printed page',
  'image',
  'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=90',
  3,
  true
)
on conflict do nothing;

insert into public.admin_users (user_id)
select id
from auth.users
where lower(email) = lower('happylifecd27@gmail.com')
on conflict (user_id) do nothing;

notify pgrst, 'reload schema';

commit;
