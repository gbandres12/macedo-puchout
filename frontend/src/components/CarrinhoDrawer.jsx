import React from 'react';
import { X, Send, Trash2, ShoppingBag } from 'lucide-react';
import axios from 'axios';

const CarrinhoDrawer = ({ isOpen, onClose, cartItems, onRemoveItem, sessionId, mode }) => {
    const total = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    const handleCheckout = async () => {
        if (mode === 'public') {
            // Fluxo para Cliente Final (Varejo/Publico)
            const message = `Olá Macedo! Gostaria de solicitar um orçamento para:\n\n` +
                cartItems.map(i => `- ${i.name} (${i.quantity} ${i.unit_of_measure})`).join('\n') +
                `\n\nTotal estimado: R$ ${total.toFixed(2)}`;

            const whatsappUrl = `https://wa.me/5511999999999?text=${encodeURIComponent(message)}`;
            window.open(whatsappUrl, '_blank');
            return;
        }

        try {
            const response = await axios.post('http://localhost:5000/api/punchout/checkout', {
                session_id: sessionId,
                items: cartItems
            });

            document.open();
            document.write(response.data);
            document.close();
        } catch (error) {
            console.error("Erro no checkout:", error);
            alert("Erro ao transferir dados para o Coupa.");
        }
    };

    return (
        <div className={`fixed inset-0 z-[100] ${isOpen ? 'visible' : 'invisible'}`}>
            {/* Backdrop */}
            <div
                className={`absolute inset-0 bg-macedo-blue/40 backdrop-blur-sm transition-opacity duration-500 ${isOpen ? 'opacity-100' : 'opacity-0'}`}
                onClick={onClose}
            />

            {/* Drawer */}
            <div className={`absolute top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl transform transition-transform duration-500 ease-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="flex flex-col h-full">
                    {/* Header */}
                    <div className="p-6 border-b flex justify-between items-center bg-macedo-blue text-white">
                        <div className="flex items-center gap-3">
                            <ShoppingBag className="w-6 h-6 text-macedo-orange" />
                            <div>
                                <h2 className="text-xl font-bold uppercase tracking-tight">
                                    {mode === 'punchout' ? 'Requisição B2B' : 'Meu Carrinho'}
                                </h2>
                                <p className="text-[10px] text-white/60 font-medium text-left">
                                    {mode === 'punchout' ? `Session ID: ${sessionId?.substring(0, 8)}...` : 'Catálogo Público'}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white/10 rounded-full transition-colors"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-macedo-gray">
                        {cartItems.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-center text-gray-400">
                                <ShoppingBag className="w-16 h-16 mb-4 opacity-20" />
                                <p className="text-lg font-medium">Sua requisição está vazia</p>
                                <p className="text-sm">Selecione produtos no catálogo para começar.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {cartItems.map((item) => (
                                    <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex gap-4 animate-in fade-in slide-in-from-right-4 duration-300">
                                        <div className="w-16 h-16 bg-gray-50 rounded-lg flex items-center justify-center p-2">
                                            <img
                                                src={`https://images.unsplash.com/photo-1530124560676-1ec793444983?auto=format&fit=crop&q=80&w=100&h=100`}
                                                alt={item.name}
                                                className="object-contain mix-blend-multiply opacity-80"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-start">
                                                <h3 className="text-sm font-bold text-macedo-blue leading-tight mb-1">{item.name}</h3>
                                                <button
                                                    onClick={() => onRemoveItem(item.id)}
                                                    className="p-1 text-gray-400 hover:text-macedo-orange transition-colors"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                            <div className="flex justify-between items-end">
                                                <div className="text-xs text-gray-500 font-medium text-left">
                                                    SKU: {item.id} <br />
                                                    {item.quantity} x R$ {item.price.toFixed(2)}
                                                </div>
                                                <div className="text-sm font-black text-macedo-blue">
                                                    R$ {(item.price * item.quantity).toFixed(2)}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer / Summary */}
                    <div className="p-6 border-t bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
                        <div className="flex justify-between items-center mb-6">
                            <span className="text-gray-500 font-bold uppercase text-xs tracking-wider">Subtotal Estimado</span>
                            <span className="text-3xl font-black text-macedo-blue">R$ {total.toFixed(2)}</span>
                        </div>

                        <button
                            onClick={handleCheckout}
                            disabled={cartItems.length === 0}
                            className={`w-full ${mode === 'punchout' ? 'bg-macedo-orange hover:bg-orange-600' : 'bg-macedo-blue hover:bg-black'} disabled:bg-gray-200 text-white font-black py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all active:scale-95 shadow-lg uppercase tracking-wide group`}
                        >
                            <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                            <span>
                                {mode === 'punchout' ? 'Finalizar e Transferir para o Coupa' : 'Solicitar Orçamento via WhatsApp'}
                            </span>
                        </button>

                        <p className="mt-4 text-[10px] text-gray-400 text-center uppercase font-bold tracking-widest leading-loose">
                            {mode === 'punchout' ? 'Sincronização Segura via PunchOut L1' : 'Atendimento Especializado Macedo Industrial'}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CarrinhoDrawer;
