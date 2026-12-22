import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLoja } from '../Loja';
import { buscar, contar } from '../lib';
import { Cartao } from '../components/Produto';

const POR_PAGINA = 24;
const ORDENS = {
    '': ['Destaques', null],
    menor: ['Menor preço', (a, b) => a.price - b.price],
    maior: ['Maior preço', (a, b) => b.price - a.price],
    nome: ['A a Z', (a, b) => a.name.localeCompare(b.name, 'pt-BR')],
};

const Filtro = ({ id, rotulo, valor, opcoes, onChange }) => (
    <div className="filtro">
        <label htmlFor={id}>{rotulo}</label>
        <select id={id} value={valor} onChange={(e) => onChange(e.target.value)}>{opcoes}</select>
    </div>
);

const Catalogo = () => {
    const { produtos, estado } = useLoja();
    const [params, setParams] = useSearchParams();
    const [visiveis, setVisiveis] = useState(POR_PAGINA);
    const q = params.get('q') || '';
    const categoria = params.get('categoria') || '';
    const marca = params.get('marca') || '';
    const ordem = ORDENS[params.get('ordem')] ? params.get('ordem') : '';

    useEffect(() => setVisiveis(POR_PAGINA), [q, categoria, marca, ordem]);

    const { lista, categorias, marcas } = useMemo(() => {
        const achados = buscar(produtos, q);
        const filtrada = achados.filter((p) => (!categoria || p.category === categoria) && (!marca || p.brand === marca));
        const comparar = ORDENS[ordem][1];
        return {
            lista: comparar ? [...filtrada].sort(comparar) : filtrada,
            categorias: contar(achados.filter((p) => !marca || p.brand === marca), 'category'),
            marcas: contar(achados.filter((p) => !categoria || p.category === categoria), 'brand'),
        };
    }, [produtos, q, categoria, marca, ordem]);

    const mudar = (campo, valor) => {
        const novo = new URLSearchParams(params);
        if (valor) novo.set(campo, valor); else novo.delete(campo);
        setParams(novo, { replace: true });
    };
    const opcoes = (lista, atual, todas) => [
        <option key="" value="">{todas}</option>,
        ...(atual && !lista.some(([n]) => n === atual) ? [<option key={atual} value={atual}>{atual} (0)</option>] : []),
        ...lista.map(([n, c]) => <option key={n} value={n}>{n} ({c})</option>),
    ];

    return (
        <main className="faixa pagina">
            <h1>{q ? `Resultados para “${q}”` : categoria || 'Produtos'}</h1>
            <div className="filtros">
                <Filtro id="f-categoria" rotulo="Departamento" valor={categoria} onChange={(v) => mudar('categoria', v)} opcoes={opcoes(categorias, categoria, 'Todos')} />
                <Filtro id="f-marca" rotulo="Marca" valor={marca} onChange={(v) => mudar('marca', v)} opcoes={opcoes(marcas, marca, 'Todas')} />
                <Filtro id="f-ordem" rotulo="Ordenar por" valor={ordem} onChange={(v) => mudar('ordem', v)}
                    opcoes={Object.entries(ORDENS).map(([k, [n]]) => <option key={k} value={k}>{n}</option>)} />
                <p aria-live="polite">{estado === 'pronto' && `${lista.length} ${lista.length === 1 ? 'produto' : 'produtos'}`}</p>
                {(q || categoria || marca) && <button type="button" className="link" onClick={() => setParams({})}>Limpar filtros</button>}
            </div>
            {estado === 'carregando' && <p className="vazio">Carregando produtos…</p>}
            {estado === 'erro' && <p className="vazio">Não foi possível carregar os produtos. Atualize a página.</p>}
            {estado === 'pronto' && !lista.length && (
                <p className="vazio">Nada encontrado com esses filtros. Tente outra palavra ou peça pelo WhatsApp: nem tudo o que há na loja está no site.</p>
            )}
            <div className="grade">{lista.slice(0, visiveis).map((p) => <Cartao key={p.id} produto={p} />)}</div>
            {lista.length > visiveis && (
                <button type="button" className="botao mais" onClick={() => setVisiveis((v) => v + POR_PAGINA)}>Mostrar mais produtos</button>
            )}
        </main>
    );
};
export default Catalogo;
