import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Search } from 'lucide-react';

const Catalogo = ({ onAddToCart }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [quantities, setQuantities] = useState({});

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const response = await axios.get('http://localhost:5000/api/products', {
                headers: {
                    'Cache-Control': 'no-cache',
                    'Pragma': 'no-cache',
                    'Expires': '0',
                }
            });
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
        // Reset quantity or show feedback
        setQuantities(prev => ({ ...prev, [product.id]: 1 }));
    };

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return <div className="flex justify-center items-center h-64">Carregando catálogo...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-12">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-macedo-blue to-blue-900 text-white py-12 mb-8 shadow-lg">
                <div className="container mx-auto px-4 flex justify-between items-end">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold mb-2">Catálogo de Produtos</h1>
                        <p className="text-blue-100 text-lg">Selecione os itens para sua requisição de compra.</p>
                    </div>
                    <button
                        onClick={fetchProducts}
                        className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg backdrop-blur-sm transition-colors text-sm font-medium"
                    >
                        Atualizar Lista
                    </button>
                </div>
            </div>

            <div className="container mx-auto px-4">
                <div className="mb-6 flex items-center bg-white p-4 rounded-lg shadow-md border border-gray-100 transition-all focus-within:ring-2 focus-within:ring-blue-500">
                    <Search className="text-gray-400 mr-3 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Buscar por nome, código ou descrição..."
                        className="flex-1 outline-none text-gray-700 text-lg placeholder-gray-400"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-macedo-blue text-white">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Código</th>
                                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Descrição</th>
                                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Preço Unit.</th>
                                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Estoque</th>
                                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Qtd</th>
                                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Ação</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredProducts.map((product) => (
                                <tr key={product.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{product.id}</td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        <div className="font-medium text-gray-900">{product.name}</div>
                                        <div className="text-xs text-gray-400">{product.description}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">R$ {product.price.toFixed(2)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.stock}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <input
                                            type="number"
                                            min="1"
                                            className="w-16 border rounded px-2 py-1 text-center"
                                            value={quantities[product.id] || 1}
                                            onChange={(e) => handleQuantityChange(product.id, e.target.value)}
                                        />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <button
                                            onClick={() => handleAdd(product)}
                                            className="bg-macedo-blue text-white hover:bg-blue-900 flex items-center font-bold px-3 py-1 rounded transition-colors"
                                        >
                                            <Plus className="w-4 h-4 mr-1" /> Adicionar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredProducts.length === 0 && (
                        <div className="p-8 text-center text-gray-500">Nenhum produto encontrado.</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Catalogo;
