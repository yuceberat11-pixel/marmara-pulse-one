# Marmara Deprem ve Zemin — sürüm 4.0

TÜBİTAK lise araştırma projesi için hazırlanmış web uygulaması. Uygulama şu verileri birlikte değerlendirir:
- AFAD, Kandilli (EMSC üzerinden) ve USGS deprem verileri
- Fay segmentlerinin yıllık kayma hızları ve birikmiş gerilim
- Eğimden hesaplanan Vs30 değeri ve TBDY 2018 zemin sınıfı

Bu verilerle bir depremin öncü mü artçı mı olduğunu, hangi illeri etkilediğini, dalgaların nasıl yayıldığını ve bölgenin rahatlayıp rahatlamadığını gösterir.

## Dosyalar

| Dosya | Görevi |
|---|---|
| `index.html` | Uygulamanın tamamı (tek dosya) |
| `manifest.webmanifest` | "Ana ekrana ekle" ve uygulamalar listesinde görünme için gerekli |
| `sw.js` | Service worker: çevrimdışı açılış ve bildirimler |
| `icon-*.png`, `apple-touch-icon.png` | Ana ekran simgeleri |
| `Dockerfile`, `nginx.conf.template` | Docker ile yayınlamak için (Cloud Run, Render, Railway) |

> Önceki sürüm uygulamalar ekranına eklenmiyordu, çünkü `manifest` ve `service worker` dosyaları yoktu. Tarayıcılar bir siteyi ancak bu iki dosya varsa ve bağlantı **https** ise yüklenebilir uygulama sayar.

---

## 1. Siteyi yayınlama (ücretsiz)

### A) GitHub Pages — en kolayı (≈ 5 dakika)
1. github.com'da ücretsiz bir hesap açın.
2. **New repository** → ad: `deprem-zemin` → **Public** → Create.
3. **Add file → Upload files** ile bu klasördeki **tüm dosyaları** sürükleyip bırakın → **Commit changes**.
4. **Settings → Pages** → *Branch:* `main` / `(root)` → **Save**.
5. Yaklaşık bir dakika sonra siteniz `https://KULLANICIADINIZ.github.io/deprem-zemin/` adresinde yayında olur. Bu bağlantıyı jüriyle paylaşabilirsiniz.

### B) Google Firebase Hosting (Google altyapısı)
1. firebase.google.com → **Konsola git** → **Proje ekle**.
2. Bilgisayarınıza Node.js kurun ve bir terminal açın:
   ```
   npm install -g firebase-tools
   firebase login
   firebase init hosting     (public klasörü olarak "." seçin, tek sayfa uygulaması: Hayır)
   firebase deploy
   ```
3. Siteniz `https://PROJE-ADI.web.app` adresinde yayında olur.

### C) Docker ile (Google Cloud Run, Render, Railway, Hugging Face Spaces)
Paketteki `Dockerfile` ve `nginx.conf.template` dosyaları siteyi nginx ile sunar (port: `$PORT`, varsayılan 8080).
**Önemli:** `Dockerfile`, `index.html` ile **aynı klasörde ve deponun en üst düzeyinde** olmalı. Zip'i açınca dosyaları bir alt klasöre değil, doğrudan depo köküne yükleyin.
- **Google Cloud Run:** `gcloud run deploy deprem-zemin --source . --region europe-west1 --allow-unauthenticated`
- **Render / Railway:** Yeni "Web Service" → GitHub deponuzu seçin → Docker otomatik algılanır.
- Bilgisayarda deneme: `docker build -t deprem-zemin . && docker run -p 8080:8080 deprem-zemin` → http://localhost:8080

### D) Google Sites
Google Sites'ta **Yerleştir → Kod yerleştir** ile siteyi bir çerçeve içinde gösterebilirsiniz. Ancak çerçeve içinde konum, sensör, bildirim ve "ana ekrana ekle" **çalışmaz**. Önerimiz: siteyi A veya B ile yayınlayın, Google Sites sayfanıza da **bağlantı** olarak ekleyin.

---

## 2. Google ile giriş

Google girişi yalnızca Google'a kaydedilmiş bir web adresinden çalışır. Kurulum bir kez yapılır:

1. https://console.cloud.google.com → yeni proje.
2. **API'ler ve Hizmetler → OAuth izin ekranı** → *Harici* → uygulama adı ve e-posta.
3. **Kimlik bilgileri → Kimlik bilgisi oluştur → OAuth istemci kimliği → Web uygulaması**.
   *Yetkili JavaScript kaynakları* alanına sitenizin adresini ekleyin (örn. `https://kullaniciadi.github.io`).
