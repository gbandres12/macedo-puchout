import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, RefreshCw, ShoppingCart, Info, CheckCircle, Package, X } from 'lucide-react';

const ProductDetailModal = ({ product, isOpen, onClose, onAdd, quantity, onQuantityChange }) => {
    if (!product || !isOpen) return null;

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-macedo-blue/60 backdrop-blur-md" onClick={onClose} />
            <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden relative flex flex-col md:flex-row animate-in zoom-in-95 duration-300">
                <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full z-10 transition-colors">
                    <X className="w-6 h-6 text-gray-400" />
                </button>

                {/* Gallery Side */}
                <div className="w-full md:w-1/2 bg-white p-8 flex flex-col gap-4 border-r border-gray-100">
                    <div className="flex-1 bg-gray-50 rounded-2xl flex items-center justify-center overflow-hidden">
                        <img
                            src={`https://images.unsplash.com/photo-1530124560676-1ec793444983?auto=format&fit=crop&q=80&w=600&h=600`}
                            alt={product.name}
                            className="object-contain mix-blend-multiply transition-transform hover:scale-110 duration-700"
                        />
                    </div>
                </div>

                {/* Info Side */}
                <div className="w-full md:w-1/2 p-8 flex flex-col">
                    <div className="mb-6 mb-left text-left">
                        <span className="bg-macedo-blue/10 text-macedo-blue text-xs font-black px-3 py-1 rounded-full uppercase tracking-widest mb-4 inline-block">
                            Macedo Parafusos
                        </span>
                        <h2 className="text-2xl font-black text-macedo-blue mb-2 leading-tight">{product.name}</h2>
                        <p className="text-gray-500 text-sm leading-relaxed">{product.description}</p>
                    </div>

                    <div className="mb-8">
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 border-b pb-2 text-left">Especificações Técnicas</h4>
                        <table className="w-full text-sm">
                            <tbody className="divide-y divide-gray-100">
                                <tr>
                                    <td className="py-2 font-bold text-gray-400 uppercase text-[10px] text-left">Manufacturer</td>
                                    <td className="py-2 text-right text-macedo-blue font-medium">Macedo Parafusos</td>
                                </tr>
                                <tr>
                                    <td className="py-2 font-bold text-gray-400 uppercase text-[10px] text-left">UNSPSC </td>
                                    <td className="py-2 text-right text-macedo-blue font-medium">{product.unspsc || '31161504'}</td>
                                </tr>
                                <tr>
                                    <td className="py-2 font-bold text-gray-400 uppercase text-[10px] text-left">NCM</td>
                                    <td className="py-2 text-right text-macedo-blue font-medium">{product.ncm || '7318.15.00'}</td>
                                </tr>
                                <tr>
                                    <td className="py-2 font-bold text-gray-400 uppercase text-[10px] text-left">UOM</td>
                                    <td className="py-2 text-right text-macedo-blue font-medium">{product.unit_of_measure}</td>
                                </tr>
                                <tr>
                                    <td className="py-2 font-bold text-gray-400 uppercase text-[10px] text-left">Item ID</td>
                                    <td className="py-2 text-right font-mono text-macedo-blue">{product.id}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-auto pt-6 border-t flex items-end justify-between">
                        <div className="text-left">
                            <span className="text-[10px] font-bold text-macedo-emerald uppercase tracking-widest">Preço Especial B2B</span>
                            <div className="text-3xl font-black text-macedo-blue">R$ {product.price?.toFixed(2)}</div>
                        </div>
                        <div className="flex gap-2">
                            <input
                                type="number"
                                min="1"
                                className="w-20 bg-gray-50 border border-gray-200 rounded-xl px-2 text-center text-lg font-bold focus:outline-none focus:border-macedo-orange"
                                value={quantity}
                                onChange={(e) => onQuantityChange(product.id, e.target.value)}
                            />
                            <button
                                onClick={() => onAdd(product)}
                                className="bg-macedo-orange hover:bg-orange-600 text-white font-black px-8 py-3 rounded-xl flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-orange-500/20"
                            >
                                <Plus className="w-5 h-5" /> Adicionar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const ProductCard = ({ product, quantity, onQuantityChange, onAdd, onOpenDetail }) => {
    // Simulando Manufacturer
    const manufacturer = "Macedo Parafusos";

    return (
        <div className="bg-white rounded-xl shadow-premium border border-gray-100 overflow-hidden group transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
            {/* Product Image Area */}
            <div
                className="relative h-48 bg-white p-6 flex items-center justify-center border-b border-gray-50 cursor-pointer"
                onClick={() => onOpenDetail(product)}
            >
                <div className="absolute top-2 left-2">
                    <span className="bg-macedo-blue/5 text-macedo-blue text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider">
                        {manufacturer}
                    </span>
                </div>
                {product.stock > 100 ? (
                    <div className="absolute top-2 right-2">
                        <span className="bg-macedo-emerald/10 text-macedo-emerald text-[10px] font-bold px-2 py-1 rounded-md flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> Disponível
                        </span>
                    </div>
                ) : (
                    <div className="absolute top-2 right-2">
                        <span className="bg-macedo-orange/10 text-macedo-orange text-[10px] font-bold px-2 py-1 rounded-md flex items-center gap-1">
                            Preço B2B
                        </span>
                    </div>
                )}

                {/* Fallback Image with nice styling */}
                <div className="w-full h-full bg-gray-50 rounded-lg flex items-center justify-center overflow-hidden relative">
                    <img
                        src={`https://images.unsplash.com/photo-1530124560676-1ec793444983?auto=format&fit=crop&q=80&w=300&h=200`}
                        alt={product.name}
                        className="object-contain mix-blend-multiply opacity-80 group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-macedo-blue/0 group-hover:bg-macedo-blue/5 transition-colors flex items-center justify-center">
                        <Info className="text-white w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="p-4">
                <div className="mb-1">
                    <span className="text-[10px] text-gray-400 font-mono uppercase">SKU: {product.id}</span>
                </div>
                <h3 className="font-bold text-macedo-blue text-sm mb-2 line-clamp-2 h-10 cursor-pointer hover:text-macedo-orange transition-colors" onClick={() => onOpenDetail(product)}>
                    {product.name}
                </h3>

                {/* Specs Grid */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                    <div className="bg-gray-50 p-2 rounded">
                        <span className="block text-[8px] text-gray-400 uppercase font-bold text-left">UNSPSC</span>
                        <span className="text-[10px] font-medium text-gray-700">{product.unspsc || 'N/A'}</span>
                    </div>
                    <div className="bg-gray-50 p-2 rounded">
                        <span className="block text-[8px] text-gray-400 uppercase font-bold text-left">UOM</span>
                        <span className="text-[10px] font-medium text-gray-700">{product.unit_of_measure}</span>
                    </div>
                </div>

                <div className="flex items-center justify-between mb-4">
                    <div className="text-left">
                        <span className="text-[10px] text-macedo-emerald font-bold uppercase tracking-wide">
                            {mode === 'punchout' ? 'Preço B2B' : 'Preço de Lista'}
                        </span>
                        <div className="text-xl font-black text-macedo-blue">
                            R$ {product.price.toFixed(2)}
                        </div>
                    </div>
                </div>

                {/* Counter and Buy */}
                <div className="flex gap-2">
                    <input
                        type="number"
                        min="1"
                        className="w-16 bg-gray-50 border border-gray-200 rounded-lg px-2 text-center text-sm font-bold focus:outline-none focus:border-macedo-orange"
                        value={quantity}
                        onChange={(e) => onQuantityChange(product.id, e.target.value)}
                    />
                    <button
                        onClick={() => onAdd(product)}
                        className={`flex-1 ${mode === 'punchout' ? 'bg-macedo-orange hover:bg-orange-600' : 'bg-macedo-blue hover:bg-black'} text-white font-bold py-2 rounded-lg flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md`}
                    >
                        <Plus className="w-4 h-4" />
                        <span className="text-sm font-black uppercase tracking-wider">Adicionar</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

const Catalogo = ({ onAddToCart, searchTerm, mode }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [quantities, setQuantities] = useState({});
    const [selectedProduct, setSelectedProduct] = useState(null);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const response = await axios.get('http://localhost:5000/api/products');
            setProducts(response.data);
        } catch (error) {
            console.error("Erro ao buscar produtos:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleQuantityChange = (id, value) => {
        setQuantities(prev => ({
            ...prev,
            [id]: Math.max(1, parseInt(value) || 1)
        }));
    };

    const handleAdd = (product) => {
        const qty = quantities[product.id] || 1;
        onAddToCart(product, qty);
        setQuantities(prev => ({ ...prev, [product.id]: 1 }));
    };

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.unspsc && p.unspsc.includes(searchTerm))
    );

    if (loading) {
        return (
            <div className="flex flex-col justify-center items-center h-96 gap-4">
                <RefreshCw className="w-10 h-10 text-macedo-orange animate-spin" />
                <p className="text-macedo-slate font-medium animate-pulse">Sincronizando catálogo Macedo...</p>
            </div>
        );
    }

    return (
        <div className="pb-20">
            {/* Header / Filter Status */}
            <div className="bg-white border-b border-gray-200 mb-8 py-4">
                <div className="container mx-auto px-4 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <Package className="w-5 h-5 text-macedo-blue" />
                        <h2 className="text-lg font-bold text-macedo-blue">
                            {mode === 'punchout' ? 'Catálogo Industrial B2B' : 'Catálogo de Produtos'}
                            <span className="ml-2 text-sm font-normal text-gray-400">({filteredProducts.length} itens encontrados)</span>
                        </h2>
                    </div>
                    {searchTerm && (
                        <div className="text-sm text-macedo-slate">
                            Resultados para: <span className="font-bold text-macedo-orange">"{searchTerm}"</span>
                        </div>
                    )}
                </div>
            </div>

            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredProducts.map((product) => (
                        <ProductCard
                            key={product.id}
                            product={product}
                            quantity={quantities[product.id] || 1}
                            onQuantityChange={handleQuantityChange}
                            onAdd={handleAdd}
                            onOpenDetail={setSelectedProduct}
                        />
                    ))}
                </div>

                {filteredProducts.length === 0 && (
                    <div className="bg-white rounded-2xl p-16 text-center shadow-premium border border-dashed border-gray-300">
                        <Info className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-macedo-blue mb-2">Nenhum produto encontrado</h3>
                        <p className="text-gray-500 max-w-md mx-auto">
                            Tente buscar por termos mais genéricos ou verifique se o código SKU digitado está correto.
                        </p>
                    </div>
                )}
            </div>

            <ProductDetailModal
                product={selectedProduct}
                isOpen={!!selectedProduct}
                onClose={() => setSelectedProduct(null)}
                onAdd={handleAdd}
                quantity={selectedProduct ? (quantities[selectedProduct.id] || 1) : 1}
                onQuantityChange={handleQuantityChange}
            />
        </div>
    );
};

export default Catalogo;
