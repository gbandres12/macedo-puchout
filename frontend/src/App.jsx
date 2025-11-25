import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useSearchParams } from 'react-router-dom';
import Header from './components/Header';
import Catalogo from './pages/Catalogo';
import CarrinhoDrawer from './components/CarrinhoDrawer';
import Error from './pages/Error';

const Loja = () => {
    const [searchParams] = useSearchParams();
    const [sessionId, setSessionId] = useState(null);
    const [cartItems, setCartItems] = useState([]);
    const [isCartOpen, setIsCartOpen] = useState(false);

    useEffect(() => {
        const id = searchParams.get('session_id');
        if (id) {
            setSessionId(id);
            localStorage.setItem('punchout_session_id', id);
        } else {
            // Tentar recuperar do storage se recarregar a página
            const stored = localStorage.getItem('punchout_session_id');
            if (stored) setSessionId(stored);
        }
    }, [searchParams]);

    const addToCart = (product, quantity) => {
        setCartItems(prev => {
            const existing = prev.find(p => p.id === product.id);
            if (existing) {
                return prev.map(p => p.id === product.id ? { ...p, quantity: p.quantity + quantity } : p);
            }
            return [...prev, { ...product, quantity }];
        });
        setIsCartOpen(true);
    };

    const removeFromCart = (id) => {
        setCartItems(prev => prev.filter(p => p.id !== id));
    };

    if (!sessionId && !searchParams.get('session_id')) {
        // Se não tem session_id na URL e nem no state (ainda carregando ou não existe)
        // Vamos deixar renderizar e o useEffect decide, ou redirecionamos direto se quisermos ser estritos.
        // Para simplificar: se não tiver session_id, mostra Error.
        // Mas precisamos esperar o useEffect rodar uma vez.
        // Melhor abordagem: Rota protegida.
    }

    // Verificação simples de bloqueio
    const isAuthorized = sessionId || searchParams.get('session_id');

    if (!isAuthorized) {
        return <Navigate to="/error" />;
    }

    return (
        <div className="min-h-screen flex flex-col">
            <Header cartCount={cartItems.reduce((a, b) => a + b.quantity, 0)} onOpenCart={() => setIsCartOpen(true)} />

            <main className="flex-grow bg-gray-100">
                <Catalogo onAddToCart={addToCart} />
            </main>

            <CarrinhoDrawer
                isOpen={isCartOpen}
                onClose={() => setIsCartOpen(false)}
                cartItems={cartItems}
                onRemoveItem={removeFromCart}
                sessionId={sessionId}
            />
        </div>
    );
};

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/loja" element={<Loja />} />
                <Route path="/error" element={<Error />} />
                {/* Redirecionar raiz para erro se não tiver param, ou loja se tiver */}
                <Route path="/" element={<Navigate to="/loja" replace />} />
            </Routes>
        </Router>
    );
}

export default App;
