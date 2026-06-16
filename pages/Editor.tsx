import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppRoute, SuitOption, BackgroundOption } from '../types';
import { generateProfessionalHeadshot } from '../services/soraImageService';
import { saveGenerationRecord } from '../services/historyService';
import { uploadOriginalImage, uploadGeneratedImage } from '../services/storageService';
import { useAuth } from '../contexts/AuthContext';

interface EditorProps {
  originalImage: string | null;
  setGeneratedImage: (image: string) => void;
  generatedImage: string | null;
}

const NAVY_URL = 'https://lh3.googleusercontent.com/aida-public/AB6AXuC8s0IGzWbOnmxxu-QhTXizZgJvW0ZUsY7WmQrsaqUqdtSGwiX4HjhX9Vdvjia6g6JhytdJc7G_eqiWyvQoeS8QQnempDxj96yo5GT3lC3ejQ-hySComsF0H1RWRkNkpV5XLYOC6Q5lPGvjue5VywRgUM6Kz3ZleLBfY8Hne9HqmuRyTX5y8cLHUDxxzy84GqXU5ssqwIAhYcAoyT80WZCCCQ11EHwehxB0TkFT6y7JNcSjGS3OOIdcJIlqLqOengMcYNrqFMgaOT0';
const GREY_URL = 'https://lh3.googleusercontent.com/aida-public/AB6AXuCInTd5GOIQAoVQPl4wAr89vzgasvrffEPRQLeTAzlZm_IXod_BzVEJNYZLOGlxVc5JJNshetAZqxidNAGRMIQBqfsttK_n1hzeBqlgTDPRWUBp_5rgGZXg4ZU06BSkct-1oAbQuXHB78AokZWPrMG5d34spdLT-PFYEjGAEw4ubnH1iUuIEVSMELzA9ZPOx_vWrXE9VyvfiiObMU9b9io8v-6-XzenhyWy1usKQlqOywNTkGhtQZEDYF8TCkis_TeCAQkE2asmee4';
const TUX_URL = 'https://lh3.googleusercontent.com/aida-public/AB6AXuBzxI45z4b2ute0FXuSwJbO1BoeYtQ60PQ_5AE9VP81Rc1wW2X3j-VygVdmhKVFGiylD43lWFSFbOa4U7_bgx9XzFuI9vXYJWlBMkVF0_QPYZjAiTsC_A3_bX2PicgKRvPpejo1HiiJHdEaW74mVSMZz1mQozq-yC1Pz4EPihUbOHiPj0K_udbrW4QS_gZXhsV1r4ZvdAgEKr6gwf-4PCxqgSoq7h6wlUPp2eFnR84fo-d2VXlLw30EZaiFo1x3tkIA-JUtB-i_j8Q';
const WHITE_URL = 'https://lh3.googleusercontent.com/aida-public/AB6AXuCXlGNnWYofagHUkdZXochUZb0-X4KvX9xe90bNr5hLurZR_vn2D0uXZo7UmAp5br09bDHYzW_W_BbSU10lwBIT-H6vdrgvR36Qvkj58tVf-Lrxs8dhl0WZLxlmAjmSpidSuUmiR-EvYiEedIH7oF908jtA5rPkTbhybkMk5_dA1RqiRb8JTV3iqhg02a92Qni-FIu0f_dFsrtOTfi0vbLYPyut09dHdAAw4yZ2lH5goH3_uiO377347gHfxwUIjxfbwlv6VILrCWU';

