import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from './api';
import { limite } from './lib';

const LojaContext = createContext(null);
export const useLoja = () => useContext(LojaContext);

const lerCarrinho = () => {
    try {
        const salvo = JSON.parse(localStorage.getItem('macedo_carrinho'));
        return Array.isArray(salvo) ? salvo.filter((i) => i?.id && i.quantity > 0) : [];
    } catch {
        return [];
    }
};

const carregarProdutos = async () => {
    const local = await fetch('/catalogo.json').then((r) => r.json());
    if (!import.meta.env.VITE_API_URL) return local;
    try {
        const { data } = await api.get('/api/products', { timeout: 15000 });
        if (!Array.isArray(data) || !data.length) return local;
        // O ERP manda em preço e estoque; o catálogo local completa foto, marca e descrição.
        const extras = new Map(local.map((p) => [p.id, p]));
        return data.map((p) => {
            const e = extras.get(String(p.id)) || {};
            return {
                ...p,
                id: String(p.id),
                price: Number(p.price),
                image_url: p.image_url || e.image_url,
                brand: p.brand || e.brand,
                category: p.category || e.category || 'Outros',
                description: p.description || e.description || '',
            };
        });
    } catch (e) {
        console.error('API de produtos indisponível, usando catálogo local:', e);
        return local;
    }
};

export const LojaProvider = ({ children }) => {
    const [searchParams] = useSearchParams();
    const idDaUrl = searchParams.get('session_id');
    const [sessionId, setSessionId] = useState(() => idDaUrl || localStorage.getItem('punchout_session_id'));
    const [produtos, setProdutos] = useState([]);
    const [estado, setEstado] = useState('carregando');
    const [itens, setItens] = useState(lerCarrinho);
    const [aberto, setAberto] = useState(false);

    useEffect(() => {
        if (!idDaUrl) return;
        setSessionId(idDaUrl);
        localStorage.setItem('punchout_session_id', idDaUrl);
    }, [idDaUrl]);

    useEffect(() => {
        carregarProdutos().then((p) => { setProdutos(p); setEstado('pronto'); }).catch(() => setEstado('erro'));
    }, []);

    useEffect(() => {
        localStorage.setItem('macedo_carrinho', JSON.stringify(itens));
    }, [itens]);

    const valor = useMemo(() => {
        const mudar = (id, quantity) =>
            setItens((l) => l.map((i) => (i.id === id ? { ...i, quantity: Math.min(limite(i), Math.max(1, quantity)) } : i)));
        // Preço sempre o atual, mesmo em um carrinho guardado de outro dia.
        const atuais = new Map(produtos.map((p) => [p.id, p]));
        const carrinho = itens.map((i) => ({ ...i, ...atuais.get(i.id), quantity: i.quantity }));
        return {
            produtos, estado, sessionId, modo: sessionId ? 'punchout' : 'publico',
            carrinho, aberto, setAberto, mudar,
            total: carrinho.reduce((a, i) => a + i.price * i.quantity, 0),
            adicionar: (p, q = 1) => {
                setItens((l) => {
                    const e = l.find((i) => i.id === p.id);
                    if (e) return l.map((i) => (i.id === p.id ? { ...i, quantity: Math.min(limite(p), i.quantity + q) } : i));
                    return [...l, { ...p, description: undefined, quantity: Math.min(limite(p), q) }];
                });
                setAberto(true);
            },
            remover: (id) => setItens((l) => l.filter((i) => i.id !== id)),
        };
    }, [produtos, estado, sessionId, itens, aberto]);

    return <LojaContext.Provider value={valor}>{children}</LojaContext.Provider>;
};
