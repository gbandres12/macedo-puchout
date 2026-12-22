import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, ShoppingCart } from 'lucide-react';
import { useLoja } from '../Loja';
import { EMPRESA, linkWhatsApp } from '../data/empresa';

export const Busca = ({ id, grande }) => {
    const [params] = useSearchParams();
    const atual = params.get('q') || '';
    const [termo, setTermo] = useState(atual);
    const navigate = useNavigate();
    useEffect(() => setTermo(atual), [atual]);
    return (
        <form role="search" className={grande ? 'busca busca-grande' : 'busca'}
            onSubmit={(e) => { e.preventDefault(); navigate(`/loja?q=${encodeURIComponent(termo.trim())}`); }}>
            <label htmlFor={id} className="oculto">Buscar produtos</label>
            <input id={id} type="search" value={termo} onChange={(e) => setTermo(e.target.value)}
                placeholder="Produto, marca ou código" autoComplete="off" />
            <button type="submit" aria-label="Buscar"><Search aria-hidden="true" /></button>
        </form>
    );
};

const Topo = () => {
    const { carrinho, setAberto, modo } = useLoja();
    const quantidade = carrinho.reduce((a, i) => a + i.quantity, 0);
    return (
        <header className="topo">
            <div className="faixa topo-linha">
                <Link to="/" className="logo"><img src="/logo-placa.webp" alt="Macedo Parafusos e Ferramentas" width="172" height="72" /></Link>
                <Busca id="busca-topo" />
                <nav aria-label="Principal">
                    <NavLink to="/loja">Produtos</NavLink>
                    <NavLink to="/sobre">A Macedo</NavLink>
                    <a href={linkWhatsApp('Olá, Macedo!')} target="_blank" rel="noreferrer">{EMPRESA.telefone}</a>
                </nav>
                <button type="button" className="abrir-carrinho" onClick={() => setAberto(true)}
                    aria-label={`Abrir ${modo === 'punchout' ? 'requisição' : 'pedido'}: ${quantidade} itens`}>
                    <ShoppingCart aria-hidden="true" /><b>{quantidade}</b>
                </button>
            </div>
            {modo === 'punchout' && <p className="aviso-punchout">Compra corporativa: os itens serão enviados ao Coupa.</p>}
        </header>
    );
};
export default Topo;
