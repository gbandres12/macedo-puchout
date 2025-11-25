import React from 'react';
import { ShoppingCart, Settings } from 'lucide-react';

const Header = ({ cartCount, onOpenCart }) => {
    return (
        <header className="bg-macedo-blue text-white shadow-md">
            <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                <div className="flex items-center">
                    <img
                        src="/logo-macedo.png"
                        alt="Macedo Parafusos"
                        className="h-12 md:h-16 w-auto object-contain transition-all duration-300"
                    />
                </div>

                <button
                    onClick={onOpenCart}
                    className="relative p-2 hover:bg-gray-700 rounded-full transition-colors"
                >
                    <ShoppingCart className="w-6 h-6" />
                    {cartCount > 0 && (
                        <span className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                            {cartCount}
                        </span>
                    )}
                </button>
            </div>
        </header>
    );
};

export default Header;
