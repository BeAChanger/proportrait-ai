import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppRoute } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { signOut } from '../services/authService';

export const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { user, profile, loading } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await signOut();
    setLoggingOut(false);
    navigate(AppRoute.HOME);
  };

  // 默认头像 URL
  const defaultAvatar = "https://lh3.googleusercontent.com/aida-public/AB6AXuCTCaTmpmAjkaML6vw96kBeKgC17YadNAEQxZ04SVOEY1nMWqgdLhD7Zxv2kn1HuSY7Y01NdyckpJSoBU5pzxQJGg0m8TURAIdtrDHXRTH3E99Uhrb_BxU09dHKMA5MzULvtVEnCwfGqKRWo6Qln0tL-bSUYYGy2Ey_DAxGJy6TQoiPg-J3Jr7eYU32RDN65lCVdQchxNNnAXsO4sRfUbNlEUJwrSoKOhJR5tvii3RGQpXT1VzCNIKV_F5SE2sEx_HfFFQfcRC6B7A";

  // 显示用户名
  const displayName = profile?.username || user?.email?.split('@')[0] || '访客';
  const membershipType = profile?.membership_type === 'premium' ? '高级会员' : (user ? '普通会员' : '未登录');
  const aiCredits = profile?.ai_credits ?? 0;
  const avatarUrl = profile?.avatar_url || defaultAvatar;

  return (
    <div className="bg-cream text-navy-900 font-display overflow-x-hidden min-h-screen pb-20">
      <header className="sticky top-0 z-50 bg-cream/90 backdrop-blur-md border-b border-navy-900/5">
        <div className="flex items-center px-4 py-3 justify-between">
          <button
            onClick={() => navigate(AppRoute.HOME)}
            className="flex items-center justify-center p-2 rounded-full hover:bg-navy-900/5 transition-colors"
          >
            <span className="material-symbols-outlined text-navy-900" style={{ fontSize: '24px' }}>arrow_back</span>
          </button>
          <h1 className="text-lg font-bold tracking-tight text-navy-900">个人中心</h1>
          <button className="flex items-center justify-center p-2 rounded-full hover:bg-navy-900/5 transition-colors">
            <span className="material-symbols-outlined text-navy-900" style={{ fontSize: '24px' }}>more_vert</span>
          </button>
        </div>
      </header>

      <main className="flex flex-col pb-8">
        {/* Profile Card */}
        <section className="relative flex flex-col items-center pt-8 pb-6 px-4">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-primary/10 rounded-full blur-[100px] pointer-events-none"></div>

          <div className="relative z-10 flex flex-col items-center gap-4 w-full">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-br from-primary to-navy-900 rounded-full opacity-75 blur group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
              <div
                className="relative aspect-square w-32 h-32 rounded-full border-4 border-cream bg-gray-200 overflow-hidden shadow-xl"
                style={{ backgroundImage: `url("${avatarUrl}")`, backgroundSize: 'cover', backgroundPosition: 'center' }}
              ></div>
              <div className="absolute bottom-1 right-1 bg-navy-900 text-white p-1.5 rounded-full border-[3px] border-cream flex items-center justify-center shadow-sm">
                <span className="material-symbols-outlined text-[16px]">edit</span>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center text-center mt-2">
              <h2 className="text-2xl font-bold tracking-tight mb-1 text-navy-900">{displayName}</h2>
              <div className="flex items-center gap-2 mb-2">
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${user ? 'bg-navy-900/5 text-navy-900' : 'bg-gray-100 text-gray-500'} border border-navy-900/10`}>
                  <span className="material-symbols-outlined text-[14px]">{user ? 'verified' : 'person'}</span>
                  {membershipType}
                </span>
              </div>
              {user && (
                <p className="text-navy-600 text-sm font-medium">剩余 AI 额度 {aiCredits}</p>
              )}
            </div>

            <div className="flex gap-3 w-full max-w-sm mt-4">
              {user ? (
                <>
                  <button className="flex-1 bg-primary hover:bg-primary-hover text-white py-2.5 px-4 rounded-xl text-sm font-semibold shadow-lg shadow-primary/20 transition-all active:scale-[0.98]">
                    购买额度
                  </button>
                  <button className="flex-1 bg-white border border-navy-200 hover:bg-cream-50 text-navy-900 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all active:scale-[0.98]">
                    编辑资料
                  </button>
                </>
              ) : (
                <button
                  onClick={() => navigate(AppRoute.LOGIN)}
                  className="flex-1 bg-primary hover:bg-primary-hover text-white py-2.5 px-4 rounded-xl text-sm font-semibold shadow-lg shadow-primary/20 transition-all active:scale-[0.98]"
                >
                  登录 / 注册
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Menu Items */}
        <div className="px-4 w-full max-w-lg mx-auto flex flex-col gap-6">
          <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-navy-100/50">
            <button
              onClick={() => navigate(AppRoute.HISTORY)}
              className="w-full flex items-center gap-4 px-4 py-4 hover:bg-cream-50 transition-colors text-left group"
            >
              <div className="flex items-center justify-center rounded-xl bg-navy-50 text-navy-900 shrink-0 w-10 h-10 group-hover:bg-navy-900 group-hover:text-white transition-colors duration-300">
                <span className="material-symbols-outlined">history</span>
              </div>
              <div className="flex flex-col flex-1">
                <span className="text-base font-semibold text-navy-900">生成历史</span>
                <span className="text-sm text-navy-600">查看历史修复记录</span>
              </div>
              <span className="material-symbols-outlined text-navy-200">chevron_right</span>
            </button>
            <div className="h-px bg-cream-200 mx-4"></div>
            <button className="w-full flex items-center gap-4 px-4 py-4 hover:bg-cream-50 transition-colors text-left group">
              <div className="flex items-center justify-center rounded-xl bg-navy-50 text-navy-900 shrink-0 w-10 h-10 group-hover:bg-navy-900 group-hover:text-white transition-colors duration-300">
                <span className="material-symbols-outlined">help</span>
              </div>
              <div className="flex flex-col flex-1">
                <span className="text-base font-semibold text-navy-900">帮助与支持</span>
                <span className="text-sm text-navy-600">常见问题，联系我们</span>
              </div>
              <span className="material-symbols-outlined text-navy-200">chevron_right</span>
            </button>
          </div>

          <div className="mt-2 mb-8">
            {user ? (
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className={`w-full py-3.5 rounded-xl border border-primary/30 bg-primary/5 text-primary font-bold text-sm hover:bg-primary/10 transition-colors flex items-center justify-center gap-2 ${loggingOut ? 'opacity-60' : ''}`}
              >
                {loggingOut ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                    <span>退出中...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>logout</span>
                    退出登录
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={() => navigate(AppRoute.LOGIN)}
                className="w-full py-3.5 rounded-xl border border-primary/30 bg-primary/5 text-primary font-bold text-sm hover:bg-primary/10 transition-colors flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>login</span>
                登录账户
              </button>
            )}
            <p className="text-center text-xs text-navy-600/60 mt-4">版本 2.4.0 (Build 1024)</p>
          </div>
        </div>
      </main>
    </div>
  );
};