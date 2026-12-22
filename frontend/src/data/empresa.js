// Dados do site atual (macedocomercio.com.br), coletados em 22/12/2026.
export const EMPRESA = {
    razao: 'Macedo Comércio de Parafusos e Equipamentos Ltda.',
    cnpj: '06.596.916/0001-32',
    cnpjFaturamento: '42.753.018/0001-04',
    telefone: '(93) 99177-2625',
    whatsapp: '5593991772625',
    email: 'vendas1@macedocomercio.com.br',
    horario: ['Segunda a sexta, 8h às 18h', 'Sábado, 8h às 12h'],
    mapa: 'https://maps.app.goo.gl/fJq3diWcYuQDKEBPA',
    instagram: 'https://www.instagram.com/macedoparafusos/',
    facebook: 'https://www.facebook.com/macedo.parafusos/',
};

// Condições praticadas no site atual: 4% no PIX ou boleto; até 4x, parcela mínima de R$ 100.
export const DESCONTO_PIX = 0.04;
export const MAX_PARCELAS = 4;
export const PARCELA_MINIMA = 100;

export const MARCAS = [
    { nome: 'Tramontina', logo: '/marcas/tramontina.webp' },
    { nome: 'Bosch', logo: '/marcas/bosch.webp' },
    { nome: 'Makita', logo: '/marcas/makita.webp' },
    { nome: 'Stanley', logo: '/marcas/stanley.webp' },
    { nome: 'Vonder', logo: '/marcas/vonder.webp' },
    { nome: 'Gedore', logo: '/marcas/gedore.webp' },
    { nome: 'Bomvink', logo: '/marcas/bomvink.webp' },
    { nome: 'Flach', logo: '/marcas/flach.webp' },
    { nome: 'Bremen', logo: '/marcas/bremen.webp' },
];

export const linkWhatsApp = (texto) =>
    `https://wa.me/${EMPRESA.whatsapp}?text=${encodeURIComponent(texto)}`;
