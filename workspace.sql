-- Önce schema.sql çalıştırılmalıdır. Bu dosya mevcut verileri silmeden yeni ders alanlarını ekler.
begin;
create table if not exists public.kampus_yayinlar(
 id uuid primary key default gen_random_uuid(),
 course uuid not null references public.dersler(id) on delete cascade,
 owner uuid not null references public.kullanicilar(id),
 type text not null check(type in ('announcement','message','material','quiz','meeting')),
 week int not null check(week between 0 and 14),
 title text not null default '',
 body text not null default '',
 payload jsonb not null default '{}'::jsonb check(jsonb_typeof(payload)='object'),
 created timestamptz not null default now()
);
create index if not exists kampus_yayin_ders_idx on public.kampus_yayinlar(course,type,week);
create table if not exists web203.kampus_quiz_anahtar(
 quiz uuid primary key references public.kampus_yayinlar(id) on delete cascade,
 answers int[] not null
);
alter table web203.kampus_quiz_anahtar enable row level security;
revoke all on web203.kampus_quiz_anahtar from public,anon,authenticated;
create table if not exists public.kampus_quiz_sonuclari(
 quiz uuid references public.kampus_yayinlar(id) on delete cascade,
 student uuid references public.kullanicilar(id) on delete cascade,
 score int not null check(score between 0 and 100),
 created timestamptz not null default now(),
 primary key(quiz,student)
);
create table if not exists public.kampus_katilim(
 id uuid primary key default gen_random_uuid(),
 meeting uuid not null references public.kampus_yayinlar(id) on delete cascade,
 student uuid not null references public.kullanicilar(id) on delete cascade,
 entered timestamptz not null default now(),
 exited timestamptz check(exited is null or exited>=entered)
);
create unique index if not exists kampus_katilim_acik_idx on public.kampus_katilim(meeting,student) where exited is null;
alter table public.kampus_yayinlar enable row level security;
alter table public.kampus_quiz_sonuclari enable row level security;
alter table public.kampus_katilim enable row level security;
revoke all on public.kampus_yayinlar,public.kampus_quiz_sonuclari,public.kampus_katilim from public,anon,authenticated;
grant select on public.kampus_yayinlar,public.kampus_quiz_sonuclari,public.kampus_katilim to authenticated;
grant insert(id,course,owner,type,week,title,body,payload,created) on public.kampus_yayinlar to authenticated;
grant insert(id,meeting,student,entered,exited),update(exited) on public.kampus_katilim to authenticated;

drop policy if exists kampus_yayin_okuma on public.kampus_yayinlar;
create policy kampus_yayin_okuma on public.kampus_yayinlar for select to authenticated using(
 web203.ben()='yonetici' or web203.veriyorum(course) or web203.kayitliyim(course)
);
drop policy if exists kampus_yayin_ekleme on public.kampus_yayinlar;
create policy kampus_yayin_ekleme on public.kampus_yayinlar for insert to authenticated with check(
 owner=auth.uid() and (
 (type='message' and (web203.kayitliyim(course) or web203.veriyorum(course)) and trim(body)<>'')
 or
 (web203.veriyorum(course) and (
 (type='announcement' and trim(title)<>'' and trim(body)<>'')
 or (type='meeting' and trim(title)<>'' and payload ? 'start' and coalesce(payload->>'url','') ~ '^(https://[^[:space:]]+)?$')
 or (type='material' and trim(title)<>'' and payload->>'path' like course::text||'/'||auth.uid()::text||'/%')
 ))
 )
);
drop policy if exists kampus_sonuc_okuma on public.kampus_quiz_sonuclari;
create policy kampus_sonuc_okuma on public.kampus_quiz_sonuclari for select to authenticated using(
 student=auth.uid() or web203.ben()='yonetici' or exists(select 1 from public.kampus_yayinlar y where y.id=quiz and web203.veriyorum(y.course))
);
drop policy if exists kampus_katilim_okuma on public.kampus_katilim;
create policy kampus_katilim_okuma on public.kampus_katilim for select to authenticated using(
 student=auth.uid() or web203.ben()='yonetici' or exists(select 1 from public.kampus_yayinlar y where y.id=meeting and web203.veriyorum(y.course))
);
drop policy if exists kampus_katilim_giris on public.kampus_katilim;
create policy kampus_katilim_giris on public.kampus_katilim for insert to authenticated with check(
 student=auth.uid() and exited is null and exists(select 1 from public.kampus_yayinlar y where y.id=meeting and y.type='meeting' and web203.kayitliyim(y.course))
);
drop policy if exists kampus_katilim_cikis on public.kampus_katilim;
create policy kampus_katilim_cikis on public.kampus_katilim for update to authenticated using(student=auth.uid() and exited is null) with check(student=auth.uid() and exited is not null);
create or replace function web203.kampus_katilim_zaman() returns trigger language plpgsql set search_path='' as $$
begin
 if tg_op='INSERT' then new.entered=now(); new.exited=null;
 else new.exited=greatest(now(),old.entered); end if;
 return new;
