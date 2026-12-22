# Conectar a loja ao SQL do ERP

O script `sql_sync.py` só faz leitura (`SELECT`) no banco do ERP.

## 1. Peça ao TI ou ao suporte do ERP

- Tipo do banco: SQL Server, MySQL, PostgreSQL ou Firebird
- Servidor (IP ou nome), porta e nome do banco
- Um usuário **somente leitura** e a senha

## 2. Instale

Em um computador que enxergue o banco (o servidor do ERP ou outro na mesma rede), com Python 3.10+:

```bash
cd backend
pip install -r requirements.txt
```

O SQL Server já vem incluído. Para outros bancos:
MySQL `pip install pymysql` · PostgreSQL `pip install "psycopg[binary]"` · Firebird `pip install sqlalchemy-firebird`

## 3. Configure

Copie `.env.exemplo` para `.env`, preencha e teste:

```bash
python sql_sync.py --testar
```

## 4. Diga onde estão os produtos

Veja as tabelas do banco:

```bash
python sql_sync.py --inspecionar
```

Copie `consulta_produtos.exemplo.sql` para `consulta_produtos.sql` e troque os nomes pelos reais.
Confira 5 produtos, sem gravar nada:

```bash
python sql_sync.py --previa
```

## 5. Carregue os produtos

```bash
python sql_sync.py
```

## Onde rodar

| Situação | `SQL_DESTINO` | Como atualiza |
|---|---|---|
| A API (`app.py`) roda na mesma rede do banco | `arquivo` | Sozinha, a cada `SQL_INTERVALO_MIN` minutos |
| A loja fica na nuvem (recomendado) | `supabase` | Agende `python sql_sync.py` no Agendador de Tarefas do Windows ou no cron |

No segundo caso o banco do cliente não fica exposto à internet: é o script que envia os dados para fora.
Rode antes `supabase_colunas_erp.sql` no Supabase. A API na nuvem usa o mesmo `SUPABASE_URL`, sem as variáveis `SQL_*`.

O site precisa saber o endereço da API: defina `VITE_API_URL` na Vercel. Sem isso, ele mostra a amostra de
`frontend/public/catalogo.json`.

## Fotos

O ERP raramente tem fotos. A loja usa a foto do `catalogo.json` quando o código do produto é o mesmo;
os demais aparecem com um desenho neutro. Para incluir uma foto, devolva `image_url` na consulta.
