---
name: semicalm-uygulamalari
description: "semicalm'in Kakuro, Robotu Eve Götür, Namaz Vakti, Harf Ver ve Kolay Park web uygulamalarının bakımı. Hata düzeltme, test, PR açma ve birleştirme, lisans, GitHub ayarları."
---

# semicalm uygulamaları

Kullanıcı Türkçe konuşur ve teknik olmayan biridir. Her zaman Türkçe, sade ve kısa yaz:
jargon gerekiyorsa bir cümleyle açıkla, adım adım ve tıklanacak butonun adıyla tarif et
("Merge pull request" → "Confirm merge"). Bir işi bitirince ne yapıldığını, neyin
kullanıcıya kaldığını ve doğrulanamayanı açıkça söyle.

## Depolar

Beşi de **public** ve **GitHub Pages** ile yayında. Ücretsiz planda Pages yalnızca public
depoda çalışır: private yapma önerme (siteler kapanır).

| Uygulama | Depo | Canlı adres | Dosyalar |
|---|---|---|---|
| Kakuro bulmacası | `Kakuro-Puzzle/kakuro-puzzle.github.io` | https://kakuro-puzzle.github.io/ | `index.html` (tüm oyun), `sw.js`, `manifest.webmanifest`, `fonts/`, `icons/` |
| Robotu Eve Götür (4–6 yaş kodlama oyunu) | `robotu-eve-app/robotu-eve-app.github.io` | https://robotu-eve-app.github.io/ | `index.html` (tüm oyun), `sw.js`, `manifest.webmanifest`, ikonlar |
| Namaz Vakti (81 il, ilçeler, Diyanet yöntemi) | `namazvakti-app/namazvakti-app.github.io` | https://namazvakti-app.github.io/ | `index.html` (il/ilçe verisi `const D=[...]` tek satırda), `calc.js` (vakit hesabı), `notify.js` (kalıcı bildirim), `sw.js`, `day.jpg`, `night.jpg` |
| Kolay Park (acemi sürücüler için animasyonlu park rehberi) | `Kolay-Park/kolay-park.github.io` | https://kolay-park.github.io/ | `index.html` (ekranlar, çizim, animasyon), `data.js` (araç ölçüleri, hareket hesabı, 4 park türünün adımları), `test/carpisma.js`, `sw.js`, `manifest.webmanifest`, ikonlar, `og.png` |
| Harf Ver (5×5 kelime oyunu, tek kişi ya da internetten çok kişi) | `harfver/harfver.github.io` | https://harfver.github.io/ | `index.html` (tüm oyun), `words.txt` (2–5 harfli Türkçe sözlük, StarlangSoftware ISC), `peerjs.min.js` (PeerJS 1.5.5, MIT), `sw.js`, `manifest.webmanifest`, ikonlar, `og.png` (bağlantı önizlemesi, 1200×630), `NOTICE.md` |

Hepsi derleme adımı olmayan, tek dosyalı, internetsiz çalışan PWA'lar. Varsayılan dal `main`.

Ortak özellikler:
- Service worker'lar kendi dosyaları için **önce ağ, sonra önbellek** kullanır; kod
  değişikliği için önbellek sürümünü (`CACHE`) artırmak gerekmez. Kullanıcılar uygulamayı
  internete bağlıyken bir kez açınca güncellenir.
- Lisans: hepsinde MIT, `Copyright (c) 2026 semicalm`.
- Kayıtlar `localStorage`'da: Kakuro `kakuro-save`, `kakuro-best`; Robot `robot-eve-v1`;
  Harf Ver `kk-solo`, `kk-best`, `kk-name`; Kolay Park `kp-ses` (sesli anlatım açık mı);
  Namaz Vakti `nv2` (seçilen il/ilçe **sıra numarasıyla**: `{pi,di,view}`), `nv-notify`.
  Namaz Vakti'de koordinat düzeltmesi göç gerektirmez; bildirim uygulama açılınca yenilenir.

## Hesap bilgileri

- GitHub kullanıcı adı: **semicalm** (eski adı spehlivan2018-bot; değiştirildi).
- Commit e-postası (gizli): `364479460+semicalm@users.noreply.github.com`.
  "Keep my email private" ve "Block command line pushes that expose my email" açık.
  Kişisel e-postayı hiçbir commit'e, dosyaya ya da dış servise yazma.
