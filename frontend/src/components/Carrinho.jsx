import React, { useEffect, useRef, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import api from '../api';
import { useLoja } from '../Loja';
import { brl, limite } from '../lib';
import { linkWhatsApp } from '../data/empresa';
import { Foto, Quantidade } from './Produto';

const Carrinho = () => {
    const { carrinho, total, aberto, setAberto, mudar, remover, modo, sessionId } = useLoja();
    const ref = useRef(null);
    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState('');
    const punchout = modo === 'punchout';

    useEffect(() => {
        const d = ref.current;
        if (aberto && !d.open) d.showModal();
        if (!aberto && d.open) d.close();
    }, [aberto]);

    const texto = `Olá, Macedo! Quero fazer este pedido:\n\n${carrinho
        .map((i) => `• ${i.quantity} ${i.unit_of_measure || 'UN'} | ${i.name} (cód. ${i.id}) | ${brl(i.price * i.quantity)}`)
        .join('\n')}\n\nTotal dos produtos: ${brl(total)}`;

    const enviarCoupa = async () => {
        setEnviando(true);
        setErro('');
        try {
            const { data } = await api.post('/api/punchout/checkout', { session_id: sessionId, items: carrinho });
            document.open();
            document.write(data);
            document.close();
        } catch (e) {
            console.error('Erro no checkout:', e);
            setErro('Não foi possível enviar ao Coupa. Tente de novo em instantes.');
            setEnviando(false);
        }
    };

    return (
        <dialog ref={ref} className="carrinho" aria-labelledby="carrinho-titulo" onClose={() => setAberto(false)}
            onClick={(e) => e.target === ref.current && setAberto(false)}>
            <div className="carrinho-caixa">
                <header>
                    <h2 id="carrinho-titulo">{punchout ? 'Sua requisição' : 'Seu pedido'}</h2>
                    <button type="button" className="icone" aria-label="Fechar" onClick={() => setAberto(false)}><X /></button>
                </header>
                {carrinho.length === 0 ? (
                    <p className="vazio">Nenhum item ainda. Adicione produtos e envie tudo de uma vez.</p>
                ) : (
                    <ul>
                        {carrinho.map((i) => (
                            <li key={i.id}>
                                <div className="moldura"><Foto produto={i} /></div>
                                <div>
                                    <h3>{i.name}</h3>
                                    <p>{brl(i.price * i.quantity)}</p>
                                    <Quantidade id={`qtd-${i.id}`} valor={i.quantity} max={limite(i)} onChange={(q) => mudar(i.id, q)} />
                                </div>
                                <button type="button" className="icone" aria-label={`Remover ${i.name}`} onClick={() => remover(i.id)}><Trash2 /></button>
                            </li>
                        ))}
                    </ul>
                )}
                {carrinho.length > 0 && (
                    <footer>
                        <p className="total"><span>Total dos produtos</span><strong>{brl(total)}</strong></p>
                        {punchout ? (
                            <button type="button" className="botao" disabled={enviando} onClick={enviarCoupa}>
                                {enviando ? 'Enviando…' : 'Enviar ao Coupa'}
                            </button>
                        ) : (
                            <>
                                <a className="botao" href={linkWhatsApp(texto)} target="_blank" rel="noreferrer">Enviar pedido pelo WhatsApp</a>
                                <p className="nota">Frete, prazo e pagamento são combinados na conversa.</p>
                            </>
                        )}
                        {erro && <p role="alert" className="erro">{erro}</p>}
                    </footer>
                )}
            </div>
        </dialog>
    );
};
export default Carrinho;
