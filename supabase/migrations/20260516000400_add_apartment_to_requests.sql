alter table public.sikayetler
  add column if not exists daire text;

alter table public.arizalar
  add column if not exists daire text;

alter table public.talepler
  add column if not exists daire text;

create index if not exists sikayetler_daire_durum_idx
  on public.sikayetler (daire, durum);

create index if not exists arizalar_daire_durum_idx
  on public.arizalar (daire, durum);

create index if not exists talepler_daire_durum_idx
  on public.talepler (daire, durum);
