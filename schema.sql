begin;
create schema web203;
create table public.kullanicilar(
 id uuid primary key references auth.users on delete cascade,
 ad text not null check(trim(ad)<>''),
 soyad text not null check(trim(soyad)<>''),
 rol text not null default 'ogrenci' check(rol in ('ogrenci','ogretmen','yonetici'))
);
create function web203.profil() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.kullanicilar(id,ad,soyad) values(new.id,trim(new.raw_user_meta_data->>'ad'),trim(new.raw_user_meta_data->>'soyad'));
 return new;
end $$;
create trigger profil after insert on auth.users for each row execute function web203.profil();
create table public.dersler(
 id uuid primary key default gen_random_uuid(),
 ad text not null check(trim(ad)<>''), aciklama text not null default '',
 ogretmen uuid not null references public.kullanicilar
);
create table public.kayitlar(
 ders uuid references public.dersler, ogrenci uuid references public.kullanicilar,
 primary key(ders,ogrenci)
);
create table public.odevler(
 id uuid primary key default gen_random_uuid(), ders uuid not null references public.dersler,
 baslik text not null check(trim(baslik)<>''), aciklama text not null, son timestamptz not null check(isfinite(son))
);
create table public.teslimler(
 id uuid primary key default gen_random_uuid(), odev uuid not null references public.odevler,
 ogrenci uuid not null references public.kullanicilar,
 teslim_eden text not null, metin text not null check(trim(metin)<>''), tarih timestamptz not null default now(),
 dosya text unique, puan integer check(puan between 0 and 100),
 unique(odev,ogrenci),
 check(dosya is null or dosya=ogrenci::text||'/'||odev::text||'/ek.pdf')
);
create function web203.ilk_puan() returns trigger language plpgsql as $$
begin
 select ad || ' ' || soyad into new.teslim_eden from public.kullanicilar where id=new.ogrenci;
 if new.puan is not null then raise exception 'İlk puan boş olmalıdır'; end if;
 return new;
end $$;
create trigger ilk_puan before insert on public.teslimler for each row execute function web203.ilk_puan();

-- Özel şemadaki yardımcılar döngüsel RLS sorgularını önler.
create function web203.rolu(k uuid) returns text language sql stable security definer set search_path='' as $$
 select rol from public.kullanicilar where id=k
$$;
create function web203.ben() returns text language sql stable security definer set search_path='' as $$
 select web203.rolu(auth.uid())
$$;
create function web203.veriyorum(d uuid) returns boolean language sql stable security definer set search_path='' as $$
 select web203.ben()='ogretmen' and exists(select from public.dersler where id=d and ogretmen=auth.uid())
$$;
create function web203.ogrencim(k uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from public.kayitlar where ogrenci=k and web203.veriyorum(ders))
$$;
create function web203.teslim_ettim(o uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from public.teslimler where odev=o and ogrenci=auth.uid())
$$;
create function web203.odevim(o uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from public.odevler where id=o and web203.veriyorum(ders))
$$;
create function web203.kayitliyim(d uuid) returns boolean language sql stable security definer set search_path='' as $$
 select web203.ben()='ogrenci' and exists(select from public.kayitlar where ders=d and ogrenci=auth.uid())
$$;
revoke all on all functions in schema web203 from public, anon;
grant usage on schema web203 to authenticated;
grant execute on all functions in schema web203 to authenticated;

alter table public.kullanicilar enable row level security;
revoke all on public.kullanicilar from public,anon,authenticated;
grant select on public.kullanicilar to authenticated;
alter table public.dersler enable row level security;
revoke all on public.dersler from public,anon,authenticated;
grant select on public.dersler to authenticated;
alter table public.kayitlar enable row level security;
revoke all on public.kayitlar from public,anon,authenticated;
grant select on public.kayitlar to authenticated;
alter table public.odevler enable row level security;
revoke all on public.odevler from public,anon,authenticated;
grant select on public.odevler to authenticated;
alter table public.teslimler enable row level security;
revoke all on public.teslimler from public,anon,authenticated;
grant select on public.teslimler to authenticated;
grant update(rol) on public.kullanicilar to authenticated;
grant insert(ad,aciklama,ogretmen),update(ad,aciklama,ogretmen) on public.dersler to authenticated;
grant insert,delete on public.kayitlar to authenticated;
grant insert(ders,baslik,aciklama,son) on public.odevler to authenticated;
grant insert(odev,ogrenci,metin,dosya),update(puan) on public.teslimler to authenticated;

create policy profil on public.kullanicilar for select to authenticated using
(id=auth.uid() or rol='ogretmen' or web203.ben()='yonetici' or (rol='ogrenci' and web203.ogrencim(id)));
create policy roller on public.kullanicilar for update to authenticated using(web203.ben()='yonetici') with check(web203.ben()='yonetici');
create policy katalog on public.dersler for select to authenticated using(true);
create policy ac on public.dersler for insert to authenticated with check
(web203.rolu(ogretmen)='ogretmen' and (ogretmen=auth.uid() or web203.ben()='yonetici'));
create policy duzenle on public.dersler for update to authenticated using
(web203.veriyorum(id) or web203.ben()='yonetici') with check
(web203.rolu(ogretmen)='ogretmen' and (ogretmen=auth.uid() or web203.ben()='yonetici'));
create function web203.ders_kontrol() returns trigger language plpgsql as $$
begin
 if web203.ben()='yonetici' and (new.ad,new.aciklama) is distinct from (old.ad,old.aciklama)
 then raise exception 'Yönetici yalnızca öğretmen atayabilir'; end if;
 return new;
end $$;
create trigger ders_kontrol before update on public.dersler for each row execute function web203.ders_kontrol();
create policy liste on public.kayitlar for select to authenticated using
(web203.ben()='yonetici' or web203.veriyorum(ders) or (web203.ben()='ogrenci' and ogrenci=auth.uid()));
create policy katil on public.kayitlar for insert to authenticated with check
(web203.rolu(ogrenci)='ogrenci' and (ogrenci=auth.uid() or web203.ben()='yonetici'));
create policy cikar on public.kayitlar for delete to authenticated using(web203.ben()='yonetici');
create policy oku on public.odevler for select to authenticated using
(web203.ben()='yonetici' or web203.veriyorum(ders) or web203.kayitliyim(ders) or (web203.ben()='ogrenci' and web203.teslim_ettim(id)));
create policy ekle on public.odevler for insert to authenticated with check(web203.veriyorum(ders));
create policy gor on public.teslimler for select to authenticated using
(web203.ben()='yonetici' or web203.odevim(odev) or (web203.ben()='ogrenci' and ogrenci=auth.uid()));
create policy gonder on public.teslimler for insert to authenticated with check
(ogrenci=auth.uid() and puan is null and exists(select from public.odevler o where o.id=odev and web203.kayitliyim(o.ders)));
create policy puanla on public.teslimler for update to authenticated using(web203.odevim(odev)) with check(web203.odevim(odev));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('web203','web203',false,10485760,array['application/pdf']);
create policy ek_yukle on storage.objects for insert to authenticated with check
(bucket_id='web203' and web203.ben()='ogrenci' and exists(select from public.teslimler t where t.dosya=storage.objects.name and t.ogrenci=auth.uid()));
create policy ek_oku on storage.objects for select to authenticated using
(bucket_id='web203' and exists(select from public.teslimler t where t.dosya=storage.objects.name));
commit;

