import { DESCONTO_PIX, MAX_PARCELAS, PARCELA_MINIMA } from './data/empresa';

export const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const precoPix = (v) => Math.round(v * (1 - DESCONTO_PIX) * 100) / 100;
export const parcelas = (v) => Math.min(MAX_PARCELAS, Math.floor(v / PARCELA_MINIMA));

export const semAcento = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Todas as palavras precisam aparecer, em qualquer ordem.
export const buscar = (produtos, termo) => {
    const palavras = semAcento(termo).split(/\s+/).filter(Boolean);
    if (!palavras.length) return produtos;
    return produtos.filter((p) => {
        const texto = semAcento(`${p.id} ${p.name} ${p.brand} ${p.category} ${p.gtin}`);
        return palavras.every((w) => texto.includes(w));
    });
};

// null = a origem não informa estoque
export const limite = (p) => (p.stock == null ? 9999 : Math.max(1, Math.floor(p.stock)));

export const contar = (lista, campo) => {
    const mapa = new Map();
    lista.forEach((p) => p[campo] && mapa.set(p[campo], (mapa.get(p[campo]) || 0) + 1));
    return [...mapa].sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'));
};
