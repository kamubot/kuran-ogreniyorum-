# Kur’an Öğreniyorum — başlangıç sürümü

Bu depo, ayet seçildiğinde yalnızca seçilen ayetin sesini çalan web uygulamasının ilk arayüz ve entegrasyon prototipidir.

## Gereksinimler
- Node.js 18 veya üzeri
- npm

## Çalıştırma
```bash
npm install
npm run dev
```

## Derleme
```bash
npm run build
```

## Veri ve ses kaynağı
İlk prototip AlQuran Cloud API kullanır:
- Sure listesi: `https://api.alquran.cloud/v1/surah`
- Arapça ayetler + ses: `https://api.alquran.cloud/v1/surah/{number}/ar.alafasy`
- Türkçe meal: `https://api.alquran.cloud/v1/surah/{number}/tr.diyanet`

API ve meal sağlayıcılarının kullanılabilirliği, içerik lisansları ve ticari kullanım koşulları yayın öncesinde doğrulanmalıdır. Uygulama ilk açılışta API'den sure listesini yüklemeyi dener; ağ veya API hatasında örnek sure listesi gösterir.

## Önemli notlar
- Şu an yönetim paneli, kimlik doğrulama, veritabanı, kullanıcı ilerleme kaydı ve ezber ekranının işlevsel akışı henüz eklenmedi.
- Sure listesi yüklenemezse ekranda yalnızca ilk 10 surelik örnek liste kalır; bu, tam içerik değildir.
- Ayet metinleri ve meal, yayın öncesinde güvenilir mushaf/meal kaynağıyla karşılaştırılarak doğrulanmalıdır.
- Reciter sabiti `app/main.jsx` içindeki `RECITER` değişkenidir.
- Bu prototipte ayet seçimi ses dosyasının ilgili ayet URL'sini kullanır; seçilen ayet dışında otomatik devam etmez.

## Sonraki geliştirme aşamaları
1. Tam 114 sure ve okuyucu/meal seçimi.
2. Ezber modu, favoriler ve cihazlar arası ilerleme.
3. Kimlik doğrulama ve rol tabanlı yönetim paneli.
4. İçerik doğrulama, kaynak/lisans kaydı ve testler.
5. Yayınlama ve alan adı bağlantısı.
