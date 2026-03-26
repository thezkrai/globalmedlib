# MEAI - Hayat Hayal Zeka Arkadaşı PRD

## Orijinal Problem Statement
meai.com - Bebeklikten yetişkinliğe seninle büyüyen, seni koruyan, öğreten ve eğlendiren kişisel AI arkadaş platformu.

## Kullanıcı Profilleri
- **Aileler**: Bebekler için uyku/beslenme takibi, çocuklar için güvenli internet
- **Çocuklar**: Ödev yardımı, AR oyunlar, hayal arkadaşı
- **Gençler**: Eğitim desteği, kariyer rehberliği, siber güvenlik
- **Yetişkinler**: İş yönetimi, sunum hazırlama, alışveriş asistanı

## Temel Gereksinimler (Statik)
1. Landing page (hero, features, pricing)
2. Kullanıcı kayıt/giriş sistemi (JWT)
3. AI Companion oluşturma (isim, kişilik, yaş modu)
4. AI Pasaport sistemi (benzersiz ID)
5. GPT-5.2 ile Türkçe sohbet
6. Yaş bazlı özellikler (bebek/çocuk/genç/yetişkin)
7. Stripe ödeme entegrasyonu
8. Güvenlik özellikleri (ebeveyn kontrolü, içerik filtresi)

## Uygulanan Özellikler (26 Mart 2026)
- [x] Landing page - Hero, özellikler, fiyatlandırma
- [x] Navigation - MEAI logo, menü, CTA butonları
- [x] Kayıt/Giriş modalları
- [x] JWT tabanlı kimlik doğrulama
- [x] Dashboard - AI arkadaş listesi, chat, hızlı erişim
- [x] AI Companion oluşturma (isim, kişilik: arkadaş canlısı/bilge/eğlenceli/koruyucu)
- [x] Yaş modu seçici (Bebek/Çocuk/Genç/Yetişkin)
- [x] AI Pasaport (MEAI-XXXXXXXX benzersiz ID)
- [x] GPT-5.2 sohbet - Türkçe, kişilik bazlı yanıtlar
- [x] Fiyatlandırma planları (Başlangıç/Premium/Aile/Ömür Boyu)
- [x] Stripe ödeme entegrasyonu
- [x] Hızlı erişim paneli (AR Oyunlar, Ödev Yardımı, Alışveriş, Güvenlik)
- [x] Neo-brutalist, pastel tema tasarım

## Fiyatlandırma
| Plan | Fiyat | Özellikler |
|------|-------|------------|
| Başlangıç | 0₺ | 1 AI Arkadaş, 10 mesaj/gün |
| Premium | 99₺/ay | 3 AI Arkadaş, Sınırsız mesaj, Sesli komut, AR oyunlar |
| Aile | 199₺/ay | 10 AI Arkadaş, Ebeveyn kontrolleri, Güvenlik filtreleri |
| Ömür Boyu | 999₺ | Sınırsız AI Arkadaş, Tüm özellikler, Gelecek güncellemeler |

## Bekleyen Özellikler (Backlog)
### P0 - Kritik
- (Tamamlandı)

### P1 - Yüksek Öncelik
- [ ] Gerçek AR oyunlar (Three.js)
- [ ] Sesli komut (TTS/STT)
- [ ] Avatar yükleme/özelleştirme
- [ ] Çocuklar arası AI iletişimi

### P2 - Orta Öncelik
- [ ] Mobil uygulama (React Native)
- [ ] Epstein dosyaları gibi tehditlerden koruma
- [ ] Yüz tanıma ile ilişki yönetimi
- [ ] Alışveriş merkezi indirim takibi
- [ ] Doğum günü organizasyonu

### P3 - Düşük Öncelik
- [ ] Control Lab entegrasyonu
- [ ] Organik zeka bağlantısı
- [ ] Telegram bot

## Test Sonuçları
- Backend: %94.1 başarı
- Frontend: %90 başarı
- Genel: %92 başarı

## Sonraki Adımlar
1. AR oyunlar entegrasyonu
2. Avatar yükleme özelliği
3. Sesli komut (TTS/STT)
4. Mobil uygulama
