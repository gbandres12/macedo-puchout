import React from 'react';
import { Link } from 'react-router-dom';
import { useLoja } from '../Loja';
import { contar } from '../lib';
import { EMPRESA, MARCAS, linkWhatsApp } from '../data/empresa';
import Abertura3D from '../components/Abertura3D';
import VideosInstagram from '../components/VideosInstagram';
import { Busca } from '../components/Topo';
import { Cartao, Foto } from '../components/Produto';

const DESTAQUES = ['56782', '54754', '56332', '56601', '91449', '56674', '99165', '56893'];
// Foto que representa cada departamento
const CAPAS = {
    'Solda e corte': '56987', 'Ferramentas manuais': '94633', 'Máquinas e ferramentas elétricas': '56784',
    'Jardim e força': '56689', 'Movimentação de carga': '99809', 'Elétrica industrial': '56998',
    'Compressores e pintura': '98613', 'Lubrificação e transferência': '53263', 'Baterias e testes': '56939',
};

const Inicio = () => {
    const { produtos, estado } = useLoja();
    const porId = new Map(produtos.map((p) => [p.id, p]));
    const escolhidos = DESTAQUES.map((id) => porId.get(id)).filter(Boolean);
    const destaques = [...escolhidos, ...produtos.filter((p) => !DESTAQUES.includes(p.id))].slice(0, 8);
    const departamentos = contar(produtos, 'category').sort((a, b) => b[1] - a[1]).slice(0, 12);

    return (
        <main>
            <section className="abertura">
                <div className="faixa">
                    <h1>Do parafuso à máquina de solda</h1>
                    <p>Fixação, ferramentas e equipamentos para a oficina, a obra e a indústria.</p>
                    <Busca id="busca-abertura" grande />
                </div>
                <Abertura3D />
            </section>

            <section className="faixa secao">
                <h2>Departamentos</h2>
                <div className="departamentos">
                    {departamentos.map(([nome]) => {
                        const capa = porId.get(CAPAS[nome]) || produtos.find((p) => p.category === nome);
                        return (
                            <Link key={nome} to={`/loja?categoria=${encodeURIComponent(nome)}`}>
                                <h3>{nome}</h3>
                                <Foto produto={capa} alt="" />
                            </Link>
                        );
                    })}
                </div>
            </section>

            <section className="zinco">
                <div className="faixa secao">
                    <div className="titulo-linha">
                        <h2>Para equipar a oficina</h2>
                        <Link to="/loja">Ver todos os produtos</Link>
                    </div>
                    {estado === 'erro' && <p>Não foi possível carregar os produtos. Atualize a página.</p>}
                    <div className="grade">{destaques.map((p) => <Cartao key={p.id} produto={p} />)}</div>
                </div>
            </section>

            <section className="faixa secao">
                <h2>Marcas que trabalhamos</h2>
                <div className="marcas">
                    {MARCAS.map((m) => (
                        <Link key={m.nome} to={`/loja?q=${encodeURIComponent(m.nome)}`}>
                            <img src={m.logo} alt={m.nome} loading="lazy" />
                        </Link>
                    ))}
                </div>
            </section>

            <VideosInstagram />

            <section className="chamada">
                <div className="faixa chamada-grade">
                    <div>
                        <h2>Tem uma lista de material?</h2>
                        <p>Mande a lista, a foto da peça ou o código pelo WhatsApp. A equipe ajuda você a encontrar o produto certo.</p>
                        <a className="botao" href={linkWhatsApp('Olá, Macedo! Tenho uma lista de material para orçar.')} target="_blank" rel="noreferrer">Mandar lista no WhatsApp</a>
                    </div>
                    <dl>
                        <dt>WhatsApp e telefone</dt><dd>{EMPRESA.telefone}</dd>
                        <dt>Horário</dt><dd>{EMPRESA.horario.map((h) => <span key={h}>{h}</span>)}</dd>
                        <dt>Loja física</dt><dd><a href={EMPRESA.mapa} target="_blank" rel="noreferrer">Ver no mapa</a></dd>
                    </dl>
                </div>
            </section>
        </main>
    );
};
export default Inicio;
