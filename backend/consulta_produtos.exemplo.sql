-- MODELO: os nomes de tabelas e colunas abaixo são inventados.
-- 1. Rode "python sql_sync.py --inspecionar" para ver os nomes reais do banco.
-- 2. Copie este arquivo para consulta_produtos.sql e troque os nomes.
-- Só mexa no que vem ANTES de "AS"; os nomes depois de "AS" são os que a loja espera.
SELECT
    p.CODIGO        AS id,               -- obrigatório: código interno
    p.DESCRICAO     AS name,             -- obrigatório: nome
    p.PRECO_VENDA   AS price,            -- obrigatório: preço de venda
    p.ESTOQUE_ATUAL AS stock,            -- com esta coluna, só entra na loja o que tem saldo
    p.OBSERVACAO    AS description,
    g.NOME          AS category,
    m.NOME          AS brand,
    p.CODIGO_BARRAS AS gtin,
    p.UNIDADE       AS unit_of_measure,
    p.NCM           AS ncm
FROM PRODUTOS p
LEFT JOIN GRUPOS g ON g.ID = p.ID_GRUPO
LEFT JOIN MARCAS m ON m.ID = p.ID_MARCA
WHERE p.ATIVO = 1
