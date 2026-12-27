# KapsaRota 2.0 – CMS ilk kaynak kodu incelemesi

Tarih: 27.12.2026  
Dal: `kapsarota-2.0-dev`  
Kapsam: Statik kaynak kodu incelemesi. Canlı Supabase projesinde işlem yapılmamıştır.

## İncelenen dosyalar

- `admin.html`
- `kr2_cms_access.sql`
- `kr2_cms_roles.sql`
- `auth-config.js`

## Mevcut işlevler

- Yönetici panelinde içerik oluşturma/düzenleme formu
- PDF, Word ve Excel uzantılarına izin veren dosya seçimi
- 20 MB istemci tarafı dosya boyutu sınırı
- Kategori, modül, hedef kitle, kurum kodu ve yayın durumu alanları
- Taslak, onay bekliyor ve yayında durumları
- İçerik arama/filtreleme
- İçerik işlem günlüğü arayüzü
- Kurum ve rol ataması için yönetici kontrollü RPC çağrısı
- CMS içerikleri için RLS politika taslakları

## Bulgular ve riskler

### P1 – Dosya yaşam döngüsü / tutarlılık

1. Dosya Storage'a yüklendikten sonra içerik satırı yazılıyor. Veritabanı işlemi başarısız olursa yüklenen nesne temizlenmiyor.
2. Düzenleme sırasında yeni dosya yüklenip PATCH başarılı olduğunda eski dosya kaldırılmıyor.
3. İçerik satırı silindikten sonra Storage DELETE yanıtı kontrol edilmiyor; UI dosya kalmış olsa da başarı mesajı gösterebilir.
4. Storage silme yolunda path segmentleri encode edilmiyor.

### P1 – Yetkilendirme doğrulaması

Kurum/rol RLS politikaları yalnızca kaynak koduna bakılarak güvenli ilan edilemez. Şu negatif senaryolar test edilmeli:

- Anonim oturum
- E-posta doğrulaması tamamlanmamış kullanıcı
- Başka kuruma atanmış kullanıcı
- Aynı kurumda farklı role sahip kullanıcı
- Yetkisi kaldırılmış kullanıcı
- Yönetici olmayan kullanıcının RPC çağrısı
- Kurum kodu boş ve kurum kodu atanmış içerikler

### P1 – Migration zinciri

`kr2_cms_access.sql` ve `kr2_cms_roles.sql` mevcut tablolar, politikalar, bucket ve fonksiyonlara bağımlıdır. Temel CMS şeması, audit trigger'ları, RLS ve Storage politikaları için tek ve sıralı migration zinciri doğrulanmalıdır. Mevcut erişim SQL'i özellikle CMS tablosu ve Storage bucket boş değilse işlemi durduracak koruma içerir; canlı ortamda incelenmeden çalıştırılmamalıdır.

### P2 – Dosya doğrulama

Uzantı allowlist'i ve istemci tarafı 20 MB kontrolü iyi bir başlangıçtır; ancak istemci MIME türü güvenilir değildir. Sunucu tarafında boyut ve gerçek dosya türü kontrolü, güvenli dosya adı/path işleme ve kötü amaçlı içerik riskinin ele alınması gerekir.

### P2 – HTTP güvenlik başlıkları

`admin.html` içinde CSP response header tanımı bulunmuyor. Sayfada inline script ve style bulunduğu için CSP nonce/hash stratejisiyle hosting response header üzerinden tasarlanmalıdır. Yalnızca meta CSP eklemek yeterli kabul edilmemelidir. HSTS, X-Content-Type-Options, Referrer-Policy ve uygun frame koruması da hosting düzeyinde doğrulanmalıdır.

### P2 – Audit log

Audit tablosu ve trigger tanımları bu incelemede doğrulanamadı. İşlem günlüğünün veritabanı tarafında üretildiği, istemciden değiştirilemediği ve hassas veri içermediği doğrulanmalıdır.

## Güvenlik ve gizlilik sınırı

- Gerçek öğrenci/danışan verileri testlerde kullanılmamalıdır.
- Kurum yetkisi, açık hukuki dayanak, veri sorumlusu rolleri, erişim kontrolü, saklama-imha takvimi ve yurt dışına aktarım şartları netleşmeden hassas kişisel veriler bulutta saklanmamalıdır.
- Bu rapor statik kod incelemesidir; canlı Supabase, RLS, Storage, Auth veya üretim dosya akışları test edilmiş değildir.

## Önerilen uygulama sırası

1. CMS temel migration ve policy zincirini envanterle.
2. Dosya upload/update/delete işlemlerine telafi ve temizleme akışları ekle.
3. Negatif rol/kurum erişim testlerini otomatikleştir.
4. Audit log trigger ve değiştirilemezlik kontrolü yap.
5. Hosting güvenlik başlıklarını CSP nonce/hash yaklaşımıyla düzenle.
6. Tüm testleri geliştirme ortamında çalıştır; PR incelemesi olmadan `main` veya canlı ortama taşıma.