const SUITS: SuitOption[] = [
  // 5 Men's Options
  {
    id: 'navy',
    name: '经典藏蓝',
    image: NAVY_URL,
    prompt: 'navy blue business suit jacket, white crisp shirt, no tie'
  },
  {
    id: 'grey',
    name: '深灰商务',
    image: GREY_URL,
    prompt: 'charcoal grey modern business suit jacket, textured fabric, white shirt'
  },
  {
    id: 'tux',
    name: '黑色礼服',
    image: TUX_URL,
    prompt: 'black formal tuxedo suit jacket, black bow tie, white formal shirt'
  },
  {
    id: 'white',
    name: '简约白衬',
    image: WHITE_URL,
    prompt: 'white oxford button-down shirt, smart casual business look, no jacket'
  },
  {
    id: 'm_stripe',
    name: '条纹西装',
    image: GREY_URL,
    prompt: 'pinstripe business suit jacket, white shirt, professional attire',
    imageStyle: { filter: 'contrast(1.2) brightness(0.95)' }
  },

  // 5 Women's Options
  {
    id: 'f_black',
    name: '女士黑西装',
    image: TUX_URL,
    prompt: 'black tailored women\'s business blazer, white blouse',
    imageStyle: { filter: 'grayscale(100%)' }
  },
  {
    id: 'f_white',
    name: '女士白衬衫',
    image: WHITE_URL,
    prompt: 'crisp white women\'s button-down blouse, professional business look'
  },
  {
    id: 'f_red',
    name: '女士红西装',
    image: NAVY_URL,
    prompt: 'red professional women\'s suit jacket, white top',
    imageStyle: { filter: 'hue-rotate(160deg) saturate(1.5)' } // Navy Blue -> Red
  },
  {
    id: 'f_beige',
    name: '女士米色',
    image: WHITE_URL,
    prompt: 'beige professional women\'s blazer, light colored business top',
    imageStyle: { filter: 'sepia(1) brightness(0.95)' }
  },
  {
    id: 'f_grey',
    name: '女士灰西装',
    image: GREY_URL,
    prompt: 'grey professional women\'s business suit jacket, white blouse'
  },
];

const BACKGROUNDS: BackgroundOption[] = [
  { id: 'white', name: '白色', image: '', colorClass: 'bg-[#FFFFFF]', prompt: 'pure clean white studio background' },
  { id: 'blue', name: '蓝色', image: '', colorClass: 'bg-[#438EDB]', prompt: 'solid blue background suitable for ID photo (RGB 67, 142, 219)' },
  { id: 'red', name: '红色', image: '', colorClass: 'bg-[#FF0000]', prompt: 'solid red background suitable for ID photo (RGB 255, 0, 0)' },
];

interface PhotoSizeOption {
  id: string;
  name: string;
  widthCm: number;
  heightCm: number;
  aspectRatio: string;
}

const PHOTO_SIZES: PhotoSizeOption[] = [
  { id: '1inch', name: '一寸', widthCm: 2.5, heightCm: 3.5, aspectRatio: '2:3' },
  { id: '2inch', name: '二寸', widthCm: 3.5, heightCm: 5.3, aspectRatio: '2:3' },
  { id: '3inch', name: '三寸', widthCm: 4.5, heightCm: 6.5, aspectRatio: '2:3' },
  { id: '5inch', name: '五寸', widthCm: 6, heightCm: 9, aspectRatio: '2:3' },
  { id: '6inch', name: '六寸', widthCm: 8, heightCm: 10, aspectRatio: '3:2' },
];

