# Yangi dars o'lchovi (NAZARIYA.md shakli ustiga; hajm shu yerdan)
Uslub: aniq, qisqa, faqat gapirishga keraklisi. Har fikr bir marta. Jadval matndan ustun. Dars matnida atama kam: "kelishik" emas, "qayerda?". Dars nomida (course.json `topic`) esa grammatik mavzu aniq aytiladi: "O'tgan zamon", "Tushum kelishigi (-ni)".
O'quvchi faqat OLDINGI darslarda o'tilgan so'z va qoidani biladi; yangi shakl kerak bo'lsa tayyor ibora deb beriladi.
Yig'ish darsida (1.5, 2.4 ...) yangi grammatika yo'q: nutq tuzilishi, namuna nutq, suhbat, xatolar.

**Nazariya sahifasi tartibi** (`theory`):
1. `lead`: dars oxirida nima deya olasiz, 1-2 gap.
2. `warm`: oldingi darsdan 5 gap `[{"uz","ru"}]` (1.1 da yo'q). O'zbekchasi ko'rinadi, ruschasi bosilganda ochiladi.
3. `sections`: 3-6 qisqa qism. Har biri: 1-3 gap tushuntirish, bitta jadval yoki misollar, oxirida `{"daftar": "bir qatorli xulosa"}`. Tushuntirish matni jami 300-600 so'z (jadval va misollarsiz).
4. "Suhbatlar" qismi: 2-3 ta `{"dialog": [{"who":"Siz","ru","uz"}], "title":"Ofisda"}`, har biri 4-8 qator.
5. "Ko'p uchraydigan xatolar": jadval `Noto'g'ri | To'g'ri | Sababi`, 4-6 qator.

**Qolgani:** `words` 12-20 (2-3 to'plam) · `drills` 4-5 guruh, jami 20-28 · `chain` 2-3x4 · `own` 4-5 · `talk` 1-2 suhbat, 5-6 navbat · `speech` 1 · `quiz` aynan 20 (4 variant, izoh bilan, oxirgi 2-3 tasi oldingi darslardan), o'tish 17/20.
`oq`: so'z noodatiy o'qilsa (его́ → yivó, что → shto) dastur o'zi chiqaradi; dastur xato qilgan joydagina qo'lda yoziladi.

## Darsdan tashqari bo'limlar (`js/ru/ru-tools.js`)
Grammatika (`data/ru/grammatika.json`, qo'lda yoziladi), Lug'at va Gapirish (`lugat.json`, `suhbatlar.json`, darslardan yig'iladi). Darsda so'z yoki suhbat o'zgarsa: `node scripts/ru-bolimlar.mjs`. Qoida jadvali o'zgarsa, grammatika.json ham tuzatiladi. Bu bo'limlar dars natijasiga yozmaydi.
