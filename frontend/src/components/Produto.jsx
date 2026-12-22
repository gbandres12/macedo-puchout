import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus } from 'lucide-react';
import { useLoja } from '../Loja';
import { brl, parcelas, precoPix } from '../lib';

export const Foto = ({ produto, ...props }) => {
    const [falhou, setFalhou] = useState(false);
    if (produto.image_url && !falhou) {
        return <img src={produto.image_url} alt={produto.name} width="640" height="640" loading="lazy" onError={() => setFalhou(true)} {...props} />;
    }
    return (
        <svg viewBox="0 0 100 100" className="sem-foto" role="img" aria-label={`${produto.name} (sem foto)`}>
            <path d="M50 14 81 32v36L50 86 19 68V32Z" /><circle cx="50" cy="50" r="16" />
        </svg>
    );
};

export const Preco = ({ valor }) => {
    const { modo } = useLoja();
    const n = parcelas(valor);
    return (
        <div className="preco">
            <strong>{brl(valor)}</strong>
            {modo === 'publico' && <>
                <span>{brl(precoPix(valor))} no PIX ou boleto</span>
                {n > 1 && <span>ou {n}x de {brl(valor / n)} sem juros</span>}
            </>}
        </div>
    );
};

export const Quantidade = ({ id, valor, max, onChange }) => (
    <div className="quantidade">
        <button type="button" aria-label="Diminuir" disabled={valor <= 1} onClick={() => onChange(valor - 1)}><Minus /></button>
        <label htmlFor={id} className="oculto">Quantidade</label>
        <input id={id} type="number" inputMode="numeric" min="1" max={max} value={valor}
            onChange={(e) => onChange(Math.min(max, Math.max(1, parseInt(e.target.value, 10) || 1)))} />
        <button type="button" aria-label="Aumentar" disabled={valor >= max} onClick={() => onChange(valor + 1)}><Plus /></button>
    </div>
);

export const Cartao = ({ produto }) => {
    const { adicionar } = useLoja();
    return (
        <article className="cartao">
            <Link to={`/produto/${encodeURIComponent(produto.id)}`}>
                <div className="moldura"><Foto produto={produto} /></div>
                <p className="ref">{[produto.brand, `cód. ${produto.id}`].filter(Boolean).join(', ')}</p>
                <h3>{produto.name}</h3>
            </Link>
            <Preco valor={produto.price} />
            <button type="button" className="botao botao-linha" onClick={() => adicionar(produto)}
                aria-label={`Adicionar ${produto.name}`}>Adicionar</button>
        </article>
    );
};