export const Editor: React.FC<EditorProps> = ({ originalImage, setGeneratedImage, generatedImage }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedSuit, setSelectedSuit] = useState<SuitOption>(SUITS[0]);
  const [selectedBg, setSelectedBg] = useState<BackgroundOption>(BACKGROUNDS[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [accordionOpen, setAccordionOpen] = useState<{ suit: boolean; bg: boolean; size: boolean }>({ suit: true, bg: false, size: false });
  const [showPreview, setShowPreview] = useState(false);
  const [selectedSize, setSelectedSize] = useState<PhotoSizeOption>(PHOTO_SIZES[0]);

  const displayImage = generatedImage || originalImage || "https://lh3.googleusercontent.com/aida-public/AB6AXuCKCg4qo3grxPfhXWtl67npAPIunN-dzwJeN6qkENh7-uo7DmUa5UE6Gq_kDkO2E4njc-GjlAw48GIfgZfKcsCy3zRiUAheipd3xzNvi8LO6FLDWzBJb7smxLyKTpGqoTrZQiCdF-D1A9P0ImdLofYfmUmwf646fq3Agf9YZRVe9AKIzwiO3eEwdE3vtVXCbyLJfB8-V4WCmAo15wf9lWmj8jPXpxYwXYLodcgAK8SG4uEWwm3gcdPY2YCgOHX3nw3_nf6l72jv8CQ";

  const handleGenerate = async () => {
    console.log('handleGenerate called, originalImage:', originalImage ? 'exists' : 'null');

    // 检查是否已登录
    if (!user) {
      const shouldLogin = window.confirm("请先登录后再生成图片。是否前往登录页面？");
      if (shouldLogin) {
        navigate(AppRoute.LOGIN);
      }
      return;
    }

    if (!originalImage) {
      alert("请先上传一张照片");
      return;
    }

    setIsGenerating(true);
    try {
      console.log('Calling generateProfessionalHeadshot...');
      const result = await generateProfessionalHeadshot(
        originalImage,
        selectedSuit.prompt,
        selectedBg.prompt
      );
      console.log('Generation result:', result);
      setGeneratedImage(result);

      // 保存到 Supabase (如果用户已登录)
      console.log('Checking user for save:', user ? `User ID: ${user.id}` : 'Not logged in');
      if (user) {
        try {
          console.log('Starting save to Supabase...');

          // 上传原图到 Storage
          console.log('Uploading original image...');
          const originalUrl = await uploadOriginalImage(user.id, originalImage);
          console.log('Original image uploaded:', originalUrl);

          // 上传生成图到 Storage
          console.log('Uploading generated image...');
          const generatedUrl = await uploadGeneratedImage(user.id, result);
          console.log('Generated image uploaded:', generatedUrl);

          // 保存记录到数据库
          console.log('Saving record to database...');
          const savedRecord = await saveGenerationRecord({
            userId: user.id,
            originalImageUrl: originalUrl,
            generatedImageUrl: generatedUrl || result, // 如果上传失败，使用原始 URL
            suitOption: selectedSuit.name,
            backgroundOption: selectedBg.name,
            photoSize: selectedSize.name,
          });
          console.log('Generation record saved to Supabase:', savedRecord);
        } catch (saveError) {
          console.error('Failed to save to Supabase:', saveError);
          // 显示错误提示，帮助调试
          alert('保存记录失败: ' + (saveError instanceof Error ? saveError.message : String(saveError)));
        }
      } else {
        console.log('User not logged in, skipping save');
      }
    } catch (e) {
      console.error('Generation error:', e);
      alert("生成失败，请重试: " + (e instanceof Error ? e.message : String(e)));
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleAccordion = (section: 'suit' | 'bg' | 'size') => {
    setAccordionOpen(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleBgSelect = (bg: BackgroundOption) => {
    setSelectedBg(bg);
  };

  const handleImageClick = () => {
    if (generatedImage && !isGenerating) {
      setShowPreview(true);
    }
  };

  const handleSaveImage = async () => {
    if (!generatedImage) return;
    try {
      const response = await fetch(generatedImage);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `professional-headshot-${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Save failed:', e);
      // Fallback: open in new tab
      window.open(generatedImage, '_blank');
    }
  };

  return (
    <div className="relative flex h-full min-h-screen w-full flex-col max-w-md mx-auto bg-cream-50 shadow-2xl overflow-hidden border-x border-navy-50 font-display">

      {/* Header */}
      <div className="flex items-center px-4 pt-4 pb-3 justify-between z-10 bg-cream/90 backdrop-blur-sm sticky top-0 border-b border-navy-50 text-navy">
        <button
          onClick={() => navigate(AppRoute.HOME)}
          className="flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-navy-50 transition-colors text-navy"
        >
          <span className="material-symbols-outlined text-xl">arrow_back</span>
        </button>
        <h2 className="text-lg font-bold leading-tight flex-1 text-center text-navy">细节精修</h2>
        <button className="flex size-10 items-center justify-center rounded-full hover:bg-navy-50 transition-colors text-navy">
          <span className="material-symbols-outlined text-xl">history</span>
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden flex-col">
        {/* Main Image Area */}
        <div className="w-full flex-1 flex items-center justify-center p-6 bg-[#FAF8F5] relative group">
          <div
            className={`relative w-full aspect-[3/4] rounded-lg overflow-hidden border border-navy-50 bg-white shadow-xl max-w-xs mx-auto ${generatedImage && !isGenerating ? 'cursor-pointer hover:shadow-2xl transition-shadow' : ''}`}
            onClick={handleImageClick}
          >
            <div
              className="absolute inset-0 w-full h-full bg-center bg-cover bg-no-repeat transition-all duration-300"
              style={{ backgroundImage: `url("${displayImage}")` }}
            >
              {isGenerating && (
                <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center text-white">
                  <div className="w-12 h-12 border-4 border-white/30 border-t-primary rounded-full animate-spin mb-4"></div>
                  <span className="font-medium tracking-wide text-sm">AI生成中，请耐心等候！</span>
                </div>
              )}
              {generatedImage && !isGenerating && (
                <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
                  点击查看大图
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Controls Section */}
        <div className="bg-white border-t border-navy-50 pb-24 overflow-y-auto no-scrollbar max-h-[50vh] rounded-t-2xl shadow-[0_-5px_20px_-5px_rgba(0,0,0,0.05)] z-20">

          {/* Suit Selection */}
          <div className="border-b border-navy-50/60">
            <button
              className="flex justify-between items-center w-full p-4 text-navy hover:bg-navy-50/50 transition-colors"
              onClick={() => toggleAccordion('suit')}
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-base">checkroom</span>
                <span className="text-sm font-bold uppercase tracking-wide text-navy">服装</span>
              </div>
              <span className={`material-symbols-outlined text-navy-600/50 text-base transition-transform duration-300 ${accordionOpen.suit ? 'rotate-180' : ''}`}>expand_more</span>
            </button>

            <div className={`overflow-hidden transition-all duration-300 ease-in-out ${accordionOpen.suit ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
              <div className="px-4 pb-4 flex flex-col gap-4">
                <div className="flex justify-between items-end">
                  <h3 className="text-xs font-semibold text-navy-600/70 uppercase tracking-wide">选择款式</h3>
                </div>
                <div className="flex overflow-x-auto no-scrollbar pb-2 gap-3 snap-x snap-mandatory">
                  {SUITS.map(suit => (
                    <div
                      key={suit.id}
                      className="snap-start shrink-0 flex flex-col gap-1 w-20 cursor-pointer group"
                      onClick={() => setSelectedSuit(suit)}
                    >
                      <div className={`relative w-20 h-20 rounded-lg overflow-hidden border ${selectedSuit.id === suit.id ? 'border-primary ring-2 ring-primary' : 'border-navy-100'} bg-white transition-all shadow-sm`}>
                        <div
                          className="absolute inset-0 bg-cover bg-center transition-all duration-300"
                          style={{
                            backgroundImage: `url("${suit.image}")`,
                            ...(suit.imageStyle || {})
                          }}
                        ></div>
                        {selectedSuit.id === suit.id && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                            <div className="bg-primary text-white rounded-full p-0.5 shadow-lg flex">
                              <span className="material-symbols-outlined text-xs font-bold block">check</span>
                            </div>
                          </div>
                        )}
                      </div>
                      <p className={`text-center text-xs font-medium ${selectedSuit.id === suit.id ? 'text-primary' : 'text-navy-600'}`}>{suit.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Background Selection */}
          <div className="border-b border-navy-50/60">
            <button
              className="flex justify-between items-center w-full p-4 text-navy hover:bg-navy-50/50 transition-colors"
              onClick={() => toggleAccordion('bg')}
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-navy-600/50 text-base">wallpaper</span>
                <span className="text-sm font-bold uppercase tracking-wide text-navy">背景</span>
              </div>
              <span className={`material-symbols-outlined text-navy-600/50 text-base transition-transform duration-300 ${accordionOpen.bg ? 'rotate-180' : ''}`}>expand_more</span>
            </button>

            <div className={`overflow-hidden transition-all duration-300 ease-in-out ${accordionOpen.bg ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
              <div className="px-4 pb-4 flex flex-col gap-4">
                <h3 className="text-xs font-semibold text-navy-600/70 uppercase tracking-wide">快速换底</h3>
                <div className="flex overflow-x-auto no-scrollbar pb-2 gap-4">
                  {BACKGROUNDS.map(bg => (
                    <div
                      key={bg.id}
                      className="group relative flex flex-col items-center gap-2 cursor-pointer"
                      onClick={() => handleBgSelect(bg)}
                    >
                      <div className={`size-10 rounded-full border ${selectedBg.id === bg.id ? 'ring-2 ring-primary border-primary' : 'border-navy-100'} ${bg.colorClass} shadow-sm transition-all`}></div>
                      <span className={`text-xs font-medium ${selectedBg.id === bg.id ? 'text-primary' : 'text-navy-600'}`}>{bg.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Photo Size Selection */}
          <div className="border-b border-navy-50/60">
            <button
              className="flex justify-between items-center w-full p-4 text-navy hover:bg-navy-50/50 transition-colors"
              onClick={() => toggleAccordion('size')}
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-navy-600/50 text-base">photo_size_select_large</span>
                <span className="text-sm font-bold uppercase tracking-wide text-navy">尺寸</span>
              </div>
              <span className={`material-symbols-outlined text-navy-600/50 text-base transition-transform duration-300 ${accordionOpen.size ? 'rotate-180' : ''}`}>expand_more</span>
            </button>

            <div className={`overflow-hidden transition-all duration-300 ease-in-out ${accordionOpen.size ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
              <div className="px-4 pb-4 flex flex-col gap-4">
                <h3 className="text-xs font-semibold text-navy-600/70 uppercase tracking-wide">选择照片尺寸</h3>
                <div className="grid grid-cols-3 gap-2">
                  {PHOTO_SIZES.map(size => (
                    <div
                      key={size.id}
                      className={`relative flex flex-col items-center justify-center p-3 rounded-lg border cursor-pointer transition-all ${selectedSize.id === size.id
                        ? 'border-primary bg-primary/5 ring-2 ring-primary'
                        : 'border-navy-100 hover:border-navy-200 bg-white'
                        }`}
                      onClick={() => setSelectedSize(size)}
                    >
                      <span className={`text-sm font-bold ${selectedSize.id === size.id ? 'text-primary' : 'text-navy'}`}>
                        {size.name}
                      </span>
                      <span className={`text-xs ${selectedSize.id === size.id ? 'text-primary/70' : 'text-navy-600/60'}`}>
                        {size.widthCm}×{size.heightCm}cm
                      </span>
                      {selectedSize.id === size.id && (
                        <div className="absolute top-1 right-1 bg-primary text-white rounded-full p-0.5 flex">
                          <span className="material-symbols-outlined text-xs">check</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Floating Action Button */}
        <div className="absolute bottom-0 left-0 w-full bg-white/90 backdrop-blur-md border-t border-navy-50 p-4 pb-6 z-30">
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className={`w-full bg-primary hover:bg-primary-hover text-white font-bold h-12 rounded-lg shadow-lg shadow-primary/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${isGenerating ? 'opacity-80 cursor-wait' : ''}`}
          >
            {isGenerating ? (
              <span>生成中...</span>
            ) : (
              <>
                <span className="material-symbols-outlined text-xl">auto_fix_high</span>
                <span>立即生成</span>
              </>
            )}

          </button>
        </div>
      </div>

      {/* Image Preview Modal */}
      {showPreview && generatedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setShowPreview(false)}
        >
          <img
            src={generatedImage}
            alt="Generated headshot"
            className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};