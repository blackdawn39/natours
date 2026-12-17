# Natours

**Canlı demo: <https://blackdawn39.github.io/natours/>**

Small-group outdoor tours website, built with HTML, Sass and vanilla JavaScript.

Original design by [Jonas Schmedtmann](https://github.com/jonasschmedtmann) ([Advanced CSS and Sass](https://github.com/jonasschmedtmann/advanced-css-course) course).
Rebuilt and extended by [Fırat Ayer](https://github.com/blackdawn39).

## Kurs versiyonundan farklar

Ana sayfanın tasarımı kursa aittir. Aşağıdakiler kursun [final sürümünde](https://github.com/jonasschmedtmann/advanced-css-course/tree/master/Natours/final-after-S06) yoktur, bu projede eklendi:

- **Koyu tema**: sistem temasını takip eder, seçim `localStorage`'da saklanır
- **Tur detay sayfaları**: üç sayfa, her biri kendi renk temasıyla, tek bir JSON dosyasından üretilir (`tools/build-tours.mjs`)
- **Erişilebilirlik**: düzeltilmiş renk kontrastı ve başlık sırası, odak göstergeleri, klavye odağında dönen kartlar, native `<dialog>`, `prefers-reduced-motion` desteği
- **Performans**: WebP görseller, lazy loading, yeniden sıkıştırılmış ve sadece yaklaşınca yüklenen video
- **Form doğrulama**: tarayıcı baloncukları yerine alanın altında açıklayıcı hata mesajları (demo: hiçbir veri gönderilmez)
- **Scroll reveal** animasyonları (JS kapalıysa içerik yine görünür)
- **Modern CSS**: float yerine CSS Grid, `clamp()` ile akışkan tipografi, `@import` yerine Sass `@use` / `@forward`
- **Araçlar**: Stylelint, Prettier ve her push'ta çalışan CI

## Lighthouse karşılaştırması

| Ana sayfa                     | Kurs, mobil | Bu proje, mobil | Kurs, masaüstü | Bu proje, masaüstü |
| ----------------------------- | ----------: | --------------: | -------------: | -----------------: |
| Performans                    |          77 |          **98** |             97 |             **99** |
| Erişilebilirlik               |          85 |         **100** |             91 |            **100** |
| Best Practices                |         100 |             100 |            100 |                100 |
| SEO                           |          91 |         **100** |             91 |            **100** |
| Largest Contentful Paint      |       6,5 s |       **2,3 s** |          1,2 s |          **0,8 s** |
| İlk yüklemede aktarılan boyut |     14,1 MB |     **0,72 MB** |        14,1 MB |        **0,84 MB** |

Ölçüm: 17 Aralık 2026, Lighthouse 13.9.0, Chrome 159. İki sürüm de aynı bilgisayarda, aynı yerel sunucudan (gzip açık), varsayılan mobil ve masaüstü ayarlarıyla 5'er kez ölçüldü; değerler medyandır. Kurs sürümü `final-after-S06` klasörüdür (commit `cf60eed`).

Bu projede video (yaklaşık 2 MB) ilk yüklemede değil, sayfa kaydırılınca indirildiği için boyuta dahil değildir. Lighthouse erişilebilirliğin yalnızca otomatik test edilebilen kısmını ölçer.

## Klasör yapısı

```
index.html           Ana sayfa
tour-*.html          Tur detay sayfaları (ÜRETİLİR, elle düzenleme)
data/tours.json      Tur içerikleri: program, fiyat, galeri...
tools/build-tours.mjs  tours.json'dan tour-*.html üreten betik
main.scss            Sass giriş dosyası (@use)
css/style.css        Derlenmiş CSS: elle düzenleme, scss/ içinden değiştir
css/fonts/           İkon fontu (Linea Basic, woff)
js/script.js         Menü, popup, tema, scroll reveal, lazy video, form doğrulama
scss/
  abstracts/         Değişkenler ve mixin'ler (_index.scss ile @forward edilir)
  base/              Tema değişkenleri (_root), reset, tipografi, animasyonlar, ikonlar
  components/        Buton, kart, form, popup, story, tema düğmesi...
  layout/            Header, grid, footer, navigation
  pages/             Ana sayfa bölümleri
img/                 WebP görseller, video (mp4 + webm) ve poster
```

## Komutlar

```bash
npm install
npm run watch:css    # geliştirme: değişiklikleri izleyip derler
npm run build        # stylelint + sıkıştırılmış CSS + autoprefixer + tur sayfaları
npm run build:tours  # sadece tur sayfalarını yeniden üret
npm run lint:css     # sadece stylelint
npm run format       # prettier ile tüm dosyaları biçimlendir
npm run format:check # biçimi kontrol et (CI'da da çalışır)
```

Tema renkleri `scss/base/_root.scss` içindedir. Yeni bir renk eklemek için hem
`light-theme` hem `dark-theme` mixin'ine ekleyin.

## Yeni tur eklemek

1. `data/tours.json` dosyasına yeni bir kayıt ekleyin (`id` 4, 5...).
2. Renk ve kapak görselini `scss/abstracts/_variables.scss` içindeki `$tour-themes` haritasına ekleyin.
3. `npm run build` çalıştırın.

## Lisans

[ISC lisansı](LICENSE) yalnızca Fırat Ayer'in yazdığı kodu kapsar. Şunlar kapsam dışıdır ve hakları sahiplerine aittir:

- **Tasarım ve kursu takip eden HTML / Sass**: Jonas Schmedtmann
- **Görseller, logo ve video** (`img/`): kurs materyali
- **İkon fontu**: [Linea](https://linea.io), Dario Ferrando
