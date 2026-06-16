-- Storage Bucket Policies
-- 在 Supabase Dashboard -> SQL Editor 中执行此脚本

-- ==========================================
-- original-images bucket 策略
-- ==========================================

-- 允许认证用户上传到自己的文件夹
CREATE POLICY "Users can upload original images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'original-images' AND
    (storage.foldername(name))[1] = auth.uid()::text
);

-- 允许认证用户查看自己的图片
CREATE POLICY "Users can view own original images"
ON storage.objects FOR SELECT
TO authenticated
USING (
    bucket_id = 'original-images' AND
    (storage.foldername(name))[1] = auth.uid()::text
);

-- 允许公开访问所有原图 (可选，如果想让图片可分享)
CREATE POLICY "Public can view original images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'original-images');

-- ==========================================
-- generated-images bucket 策略
-- ==========================================

-- 允许认证用户上传到自己的文件夹
CREATE POLICY "Users can upload generated images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'generated-images' AND
    (storage.foldername(name))[1] = auth.uid()::text
);

-- 允许认证用户查看自己的图片
CREATE POLICY "Users can view own generated images"
ON storage.objects FOR SELECT
TO authenticated
USING (
    bucket_id = 'generated-images' AND
    (storage.foldername(name))[1] = auth.uid()::text
);

-- 允许公开访问所有生成图 (可选，如果想让图片可分享)
CREATE POLICY "Public can view generated images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'generated-images');
