-- Yalnızca boş Supabase test projesinde schema.sql sonrasında çalıştırın.
-- Bu örnek hesaplarda giriş bilgisi yoktur.
begin;
do $$
begin
if exists(select from auth.users) then
 raise exception 'Örnek veriler yalnızca boş bir test projesine yüklenebilir.';
end if;
end $$;
insert into auth.users(id,raw_user_meta_data) values('20300000-0000-4000-8000-000000000001',jsonb_build_object('ad','Deniz','soyad','Aydın'));
update public.kullanicilar set rol='ogrenci' where id='20300000-0000-4000-8000-000000000001';
insert into auth.users(id,raw_user_meta_data) values('20300000-0000-4000-8000-000000000002',jsonb_build_object('ad','Ece','soyad','Kaya'));
update public.kullanicilar set rol='ogretmen' where id='20300000-0000-4000-8000-000000000002';
insert into auth.users(id,raw_user_meta_data) values('20300000-0000-4000-8000-000000000003',jsonb_build_object('ad','Can','soyad','Ak'));
update public.kullanicilar set rol='yonetici' where id='20300000-0000-4000-8000-000000000003';
insert into auth.users(id,raw_user_meta_data) values('20300000-0000-4000-8000-000000000004',jsonb_build_object('ad','Ali','soyad','Yılmaz'));
update public.kullanicilar set rol='ogretmen' where id='20300000-0000-4000-8000-000000000004';
insert into auth.users(id,raw_user_meta_data) values('20300000-0000-4000-8000-000000000005',jsonb_build_object('ad','Bora','soyad','Demir'));
update public.kullanicilar set rol='ogrenci' where id='20300000-0000-4000-8000-000000000005';
insert into auth.users(id,raw_user_meta_data) values('20300000-0000-4000-8000-000000000006',jsonb_build_object('ad','Ceren','soyad','Eren'));
update public.kullanicilar set rol='ogrenci' where id='20300000-0000-4000-8000-000000000006';
insert into auth.users(id,raw_user_meta_data) values('20300000-0000-4000-8000-000000000007',jsonb_build_object('ad','Elif','soyad','Aras'));
update public.kullanicilar set rol='ogrenci' where id='20300000-0000-4000-8000-000000000007';
insert into public.dersler(id,ad,aciklama,ogretmen) values('20300000-0000-4000-8000-000000000008','Veritabanı Yönetimi','SQL ve ilişkisel veri modelleme','20300000-0000-4000-8000-000000000002');
insert into public.dersler(id,ad,aciklama,ogretmen) values('20300000-0000-4000-8000-000000000009','Arayüz Tasarımı','Figma ile etkileşimli prototipler','20300000-0000-4000-8000-000000000004');
insert into public.dersler(id,ad,aciklama,ogretmen) values('20300000-0000-4000-8000-000000000010','Web Programlama','JavaScript ile web uygulamaları','20300000-0000-4000-8000-000000000002');
insert into public.kayitlar(ders,ogrenci) values('20300000-0000-4000-8000-000000000008','20300000-0000-4000-8000-000000000001');
insert into public.kayitlar(ders,ogrenci) values('20300000-0000-4000-8000-000000000010','20300000-0000-4000-8000-000000000001');
insert into public.kayitlar(ders,ogrenci) values('20300000-0000-4000-8000-000000000008','20300000-0000-4000-8000-000000000005');
insert into public.kayitlar(ders,ogrenci) values('20300000-0000-4000-8000-000000000009','20300000-0000-4000-8000-000000000005');
insert into public.kayitlar(ders,ogrenci) values('20300000-0000-4000-8000-000000000008','20300000-0000-4000-8000-000000000006');
insert into public.kayitlar(ders,ogrenci) values('20300000-0000-4000-8000-000000000010','20300000-0000-4000-8000-000000000006');
insert into public.kayitlar(ders,ogrenci) values('20300000-0000-4000-8000-000000000009','20300000-0000-4000-8000-000000000007');
insert into public.kayitlar(ders,ogrenci) values('20300000-0000-4000-8000-000000000010','20300000-0000-4000-8000-000000000007');
insert into public.odevler(id,ders,baslik,aciklama,son) values('20300000-0000-4000-8000-000000000011','20300000-0000-4000-8000-000000000008','Kütüphane veri modeli','Kitap, üye ve ödünç tablolarını içeren bir ER diyagramı hazırla.',now()+interval '5 days');
insert into public.odevler(id,ders,baslik,aciklama,son) values('20300000-0000-4000-8000-000000000012','20300000-0000-4000-8000-000000000008','SQL ile raporlama','Her dersin öğrenci sayısını hesaplayan bir sorgu yaz.',now()+interval '-3 days');
insert into public.odevler(id,ders,baslik,aciklama,son) values('20300000-0000-4000-8000-000000000013','20300000-0000-4000-8000-000000000009','Mobil giriş ekranı','Figma’da giriş ekranını ve hata durumunu tasarla.',now()+interval '2 days');
insert into public.odevler(id,ders,baslik,aciklama,son) values('20300000-0000-4000-8000-000000000014','20300000-0000-4000-8000-000000000009','Renk paleti','Ana renkleri ve kontrast tercihlerini açıkla.',now()+interval '-2 days');
insert into public.odevler(id,ders,baslik,aciklama,son) values('20300000-0000-4000-8000-000000000015','20300000-0000-4000-8000-000000000010','Form doğrulama','E-posta ve parola alanlarının doğrulamasını yap.',now()+interval '1 days');
insert into public.odevler(id,ders,baslik,aciklama,son) values('20300000-0000-4000-8000-000000000016','20300000-0000-4000-8000-000000000010','Duyarlı menü','Mobil menüyü klavyeyle kullanılabilir hâle getir.',now()+interval '7 days');
insert into public.teslimler(id,odev,ogrenci,metin,tarih) values('20300000-0000-4000-8000-000000000017','20300000-0000-4000-8000-000000000012','20300000-0000-4000-8000-000000000001','SELECT d.id, count(k.ogrenci) FROM dersler d LEFT JOIN kayitlar k ON k.ders=d.id GROUP BY d.id;',now()+interval '-4 days');
update public.teslimler set puan=95 where id='20300000-0000-4000-8000-000000000017';
insert into public.teslimler(id,odev,ogrenci,metin,tarih) values('20300000-0000-4000-8000-000000000018','20300000-0000-4000-8000-000000000015','20300000-0000-4000-8000-000000000001','E-posta için type=email, parola için minlength ve required kullandım.',now()+interval '-1 days');
insert into public.teslimler(id,odev,ogrenci,metin,tarih) values('20300000-0000-4000-8000-000000000019','20300000-0000-4000-8000-000000000012','20300000-0000-4000-8000-000000000006','SELECT ders, count(*) FROM kayitlar GROUP BY ders;',now()+interval '-2 days');
update public.teslimler set puan=80 where id='20300000-0000-4000-8000-000000000019';
insert into public.teslimler(id,odev,ogrenci,metin,tarih) values('20300000-0000-4000-8000-000000000020','20300000-0000-4000-8000-000000000011','20300000-0000-4000-8000-000000000005','Ödünç tablosunu kitap ve üye tablolarına iki yabancı anahtarla bağladım.',now()+interval '-1 days');
insert into public.teslimler(id,odev,ogrenci,metin,tarih) values('20300000-0000-4000-8000-000000000021','20300000-0000-4000-8000-000000000014','20300000-0000-4000-8000-000000000007','Beyaz zemin üzerinde koyu lacivert metin tercih ettim.',now()+interval '-3 days');
update public.teslimler set puan=90 where id='20300000-0000-4000-8000-000000000021';
commit;
