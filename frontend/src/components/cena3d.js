import * as THREE from 'three';
import { PASSO, arruela, cabeca, corpo, estudio, flange, porca, rosca } from './pecas3d';

const suave = (t) => t * t * (3 - 2 * t);
const chegar = (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 4;

// Sorteio fixo: a composição é a mesma em toda visita.
const sorteio = (s) => () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
};

export const montarCena = (area, { parado }) => {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    area.appendChild(renderer.domElement);
    const cena = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 1, 100);
    camera.position.z = 30;
    const ambiente = estudio(renderer);
    cena.environment = ambiente.texture;

    const metal = (color, roughness) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 1, side: THREE.DoubleSide });
    // Acabamentos reais: zincado branco, zincado amarelo e oxidado preto
    const zincado = metal('#dfe5ef', 0.24);
    const amarelo = metal('#e0b768', 0.3);
    const preto = metal('#4a5164', 0.36);

    const geo = {
        rosca: rosca(6.4), corpo: corpo(2.2), cabeca: cabeca(), porca: porca(), arruela: arruela(), flange: flange(),
        roscaMini: rosca(3.6, 36, 8),
    };

    // Conjunto principal
    const conjunto = new THREE.Group();
    const giro = new THREE.Group();
    conjunto.add(giro);
    const por = (pai, g, m, z) => {
        const o = new THREE.Mesh(g, m);
        o.position.z = z;
        pai.add(o);
        return o;
    };
    por(giro, geo.rosca, zincado, -5.2);
    por(giro, geo.corpo, zincado, 1.2);
    por(giro, geo.flange, zincado, 3.3);
    por(giro, geo.cabeca, zincado, 3.4);
    const arruelaMovel = por(giro, geo.arruela, amarelo, 0);
    const porcaMovel = por(giro, geo.porca, zincado, 0);
    cena.add(conjunto);

    // Peças soltas
    const r = sorteio(29);
    const soltas = Array.from({ length: 20 }, (_, i) => {
        const g = new THREE.Group();
        const m = [zincado, amarelo, zincado, preto][i % 4];
        const tipo = i % 3;
        if (tipo === 0) {
            por(g, geo.roscaMini, m, -2.4);
            por(g, geo.flange, m, 1.15);
            por(g, geo.cabeca, m, 1.2);
        } else if (tipo === 1) por(g, geo.porca, m, -0.8);
        else por(g, geo.arruela, m, -0.15);
        g.scale.setScalar(0.2 + r() * 0.24);
        cena.add(g);
        const angulo = (i / 20) * Math.PI * 2 + r() * 0.5;
        return {
            g, x: Math.cos(angulo) * (0.62 + r() * 0.5), y: Math.sin(angulo) * (0.6 + r() * 0.45), z: -7 + r() * 11,
            fase: r() * 6.28, rx: r() * 6.28, ry: r() * 6.28, v: 0.12 + r() * 0.25,
        };
    });

    let largura = 1;
    let altura = 1;
    let deitado = true;
    let raf = 0;
    let visivel = true;
    let tempo = parado ? 4.2 : 0;
    let antes = 0;
    const alvo = { x: 0, y: 0 };
    const mouse = { x: 0, y: 0 };

    const desenhar = () => {
        const h = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
        const w = h * camera.aspect;
        const entrada = chegar(tempo / 1.8);
        const rolagem = parado ? 0 : Math.min(1, Math.max(0, window.scrollY / (altura || 1)));

        const escala = deitado ? Math.min(1.12, w / 25) : Math.min(1.05, w / 11.5);
        const cx = deitado ? w * 0.235 : 0;
        conjunto.scale.setScalar(escala);
        conjunto.position.set(cx + (1 - entrada) * w * 0.5, -rolagem * 2, 0);
        conjunto.rotation.set(-0.5 + mouse.y * 0.18, 0.95 + mouse.x * 0.28 + rolagem * 0.5, 0.42, 'ZXY');
        giro.rotation.z = tempo * 0.22;

        // A porca avança exatamente um passo por volta, como em uma rosca de verdade.
        const ciclo = suave(Math.abs(((Math.max(0, tempo - 1.2) / 7) % 2) - 1));
        const curso = Math.min(3.4, (1 - ciclo) * 2.9 + rolagem * 1.4);
        porcaMovel.position.z = -4.9 + curso;
        porcaMovel.rotation.z = (curso / PASSO) * Math.PI * 2;
        arruelaMovel.position.z = Math.max(0.6, porcaMovel.position.z + 1.62);

        // No computador as peças ficam à direita do título
        const limite = deitado ? w * 0.04 : -Infinity;
        soltas.forEach((p, i) => {
            const e = chegar((tempo - 0.25 - i * 0.05) / 1.9);
            const rx = deitado ? w * 0.27 : w * 0.5;
            const prof = 1 + p.z * 0.03;
            p.g.position.set(
                Math.max(limite, cx + p.x * rx) + Math.sign(p.x) * rx * 1.4 * (1 - e) + mouse.x * prof * 0.7,
                p.y * h * 0.46 * (2.4 - 1.4 * e) + Math.sin(tempo * 0.6 + p.fase) * 0.28 - mouse.y * prof * 0.5 + rolagem * (3 + p.z * 0.4),
                p.z,
            );
            p.g.rotation.set(p.rx + tempo * p.v, p.ry + tempo * p.v * 0.8 + (1 - e) * 5, 0);
        });
        renderer.render(cena, camera);
    };

    const quadro = (agora) => {
        const dt = antes ? Math.min(0.05, (agora - antes) / 1000) : 0;
        antes = agora;
        tempo += dt;
        const k = 1 - Math.exp(-dt * 4);
        mouse.x += (alvo.x - mouse.x) * k;
        mouse.y += (alvo.y - mouse.y) * k;
        desenhar();
        raf = requestAnimationFrame(quadro);
    };
    const ligar = () => {
        cancelAnimationFrame(raf);
        antes = 0;
        if (!parado && visivel && !document.hidden) raf = requestAnimationFrame(quadro);
    };
    const medir = () => {
        largura = area.clientWidth || 1;
        altura = area.clientHeight || 1;
        deitado = window.innerWidth > 900;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
        renderer.setSize(largura, altura);
        camera.aspect = largura / altura;
        camera.updateProjectionMatrix();
        desenhar();
    };
    const mover = (e) => {
        alvo.x = (e.clientX / window.innerWidth) * 2 - 1;
        alvo.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const ro = new ResizeObserver(medir);
    ro.observe(area);
    const io = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; ligar(); });
    io.observe(area);
    document.addEventListener('visibilitychange', ligar);
    if (!parado && window.matchMedia('(pointer: fine)').matches) window.addEventListener('pointermove', mover, { passive: true });
    medir();
    ligar();

    return () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        document.removeEventListener('visibilitychange', ligar);
        window.removeEventListener('pointermove', mover);
        Object.values(geo).forEach((g) => g.dispose());
        [zincado, amarelo, preto].forEach((m) => m.dispose());
        ambiente.dispose();
        renderer.dispose();
        renderer.domElement.remove();
    };
};
