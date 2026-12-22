import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLoja } from '../Loja';
import { limite } from '../lib';
import { linkWhatsApp } from '../data/empresa';
import { Cartao, Foto, Preco, Quantidade } from '../components/Produto';

const PaginaProduto = () => {
    const { id } = useParams();
    const { produtos, estado, adicionar } = useLoja();
    const [quantidade, setQuantidade] = useState(1);
    const p = produtos.find((x) => x.id === id);

    useEffect(() => {
        setQuantidade(1);
        if (p) document.title = `${p.name} | Macedo Parafusos e Ferramentas`;
    }, [p]);

    if (!p) {
        return (
            <main className="faixa pagina">
                <h1>{estado === 'carregando' ? 'Carregando…' : 'Produto não encontrado'}</h1>
                {estado !== 'carregando' && <p>Ele pode ter saído de estoque. <Link to="/loja">Ver todos os produtos</Link></p>}
            </main>
        );
    }
    const parecidos = produtos.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
    return (
        <main className="pagina">
            <div className="faixa">
                <p className="trilha"><Link to="/loja">Produtos</Link> / <Link to={`/loja?categoria=${encodeURIComponent(p.category)}`}>{p.category}</Link></p>
                <div className="detalhe">
                    <div className="moldura"><Foto produto={p} key={p.id} loading="eager" /></div>
                    <div>
                        <h1>{p.name}</h1>
                        <Preco valor={p.price} />
                        <div className="comprar">
                            <Quantidade id="qtd-produto" valor={quantidade} max={limite(p)} onChange={setQuantidade} />
                            <button type="button" className="botao" onClick={() => adicionar(p, quantidade)}>Adicionar ao pedido</button>
                        </div>
                        <a className="link" href={linkWhatsApp(`Olá, Macedo! Tenho uma dúvida sobre: ${p.name} (cód. ${p.id})`)} target="_blank" rel="noreferrer">Tirar dúvida pelo WhatsApp</a>
                        <dl className="ficha">
                            <dt>Código</dt><dd>{p.id}</dd>
                            {p.brand && <><dt>Marca</dt><dd>{p.brand}</dd></>}
                            {p.gtin && <><dt>Código de barras</dt><dd>{p.gtin}</dd></>}
                            {p.ncm && <><dt>NCM</dt><dd>{p.ncm}</dd></>}
                        </dl>
                    </div>
                </div>
                {p.description && <section className="descricao"><h2>Descrição</h2><p>{p.description}</p></section>}
            </div>
            {parecidos.length > 0 && (
                <section className="zinco"><div className="faixa secao">
                    <h2>Do mesmo departamento</h2>
                    <div className="grade">{parecidos.map((x) => <Cartao key={x.id} produto={x} />)}</div>
                </div></section>
            )}
        </main>
    );
};
export default PaginaProduto;
