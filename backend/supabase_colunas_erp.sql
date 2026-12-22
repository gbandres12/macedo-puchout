-- Rode uma vez no SQL Editor do Supabase antes de usar SQL_DESTINO=supabase.
alter table produtos_macedo
    add column if not exists stock numeric,
    add column if not exists category text,
    add column if not exists gtin text,
    add column if not exists ncm text;