- Kullanıcı adı değiştirme, dal silme, depo silme/görünürlük değiştirme senin yapabileceğin
  işler değil: kullanıcıya adım adım tarif et.

## İş akışı (bu ortamda denenmiş, çalışan yol)

1. **Depoyu ekle ve klonla.** Depo oturumda yoksa önce `add_repo` (access: `push`), sonra
   `git clone --depth 1 https://github.com/<sahip>/<depo> /home/user/<depo>`.
2. **Dal aç:** `main`'e doğrudan commit atma. `git fetch --depth=1 origin main` ve
   `git checkout -B claude/<konu> FETCH_HEAD`.
3. **Commit:** `git -c user.name=Claude -c user.email=noreply@anthropic.com commit`,
   mesaj Türkçe; sonuna oturumun istediği atıf satırlarını ekle.
4. **Push:** `git -c push.negotiate=true push -u origin <dal>` (hata olursa 2/4/8/16 sn
   bekleyerek en fazla 4 kez dene). Sonra `git ls-remote origin <dal>` ile doğrula.
5. **Takip ayarı** (sığ klonda `-u` takibi kuramaz, Stop hook "no remote branch" der):
   ```
   git config --add remote.origin.fetch '+refs/heads/claude/*:refs/remotes/origin/claude/*'
   git config branch.<dal>.remote origin
   git config branch.<dal>.merge refs/heads/<dal>
   git fetch -q origin
   ```
6. **PR aç:** `gh pr create` çalışmaz (GraphQL kapalı). REST kullan:
   `gh api repos/<sahip>/<depo>/pulls -f title=... -f head=<dal> -f base=main -f body=...`
   Gövde Türkçe: sorun, çözüm, nasıl test edildiği; sonda istenen atıf satırları.
7. **Birleştirme yalnızca kullanıcı "birleştir/evet" deyince:**
   `gh api -X PUT repos/<sahip>/<depo>/pulls/<n>/merge -f merge_method=merge`,
   sonra ana daldaki dosyayı `gh api repos/.../contents/<dosya>` ile okuyup değişikliği doğrula.
