// Storage Service - Supabase Storage for images
import { supabase } from '../lib/supabaseClient'

const ORIGINAL_BUCKET = 'original-images'
const GENERATED_BUCKET = 'generated-images'

/**
 * 将 base64 图片转换为 Blob
 */
const base64ToBlob = (base64: string): Blob => {
    const cleanBase64 = base64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '')
    const byteCharacters = atob(cleanBase64)
    const byteNumbers = new Array(byteCharacters.length)
    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i)
    }
    const byteArray = new Uint8Array(byteNumbers)
    return new Blob([byteArray], { type: 'image/jpeg' })
}

/**
 * 上传原始图片
 */
export const uploadOriginalImage = async (
    userId: string,
    base64Image: string
): Promise<string | null> => {
    try {
        const blob = base64ToBlob(base64Image)
        const fileName = `${userId}/${Date.now()}.jpg`

        const { error } = await supabase.storage
            .from(ORIGINAL_BUCKET)
            .upload(fileName, blob, {
                contentType: 'image/jpeg',
                upsert: false,
            })

        if (error) {
            console.error('Upload original image error:', error)
            return null
        }

        const { data: urlData } = supabase.storage
            .from(ORIGINAL_BUCKET)
            .getPublicUrl(fileName)

        return urlData.publicUrl
    } catch (e) {
        console.error('Upload original image exception:', e)
        return null
    }
}

/**
 * 上传生成的图片
 */
export const uploadGeneratedImage = async (
    userId: string,
    imageUrl: string
): Promise<string | null> => {
    try {
        // 如果是远程 URL，先下载
        let blob: Blob
        if (imageUrl.startsWith('http')) {
            const response = await fetch(imageUrl)
            blob = await response.blob()
        } else {
            blob = base64ToBlob(imageUrl)
        }

        const fileName = `${userId}/${Date.now()}.jpg`

        const { error } = await supabase.storage
            .from(GENERATED_BUCKET)
            .upload(fileName, blob, {
                contentType: 'image/jpeg',
                upsert: false,
            })

        if (error) {
            console.error('Upload generated image error:', error)
            return null
        }

        const { data: urlData } = supabase.storage
            .from(GENERATED_BUCKET)
            .getPublicUrl(fileName)

        return urlData.publicUrl
    } catch (e) {
        console.error('Upload generated image exception:', e)
        return null
    }
}

/**
 * 删除图片
 */
export const deleteImage = async (
    bucket: 'original' | 'generated',
    path: string
): Promise<boolean> => {
    const bucketName = bucket === 'original' ? ORIGINAL_BUCKET : GENERATED_BUCKET
    const { error } = await supabase.storage.from(bucketName).remove([path])
    return !error
}
