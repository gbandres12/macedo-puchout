import React, { useEffect, useRef, useState } from 'react';
import Parafuso from './Parafuso';

// O 3D carrega à parte, depois do texto. Sem WebGL, entra o parafuso desenhado.
const Abertura3D = () => {
    const area = useRef(null);
    const [falhou, setFalhou] = useState(false);

    useEffect(() => {
        let desmontar;
        let saiu = false;
        import('./cena3d').then(({ montarCena }) => {
            if (saiu) return;
            const parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            desmontar = montarCena(area.current, { parado });
        }).catch((e) => {
            console.warn('Abertura 3D indisponível:', e);
            if (!saiu) setFalhou(true);
        });
        return () => { saiu = true; desmontar?.(); };
    }, []);

    return falhou ? <Parafuso /> : <div ref={area} className="cena3d" aria-hidden="true" />;
};
export default Abertura3D;
