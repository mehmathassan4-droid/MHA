MHA VERSION 66 — UI / IMAGE VISIBILITY

Updates:
- Product image URL normalization supports imageUrl, imageURL, image_url, productImageUrl, photoUrl and image objects with url/src/publicUrl.
- Order Form no longer silently filters out products with missing image URLs; those products show a clear image placeholder instead.
- Employee Active/Inactive uses MHA green segmented controls. Active = currently working; Inactive = not currently working; saved employee record is retained.
- Worker Analytics and Invoice Payments lists have persistent Show/Hide state using local browser storage.
- Employee List Show/Hide state is persistent.
- Mobile header wraps into clean brand and action rows to prevent MHA logo/title/back/worker/settings controls overlapping.
- Developer credit uses a clean decorative serif style below content and in the logo/About view.

No GST formulas, price calculation rules, authentication, Supabase project, or existing business records were intentionally changed.