8. **Dal silinemez** (API ve `push --delete` proxy'de 403). Kullanıcıya PR sayfasındaki
   "Delete branch" butonunu söyle.

## Test

Ağ kısıtı: `robotu-eve-app.github.io` ve `namazvakti-app.github.io` bu ortamdan açılamaz
(proxy 403). `kakuro-puzzle.github.io` açılır. Canlı siteyi doğrulayamıyorsan bunu söyle ve
kullanıcının telefonundan kontrol etmesini iste.

Uygulamaları **yerelde** test et: Node ile küçük bir statik sunucu kur (doğru Content-Type
ile), Playwright Chromium'u telefon boyutunda (390×844, `isMobile`, `hasTouch`) aç;
`pageerror` ve konsol hatalarını topla, ekranda taşma olup olmadığını kontrol et. Animasyonlu
"hint" butonlarına tıklarken `{force:true}` kullan. Script'leri ve çıktıları scratchpad'e koy.

Uygulamaya özel kontroller:
- **Kakuro:** `index.html` içindeki üretici kodunu (`const LV=` ile `/* ---------- Durum`
  arası) bir modüle çıkar; her seviyede çok sayıda bulmaca üret, toplamları ve tekrarsızlığı
  doğrula, bağımsız bir geri izleme çözücüsüyle **tek çözüm** olduğunu say. Tarayıcıda bulmacayı
  çözdür (çözüm `localStorage['kakuro-save'].sol`), yeniden yüklemede ilerlemenin korunduğunu ve
  "Tebrikler" ekranını kontrol et. Zor bulmaca masaüstünde ~3 sn'ye kadar sürebilir (normal).
- **Robotu Eve Götür:** `BASE` bölümlerini ve `makeLevel(n)` ile üretilenleri `solve()` ile
  çöz; hepsi çözülebilir olmalı. Tarayıcıda bölümleri oynat (hareket molasında `#mvGo`
  bekletir; testte `disabled=false` yapılabilir). Süre sınırı senaryosu için `robot-eve-v1`'i
  `used` sınıra yakın olacak şekilde önceden yaz.
- **Namaz Vakti:** İlçe koordinatlarını bağımsız veriyle karşılaştır: `npm pack cities.json`
  (GeoNames; ayrı boş klasöre aç, çalıştırma, Python'u `-I` ile oku). Her ilçe noktasına en
  yakın referans noktanın bağlı olduğu ilçe (`admin2.json`) aynı ilçe mi bak. Aynı adlı köy
  tuzağına dikkat (Kadıköy hatası buydu: Silivri'deki Kadıköy köyü). Şüpheli çıkanları tek tek
  değerlendir; sınır/yazım farkı (19 Mayıs/Ondokuzmayıs, Bahşili/Bahşılı) hata değildir.
  Düzeltmeden sonra komşu ilçeyle vakitleri karşılaştır.

- **Kolay Park:** `node test/carpisma.js` her park türünde aracın yol boyunca diğer araçlara,
  kaldırıma ya da duvara değmediğini denetler (en yakın mesafeyi cm olarak yazar). `data.js`'te
  bir adımın hareketini (`segs`) değiştirirsen bu testi çalıştır; adım yazısındaki ölçüleri
  ("20–30 cm geç", "ikinci çizgi hizası") yeni konumla karşılaştır. Tek sayfaya sığma testi:
  320×568, 360×640, 375×667, 390×844, 412×915 boyutlarında her adımda
  `document.documentElement.scrollHeight<=innerHeight` ve `#info` kaydırmasız olmalı;
  ana ekran da aynı boyutlarda kaydırmasız olmalı.
  `kolay-park.github.io` bu ortamdan açılır (izinli adreslere eklendi).

## Geçmişte yapılanlar (tekrar önerme)

- Harf Ver sıfırdan yazıldı (çalışma adı "Kelime Karesi"; ad kullanıcıyla birlikte seçildi,
  "Harf Alayım" App Store'da var diye elendi). Puan: satır/sütundaki en iyi örtüşmeyen
  kelimeler, 2→2, 3→3, 4→6, 5→10. Çok kişili oyun PeerJS (bulut sunucu `0.peerjs.com`) ile,
  oda sahibi oyunu yönetir; oda kodu 4 rakam, en çok 8 kişi; harf söyleme 20 sn, yerleştirme
  30 sn. İlk yükleme boş depoya doğrudan `main`'e yapıldı. Depo ilk açıldığında Private'tı,
  site açılmadı; kullanıcı Public yapıp Pages'i açtı.
- Harf Ver özellikleri (hepsi birleştirildi):
  - **Harf verme sırası:** İlk oyunda başlayan rastgele seçilir. "Tekrar oyna"da önceki
    başlayandan sonraki (hâlâ odada olan) kişi başlar (`net.lastOrder`). Sıra `H.order` ve
    `H.ci` ile döner; oyuncu ayrılınca kimse atlanmaz. Oyun ekranındaki liste sıra numaralı,
    sıradakinde "sıradaki" etiketi var. İlk tur 2,5 sn gecikmeyle başlar.
  - **Başlama sözü:** "İlk harf Cem'den!" / "İlk harf senden!". Kullanıcı "Kura" kelimesini
    istemedi, kullanma. Ek `fromName()` ile ismin son sesine göre seçilir (Burak'tan, Oya'dan).
  - **Açılış ekranı** (`#splash`): HARF (sarı) / VER (krem) kutuları tek tek düşer, 1,7 sn
    sonra ya da dokununca kalkar. Manifest `background_color` yeşil.
  - **Görünüm:** Açılış ekranının renkleri: yeşil zemin (`--g1/--g2/--g3`, #1f6f5c), krem
    kartlar ve taşlar, sarı vurgular (#f4b942, gölge #c98f1d). Düğmeler 3B taş gibi basılır.
    Kelime oluşturan kutular sarı. Ana ekran başlığı HARF/VER kutuları (`.brand`).
  - **Sonucu paylaş:** Sonuç ekranında sarı paylaşım kartı (`.shareCard`), görsel önizlemesi,
    duruma göre başlık (Skorunu göster! / Zaferini duyur! 🏆 / Rövanş iste!), SVG paylaş
    simgeli düğme. `drawResult()` 1080×1350 canvas çizer: HARF VER, puan ya da sıra, tablo,
    kelimeler ya da sıralama, meydan okuma yazısı ve altta yalnızca **"Sen de oyna!"**.
    Kullanıcı görselde site adını istemedi; bağlantı paylaşım mesajında gider (`SITE`).
    `navigator.share` ile dosya + mesaj + bağlantı; desteklenmezse indirme + pano.
  - **Arkadaşını davet et** (`#bInvite`, ana ekran): davet mesajı + bağlantı paylaşılır.
  - **Open Graph** etiketleri ve `og.png`: bağlantı WhatsApp ve Telegram'da görselle görünür.
  - **Harf verme ekranı tek sayfaya sığar:** Düğmenin adı "Harf ver" (kullanıcı "Söyle"
    istemedi). Yazılar "Harfi Cem verdi." / "Harfi sen verdin.". Klavye 8 sütun, 4 satır.
    Oyuncu listesi üstte küçük etiketler (`.chips`): harf veren sarı, yerleştiren ✓,
    "· sıradaki". `fitGame()` sayfa ekrandan uzunsa tabloyu küçültür (harf boyutu `cqw`).
    720 px altı ekranda boşluklar sıkılaşır. 390×844 ve 375×667'de kaydırma olmamalı.
  - **Yarım oyunu bitirmeden yeni oyun:** Kayıtlı tek kişilik oyun (`kk-solo`, `soloSaved()`)
    varsa ana düğme yalnızca **"Devam et"** yazar (kullanıcı harf sayısını istemedi) ve
    altında "Yeni tek kişilik oyun" (`#bSoloNew`) çıkar. Oyun ekranında tek kişide "Yeni"
    (`#bNew`) var; tablo doluysa onay ister. Onaylar `ask(başlık,metin,düğme)` ile uygulamaya
    uygun pencerede (`#dlg`) sorulur; tarayıcının `confirm()`'ünü kullanma.
  - **TDK kelimeleri:** `words.txt` KeNet'ten (npm `nlptoolkit-wordnet`, ISC; TDK Güncel
    Türkçe Sözlük'ten türetilmiş) 2–5 harfli 8162 kelime (sonra 8121). Özel adlar, kısaltmalar, harf
    adları, kaba kelimeler çıkarıldı; "gel" gibi çekimsiz fiil kökleri yok. Kaynak NOTICE.md'de.
    TDK'nın kendi listesi bu oturumdan indirilemedi (add_repo reddedildi, tekrar deneme).
  - **Puan:** Her satır ve sütunda yalnızca **en uzun** kelime sayılır (`bestLine`;
    eşitlikte soldaki/üstteki). 2→2, 3→3, 4→6, 5→10.
  - **Seçmeli/Klasik** (yalnızca tek kişi, ana ekranda `#lvSeg`, varsayılan Kolay, `kk-level`):
    Kolay'da her turda 3 harf (`makeOffer`, en az bir ünlü ve ünsüz, Ğ/J/F yok) çıkar,
    oyuncu birini seçer (`#offerBox`). Klasik'te tek harf. Rekorlar ayrı: `kk-rekor-kolay`,
    `kk-rekor-klasik`. Kayıtlı oyun varken zorluk seçimi gizlenir.
  - **Yeni oda hatası düzeltildi:** `net.leave()` önceki oyunun `H` ve `lastOrder`'ını siler;
    yoksa yeni oda "Oyun başladı" diye herkesi reddediyordu. Kapatılan peer yeniden bağlanmaz.
  - **Kopan oyuncu / geri dönüş:** Oyuncu kimliği PeerJS id'si değil, `kk-room`
    ({code,pid,t}, 3 saat) içindeki `pid`. Oda sahibi 2,5 sn'de bir `ping` atar; 9 sn `pong`
    gelmeyen ya da bağlantısı kapanan `lost()` ile `off` olur ("bağlantı yok" etiketi):
    sırası gelince harfi oyun seçer (`auto`), harfleri oda sahibinin kopyasında (`H.g`) ilk
    boş kutuya konur, sonuçlarda bu tabloyla yer alır. Geri dönen (`hello` aynı pid)
    `resume` mesajıyla tablosuna ve tura döner. Ana ekranda "Oyuna dön (KOD)" (`#bRejoin`).
    Misafir 10 sn ses alamazsa ya da ekran açılınca bağlantı yoksa kendiliğinden yeniden
    bağlanır (4 deneme). Bilerek çıkış `net.quit()`: misafir `bye` (listeden çıkar), oda
    sahibi `closed` ("Oda kapandı."). "Tekrar oyna"da `off` olanlar listeden çıkar. Sonuç
    ekranında misafire `#waitAgain` açıklaması. Oda sahibi çıkarsa oda kapanır (sınır).
    Test: `t-rejoin.js` (sayfa kapama, yenileme, sessiz kopma).
  - **Seçmeli/Klasik:** Kullanıcı "Kolay" yerine kısa bir ad istedi: **Seçmeli** (iç anahtar
    hâlâ `kolay`, `LV_NAME`). Seçim her zaman görünür; yarım oyun kendi türüyle devam eder,
    seçim yeni oyunda geçerli (farklıysa `#lvInfo` açıklar).
  - **Günün oyunu ve günlük sıralama:** Ana ekranda `#dailyCard` (Oyna/Devam et, Sıralama),
    logonun altında `#champ` "⭐ Dünün birincisi: Ad · puan". Kullanıcının isteğiyle **Klasik
    usulünde**: o gün herkese aynı 25 harf aynı sırayla gelir: `dailyBag(trDay())` =
    `makeBag(mulberry32(fnv('harfver-klasik:'+gün)))` (Türkiye saati UTC+3). Seçmeli'ye geri
    çevirme. Sunucu ve oyun aynı anda güncellenmeli (yoksa arada gönderilen puanlar reddedilir). Günde bir hak; yarım oyun `kk-daily`, bitmiş `kk-daily-done`, gönderilemeyen
    `kk-daily-pend` (sonra yeniden denenir), kimlik `kk-pid`. Sıralama ekranı `#board` (ilk 10).
    **Sunucu** `skor/` klasöründe: Cloudflare Worker + SQLite Durable Object, adres
    `https://skor.harfver.workers.dev` (`/board?pid=`, `POST /score {day,pid,name,moves}`).
    Sunucu hamleleri günün harfleriyle doğrular, puanı kendisi hesaplar, kişi başı ilk
    oyunu sayar, kaba adları "Oyuncu" yapar, IP başına günde 30 deneme. `skor/daily.js` ile
    index.html'deki harf üretimi birebir aynı olmalı: `node skor/test-daily.mjs`.
    Yayınlama: `cd skor && npm install && CLOUDFLARE_API_TOKEN=proxy-injected
    CLOUDFLARE_ACCOUNT_ID=<hesap> npx wrangler deploy` (anahtar ortamda api.cloudflare.com için
    kayıtlı; hesap id'si `GET /client/v4/accounts`). Yerel test: `npx wrangler dev --port 8787`
    ve oyunu `?skor=http://127.0.0.1:8787` ile aç; `--var TEST_SHIFT_MS:-86400000` dünü taklit
    eder. Canlı sıralamaya test puanı gönderme.
  - **Oda kodu 4 rakam** (`CODE_CH='0123456789'`, ör. 0510; kullanıcı istedi, harfe geri
    dönme). `#joinCode` rakam klavyesi açar (`inputmode="numeric"`), harfleri siler; davet
    linkindeki `?oda=` rakama süzülür. Uyarı: "Oda kodu 4 rakam olmalı."
  - Katıl satırındaki taşma düzeltildi. Test yardımcıları: `window.__kk`, `window.__share`.
  - **Klasik harfleri biraz kolaylaştı** (kullanıcı "çok değil ama biraz" istedi): `makeBag(rnd,W=FREQ2)`;
    `FREQ2` = `FREQ`'in 1,5. kuvveti, **elle yuvarlanmış sabit tablo** (`**` motorlar arasında farklı
    yuvarlayabilir, sunucuyla harfler ayrışır; hesaplatma). Nadir ünsüz oyun başına ~3 → ~1,6.
    Günün oyunu `day>=FREQ2_FROM` ('2026-12-23') ise `FREQ2`, öncesi eski `FREQ` (gün ortasında
    harf değişmesin diye tarih kapısı). `index.html` ve `skor/daily.js` aynı; `test-daily.mjs`
    ileri 30 günü de karşılaştırır. Ölçüm: açgözlü bot ortalaması 32 → 35.
  - **Günün oyunu 3. sürüm** (`FREQ3_FROM`='2026-12-26'): `makeBag3` her gün tam **12 ünlü + 13 ünsüz**
    (kullanıcı 100 puanlık tablodaki oranı istedi: BASİT/AVARE/SALAM/İRADE/TEMEL) ve tekrar sınırı
    `CAP3` (A 4; E İ 3; N R L K D 3; M Y T S B 2; diğerleri 1; ağırlık FREQ2). Harfler her gün farklı,
    aynı gün herkese aynı. `dailyBag`: ≥FREQ3_FROM → makeBag3, değilse eski. `test-daily.mjs` 12/13 ve
    sınırı da denetler. Kullanıcı istedi: **tek kişilik Klasik de `makeBag3(Math.random)`** (her oyunda
    farklı harf, aynı kural; sunucu ilgilenmez). `makeBag`/FREQ2 yalnızca 26 Aralık öncesi günler için kaldı. Ölçüm: bot puanı 34,3 → 35,2.
  - **Eşit puanda hızlı olan öne** (kullanıcı istedi): günün oyununda `G.ms` = yalnızca oyun ekranı açık
    ve sayfa görünürken geçen süre (1 sn'lik sayaç, `G.tk`; gizlenince kaydeder). `/score` gövdesinde `ms`.
    Sunucu `ms` sütunu (yoksa `ALTER TABLE` ile eklenir; 10 sn–24 saat dışı NULL). Sıra:
    `score DESC, ms IS NULL, ms, ts`; `me.rank` ve dünün birincisi de aynı. Listede süre (`fmtMs`, `.tm`)
    **yalnızca ilk 10'da aynı puanlı başka oyuncu varsa** görünür (kullanıcı istedi). Yerel test:
    `skor`'da `npx wrangler dev --port 8787`, uygulama `localhost:8150/?skor=http://127.0.0.1:8787`.
  - **Oda: ara verme** (kullanıcı istedi): `#bPause` "Ara ver" herkes basar → `net.pause(by,false)`; `#pauseBox`
    kartı (`renderPause`). **Devam et yalnızca ara veren ve oda sahibi** (`unpause` yetki kontrolü). Ara sırasında
    `hostNext/hostLetter/checkAllPlaced` çalışmaz, `H.pause.left` kalan süre. **Bağlantı kopunca oyun durur**
    (`lost` → `pause(id,true)`); herkes dönünce kendiliğinden sürer; oda sahibi "X olmadan devam et" der →
    `H.excused`. (Eski davranış "kopanın harfi kendiliğinden" yalnızca bu karardan sonra.)
  - **Oda sahibi değişimi:** oda sahibi her `broadcast`'te ve 2,5 sn'de bir `{t:'snap'}` gönderir (`snap()`).
    Oda sahibi koparsa misafir `hostLost` → `migr`; sıradaki (`rankIn`: listedeki sıra, bağlı olanlar; `quit`
    ederken `migrate` ile `to`) `claim()` ile aynı `PREFIX+code`'u alır → `restore(s)` (kendisi başa, diğerleri
    "bağlantı yok", oyun durmuş). Kod doluysa misafir olarak denemeyi sürdürür (en çok 3 dk). Eski oda sahibi
    `kk-room` ile "Oyuna dön"; kendi peer'ı `unavailable-id` alırsa `demote()`. Yanıtsız bağlantı 15 sn'de
    kopmuş sayılır. Test: `t-pause.js` (yerel PeerServer :9000).
  - **Oda sonucunda eşitlik:** puan, sonra en çok 5/4/3/2 harfli kelime (`lensOf`, `cmpLens`), sonra ad A-Z;
    berabere yok. `maskFor` diğerlerine `lens` de gönderir. Eşitlerde `.tm` "5 harfli: 1 · A-Z", `#tieHint`.
  - **Günün tabloları** (kullanıcı istedi): sıralama ekranında `#dayTabs` (**Dün solda, Bugün sağda**; açılışta
    Bugün). Sunucu `grid` (25 harf) ve `pub` sütunları; `POST /share {day,pid,ok}` (bugün/dün); `/board?day=<dün>`.
    `top[].pub`, `top[].grid` yalnızca pub ise ve **bugün için yalnızca o günü bitirene** (`board(day,pid,see)`;
    harfler herkese aynı, kopya olmasın). `me.grid`/`me.pub` sahibine. Kendi tablon: sunucu ya da `kk-daily-hist`
    (bugün+dün). Kart `#dBoardCard`, soru `#dShare`/`#dShareSeg`; sonuç ekranında `renderShare` günün oyununda da
    açılır, `dailyShare`. Varsayılan gizli. Değişiklikten (29 Aralık) önceki kayıtların tablosu yok.
  - **Genel sıralama** (kullanıcı kararı): sıralama ekranında üçüncü sekme **Genel** (`#dayTabs` data-d=2,
    Dün | Bugün | Genel; `showGenel()`). Sunucu `/board?view=genel&pid=` → `genel(pid,today)`:
    `GENEL_FROM='2027-01-01'` (yılbaşı, tüm zamanlar), `GENEL_MIN=1` (gün şartı şimdilik yok), `AKTIF_GUN=7`.
    Herkes **kendi oynadığı günlerin ortalamasıyla** sıralanır (ağırlıklı ortalama denendi, kullanıcı istemedi).
    Eşitlikte çok gün, sonra en yüksek tek gün puanı, sonra ad (`localeCompare('tr')`). İlk 20.
    Son 7 günde oynamayan listede görünmez (puanı silinmez, oynayınca geri gelir). Seri 🔥N (≥2 gösterilir):
    arka arkaya oynanan gün; bir gün oynanmazsa baştan başlar, bugün henüz oynamadıysa dünden geriye sayılır.
    `me` {avg,n,best,streak,rank|null,need,inactive}; yanıtta `today` (başlangıç kontrolü sunucu tarihiyle).
    Üstte tarih/kişi sayısı satırı yok (kullanıcı istemedi). Ad: son oynanan gündeki ad.
    **Puanlar silinmez**: 40 günden eskilerde yalnızca `grid=NULL,pub=0` ve `ips` silinir.
    Türkçe ek yardımcısı `ekle(w,'dan'|'da')` ("1 Ocak'tan", "1 Ocak'ta").
  - **Yerleştirme önizlemesi:** Harf kutuya konunca (`G.tmp`) `scoreGrid` ile oluşacak kelime(ler)
    `.nw` (yeşil, yanıp söner) olur; üstte `#prevTxt` "✓ KALE · +3 puan" (`#callSub` gizlenir).
    Kullanıcı istedi: **puan Yerleştir düğmesinde yazmaz**, kelime yoksa yazı çıkmaz.
    `scoreGrid` artık `items:[{w,cells}]` da döndürür. `.call .t small[hidden]{display:none}` gerekli.
  - **Oda sonu tabloları:** Herkes yalnızca kendi tablosunu görür. Sonuçta `#shareMine` sorusu
    "Diğer oyuncular tablonu görsün mü?" (`#shareSeg` Evet, görsün / Hayır; varsayılan gizli).
    Kullanıcı **kişi kişi izin sormayı istemedi**, tek soru. Oda sahibi `maskFor` ile misafirlere
    yalnızca kendi tablosunu, diğerlerinin ad+puanını gönderir; `share` → `setShare` → herkese
    `board`/`unboard`. Açık tablolar sıralamada "tablosu açık", dokununca `showGrid` (`ofName`:
    Cem'in, Oya'nın). Misafir, oda sahibi "Tekrar oyna"ya basınca **lobiye geçmez**, yeni oyun
    başlayana kadar sonuçta kalır (`G.phase='next'`, `WAIT_NEXT`); `start` gelince oyun açılır.
    Oda sahibi `lastResults`/`shared`'ı `start`'a kadar tutar. Test: `t-end3.js`.
  - **2 harfli kelimeler:** Kullanıcı anlamsızları istemedi; 96 → 55 (ünlem, nota, soru eki, az
    bilinenler çıktı: ab ah mi mı re fa yo od ut uz…). Geri ekleme. Sözlük 8121 kelime.
    `words.txt` sunucuda da var: değişince `wrangler deploy` gerekir.
- **Kolay Park** sıfırdan yazıldı (kullanıcı seçti: ad "Kolay Park", 4 park türü, adım adım
  izleme, ayna ipuçları, sık hatalar, sesli anlatım, direksiyon göstergesi, yalnızca
  **otomatik vites**, açık/koyu tema telefona göre). Kullanıcı `kolay-park` organizasyonu ve
  `kolay-park.github.io` deposunu açtı (GitHub'da sahip adı `Kolay-Park` görünür; Claude GitHub
  uygulaması organizasyona kurulunca `add_repo` çalıştı). İlk yükleme boş depoya doğrudan
  `main`'e yapıldı.
  - Hareket: arka aks ortası konum, bisiklet modeli, `R=4.6` m (arka aks dönüş yarıçapı),
    araç 4,4×1,8 m, dingil 2,65 m. Adım = `segs` listesi (`s` direksiyon −1..1, `d` metre,
    + ileri). Animasyon önce direksiyonu çevirir, sonra hareket eder; geri giderken geri
    lambası yanar, ilk adımda sağ sinyal yanıp söner.
  - Paralel: 7 adım, yan aralık 80 cm, ~40° açı, yer 7,4 m. Geri dik: 5 adım. İleri dik:
    6 adım; dar koridorda tek seferde girilemediği için **geri düzeltme adımı** var (planda
    yoktu, hesap gösterdi). Açılı (45°): 4 adım.
  - **Tek sayfaya sığdırıldı:** direksiyon, vites ve adım noktaları animasyonun üstünde;
    yazılar `clamp(...vh...)` ile boyutlanır, `fit()` sığmazsa yazıyı en çok %18 küçültür;
    sık hatalar dokununca açılan liste (aynı anda tek açık).
  - **Ana ekran da tek sayfaya sığdırıldı:** park türleri 2×2 kart (`.cards` grid, çizim
    `preserveAspectRatio="xMidYMid slice"`), "Başlamadan önce" ipuçları `💡 İpuçları`
    düğmesiyle açılan `<dialog id="tips">` içinde, güvenlik notu tek satır. 320×568 ile
    768×1024 arasında açık/koyu temada kaydırma yok.
  - Ekranda güvenlik notu var: "Araç kullanırken telefona bakma." Kaldırma.
- Kakuro deposunun adı `kakuro-bulmaca-app` iken `kakuro-puzzle.github.io` yapıldı (kısa link
  için, kullanıcı değiştirdi). Eski `.../kakuro-bulmaca-app/` linki artık 404 verir; GitHub Pages
  eski yolu yönlendirmez.
- Kakuro README'deki oyun linki düzeltildi; "Yeni"/seviye değişiminde, başlanmış bulmaca için
  "Yeni bulmaca?" onay penceresi eklendi (`askNew`, `#ask`).
- Robot: süre bölüm kazanılınca dolup ebeveyn süre ekleyince oyunun kilitli kalması
  düzeltildi (`solved` bayrağı; sonraki bölüme geçer).
- Namaz Vakti: Kadıköy koordinatı `40.991,29.027` yapıldı; 922 ilçe ve 81 il merkezi
  tarandı, başka hata yok.
- Üç depoya MIT lisansı eklendi. Boş `robotu-eve-app` deposu kullanıcı tarafından silindi.

## Bilinen sınırlar

- Harf Ver çok kişili oyunu bazı mobil ağlarda (TURN sunucusu olmadığı için) bağlanamayabilir;
  gerekirse Firebase gibi bir aktarıcıya geçilebilir. `harfver.github.io` ve `0.peerjs.com`
  bu ortamdan açılamaz; yerelde `peer` paketiyle `127.0.0.1:9000` üzerinde PeerServer kurup
  `?peer=127.0.0.1:9000` ile test et (`window.__kk` test yardımcıları açık).
  Testlerde açılış ekranının kalkmasını bekle: `waitForSelector('#splash',{state:'detached'})`.
  Yerel sunucu açmadan önce eski `http-server` süreçlerini kapat; yoksa eski klasör sunulur.
- Telefonun paylaşım menüsü ve WhatsApp önizlemesi bu ortamda denenemez; kullanıcıya
  telefonda denemesini söyle.

- Namaz Vakti bildirimindeki site adresi ("namazvakti-…") ve zaman ("9 sa.") Chrome/Android
  tarafından eklenir; web uygulaması gizleyemez. Tek yol Play Store için TWA paketlemek
  (geliştirici hesabı 25 $). Bildirim, uygulama açılınca yenilenir.
- Kakuro'da `combos()` ve `.combo` stilleri kullanılmıyor; `wrongShown`/`lock` ipucu
  altyapısı da şu an pasif. Bunlar hata değil.
