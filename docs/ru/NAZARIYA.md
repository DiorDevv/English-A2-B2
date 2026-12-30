# Yangi dars: avval to'liq nazariya, keyin mashq

O'quvchi: ruscha o'qiy oladi, gapira olmaydi. Foydalanuvchi so'zi: "oldin mavzuni nazariy qismini to'liq o'rganib chiqish, keyin mashq", "yuzaki emas, gaplashish uchun kerak bo'ladigan hamma ma'lumot", "1 ta varaqda qisqa, yana keyingisiga o'tish yoqmaydi".

## Ma'lumot shakli (`data/ru/lesson-N.json`)
Yangi darsda `theory` bor, `intro`, `rules` yo'q. `words`, `drills`, `chain`, `own`, `talk`, `speech`, `quiz` eski shaklda (KELISHUV.md "2-NASHR").
```
"theory": {
  "lead": "1-3 gap: bu mavzu nimani gapirishga yordam beradi",
  "sections": [ { "title": "Asosiy qoida", "blocks": [ ... ] } ]
}
```
Blok turlari (har obyektda bitta kalit):
- `{"p": "matn"}` tushuntirish
- `{"list": ["...", "..."]}` qadamlar yoki ro'yxat (`"num": true` bo'lsa raqamli)
- `{"table": {"head": [...], "rows": [[...]]}}`
- `{"ex": [{"ru": "...", "uz": "..."}], "title": "Uyda"}` ovozli misollar
- `{"groups": [{"title": "Uyda", "items": [["[в] ко́мнат{е}", "xonada"], ...]}]}` ixcham lug'at: guruh nomi va juftlar (keng ekranda bir necha ustun)
- `{"warn": "..."}` ko'p uchraydigan xato, `{"note": "..."}` eslatma
Ruscha matnda urg'u (U+0301), belgilash `{oxiri}` va `[predlog]` hamma joyda ishlaydi.
`quiz` va `drills` savolida `th: K` (0 dan): xato bo'lsa nazariyaning K-bo'limi ochiladi.

## Ekran
Bo'limlar: **Nazariya | So'zlar | Mashq | Gapirish | Test**. Nazariya bitta uzun sahifa, ichida "keyingisi" yo'q: tepada mundarija (bosilsa o'sha joyga), pastda bitta tugma "Mashqni boshlash". Istalgan paytda qaytib o'qish mumkin. `theory` siz eski darslar avvalgidek.

## Namuna
`lesson-91.json` "Qayerda?" (vaqtinchalik raqam). `course.json` ga qo'shilmaydi, faqat mahalliy ko'rikda ochiladi.
