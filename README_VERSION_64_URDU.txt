MHA VERSION 64 — CHANGE NOTES

Included fixes:
1. MHA logo viewer now has a fixed Back button and an independently scrollable content area.
2. App top bar (including Back and MHA logo) remains visible while page content scrolls.
3. Developer credit is styled as a separate, subtle Developed By line.
4. Employee Active/Inactive selector and status labels use MHA green styling. Active means currently working; Inactive means not currently working. The employee record is retained.
5. Return History has Show/Hide. Its preference is saved on this device and remains after leaving/reopening the app in the same browser. Orders list visibility is also remembered.
6. Product image error now explains the missing Supabase Storage setup.

IMPORTANT — PRODUCT IMAGE UPLOAD
The screenshot error “Bucket not found” is not caused by the image picker. The Supabase project connected to this app does not currently have the required storage bucket. A browser app cannot safely create Storage buckets because that requires server-side admin privileges.

ONE-TIME REQUIRED ADMIN STEP:
Open the SAME Supabase project used by MHA, open SQL Editor, create a new query, paste/run the complete contents of MHA_PRODUCT_IMAGE_STORAGE_SETUP.sql. Then reload MHA and try uploading a product image again. Do not create a new Supabase project. This migration creates only the image bucket and its policies; it does not delete or change product/order records.

GST calculation/selection logic is unchanged. Existing data, login, Supabase URL/key, and other business calculations are unchanged.

Checks: JavaScript syntax and ZIP integrity checked. Live Supabase upload still requires the one-time SQL step above and cannot be verified from this build environment.
