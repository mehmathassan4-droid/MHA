MHA — مین اونر اور اضافی اونر اپڈیٹ

اس ZIP میں:
1. app.js — GitHub کی موجودہ app.js کی جگہ لگائیں۔
2. supabase-adapter.js — موجودہ فائل کی جگہ لگائیں۔
3. MHA_MAIN_OWNER_APPROVAL_MIGRATION.sql — Supabase SQL Editor میں ایک مرتبہ چلائیں۔

تبدیلیاں:
- مین اونر mehmathassan4@gmail.com کا موجودہ پاس ورڈ لاگ اِن برقرار ہے۔
- نئے صارف Worker، Admin یا Additional Owner کی درخواست دے سکتے ہیں۔
- صرف مین اونر User Approval دیکھ اور استعمال کر سکتا ہے۔
- اضافی اونر کو آپریشنل Admin انٹرفیس ملے گا، مگر Approval، About MHA اور انتظامی Settings نہیں ملیں گی؛ Settings میں صرف Logout ہوگا۔
- نام بھی Supabase درخواست میں محفوظ ہوگا۔
- موجودہ پروڈکٹس، اسٹورز، آرڈرز، انوائس، اسٹاک، ادائیگیاں یا دوسرے کاروباری ریکارڈ حذف نہیں کیے جاتے۔

انسٹال کرنے کا طریقہ:
1. پہلے GitHub کی موجودہ app.js اور supabase-adapter.js کی بیک اپ کاپی رکھیں۔
2. ZIP کی دونوں JS فائلیں اسی نام کی موجودہ GitHub فائلوں کی جگہ اپلوڈ کریں۔
3. Supabase > SQL Editor > New Query میں SQL فائل کا پورا متن پیسٹ کرکے Run کریں۔
4. index.html، تصاویر، manifest، sw.js اور باقی فائلیں اپنی جگہ رہنے دیں۔

نوٹ: یہ تین فائلوں کا اپڈیٹ پیکج ہے، مکمل ویب سائٹ ZIP نہیں۔ SQL کو live Supabase پر ابھی نہیں چلایا گیا۔
