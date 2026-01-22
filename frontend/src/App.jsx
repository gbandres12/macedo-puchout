import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useSearchParams } from 'react-router-dom';
import Header from './components/Header';
import Catalogo from './pages/Catalogo';
import Admin from './pages/Admin';
import CarrinhoDrawer from './components/CarrinhoDrawer';
import Error from './pages/Error';

const Loja = () => {
    const [searchParams] = useSearchParams();
    const [sessionId, setSessionId] = useState(null);
    const [cartItems, setCartItems] = useState([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const id = searchParams.get('session_id');
        if (id) {
            setSessionId(id);
            localStorage.setItem('punchout_session_id', id);
        } else {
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

    const isAuthorized = sessionId || searchParams.get('session_id');

    if (!isAuthorized) {
        return <Navigate to="/error" />;
    }

    return (
        <div className="min-h-screen flex flex-col font-sans">
            <Header
                cartCount={cartItems.reduce((a, b) => a + b.quantity, 0)}
                onOpenCart={() => setIsCartOpen(true)}
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
            />

            <main className="flex-grow bg-macedo-gray">
                <Catalogo onAddToCart={addToCart} searchTerm={searchTerm} />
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
                <Route path="/admin" element={<Admin />} />
                <Route path="/error" element={<Error />} />
                {/* Redirecionar raiz para erro se não tiver param, ou loja se tiver */}
                <Route path="/" element={<Navigate to="/loja" replace />} />
            </Routes>
        </Router>
    );
}

export default App;
