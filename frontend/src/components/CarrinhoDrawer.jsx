import React from 'react';
import { X, Send } from 'lucide-react';
import axios from 'axios';

const CarrinhoDrawer = ({ isOpen, onClose, cartItems, onRemoveItem, sessionId }) => {
    const total = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    const handleCheckout = async () => {
        try {
            const response = await axios.post('http://localhost:5000/api/punchout/checkout', {
                session_id: sessionId,
                items: cartItems
            });

            // O backend retorna um HTML com auto-submit.
            // Vamos escrever isso no documento para forçar o envio.
            document.open();
            document.write(response.data);
            document.close();

        } catch (error) {
            console.error("Erro no checkout:", error);
            alert("Erro ao enviar pedido para o Coupa.");
        }
    };

    return (
        <div className={`fixed inset-0 z-50 ${isOpen ? '' : 'pointer-events-none'}`}>
            {/* Backdrop */}
            <div
                className={`absolute inset-0 bg-black transition-opacity duration-300 ${isOpen ? 'opacity-50' : 'opacity-0'}`}
                onClick={onClose}
            />

            {/* Drawer */}
            <div className={`absolute top-0 right-0 h-full w-full max-w-md bg-white shadow-xl transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="flex flex-col h-full">
                    <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                        <h2 className="text-lg font-bold text-gray-800">Carrinho de Compras</h2>
                        <button onClick={onClose} className="p-1 hover:bg-gray-200 rounded">
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {cartItems.length === 0 ? (
                            <p className="text-center text-gray-500 mt-10">Seu carrinho está vazio.</p>
                        ) : (
                            cartItems.map((item) => (
                                <div key={item.id} className="flex justify-between items-center border-b pb-2">
                                    <div>
                                        <h3 className="font-medium">{item.name}</h3>
                                        <p className="text-sm text-gray-500">
                                            {item.quantity} x R$ {item.price.toFixed(2)}
                                        </p>
                                    </div>
                                    <div className="flex items-center space-x-4">
                                        <span className="font-bold">R$ {(item.price * item.quantity).toFixed(2)}</span>
                                        <button
                                            onClick={() => onRemoveItem(item.id)}
                                            className="text-red-500 hover:text-red-700 text-sm"
                                        >
                                            Remover
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="p-4 border-t bg-gray-50">
                        <div className="flex justify-between items-center mb-4">
                            <span className="text-lg font-bold">Total:</span>
                            <span className="text-xl font-bold text-macedo-blue">R$ {total.toFixed(2)}</span>
                        </div>

                        <button
                            onClick={handleCheckout}
                            disabled={cartItems.length === 0}
                            className="w-full bg-macedo-blue hover:bg-blue-900 text-white font-bold py-3 px-4 rounded flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Send className="w-5 h-5" />
                            <span>Enviar Pedido para o Coupa</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CarrinhoDrawer;
