// History Service - Generation history CRUD
import { supabase } from '../lib/supabaseClient'
import type { GenerationHistory } from '../types/supabase'

export interface CreateHistoryInput {
    userId: string
    originalImageUrl: string | null
    generatedImageUrl: string
    suitOption: string
    backgroundOption: string
    photoSize: string
}

/**
 * 保存生成记录
 */
export const saveGenerationRecord = async (
    input: CreateHistoryInput
): Promise<GenerationHistory | null> => {
    const { data, error } = await supabase
        .from('generation_history')
        .insert({
            user_id: input.userId,
            original_image_url: input.originalImageUrl,
            generated_image_url: input.generatedImageUrl,
            suit_option: input.suitOption,
            background_option: input.backgroundOption,
            photo_size: input.photoSize,
        })
        .select()
        .single()

    if (error) {
        console.error('Save generation record error:', error)
        return null
    }

    return data
}

/**
 * 获取用户生成历史
 */
export const getGenerationHistory = async (
    userId: string,
    limit: number = 20
): Promise<GenerationHistory[]> => {
    const { data, error } = await supabase
        .from('generation_history')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit)

    if (error) {
        console.error('Get generation history error:', error)
        return []
    }

    return data || []
}

/**
 * 删除生成记录
 */
export const deleteGenerationRecord = async (
    id: string,
    userId: string
): Promise<boolean> => {
    const { error } = await supabase
        .from('generation_history')
        .delete()
        .eq('id', id)
        .eq('user_id', userId)

    if (error) {
        console.error('Delete generation record error:', error)
        return false
    }

    return true
}

/**
 * 获取单条生成记录
 */
export const getGenerationRecord = async (
    id: string
): Promise<GenerationHistory | null> => {
    const { data, error } = await supabase
        .from('generation_history')
        .select('*')
        .eq('id', id)
        .single()

    if (error) {
        console.error('Get generation record error:', error)
        return null
    }

    return data
}
