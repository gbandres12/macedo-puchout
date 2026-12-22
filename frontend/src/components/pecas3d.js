// Peças de fixação modeladas por código. Eixo do parafuso = Z; medidas relativas ao raio da rosca (1).
import * as THREE from 'three';

export const PASSO = 0.3;
const TAU = Math.PI * 2;

// Liga anéis de pontos em uma superfície. "suave" compartilha normais; sem ele, as faces ficam planas.
const superficie = (aneis, suave) => {
    const n = aneis[0].length;
    const pos = aneis.flat(2);
    const idx = [];
    for (let a = 0; a < aneis.length - 1; a++) {
        for (let i = 0; i < n - 1; i++) {
            const p = a * n + i;
            idx.push(p, p + 1, p + n, p + 1, p + n + 1, p + n);
        }
    }
    let g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    if (!suave) g = g.toNonIndexed();
    g.computeVertexNormals();
    return g;
};

const anel = (n, raio, z) => Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n) * TAU;
    const r = typeof raio === 'function' ? raio(t) : raio;
    return [Math.cos(t) * r, Math.sin(t) * r, typeof z === 'function' ? z(t, r) : z];
});

// Rosca helicoidal: o raio varia com a altura e com o ângulo.
export const rosca = (comprimento, lados = 72, porPasso = 10) => {
    const n = Math.round((comprimento / PASSO) * porPasso);
    const aneis = [];
    for (let k = 0; k <= n; k++) {
        const z = (k / n) * comprimento;
        const ponta = Math.min(1, z / 0.35);
        const saida = Math.min(1, (comprimento - z) / 0.4);
        aneis.push(anel(lados, (t) => {
            const f = (((z / PASSO - t / TAU) % 1) + 1) % 1;
            const dente = Math.min(1, Math.max(0, 1.35 - Math.abs(f - 0.5) * 3.2));
            return (0.84 + 0.16 * dente * saida) * (0.86 + 0.14 * ponta);
        }, z));
    }
    aneis.unshift(anel(lados, 0.001, 0));
    return superficie(aneis, true);
};

// Sextavado com o chanfro cônico das peças reais (os arcos em cada face vêm dele).
const sextavado = (entreFaces, altura, furo) => {
    const n = 120;
    const a = entreFaces / 2;
    const hex = (t) => a / Math.cos(((t + Math.PI / 6) % (Math.PI / 3)) - Math.PI / 6);
    const corte = (r) => Math.max(0, r - a * 0.97) * 0.62;
    const topo = [anel(n, a * 0.97, altura), anel(n, hex, (t, r) => altura - corte(r))];
    if (!furo) return superficie([anel(n, hex, 0), topo[1], topo[0], anel(n, 0.001, altura)]);
    return superficie([
        anel(n, furo, altura - 0.12), anel(n, furo, 0.12), anel(n, furo + 0.12, 0), anel(n, a * 0.97, 0),
        anel(n, hex, (t, r) => corte(r)), topo[1], topo[0], anel(n, furo + 0.12, altura), anel(n, furo, altura - 0.12),
    ]);
};

export const cabeca = () => sextavado(3.1, 1.25);
export const porca = () => sextavado(3.1, 1.6, 0.98);
export const flange = () => superficie([anel(96, 1, 0), anel(96, 1.5, 0), anel(96, 1.5, 0.1), anel(96, 1, 0.1)]);
export const corpo = (comprimento) => superficie([anel(72, 0.99, 0), anel(72, 0.99, comprimento)], true);
export const arruela = () => superficie([
    anel(96, 1.12, 0.03), anel(96, 1.15, 0), anel(96, 2.05, 0), anel(96, 2.1, 0.05), anel(96, 2.1, 0.25),
    anel(96, 2.05, 0.3), anel(96, 1.15, 0.3), anel(96, 1.12, 0.27), anel(96, 1.12, 0.03),
]);

// Ambiente de estúdio: painéis de luz que desenham os reflexos no metal.
export const estudio = (renderer) => {
    const cena = new THREE.Scene();
    cena.background = new THREE.Color('#444a59');
    const painel = (cor, forca, w, h, x, y, z) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
            new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(forca), side: THREE.DoubleSide }));
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        cena.add(m);
    };
    painel('#ffffff', 7, 9, 3, 0, 8, 3);
    painel('#eef3ff', 4, 2.5, 9, -8, 2, 4);
    painel('#ffffff', 5, 1.2, 9, 8, 1, 3);
    painel('#a9b8e6', 1.5, 10, 3, 0, -8, 0);
    painel('#ffffff', 2.2, 12, 7, -2, 1, 10);
    painel('#ff5a45', 1.6, 3, 2.5, 7, -5, -4);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const alvo = pmrem.fromScene(cena, 0.03);
    pmrem.dispose();
    cena.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    return alvo;
};
