MHA VERSION 60 — IMAGE PICKER + STORE SEARCH + MRP

اس ورژن میں: 
1) پروڈکٹ تصویر کے لیے MHA کے سبز رنگ کا اپنا Choose Image from Gallery بٹن ہے؛ براؤزر کا الگ تھرڈ پارٹی جیسا فائل کنٹرول سامنے نہیں دکھتا۔
2) تصویر منتخب کرنے کے بعد Save Product دبائیں۔ MHA تصویر کو Supabase Storage میں اپلوڈ کرے گا اور اسی عمل میں پروڈکٹ بھی محفوظ کرے گا؛ الگ Upload Selected Image بٹن ہٹا دیا گیا ہے تاکہ اس کے کلک سے صفحہ بدلنے والا مسئلہ نہ ہو۔
3) اپلوڈ میں مسئلہ ہو تو صفحے پر واضح error message آئے گا۔
4) Orders اور Order Form دونوں میں Store Search ہے؛ اسٹور چھوٹے سبز 3-column tiles میں نام اور ایڈریس کے ساتھ نظر آتے ہیں۔ الگ Matching Stores dropdown ہٹا دیا گیا ہے۔
5) Order product search اور selected items میں MRP دکھایا جاتا ہے؛ product cost ظاہر نہیں کی جاتی۔
6) موجودہ ڈیٹا/پروجیکٹ کنفیگریشن برقرار رکھی گئی ہے۔

ضروری: Supabase میں mha-product-images storage bucket اور اس کی policies موجود ہونی چاہئیں۔ اگر upload permission error آئے تو Supabase Storage policies دیکھیں۔

اس پیکیج کا JavaScript syntax اور ZIP integrity چیک کریں؛ live Supabase/mobile upload کی تصدیق اصل ڈیوائس پر ہی ہوگی۔
