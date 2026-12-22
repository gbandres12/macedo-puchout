import React from 'react';
import { EMPRESA } from '../data/empresa';
import { VIDEOS_INSTAGRAM } from '../data/instagram';

const VideosInstagram = () => {
    const codigos = VIDEOS_INSTAGRAM.map((l) => l.match(/instagram\.com\/(?:[\w.]+\/)?(?:reels?|p|tv)\/([\w-]+)/)?.[1]).filter(Boolean);
    if (!codigos.length) return null;
    return (
        <section className="faixa secao videos">
            <div className="titulo-linha">
                <h2>Veja no Instagram</h2>
                <a href={EMPRESA.instagram} target="_blank" rel="noreferrer">Seguir @macedoparafusos</a>
            </div>
            <div className="videos-trilho">
                {codigos.map((c, i) => (
                    <iframe key={c} src={`https://www.instagram.com/reel/${c}/embed/`} title={`Vídeo ${i + 1} do Instagram`}
                        loading="lazy" allowFullScreen allow="encrypted-media; picture-in-picture" />
                ))}
            </div>
        </section>
    );
};
export default VideosInstagram;