end $$;
drop trigger if exists kampus_katilim_zaman on public.kampus_katilim;
create trigger kampus_katilim_zaman before insert or update on public.kampus_katilim for each row execute function web203.kampus_katilim_zaman();

-- Quiz cevap anahtarı özel şemada saklanır; puan sunucuda hesaplanır.
create or replace function public.kampus_quiz_yayinla(p_course uuid,p_week int,p_title text,p_questions jsonb,p_answers int[]) returns uuid language plpgsql security definer set search_path='' as $$
declare qid uuid; q jsonb; n int; i int:=0;
begin
 if not coalesce(web203.veriyorum(p_course),false) then raise exception 'Ders yetkisi yok'; end if;
 if p_title is null or trim(p_title)='' or p_week is null or p_week not between 1 and 14 or coalesce(jsonb_typeof(p_questions),'')<>'array' then raise exception 'Geçersiz quiz'; end if;
 n:=jsonb_array_length(p_questions);
 if n not between 1 and 20 or coalesce(cardinality(p_answers),0)<>n then raise exception 'Soru ve cevap sayısı uyuşmuyor'; end if;
 for q in select value from jsonb_array_elements(p_questions) loop
  i:=i+1;
  if coalesce(trim(q->>'text'),'')='' or coalesce(jsonb_typeof(q->'options'),'')<>'array' then raise exception 'Geçersiz soru'; end if;
  if jsonb_array_length(q->'options')<>3 or p_answers[i] is null or p_answers[i] not between 0 and 2 or exists(select 1 from jsonb_array_elements(q->'options') a where jsonb_typeof(a)<>'string' or trim(a#>>'{}')='') then raise exception 'Geçersiz seçenek'; end if;
 end loop;
 insert into public.kampus_yayinlar(course,owner,type,week,title,body,payload)
 values(p_course,auth.uid(),'quiz',p_week,p_title,'Haftalık quiz',jsonb_build_object('questions',p_questions)) returning id into qid;
 insert into web203.kampus_quiz_anahtar(quiz,answers) values(qid,p_answers);
 return qid;
end $$;
revoke all on function public.kampus_quiz_yayinla(uuid,int,text,jsonb,int[]) from public,anon;
grant execute on function public.kampus_quiz_yayinla(uuid,int,text,jsonb,int[]) to authenticated;

create or replace function public.kampus_quiz_teslim(p_quiz uuid,p_answers int[]) returns integer language plpgsql security definer set search_path='' as $$
declare cid uuid; keys int[]; n int; correct int; grade int;
begin
 select course into cid from public.kampus_yayinlar where id=p_quiz and type='quiz';
 if cid is null or not coalesce(web203.kayitliyim(cid),false) then raise exception 'Quiz yetkisi yok'; end if;
 select answers into keys from web203.kampus_quiz_anahtar where quiz=p_quiz;
 n:=cardinality(keys);
 if n is null or n=0 or coalesce(cardinality(p_answers),0)<>n or exists(select 1 from unnest(p_answers) a where a is null or a not between 0 and 2) then raise exception 'Geçersiz cevaplar'; end if;
 select count(*)::int into correct from generate_series(1,n) i where keys[i]=p_answers[i];
 grade:=round(100.0*correct/n);
 insert into public.kampus_quiz_sonuclari(quiz,student,score) values(p_quiz,auth.uid(),grade);
 return grade;
end $$;
revoke all on function public.kampus_quiz_teslim(uuid,int[]) from public,anon;
grant execute on function public.kampus_quiz_teslim(uuid,int[]) to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('kampus-materyal','kampus-materyal',false,20971520,array['application/octet-stream'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists kampus_materyal_yukle on storage.objects;
create policy kampus_materyal_yukle on storage.objects for insert to authenticated with check(
 bucket_id='kampus-materyal' and (storage.foldername(name))[2]=auth.uid()::text and exists(select 1 from public.dersler d where d.id::text=(storage.foldername(name))[1] and web203.veriyorum(d.id))
);
drop policy if exists kampus_materyal_oku on storage.objects;
create policy kampus_materyal_oku on storage.objects for select to authenticated using(
 bucket_id='kampus-materyal' and exists(select 1 from public.kampus_yayinlar y where y.type='material' and y.payload->>'path'=name)
);
drop policy if exists kampus_materyal_temizle on storage.objects;
create policy kampus_materyal_temizle on storage.objects for delete to authenticated using(
 bucket_id='kampus-materyal' and (storage.foldername(name))[2]=auth.uid()::text and exists(select 1 from public.dersler d where d.id::text=(storage.foldername(name))[1] and web203.veriyorum(d.id)) and not exists(select 1 from public.kampus_yayinlar y where y.payload->>'path'=name)
);
notify pgrst, 'reload schema';
commit;

