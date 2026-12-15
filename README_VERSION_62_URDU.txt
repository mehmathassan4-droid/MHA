MHA VERSION 62

1. Current Product Stock list has Show/Hide control.
2. About MHA details appear below the enlarged dashboard logo; separate About route is not exposed to workers.
3. Product image picker uses a visible native file input styled in MHA green.
4. When editing an existing product, selecting an image immediately uploads it to Supabase Storage and saves the image URL to that product. The form remains open and shows success/error. Press Update Product to save other edited fields.
5. New product image uploads together with Save Product.

Storage bucket mha-product-images and a valid upload policy are required. Existing data and Supabase project settings are unchanged. Syntax and ZIP integrity checked; live device upload still needs testing.
