import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AppRoute } from '../types';

export const Navigation: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const getIconStyle = (route: AppRoute) => {
    const isActive = location.pathname === route;
    return isActive ? "text-primary" : "text-navy-600/60";
  };

  const getTextStyle = (route: AppRoute) => {
    const isActive = location.pathname === route;
    return isActive ? "text-primary" : "text-navy-600/60";
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-navy-900/10 bg-cream/95 backdrop-blur-lg pb-6">
      <div className="flex items-center justify-around h-16 max-w-md mx-auto">
        <button
          onClick={() => navigate(AppRoute.HOME)}
          className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-colors ${getTextStyle(AppRoute.HOME)}`}
        >
          <span className={`material-symbols-outlined ${location.pathname === AppRoute.HOME ? 'filled' : ''}`} style={{ fontSize: '24px', fontVariationSettings: location.pathname === AppRoute.HOME ? "'FILL' 1" : "'FILL' 0" }}>home</span>
          <span className="text-[10px] font-medium">首页</span>
        </button>



        <button
          onClick={() => navigate(AppRoute.PROFILE)}
          className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-colors ${getTextStyle(AppRoute.PROFILE)}`}
        >
          <span className={`material-symbols-outlined ${location.pathname === AppRoute.PROFILE ? 'filled' : ''}`} style={{ fontSize: '24px', fontVariationSettings: location.pathname === AppRoute.PROFILE ? "'FILL' 1" : "'FILL' 0" }}>person</span>
          <span className="text-[10px] font-medium">个人中心</span>
        </button>
      </div>
    </div>
  );
};