import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signIn, signUp } from '../services/authService';
import { AppRoute } from '../types';

export const Login: React.FC = () => {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            if (isLogin) {
                const { error } = await signIn(email, password);
                if (error) {
                    setError(error.message);
                } else {
                    navigate(AppRoute.HOME);
                }
            } else {
                if (!username.trim()) {
                    setError('请输入用户名');
                    setLoading(false);
                    return;
                }
                const { error } = await signUp(email, password, username);
                if (error) {
                    setError(error.message);
                } else {
                    navigate(AppRoute.HOME);
                }
            }
        } catch (e) {
            setError('操作失败，请重试');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative flex h-full min-h-screen w-full flex-col overflow-x-hidden bg-cream font-display">
            {/* Background decoration */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[150px] pointer-events-none"></div>

            <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 relative z-10">
                {/* Logo */}
                <div className="flex items-center gap-3 mb-8">
                    <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-orange-300 shadow-lg shadow-primary/30">
                        <span className="material-symbols-outlined text-white text-3xl">auto_fix_high</span>
                    </div>
                    <div className="flex flex-col">
                        <h1 className="text-2xl font-bold text-navy tracking-tight">Photo2Profession</h1>
                        <p className="text-sm text-navy-600">AI 专业头像生成</p>
                    </div>
                </div>

                {/* Form Card */}
                <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-navy-50 p-6">
                    <h2 className="text-xl font-bold text-navy text-center mb-6">
                        {isLogin ? '欢迎回来' : '创建账户'}
                    </h2>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        {!isLogin && (
                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-medium text-navy-700">用户名</label>
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="请输入用户名"
                                    className="w-full px-4 py-3 rounded-xl border border-navy-100 bg-cream-50 text-navy placeholder:text-navy-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                                />
                            </div>
                        )}

                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-navy-700">邮箱</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="请输入邮箱"
                                required
                                className="w-full px-4 py-3 rounded-xl border border-navy-100 bg-cream-50 text-navy placeholder:text-navy-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-navy-700">密码</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="请输入密码"
                                required
                                minLength={6}
                                className="w-full px-4 py-3 rounded-xl border border-navy-100 bg-cream-50 text-navy placeholder:text-navy-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full mt-2 bg-primary hover:bg-primary-hover text-white font-bold py-3.5 rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 ${loading ? 'opacity-70 cursor-wait' : ''}`}
                        >
                            {loading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    <span>处理中...</span>
                                </>
                            ) : (
                                <span>{isLogin ? '登录' : '注册'}</span>
                            )}
                        </button>
                    </form>

                    <div className="mt-6 pt-6 border-t border-navy-50 text-center">
                        <p className="text-sm text-navy-600">
                            {isLogin ? '还没有账户？' : '已有账户？'}
                            <button
                                onClick={() => {
                                    setIsLogin(!isLogin);
                                    setError(null);
                                }}
                                className="ml-1 text-primary font-semibold hover:underline"
                            >
                                {isLogin ? '立即注册' : '立即登录'}
                            </button>
                        </p>
                    </div>
                </div>


            </div>
        </div>
    );
};
