import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppRoute } from '../types';

interface UploadProps {
  setOriginalImage: (image: string) => void;
}

export const Upload: React.FC<UploadProps> = ({ setOriginalImage }) => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const albumInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  // Fallback placeholder
  const defaultBg = "https://lh3.googleusercontent.com/aida-public/AB6AXuATeeI81QQuYd6vjcED9B_A1DQ1PA61KLVDuZUIzjfvgRSeQlN_PHL5MhsQHbL8qngUOe5JbSQfhOwg3H2ZKZiKJ4iI_ZevPgzZbniNh8FTVsnTwCdFZWxn-Yao8sxu19B4EXFCeZTuWiIdvc30Z3xW8bx7E1URVsEMxhRwKB8zYu0hf8_GbXiasjov6AkMx09k43yLLTeCvLOeunamWpL6QkgRtE03m6vVH72sgMAruFl1mdz9GbsJVZMPcjDyMKNZXhXdKSmFbsY";

  // Handler for Camera/Capture (Review flow)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          const result = ev.target.result as string;
          setPreview(result);
          setOriginalImage(result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Handler for Album (Direct flow)
  const handleAlbumChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          const result = ev.target.result as string;
          setOriginalImage(result);
          navigate(AppRoute.EDITOR);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCapture = () => {
    if (preview) {
        // If we already have a preview, proceed to editor
        navigate(AppRoute.EDITOR);
    } else {
        // Trigger file input
        fileInputRef.current?.click();
    }
  };

  return (
    <div className="relative flex h-full min-h-screen w-full flex-col bg-cream font-display text-navy overflow-hidden select-none">
      
      {/* Hidden File Input for Camera */}
      <input 
        type="file" 
        accept="image/*" 
        capture="environment"
        ref={fileInputRef} 
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Hidden File Input for Album */}
      <input 
        type="file" 
        accept="image/*" 
        ref={albumInputRef} 
        onChange={handleAlbumChange}
        className="hidden"
      />

      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-4 pt-4 pb-4 bg-cream/90 backdrop-blur-md shadow-sm border-b border-navy/5">
        <button 
            onClick={() => navigate(AppRoute.HOME)}
            className="flex size-10 items-center justify-center rounded-full bg-navy/5 text-navy border border-navy/10 transition active:scale-95 hover:bg-navy/10"
        >
          <span className="material-symbols-outlined text-[24px]">close</span>
        </button>
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">第一步</span>
          <h1 className="text-base font-bold text-navy tracking-wide">上传原始照片</h1>
        </div>
        <button className="flex size-10 items-center justify-center rounded-full bg-navy/5 text-navy border border-navy/10 transition active:scale-95 hover:bg-navy/10">
          <span className="material-symbols-outlined text-[24px]">flash_on</span>
        </button>
      </header>

      {/* Camera Viewport */}
      <main className="flex-1 relative w-full bg-[#111] overflow-hidden group">
        <div 
            className="absolute inset-0 w-full h-full bg-cover bg-center opacity-90 transition-transform duration-700 ease-out" 
            style={{ 
                backgroundImage: `url('${preview || defaultBg}')`,
                transform: preview ? 'scale(1)' : 'scale(1.05)'
            }}
        ></div>
        
        {/* Dark overlay for scan effect */}
        <div className="absolute inset-0 bg-navy/20"></div>

        {/* Scan Frame Overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10 pt-16">
          <div className="relative w-[70%] max-w-[300px] aspect-[3/4]">
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 133">
              <path className="opacity-60" d="M 50 5 Q 85 5 85 45 V 75 Q 85 110 50 110 Q 15 110 15 75 V 45 Q 15 5 50 5" fill="none" stroke="white" strokeDasharray="2,2" strokeWidth="0.5"></path>
              <path d="M 25 5 H 15 V 15" fill="none" stroke="#D85838" strokeLinecap="round" strokeWidth="1.5"></path>
              <path d="M 75 5 H 85 V 15" fill="none" stroke="#D85838" strokeLinecap="round" strokeWidth="1.5"></path>
              <path d="M 15 100 V 110 H 25" fill="none" stroke="#D85838" strokeLinecap="round" strokeWidth="1.5"></path>
              <path d="M 85 100 V 110 H 75" fill="none" stroke="#D85838" strokeLinecap="round" strokeWidth="1.5"></path>
            </svg>
            {!preview && (
                 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary/80">
                    <span className="material-symbols-outlined text-[32px]">add</span>
                </div>
            )}
           
          </div>
          <p className="mt-6 text-cream font-medium text-sm tracking-wide drop-shadow-lg px-4 text-center bg-navy/80 backdrop-blur-md rounded-lg py-1.5 shadow-xl">
            请将面部对准框线
          </p>
        </div>

        {/* Lighting Hint */}
        <div className="absolute top-24 left-0 right-0 flex justify-center z-20 px-6 mt-6">
          <div className="flex items-center gap-2 pl-2 pr-4 py-1.5 bg-cream/95 backdrop-blur-xl border border-navy/5 rounded-full shadow-lg ring-1 ring-black/5 animate-fade-in-down">
            <div className="flex items-center justify-center size-5 bg-primary/20 rounded-full">
              <span className="material-symbols-outlined text-primary text-[14px]">lightbulb</span>
            </div>
            <p className="text-navy text-xs font-medium leading-normal whitespace-nowrap">提示：面朝光源效果更佳</p>
          </div>
        </div>
      </main>

      {/* Footer Controls */}
      <footer className="relative z-30 bg-cream pb-10 pt-4 rounded-t-3xl -mt-6 border-t border-white/50 shadow-[0_-10px_40px_rgba(20,35,66,0.15)]">
        
        {/* Mode Selector */}
        <div className="mb-8 w-full overflow-x-auto no-scrollbar">
          <div className="flex items-center justify-center min-w-full px-8 gap-8">
            <button className="group flex flex-col items-center gap-1 min-w-[60px]" onClick={() => albumInputRef.current?.click()}>
              <span className="text-navy/40 text-sm font-semibold tracking-wide transition-colors group-hover:text-navy/70">相册</span>
              <div className="h-1 w-1 rounded-full bg-transparent group-hover:bg-navy/10 transition-colors"></div>
            </button>
            <button className="group flex flex-col items-center gap-1 min-w-[60px]">
              <span className="text-navy text-sm font-bold tracking-wide">拍照</span>
              <div className="h-1 w-1 rounded-full bg-primary shadow-[0_0_8px_rgba(216,88,56,0.5)]"></div>
            </button>
            <button className="group flex flex-col items-center gap-1 min-w-[60px]">
              <span className="text-navy/40 text-sm font-semibold tracking-wide transition-colors group-hover:text-navy/70 whitespace-nowrap">纸质扫描</span>
              <div className="h-1 w-1 rounded-full bg-transparent group-hover:bg-navy/10 transition-colors"></div>
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between px-10">
          <button 
            className="flex flex-col items-center justify-center gap-1 active:scale-95 transition-transform duration-200"
            onClick={() => albumInputRef.current?.click()}
          >
            <div className="size-12 rounded-lg bg-gray-200 border-2 border-white overflow-hidden relative shadow-md ring-1 ring-navy/10">
               {/* Last photo thumb */}
              <div className="absolute inset-0 bg-cover bg-center opacity-90" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCVDyoChelwPjonONnsCDbfdltbXNPguCguT_Ijy7VW2xGPVlowNGtVTiAYPUeEBG0_1qxMXOU0dSTnKdVZ-udbuH60nhdID1VQh1-6ygXZ1PY70mDtvJVX5YSCI5bMI3q6Uc3gDUKprwsEnSMYwu9Fy0U4-Ke7g5KHlIgOcIk7g_Z7csy1g0FE4rS7GSElcX7dk85pr0QhwfzOjjwNS7vogacKUFioTYgBknmYpQqTh2dQHiNaJ70VvxdT9uORBuzRblPVp4jgX_A")' }}></div>
            </div>
          </button>
          
          {/* Shutter Button */}
          <button 
            className="group relative flex items-center justify-center active:scale-95 transition-transform duration-100"
            onClick={handleCapture}
          >
            <div className="size-[72px] rounded-full border-[4px] border-navy/10 transition-colors group-hover:border-navy/20"></div>
            <div className={`absolute size-[58px] rounded-full bg-primary transition-all duration-200 group-active:scale-95 shadow-[0_4px_12px_rgba(216,88,56,0.4)] ${preview ? 'ring-4 ring-white' : ''}`}>
                 {preview && <span className="absolute inset-0 flex items-center justify-center material-symbols-outlined text-white text-3xl">check</span>}
            </div>
          </button>

          <button className="flex items-center justify-center size-12 rounded-full bg-navy/5 hover:bg-navy/10 transition-colors active:scale-95 text-navy/80">
            <span className="material-symbols-outlined text-[28px]">flip_camera_ios</span>
          </button>
        </div>
        <div className="h-4"></div>
      </footer>
    </div>
  );
};