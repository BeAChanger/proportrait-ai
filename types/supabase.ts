// Supabase Database Types
export interface Profile {
    id: string
    username: string | null
    avatar_url: string | null
    ai_credits: number
    membership_type: string
    created_at: string
    updated_at: string
}

export interface GenerationHistory {
    id: string
    user_id: string
    original_image_url: string | null
    generated_image_url: string
    suit_option: string
    background_option: string
    photo_size: string
    created_at: string
}
