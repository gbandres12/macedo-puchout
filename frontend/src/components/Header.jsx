import React from 'react';
import { ShoppingCart, Search, Menu, User, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';

const Header = ({ cartCount, onOpenCart, searchTerm, onSearchChange, mode }) => {
    return (
        <header className="bg-macedo-blue text-white shadow-premium sticky top-0 z-50">
            <div className="container mx-auto px-4 py-3">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    {/* Logo and Menu */}
                    <div className="flex items-center justify-between w-full md:w-auto">
                        <div className="flex items-center gap-4">
                            <button className="md:hidden p-2 hover:bg-white/10 rounded-lg">
                                <Menu className="w-6 h-6" />
                            </button>
                            <img
                                src="/logo-macedo.png"
                                alt="Macedo Parafusos"
                                className="h-10 md:h-12 w-auto object-contain brightness-110"
                            />
                            {mode === 'punchout' && (
                                <span className="hidden lg:flex items-center gap-1.5 bg-macedo-orange/20 text-macedo-orange text-[10px] font-black px-2.5 py-1 rounded-full border border-macedo-orange/30 uppercase tracking-[0.05em] animate-in fade-in slide-in-from-left-2 duration-700">
                                    <span className="w-1.5 h-1.5 bg-macedo-orange rounded-full animate-pulse" />
                                    Portal Corporativo
                                </span>
                            )}
                        </div>
                        <div className="md:hidden flex items-center gap-2">
                            <button
                                onClick={onOpenCart}
                                className="relative p-2 hover:bg-white/10 rounded-full transition-all"
                            >
                                <ShoppingCart className="w-6 h-6" />
                                {cartCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-macedo-orange text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-lg border-2 border-macedo-blue">
                                        {cartCount}
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Proactive Search Bar */}
                    <div className="flex-1 w-full max-w-2xl relative">
                        <div className="relative group">
                            <input
                                type="text"
                                placeholder="O que você está procurando hoje? (Ex: Parafuso Sextavado, Broca...)"
                                className="w-full bg-white/10 border border-white/20 text-white placeholder-white/50 pl-12 pr-4 py-2.5 rounded-lg focus:outline-none focus:bg-white focus:text-macedo-blue focus:placeholder-gray-400 transition-all duration-300"
                                value={searchTerm}
                                onChange={(e) => onSearchChange(e.target.value)}
                            />
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50 group-focus-within:text-macedo-blue transition-colors" />
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="hidden md:flex items-center gap-6">
                        <Link to="/admin" className="flex items-center gap-2 text-sm font-medium text-white/80 cursor-pointer hover:text-white transition-colors border-r border-white/20 pr-6 mr-0">
                            <Settings className="w-5 h-5 text-macedo-orange" />
                            <span>Painel Admin</span>
                        </Link>
                        <div className="flex items-center gap-2 text-sm font-medium text-white/80 cursor-pointer hover:text-white transition-colors">
                            <User className="w-5 h-5" />
                            <span>Minha Conta</span>
                        </div>
                        <button
                            onClick={onOpenCart}
                            className="relative flex items-center gap-2 bg-macedo-orange hover:bg-orange-600 px-4 py-2 rounded-lg transition-all font-bold shadow-lg active:scale-95"
                        >
                            <ShoppingCart className="w-5 h-5" />
                            <span>Carrinho</span>
                            {cartCount > 0 && (
                                <span className="absolute -top-2 -right-2 bg-white text-macedo-orange text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center shadow-xl border-2 border-macedo-orange">
                                    {cartCount}
                                </span>
                            )}
                        </button>
                    </div>
                </div>
            </div>
            {/* Quick Categories Bar (Subheader) */}
            <div className="bg-white/5 border-t border-white/10 hidden md:block">
                <div className="container mx-auto px-4 py-2">
                    <ul className="flex items-center gap-8 text-xs font-semibold uppercase tracking-wider text-white/60">
                        <li className="hover:text-macedo-orange cursor-pointer transition-colors">Fixadores</li>
                        <li className="hover:text-macedo-orange cursor-pointer transition-colors">Ferramentas Manuais</li>
                        <li className="hover:text-macedo-orange cursor-pointer transition-colors">Abrasivos</li>
                        <li className="hover:text-macedo-orange cursor-pointer transition-colors">EPIs</li>
                        <li className="hover:text-macedo-orange cursor-pointer transition-colors">Medição</li>
                        <li className="text-macedo-emerald">Ofertas B2B</li>
                    </ul>
                </div>
            </div>
        </header>
    );
};

export default Header;
