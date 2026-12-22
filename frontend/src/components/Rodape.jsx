import React from 'react';
import { Link } from 'react-router-dom';
import { EMPRESA, linkWhatsApp } from '../data/empresa';

const Rodape = () => (
    <footer className="rodape">
        <div className="faixa rodape-grade">
            <div>
                <img src="/logo-placa.webp" alt="Macedo Parafusos e Ferramentas" width="172" height="72" />
                <p>{EMPRESA.razao}<br />CNPJ {EMPRESA.cnpj}<br />CNPJ {EMPRESA.cnpjFaturamento} (faturamento)</p>
            </div>
            <div>
                <h2>Atendimento</h2>
                <a href={linkWhatsApp('Olá, Macedo!')} target="_blank" rel="noreferrer">WhatsApp {EMPRESA.telefone}</a>
                <a href={`mailto:${EMPRESA.email}`}>{EMPRESA.email}</a>
                {EMPRESA.horario.map((h) => <p key={h}>{h}</p>)}
            </div>
            <div>
                <h2>Loja</h2>
                <Link to="/loja">Produtos</Link>
                <Link to="/sobre">A Macedo</Link>
                <a href={EMPRESA.mapa} target="_blank" rel="noreferrer">Como chegar</a>
                <a href={EMPRESA.instagram} target="_blank" rel="noreferrer">Instagram</a>
                <a href={EMPRESA.facebook} target="_blank" rel="noreferrer">Facebook</a>
            </div>
            <div>
                <h2>Sua compra</h2>
                <Link to="/trocas">Trocas e devoluções</Link>
                <Link to="/privacidade">Política de privacidade</Link>
                <Link to="/termos">Termos de uso</Link>
            </div>
        </div>
    </footer>
);
export default Rodape;
