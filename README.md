# Natours

Small-group outdoor tours landing page, built with HTML, Sass and vanilla JavaScript.
Design: Jonas Schmedtmann, _Advanced CSS and Sass_ course.

## Özellikler

- **CSS Grid** yerleşim, `clamp()` ile akışkan tipografi
- **Açık / koyu tema**: sistem temasını takip eder, seçim `localStorage`'da saklanır
- **Erişilebilirlik**: klavyeyle tam kullanım, odak göstergeleri, native `<dialog>`, `prefers-reduced-motion` desteği
- **Performans**: WebP görseller, `srcset`, lazy loading, video sadece gerektiğinde yüklenir
- **Form doğrulama**: alan altında açıklayıcı hata mesajları
- **Scroll reveal** animasyonları (JS kapalıysa içerik yine görünür)
- **Tur detay sayfaları**: her tur kendi renk temasıyla; tek bir JSON dosyasından üretilir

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
```

Tema renkleri `scss/base/_root.scss` içindedir. Yeni bir renk eklemek için hem
`light-theme` hem `dark-theme` mixin'ine ekleyin.

## Yeni tur eklemek

1. `data/tours.json` dosyasına yeni bir kayıt ekleyin (`id` 4, 5...).
2. Renk ve kapak görselini `scss/abstracts/_variables.scss` içindeki `$tour-themes` haritasına ekleyin.
3. `npm run build` çalıştırın.