4. Verilen istemci kimliğini (`....apps.googleusercontent.com`) `index.html` içinde şu satıra yapıştırın:
   ```js
   GOOGLE_CLIENT_ID: 'BURAYA',
   ```
5. Dosyayı yeniden yükleyin. Karşılama ekranında resmî Google düğmesi görünür.

**E-posta ile hesap:** Kurulum gerekmez. Şifre PBKDF2 (120.000 tur, SHA-256) ile özetlenir ve bu cihazda saklanır. Hesabın cihazlar arasında taşınması için Firebase Authentication eklenebilir (geliştirme önerisi).

---

## 3. Kesin konum (nokta atışı)

Uygulama GPS'i 15 saniye dinler ve en doğru ölçümü kullanır (hedef ±20 m). Doğruluk haritada mavi halka olarak gösterilir.
- **iPhone:** Ayarlar → Gizlilik ve Güvenlik → Konum Servisleri → **Safari Web Siteleri** → "Uygulamayı Kullanırken" + **Kesin Konum açık**.
- **Android:** Ayarlar → Konum → Konum Hizmetleri → **Google Konum Doğruluğu açık**. Chrome'da kilit simgesi → İzinler → Konum → İzin ver.
- Konum yalnızca **https** bağlantıda çalışır (GitHub Pages ve Firebase https'tir).

## 4. Ana ekrana / uygulamalar ekranına ekleme
- **iPhone (Safari):** Paylaş → **Ana Ekrana Ekle** → Ekle.
- **Android (Chrome):** ⋮ → **Uygulamayı yükle**. Uygulama, uygulamalar çekmecesine de eklenir.
- Uygulamada **Profil → Ana ekrana ekle** cihaza göre adım adım yol gösterir.

## 5. Erken uyarı: nasıl daha da iyi olur?

Uygulamada şu anda bulunanlar:
- **Zemin farkında eşik:** Uyarı, sabit bir büyüklüğe göre değil, evinizdeki tahmini şiddete göre çalar. Bu şiddet büyüklük, uzaklık, derinlik ve zemin sınıfınızla hesaplanır.
- **Nöbetçi mod:** Telefonun ivmeölçeri STA/LTA yöntemiyle P dalgası benzeri titreşimleri arar (MyShake / Earthquake Network yaklaşımı).
- **Tatbikat:** Gerçek P/S hızlarıyla geri sayım; Çök–Kapan–Tutun.

Uygulama kapalıyken bildirim gelmesi için küçük bir sunucu gerekir (geliştirme önerisi):
1. **Firebase Cloud Functions:** her 15–30 saniyede AFAD'ı sorgular.
2. Yeni bir deprem gelince kayıtlı her kullanıcı için evindeki şiddeti hesaplar.
3. Eşiği aşan kullanıcılara **Web Push** (Firebase Cloud Messaging) gönderir. `sw.js` içindeki `push` olayı bildirimi zaten gösterir.
4. iPhone'da Web Push yalnızca **ana ekrana eklenmiş** uygulamada çalışır (iOS 16.4+).

Gerçekçi beklenti: kurum verileri 1–5 dakika gecikmeli yayınlanır. Bu yüzden saniyeler kazandıran gerçek uyarı için P dalgasını istasyonlarda ya da çok sayıda telefonda doğrudan algılamak gerekir. Android kullanıcıları ayrıca **Ayarlar → Güvenlik ve acil durum → Deprem uyarıları**nı açık tutmalıdır.

## 6. Veri kaynakları ve ayarlar
- Canlı veri sırası: **AFAD → Kandilli/EMSC → USGS**. Aynı deprem birleştirilir ve AFAD değeri esas alınır.
- AFAD sunucusu tarayıcıdan erişimi (CORS) engellerse, `CONFIG.AFAD_PROXY` alanına kendi küçük proxy adresinizi yazabilirsiniz (örn. ücretsiz bir Cloudflare Worker). O zamana kadar EMSC/Kandilli otomatik olarak kullanılır.
- Tam kaynakça uygulamada **Profil → Kaynakça** altındadır: AFAD, Kandilli, MTA, Çevre Şehircilik Bakanlığı (TBDY 2018), İçişleri/TÜİK ve hakemli yayınlar.

## 7. Uyarı
Bu uygulama bilgilendirme ve farkındalık amaçlıdır. Parsel bazlı zemin etüdünün, resmî deprem tehlike haritasının veya resmî acil durum yayınlarının yerine geçmez.
