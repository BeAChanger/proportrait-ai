import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppRoute } from '../types';
import { Navigation } from '../components/Navigation';
import { useAuth } from '../contexts/AuthContext';
import { getGenerationHistory, deleteGenerationRecord } from '../services/historyService';
import type { GenerationHistory } from '../types/supabase';

export const History: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [history, setHistory] = useState<GenerationHistory[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedItem, setSelectedItem] = useState<GenerationHistory | null>(null);

    useEffect(() => {
        const fetchHistory = async () => {
            if (!user) {
                setLoading(false);
                return;
            }

            const data = await getGenerationHistory(user.id);
            setHistory(data);
            setLoading(false);
        };

        fetchHistory();
    }, [user]);

    const handleDelete = async (id: string) => {
        if (!user) return;

        const confirmed = window.confirm('确定要删除这条记录吗？');
        if (!confirmed) return;

        const success = await deleteGenerationRecord(id, user.id);
        if (success) {
            setHistory(prev => prev.filter(item => item.id !== id));
            if (selectedItem?.id === id) {
                setSelectedItem(null);
            }
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div className="relative flex h-full min-h-screen w-full flex-col overflow-x-hidden bg-cream pb-24 font-display">
            {/* Header */}
            <header className="sticky top-0 z-20 flex items-center bg-cream/90 backdrop-blur-sm p-4 pb-3 justify-between border-b border-navy-900/5">
                <button
                    onClick={() => navigate(AppRoute.PROFILE)}
                    className="flex size-10 items-center justify-center rounded-full hover:bg-navy-900/5 transition-colors"
                >
                    <span className="material-symbols-outlined text-navy" style={{ fontSize: '24px' }}>arrow_back</span>
                </button>
                <h1 className="text-lg font-bold text-navy">生成历史</h1>
                <div className="w-10"></div>
            </header>

            {/* Content */}
            <main className="flex-1 px-4 py-6">
                {!user ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                        <span className="material-symbols-outlined text-navy-300 text-6xl mb-4">account_circle</span>
                        <p className="text-navy-600 mb-4">请先登录以查看生成历史</p>
                        <button
                            onClick={() => navigate(AppRoute.LOGIN)}
                            className="bg-primary hover:bg-primary-hover text-white font-bold py-2.5 px-6 rounded-xl shadow-lg shadow-primary/20 transition-all"
                        >
                            去登录
                        </button>
                    </div>
                ) : loading ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                    </div>
                ) : history.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                        <span className="material-symbols-outlined text-navy-300 text-6xl mb-4">history</span>
                        <p className="text-navy-600 mb-2">暂无生成记录</p>
                        <p className="text-navy-400 text-sm mb-6">快去生成您的第一张专业头像吧！</p>
                        <button
                            onClick={() => navigate(AppRoute.UPLOAD)}
                            className="bg-primary hover:bg-primary-hover text-white font-bold py-2.5 px-6 rounded-xl shadow-lg shadow-primary/20 transition-all"
                        >
                            开始生成
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-4">
                        {history.map((item) => (
                            <div
                                key={item.id}
                                className="group relative bg-white rounded-xl overflow-hidden shadow-sm border border-navy-100/50 cursor-pointer hover:shadow-lg transition-all"
                                onClick={() => setSelectedItem(item)}
                            >
                                <div
                                    className="aspect-[3/4] bg-cover bg-center"
                                    style={{ backgroundImage: `url("${item.generated_image_url}")` }}
                                ></div>
                                <div className="p-3">
                                    <p className="text-xs text-navy-500 truncate">{item.suit_option}</p>
                                    <p className="text-xs text-navy-400">{formatDate(item.created_at)}</p>
                                </div>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDelete(item.id);
                                    }}
                                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 flex items-center justify-center w-8 h-8 bg-black/50 hover:bg-red-500 rounded-full transition-all"
                                >
                                    <span className="material-symbols-outlined text-white text-sm">delete</span>
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Detail Modal */}
            {selectedItem && (
                <div
                    className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
                    onClick={() => setSelectedItem(null)}
                >
                    <div
                        className="bg-white rounded-2xl overflow-hidden max-w-md w-full max-h-[90vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="relative">
                            <img
                                src={selectedItem.generated_image_url}
                                alt="Generated"
                                className="w-full"
                            />
                            <button
                                onClick={() => setSelectedItem(null)}
                                className="absolute top-3 right-3 flex items-center justify-center w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full transition-colors"
                            >
                                <span className="material-symbols-outlined text-white">close</span>
                            </button>
                        </div>
                        <div className="p-4 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-navy-600">服装</span>
                                <span className="text-sm text-navy">{selectedItem.suit_option}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-navy-600">背景</span>
                                <span className="text-sm text-navy">{selectedItem.background_option}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-navy-600">尺寸</span>
                                <span className="text-sm text-navy">{selectedItem.photo_size}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-navy-600">生成时间</span>
                                <span className="text-sm text-navy">{formatDate(selectedItem.created_at)}</span>
                            </div>
                            <div className="pt-3 flex gap-3">
                                <a
                                    href={selectedItem.generated_image_url}
                                    download
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-1 bg-primary hover:bg-primary-hover text-white font-bold py-2.5 rounded-xl text-center transition-all"
                                >
                                    下载图片
                                </a>
                                <button
                                    onClick={() => {
                                        handleDelete(selectedItem.id);
                                        setSelectedItem(null);
                                    }}
                                    className="px-4 py-2.5 border border-red-300 text-red-500 hover:bg-red-50 font-medium rounded-xl transition-all"
                                >
                                    删除
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <Navigation />
        </div>
    );
};
