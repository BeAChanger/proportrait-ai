import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AppRoute } from '../types';
import { Navigation } from '../components/Navigation';
import { useAuth } from '../contexts/AuthContext';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleStartJourney = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }

    if (!user) {
      const shouldLogin = window.confirm("请先登录后再开始旅程。是否前往登录页面？");
      if (shouldLogin) {
        navigate(AppRoute.LOGIN);
      }
    } else {
      navigate(AppRoute.UPLOAD);
    }
  };

  return (
    <div className="relative flex h-full min-h-screen w-full flex-col overflow-x-hidden bg-cream pb-24 font-display">
      {/* Header */}
      <div className="sticky top-0 z-20 flex items-center bg-cream/90 backdrop-blur-sm p-4 pb-2 justify-between border-b border-navy-900/5">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-orange-300 p-0.5">
            <div
              className="bg-center bg-no-repeat h-full w-full bg-cover rounded-full bg-cream"
              style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuB2Cvix3PDtGP1xFhUXd3TR_NksW2I0PkX4pl4U0qVBHKDQtszG_cPHiBleTq5YLzKp49znHs0eWiQr2oF5aNPHfWKHlbxPl-84mwEu_bnTW9YmfIDRVQakTWYabPj9gqOcEBYPXddgk8K8fQrpBxU1s59s0R5aM2v-Qp8MV_pgVWODtD2d5sHDOBmGQgkrJMlg5-aJ7KFPX1porMlcpx0gtmVNxCTfS30Jv1AGEfK_NORsOnxmzzBvj6f8y7LzGExfuoH3MqJH5wo")' }}
            ></div>
          </div>
          <div className="flex flex-col">
            <h2 className="text-sm font-medium text-navy-600">欢迎回来，</h2>
            <h1 className="text-lg font-bold leading-none tracking-tight text-navy">Alex Sterling</h1>
          </div>
        </div>
        <div className="flex items-center justify-end">
          <button className="flex size-10 items-center justify-center rounded-full hover:bg-navy-900/5 transition-colors">
            <span className="material-symbols-outlined text-navy" style={{ fontSize: '24px' }}>settings</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 py-6 w-full max-w-md mx-auto flex-1 flex flex-col">
        {/* Quest Card */}
        <div className="relative w-full rounded-2xl overflow-hidden bg-cream-50 border border-primary/20 shadow-xl p-6 flex flex-col items-start gap-4 flex-1 min-h-[500px]">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold mb-1 uppercase tracking-wide">
            <span className="material-symbols-outlined text-[16px]">stars</span>
            <span>史诗级任务</span>
          </div>

          <h2 className="text-2xl font-bold text-navy leading-tight mb-2">
            让照片焕发<br />全新职业风采
          </h2>

          <p className="text-navy-600 text-sm mb-4 max-w-[90%]">
            上传旧照、拍立得拍的、电子照等照片，AI 智能重绘，一键生成高清专业商务头像。
          </p>

          <div className="w-full aspect-[4/5] relative rounded-2xl border border-primary/20 overflow-hidden shadow-2xl bg-gradient-to-br from-cream-50 to-[#FFF0E5] group cursor-pointer flex items-center justify-center gap-2 p-2" onClick={() => handleStartJourney()}>

            {/* Left Card: Old Photo */}
            <div className="relative w-[48%] h-[85%] transform -rotate-2 hover:rotate-0 transition-all duration-500 z-10">
              <div className="absolute inset-0 bg-white p-1.5 shadow-[0_4px_12px_rgba(0,0,0,0.15)] rounded-sm">
                <img
                  src="/demo-before.png"
                  alt="Old photo"
                  className="w-full h-full object-cover filter sepia-[0.15]"
                />
              </div>
            </div>

            {/* Arrow Icon */}
            <div className="absolute z-30 bg-white p-2 rounded-full shadow-lg text-primary flex items-center justify-center border border-primary/10">
              <span className="material-symbols-outlined text-xl">arrow_right_alt</span>
            </div>

            {/* Right Card: New Photo */}
            <div className="relative w-[48%] h-[85%] transform rotate-2 hover:rotate-0 transition-all duration-500 z-20">
              <div className="absolute inset-0 bg-white p-1 shadow-[0_8px_20px_rgba(217,93,57,0.2)] rounded-lg overflow-hidden border border-primary/10">
                <img
                  src="/demo-after.png"
                  alt="New professional photo"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Button Overlay */}
            <button
              onClick={handleStartJourney}
              className="absolute bottom-6 z-40 flex items-center gap-2 bg-gradient-to-r from-[#D95D39] to-[#D05130] hover:from-[#c95332] hover:to-[#c24828] shadow-xl shadow-[#D95D39]/40 rounded-full px-6 py-3 text-white transition-all hover:scale-105 active:scale-95 border border-white/20"
            >
              <span className="text-sm font-bold tracking-wide">开始旅程</span>
              <span className="material-symbols-outlined text-white text-[18px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>

      <Navigation />
    </div>
  );
};