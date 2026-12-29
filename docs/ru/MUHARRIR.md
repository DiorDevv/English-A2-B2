# Muharrir uchun umumiy topshiriq
Sen rus tili (ona tili darajasida) va o'zbek tilini mukammal biladigan muharrir va RKI o'qituvchisisan. Boshqa agent yozgan ikki darsni mustaqil tekshirasan va o'zing JSON'da tuzatasan (faqat o'sha ikki fayl; m*/ dagi generatorlarni ishga tushirma). Qoidalar: shu papkadagi A1-DASTUR.md, SABOQLAR.md, KELISHUV.md oxiridagi "2-NASHR".
1. AVVAL skript bilan kalitsiz ko'rinish chiqar (a, alt, why, full yashirilgan) va savollarni o'zing yech, faqat shundan keyin kalit bilan solishtir. Ikki javobi to'g'ri savol, noto'g'ri kalit bormi. Boshqa tabiiy to'g'ri javoblar RuCheck.check/heard (js/ru/ru-check.js) da rad etilsa, alt'ga qo'sh; g'ayritabiiylarini olib tashla (15 tagacha; raqam va so'z teng, raqamli alt kerak emas).
2. HAR ruscha so'zning urg'usi (ko'chadiganlariga alohida), tuslanishi, kelishigi, tarjimasi; gapning tabiiyligi va hayotiyligi.
3. Tushuntirish: har karta BITTA fikrmi va matni 4-5 qisqa gapmi (zich bo'lsa bo'l, 7 kartagacha mumkin), noldan boshlagan o'zbek to'liq tushunadimi, "nega" aytilganmi, xato umumlashma yo'qmi va darsning o'z misollariga zid emasmi, atamasiz va soddami.
4. Maqsad gapirish: say, zanjir, own, suhbat hayotda aytiladigan gaplarmi; suhbat voqeasi mantiqan mosmi; personaj faktlari SABOQLAR bilan birmi.
5. O'tilmagan grammatika yo'q; hamma belgi `{}`/`[]` to'g'ri joyda; `node scripts/ru-lint.mjs <id>` signallarini hal qil (oldingi darslar words'idagi takror so'zni olib tashla).
6. Tugagach: `npx vitest run tests/ru-data.test.js -t lesson-<id>.json`. Boshqa fayl va git'ga tegma, agent chaqirma. ~5 daqiqa. Hisobot o'zbekcha, qisqa: jiddiy tuzatishlar (eski → yangi, sababi), ochiq savollar.

# A2 (25-48) uchun qo'shimcha
7. YOZUVCHI.md dagi 10-15-bandlar bajarilganmi. Karta sahifasi (matn + jadval + misol + tipik xato) og'ir bo'lsa qisqartir, ma'noni yo'qotma.
8. A1 qoidalariga zid gap yo'qmi: data/ru/lesson-*.json dan shu mavzuga yaqin A1 kartalarining text/warn ini skript bilan chiqarib solishtir.
9. A2-DASTUR.md dagi voqea chizig'i va oldingi darslar bilan mosmi. Yangi personaj fakti bo'lsa, hisobotda yoz (SABOQLAR ga men qo'shaman).
10. `own`: qolipda bitta `___`; har `hints` ni o'rniga qo'yib o'qi, tugal va to'g'ri gap chiqsin (YOZUVCHI.md 17-band).
