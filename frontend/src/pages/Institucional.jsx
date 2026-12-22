import React from 'react';
import { Link } from 'react-router-dom';
import legal from '../data/legal.json';
import { EMPRESA, linkWhatsApp } from '../data/empresa';

export const Sobre = () => (
    <main className="faixa pagina texto">
        <h1>A Macedo</h1>
        <p>A {EMPRESA.razao} trabalha para oferecer produtos que atendam às necessidades de profissionais, empresas e clientes que buscam soluções para seus projetos e atividades do dia a dia.</p>
        <p>Em nosso site, você encontra parafusos, ferramentas e equipamentos com a praticidade de comprar sem sair de casa ou da empresa. Nosso compromisso é oferecer um atendimento próximo e ajudar você a encontrar o produto certo para cada necessidade.</p>
        <h2>Fale com a gente</h2>
        <dl className="ficha">
            <dt>WhatsApp</dt><dd><a href={linkWhatsApp('Olá, Macedo!')} target="_blank" rel="noreferrer">{EMPRESA.telefone}</a></dd>
            <dt>E-mail</dt><dd><a href={`mailto:${EMPRESA.email}`}>{EMPRESA.email}</a></dd>
            <dt>Horário</dt><dd>{EMPRESA.horario.join('. ')}</dd>
            <dt>Loja física</dt><dd><a href={EMPRESA.mapa} target="_blank" rel="noreferrer">Ver no mapa</a></dd>
            <dt>CNPJ</dt><dd>{EMPRESA.cnpj} (principal)<br />{EMPRESA.cnpjFaturamento} (faturamento)</dd>
        </dl>
        <p>Se o contato for sobre uma compra já realizada, informe seu nome e o número do pedido.</p>
    </main>
);

export const Legal = ({ pagina }) => {
    const { title, body } = legal[pagina];
    return (
        <main className="faixa pagina texto">
            <h1>{title}</h1>
            {body.map((t, i) => (/^\d+\. /.test(t) ? <h2 key={i}>{t}</h2> : <p key={i}>{t}</p>))}
        </main>
    );
};

export const NaoEncontrada = () => (
    <main className="faixa pagina texto">
        <h1>Página não encontrada</h1>
        <p>O endereço pode ter mudado. <Link to="/loja">Ver todos os produtos</Link></p>
    </main>
);
