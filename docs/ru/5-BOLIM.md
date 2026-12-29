# Dars ekrani: 5 bo'lim, qisqa yo'l

Sabab: foydalanuvchi "juda mayda qilib yuborilgan" dedi, ingliz kursi tartibliroq tuyuladi. Bitta dars ~130 ekran edi, endi ~60-70. Mazmun (`data/ru`) o'zgarmagan, faqat ko'rsatish.

## O'zgarmaydi
- `data/ru/*.json`, ichki bosqich nomlari (kirish, qoida, sozlar, mashq, zanjir, ozim, suhbat, nutq, test, natija), manzillar `#dars-N/<bosqich>`, javob kalitlari (`qoida.K.N`, `qoida.K.s`, `sozlar.N`, `mashq.G.I`, `zanjir.Z.Q`...), RuState, server.
- Gapirish va Test qisqarmaydi.

## 5 bo'lim
| Bo'lim | Ichki bosqichlar |
|---|---|
| Qoida | kirish, qoida |
| So'zlar | sozlar |
| Mashq | mashq, zanjir |
| Gapirish | ozim, suhbat, nutq |
| Test | test, natija |

- Beshala nom tepada doim ko'rinadi va bosiladi, ustidagi chiziq ulushni ko'rsatadi. Joy ("To'plam 2 / 4") sarlavha qatorida o'ngda, telefonda ruscha nom bilan bitta qatorda. Darsda yo'q bosqich tushib qoladi, bo'sh bo'lim ko'rinmaydi.
- Bo'lim ichida bosqichdan bosqichga darrov o'tiladi. Qoida va So'zlar oxirgi sahifaning o'zidagi "Davom etish: <bo'lim>" va "Bugunga yetadi" bilan tugaydi. Alohida yakun sahifasi faqat Mashq va Gapirishda.
- `opt.topic` bo'lsa sarlavhada asosiy nom o'sha, ruscha nom kichik.

## Sahifalar
- **Kirish**: bitta sahifa. Suhbat to'liq, tarjima tugmasi, ostida topish savollari.
- **Qoida**: bitta qoida = bitta sahifa. Tushuntirish, jadval, misollar, ostida savollari va "Endi o'zingiz ayting". Izoh savolning o'z ostida, keyingi savol oldingisi to'g'ri yechilgach faollashadi.
- **So'zlar**: har to'plam ro'yxat + 4 savollik bitta sahifa (2 ma'no, 2 yozish). Oldin "Qiyin" belgilangani, keyin javob berilmagani tushadi. Har savolga bitta urinish. Qaytib kirilsa hali so'ralmaganlari so'raladi.
- **Mashq**: majburiysi har guruhdan birinchi 2 savol, `choice` va birinchi `translate` guruhidan 3, keyin 1-zanjir (bitta sahifada uzayadi).
- **Qo'shimcha mashq**: qolgan savollar va zanjirlar, faqat javob berilmagani. Mashq yakunida va natijada taklif qilinadi, ixtiyoriy. O'z qoralamasida (`_mashq`, `_zanjir`, bayroq `_yol.more`), darsdagi joyni o'zgartirmaydi. Javob kalitlari o'sha.

## Eski qoralama
Yangi joyda `d.z=3`. `z` yo'q (v34) yoki `z=2` bo'lsa `sound()` o'giradi: qoida raqamga, so'zlar to'plamga, mashq asosiy ro'yxatdagi joyga. Savoli endi qo'shimcha bo'lgan yoki qaytadan tuzilgan joyda ochiq izoh tashlanadi. Boshqa qurilmadan kelgan `at` javob berilmagan savoldan nariga o'tkazmaydi. Tugagan dars tugaganicha qoladi.

## Sinflar
- `.ru-line` > `.ru-bar` (orqaga, `.ru-name` > `b` mavzu va `small` ruscha nom, `.ru-line-t` > `.num` joy) va `nav ol` > `li[.is-now|.is-done]` (`--v:NN%`) > `button`.
- `.ru-rule` > `.ru-rule-a`, `.ru-rule-b`: keng ekranda 2 ustun, telefonda ketma-ket.
- `.ru-checks` > `.ru-check[.is-off|.is-now|.is-ok|.is-bad]`: raqam `.ru-check-n`, savol `.ru-check-q`, izoh `.ru-check-r`. Kirish, qoida va so'zlar uchun bitta.
- `.ru-words` > `li.ru-w[.is-hard]`, "Qiyin" `.ru-w-k`. Yakun `.ru-rest`.
