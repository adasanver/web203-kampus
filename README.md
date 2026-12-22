# Kampüs • WEB 203
src/index.html dosyasını çift tıklayarak örnek ekranları açın. Önizleme bellekte çalışır, yenilenince sıfırlanır. Rol düğmeleri yalnızca bu modda görünür. node test.mjs ile örnek akışı sınayın.

## Canlı kurulum
1. Boş Supabase projesinin SQL Editor bölümünde schema.sql dosyasını bir kez çalıştırın. web203 şemasını API'ye açmayın. E-posta ve parola girişini etkin tutun.
2. .env.example dosyasını .env.local adıyla kopyalayın. Proje URL'sini ve sb_publishable_ anahtarını yazın. Gizli anahtar kullanmayın. Node 22+ ile node build.mjs çalıştırın. dist dizinini statik sunucuda açın. Vercel için aynı iki değişkeni proje ayarlarında girin. vercel.json derleme ve çıktı dizinini belirler.
3. Supabase Auth Site URL değerini canlı adres yapın. Uygulamadan hesap açın ve e-postayı doğrulayın. İlk yönetici için SQL Editor'da doğru adresle şu sorguyu çalıştırın.

    update public.kullanicilar set rol='yonetici' where id=(select id from auth.users where email='adres@example.com');

4. Yönetici panelinden diğer hesapları yetkilendirin. Öğretmenin rolünü değiştirmeden önce derslerini devredin. Son yönetici yetkisini kaldırmayın.

## Canlı kontrol
İki öğrenci ve iki öğretmenle deneyin. Bir ders açıp öğrenci kaydedin. İkinci kaydı, ikinci teslimi ve 101 puanı veritabanı reddetmelidir. Geç teslim kabul edilir. Öğrenciye ait PDF en fazla 10 MB olabilir. Öğretmeni değiştirip önceki öğretmenin artık dosyayı ve teslimi göremediğini kontrol edin. Öğrenci kaydını kaldırın. Teslim yapılan ödev bilgisi arşivde kalır, diğer ödevler gizlenir. Oturumsuz erişimi ve doğrudan API üzerinden rol değişikliğini de sınayın.
Teslim için GitHub deposu ile canlı site adresini birlikte verin.
