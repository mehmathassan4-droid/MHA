MHA VERSION 61 — PRODUCT IMAGE / LIST CONTROLS

IMPORTANT FIX
- Supabase TOKEN_REFRESHED events no longer re-render the whole MHA app. This was able to destroy an unsaved product form when a phone returned from the Gallery after choosing a photo.
- The image picker is now a native MHA-styled button that opens the phone gallery without submitting or navigating the form.
- Selected image remains in the product form until Save Product / Update Product is pressed. Upload and database save errors remain visible in the form.

OTHER CHANGES
- Store list search moved below the saved stores list, with Hide / Show Stores.
- Store Prices saved-list search moved below the saved list, with Hide / Show Saved Prices.
- Orders list and Employee list have Hide / Show controls.
- Dashboard MHA logo opens a larger logo view when tapped.
- About MHA tile/page includes app purpose, feature overview and developer attribution.
- Login and existing Supabase project configuration were not intentionally changed.

DEPLOY
Replace the existing GitHub Pages root files with the files in this ZIP. Keep the current Supabase project and existing data. Product image uploads still require the existing mha-product-images bucket and its authenticated upload policy in Supabase Storage.

TEST LIMIT
JavaScript syntax and ZIP integrity were checked. Real mobile Gallery behavior and live Supabase Storage upload must still be verified on the user's device/project.
