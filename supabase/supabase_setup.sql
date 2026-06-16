-- Supabase Database Setup Script
-- Photo2Profession 数据库表结构
-- 请在 Supabase Dashboard -> SQL Editor 中执行此脚本

-- ==========================================
-- 1. 创建 profiles 表 (用户资料)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username TEXT,
    avatar_url TEXT,
    ai_credits INTEGER DEFAULT 100,
    membership_type TEXT DEFAULT 'free',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 启用 RLS (Row Level Security)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 用户可以查看自己的资料
CREATE POLICY "Users can view own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

-- 用户可以更新自己的资料
CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- 用户可以插入自己的资料
CREATE POLICY "Users can insert own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- 创建触发器自动更新 updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ==========================================
-- 2. 创建 generation_history 表 (生成历史)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.generation_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    original_image_url TEXT,
    generated_image_url TEXT NOT NULL,
    suit_option TEXT NOT NULL,
    background_option TEXT NOT NULL,
    photo_size TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 启用 RLS
ALTER TABLE public.generation_history ENABLE ROW LEVEL SECURITY;

-- 用户可以查看自己的生成历史
CREATE POLICY "Users can view own history" ON public.generation_history
    FOR SELECT USING (auth.uid() = user_id);

-- 用户可以插入自己的生成历史
CREATE POLICY "Users can insert own history" ON public.generation_history
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 用户可以删除自己的生成历史
CREATE POLICY "Users can delete own history" ON public.generation_history
    FOR DELETE USING (auth.uid() = user_id);

-- 创建索引提高查询性能
CREATE INDEX IF NOT EXISTS idx_generation_history_user_id ON public.generation_history(user_id);
CREATE INDEX IF NOT EXISTS idx_generation_history_created_at ON public.generation_history(created_at DESC);

-- ==========================================
-- 3. 创建 Storage Buckets
-- ==========================================
-- 注意：以下 Storage bucket 需要在 Supabase Dashboard -> Storage 中手动创建:
-- 1. original-images (用于存储原始上传图片)
-- 2. generated-images (用于存储 AI 生成的图片)
-- 
-- Storage 策略设置:
-- - 允许认证用户上传到自己的文件夹 (user_id/*)
-- - 允许公开读取所有图片

-- ==========================================
-- 4. 自动创建用户资料的触发器 (可选)
-- ==========================================
-- 当新用户注册时自动创建 profile
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, username)
    VALUES (NEW.id, NEW.raw_user_meta_data->>'username');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 绑定触发器到 auth.users
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==========================================
-- 完成！
-- ==========================================
-- 执行完此脚本后，请：
-- 1. 在 Storage 中创建 'original-images' 和 'generated-images' buckets
-- 2. 为 buckets 配置合适的访问策略
