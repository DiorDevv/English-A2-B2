# Dars ekrani: 10 bosqichdan 5 bo'limga (v35)

Sabab: foydalanuvchi "juda mayda bo'lib yuborilgan" dedi. O'lchov: bitta darsda ~330 amal (qoida 65, so'zlar 109). Maqsad ~240, mazmun qisqarmaydi.

## O'zgarmaydi
- `data/ru/*.json`, ichki bosqich nomlari (kirish, qoida, sozlar, mashq, zanjir, ozim, suhbat, nutq, test, natija), manzillar `#dars-N/<bosqich>`, javob kalitlari (`qoida.K.N`, `qoida.K.s`, `sozlar.N`...), RuState, server.
- Savollar, "o'zingiz ayting", suhbat, nutq soni.

## 5 bo'lim (faqat ko'rinish qatlami)
| Bo'lim | Ichki bosqichlar |
|---|---|
| Qoida | kirish, qoida |
| So'zlar | sozlar |
| Mashq | mashq, zanjir |
| Gapirish | ozim, suhbat, nutq |
| Test | test, natija |
Darsda yo'q bosqich tushib qoladi; bo'sh bo'lim ko'rinmaydi.
- Bo'lim ICHIDA bosqichdan bosqichga xulosa ekranisiz to'g'ridan-to'g'ri o'tiladi. Bo'lim tugaganda bitta qisqa yakun: nima o'rganildi, "Davom etish: <bo'lim>" va "Bugunga yetadi".
- "Qism" (Tushunish/Mashq/Gapirish) tushunchasi olib tashlanadi.

## Qoida: har kartaga 2 ekran
1. **Tushuntirish**: sarlavha, o'zbekcha/ruscha taqqoslash, matn, (harflar), jadval, misollar, tipik xato, hammasi bitta ekranda.
2. **Tekshiruv**: hamma savol va oxirida "Endi o'zingiz ayting" bitta ekranda. Izoh har savolning o'z ostida chiqadi (pastki panelda emas). Keyingi savol oldingisi to'g'ri yechilgach faollashadi va ekranga suriladi. "Qoidaga qarash" tugmasi 1-ekranga qaytaradi, javoblar saqlanadi.

## So'zlar: har to'plamga ro'yxat + mashq
- 7-8 so'z bitta ro'yxatda: so'z, ovoz, tarjima, shakl, misol gap. Har qatorda "Qiyin" belgisi (bosilsa shu so'z mashqda yozish savoliga birinchi tushadi).
- Keyin to'plamdagi HAMMA so'z bir martadan so'raladi (7-8 savol): 2 tasi yozish, qolgani ma'no tanlash. Eski 6 savollik mashq qoralamasi har so'zni qamramasa, shu to'plam mashqi qaytadan tuziladi. Javob kaliti `sozlar.N` faqat mashqdan yoziladi.

## Tepadagi ko'rsatkich: BITTA
5 bo'lakli chiziq (joriy bo'lak ichidagi ulush bilan to'ladi), ostida bo'lim nomi va joy ("Qoida", "3 / 7"). `.ru-meta` ostidagi ikkinchi chiziq va `path()` (1 Tushuntirish 2 Misol...) olib tashlanadi. Menyuda 5 bo'lim.

## Eski qoralama
`qoida` va `sozlar` ning eski `pos` i boshqa ma'noda edi. Yangi qoralamada `d.z=2`. `z` bo'lmasa joy javoblardan topiladi (birinchi javobsiz karta/to'plam), javoblar yo'qolmaydi. Boshqa qurilmadan kelgan eski `at` ham darsni yiqitmasin va o'quvchini oldinga sakratmasin.

## Sinflar (js ↔ css)
- `.ru-line` > `.ru-line-b` > 5 ta `<i style="--v:NN%" class="is-done|is-now">`; `.ru-line-t` > `<b>` bo'lim, `<span class="num">3 / 7</span>`.
- Qoida 1-ekran: `.ru-rule` > `.ru-rule-a` (sarlavha, `.ru-vs`, matn, `.note`) va `.ru-rule-b` (`.ru-lets`, jadval, misollar). Keng ekranda 2 ustun, telefonda ketma-ket.
- Qoida 2-ekran: `.ru-checks` > `.ru-check[.is-off|.is-now|.is-ok]` (raqam `.ru-check-n`, savol, `.options`, izoh `.ru-check-r`); oxirgisi `.is-say`.
- So'zlar: `.ru-words` > `li.ru-w[.is-hard]` > `.ru-w-h` (so'z, `.ru-say`, rod belgisi), `.ru-w-uz`, `.ru-w-f`, `.ru-w-x` (misol va tarjimasi), `.ru-w-k` ("Qiyin", aria-pressed).
- Bo'lim yakuni: hozirgi `.ru-rest`.
Yangi sinf kerak bo'lsa, shu ro'yxatga qo'shib, ikkinchi agentga SendMessage bilan aytiladi.
