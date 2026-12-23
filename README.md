# Kampüs • WEB 203
src/index.html dosyasını çift tıklayarak örnek ekranları açın. Önizleme bellekte çalışır, yenilenince sıfırlanır. Rol düğmeleri yalnızca bu modda görünür. node test.mjs ile örnek akışı sınayın.

## SQL örnek verileri
Boş bir Supabase test projesinde SQL Editor ile önce schema.sql, ardından seed.sql çalıştırın. Örnek kullanıcılar oturum açamaz. Ekranları denemek için src/index.html dosyasını açın. Mevcut hesap varsa seed.sql işlemi durdurur. Canlı kurulumda seed.sql kullanmayın. Aynı tablo yapısında schema.sql tekrar çalıştırılabilir.

## Canlı kurulum
1. Boş Supabase projesinin SQL Editor bölümünde schema.sql dosyasını bir kez çalıştırın. web203 şemasını API'ye açmayın. E-posta ve parola girişini etkin tutun.
2. .env.example dosyasını .env.local adıyla kopyalayın. Proje URL'sini ve sb_publishable_ anahtarını yazın. Gizli anahtar kullanmayın. Node 22+ ile node build.mjs çalıştırın. dist dizinini statik sunucuda açın. Vercel için aynı iki değişkeni proje ayarlarında girin. vercel.json derleme ve çıktı dizinini belirler.
3. Supabase Auth Site URL değerini canlı adres yapın. Uygulamadan hesap açın ve e-postayı doğrulayın. İlk yönetici için SQL Editor'da doğru adresle şu sorguyu çalıştırın.

    update public.kullanicilar set rol='yonetici' where id=(select id from auth.users where email='adres@example.com');

4. Yönetici panelinden diğer hesapları yetkilendirin. Öğretmenin rolünü değiştirmeden önce derslerini devredin. Son yönetici yetkisini kaldırmayın.

## Canlı kontrol
İki öğrenci ve iki öğretmenle deneyin. Bir ders açıp öğrenci kaydedin. İkinci kaydı, ikinci teslimi ve 101 puanı veritabanı reddetmelidir. Geç teslim kabul edilir. Öğrenciye ait PDF en fazla 10 MB olabilir. Öğretmeni değiştirip önceki öğretmenin artık dosyayı ve teslimi göremediğini kontrol edin. Öğrenci kaydını kaldırın. Teslim yapılan ödev bilgisi arşivde kalır, diğer ödevler gizlenir. Oturumsuz erişimi ve doğrudan API üzerinden rol değişikliğini de sınayın.
Teslim için GitHub deposu ile canlı site adresini birlikte verin.

## Ders alanı (güncel sürüm)
Ana sayfa örnek eğitim ortamını açar. Öğrenci, öğretmen ve yönetici düğmeleri yalnızca bu ortamda görünür. Örnek mesajlar ve quizler tarayıcının yerel deposuna, yüklenen dosyalar IndexedDB'ye kaydedilir. Örnek notlar ve programlar kurgusaldır. Özel profil alanı yereldir.

Ortak hesaplarla çalışma için Supabase SQL Editor'da sırasıyla schema.sql ve workspace.sql dosyalarını çalıştırın. İkinci dosya haftalık materyalleri, duyuruları, sohbeti, toplantıları, katılımı ve quiz puanlarını ekler. Gerçek dersler için öğretmen toplantı sağlayıcısından aldığı HTTPS bağlantısını ders odasına ekler. Platform kendiliğinden görüntülü toplantı oluşturmaz. Dosyalar özel depoda saklanır ve öğrenci yetkileri ders kaydına göre kontrol edilir. Örnek veriler gerçek hesaplara aktarılmaz.

Önizleme testi: node test.mjs. Hesapla giriş, rol politikaları ve ortak depolama canlı Supabase'de ayrıca test edilmelidir.

Canlı projede örnek dersleri de göstermek için schema.sql ve workspace.sql sonrasında ders_ornekleri.sql dosyasını çalıştırabilirsiniz. Örnek öğretmen ve öğrenci kayıtlarına parola verilmez. Yönetici gerçek öğretmen hesapları açıldıktan sonra derslerin öğretmenlerini değiştirebilir; gerçek öğrenciler katalogdan derslere kaydolabilir. Örnek ders, kullanıcı ve quiz kayıtları mevcut kayıtları silmeden eklenir.
