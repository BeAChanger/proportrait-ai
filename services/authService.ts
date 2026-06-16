// Authentication Service
import { supabase } from '../lib/supabaseClient'
import type { User, Session, AuthError } from '@supabase/supabase-js'

export interface AuthResult {
    user: User | null
    session: Session | null
    error: AuthError | null
}

/**
 * 用户注册
 */
export const signUp = async (
    email: string,
    password: string,
    username: string
): Promise<AuthResult> => {
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                username,
            },
        },
    })

    if (!error && data.user) {
        // 创建或更新用户资料 (使用 upsert 避免与触发器冲突)
        await supabase.from('profiles').upsert({
            id: data.user.id,
            username,
            ai_credits: 100, // 新用户初始额度
            membership_type: 'free',
        }, { onConflict: 'id' })
    }

    return {
        user: data.user,
        session: data.session,
        error,
    }
}

/**
 * 用户登录
 */
export const signIn = async (
    email: string,
    password: string
): Promise<AuthResult> => {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    })

    return {
        user: data.user,
        session: data.session,
        error,
    }
}

/**
 * 用户登出
 */
export const signOut = async (): Promise<{ error: AuthError | null }> => {
    const { error } = await supabase.auth.signOut()
    return { error }
}

/**
 * 获取当前用户
 */
export const getCurrentUser = async (): Promise<User | null> => {
    const { data: { user } } = await supabase.auth.getUser()
    return user
}

/**
 * 获取当前会话
 */
export const getSession = async (): Promise<Session | null> => {
    const { data: { session } } = await supabase.auth.getSession()
    return session
}

/**
 * 监听认证状态变化
 */
export const onAuthStateChange = (
    callback: (event: string, session: Session | null) => void
) => {
    return supabase.auth.onAuthStateChange(callback)
}
