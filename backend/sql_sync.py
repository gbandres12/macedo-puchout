"""Lê os produtos no banco SQL do ERP (somente leitura) e atualiza a loja.

    python sql_sync.py --testar        testa a conexão
    python sql_sync.py --inspecionar   lista tabelas e colunas que parecem de produto
    python sql_sync.py --previa        mostra 5 produtos, sem gravar nada
    python sql_sync.py                 sincroniza

Passo a passo em backend/CONECTAR_SQL.md.
"""
import argparse
import json
import math
import os
import re
import sys
import tempfile
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation

from dotenv import load_dotenv

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CACHE_FILE = os.path.join(BASE_DIR, 'products_cache.json')
REQUIRED = ('id', 'name', 'price')
OPTIONAL = ('description', 'category', 'brand', 'gtin', 'stock', 'unit_of_measure', 'ncm', 'unspsc', 'image_url')
FORBIDDEN = re.compile(r'\b(insert|update|delete|merge|drop|alter|create|truncate|exec|execute|grant|into)\b', re.I)
# Anotações internas que o ERP mistura na descrição, ex.: "09/01/24 AUTO: INATIVAR / B. GIRO"
INTERNAL_NOTE = re.compile(r'\d\d/\d\d/\d\d(?:\d\d)? AUTO:[^\r\n\\]*')


class SyncError(Exception):
    """Erro com mensagem pronta para quem está configurando."""


def _engine():
    from sqlalchemy import create_engine
    from sqlalchemy.engine import URL
    tipo = os.getenv('SQL_TIPO', '').strip()
    if not tipo:
        raise SyncError('SQL_TIPO não configurado. Copie .env.exemplo para .env e preencha.')
    drivers = {'sqlserver': 'mssql+pymssql', 'mysql': 'mysql+pymysql',
               'postgres': 'postgresql+psycopg', 'firebird': 'firebird+firebird', 'sqlite': 'sqlite'}
    if tipo not in drivers:
        raise SyncError(f'SQL_TIPO "{tipo}" desconhecido. Use: {", ".join(drivers)}.')
    # URL.create trata senhas com @, / ou : sem precisar de escape.
    url = URL.create(drivers[tipo], database=os.getenv('SQL_BANCO') or None,
                     username=os.getenv('SQL_USUARIO') or None, password=os.getenv('SQL_SENHA') or None,
                     host=os.getenv('SQL_SERVIDOR') or None,
                     port=int(os.getenv('SQL_PORTA')) if os.getenv('SQL_PORTA') else None)
    return create_engine(url)


def is_configured():
    return bool(os.getenv('SQL_TIPO', '').strip())


def load_query():
    path = os.path.join(BASE_DIR, os.getenv('SQL_CONSULTA', 'consulta_produtos.sql'))
    if not os.path.exists(path):
        raise SyncError(f'Consulta não encontrada: {path}. Parta de consulta_produtos.exemplo.sql.')
    with open(path, encoding='utf-8') as f:
        query = f.read()
    query = re.sub(r'/\*.*?\*/', '', query, flags=re.S)
    query = re.sub(r'--[^\n]*', '', query).strip().rstrip(';').strip()
    without_strings = re.sub(r"'[^']*'", "''", query)
    if (not re.match(r'(select|with)\b', query, re.I) or ';' in without_strings
            or FORBIDDEN.search(without_strings)):
        raise SyncError('A consulta precisa ser um único SELECT (somente leitura).')
    return query


def _text(value):
    return '' if value is None else str(value).strip()


def _number(value):
    if value is None or value == '':
        return None
    if isinstance(value, str):
        value = value.strip()
        if ',' in value:
            value = value.replace('.', '').replace(',', '.')
    try:
        number = float(Decimal(str(value)))
    except InvalidOperation:
        return None
    return number if math.isfinite(number) else None


def normalize(rows):
    """Converte linhas do banco no formato da loja. Retorna (produtos, ignorados)."""
    products, skipped = {}, 0
    for raw in rows:
        row = {str(k).lower(): v for k, v in raw.items()}
        missing = [c for c in REQUIRED if c not in row]
        if missing:
            raise SyncError(f'A consulta não devolve: {", ".join(missing)}. Use "AS {missing[0]}" na coluna certa.')
        product_id, name, price = _text(row['id']), _text(row['name']), _number(row['price'])
        if not product_id or not name or price is None or price <= 0:
            skipped += 1
            continue
        product = {k: _text(row.get(k)) or None for k in OPTIONAL if k != 'stock'}
        description = INTERNAL_NOTE.sub('', product['description'] or '')
        product.update(id=product_id, name=name, price=round(price, 2),
                       description=description.strip(),
                       unit_of_measure=product['unit_of_measure'] or 'UN',
                       # None = a consulta não informa estoque
                       stock=_number(row['stock']) or 0 if 'stock' in row else None)
        products[product_id] = product
    return list(products.values()), skipped


def fetch_products(limit=None):
    from sqlalchemy import text
    query = load_query()
    engine = _engine()
    try:
        with engine.connect() as conn:
            # ":" no SQL não é parâmetro aqui
            result = conn.execute(text(query.replace(':', r'\:'))).mappings()
            rows = result.fetchmany(limit) if limit else result.all()
            return normalize(rows)
    finally:
        engine.dispose()


def is_available(product):
    return product['stock'] is None or product['stock'] > 0


def save_cache(products, path=CACHE_FILE):
    """Grava em arquivo temporário e troca, para a loja nunca ler um JSON pela metade."""
    fd, tmp = tempfile.mkstemp(dir=os.path.dirname(path), suffix='.tmp')
    try:
        with os.fdopen(fd, 'w', encoding='utf-8') as f:
            json.dump(products, f, ensure_ascii=False, indent=1)
        os.chmod(tmp, 0o644)
        os.replace(tmp, path)
    except BaseException:
        os.unlink(tmp)
        raise


def save_supabase(products):
    """Envia para o Supabase. Sem estoque vira active=False; nada é apagado."""
    from supabase import create_client
    url, key = os.getenv('SUPABASE_URL'), os.getenv('SUPABASE_KEY')
    if not url or not key:
        raise SyncError('SQL_DESTINO=supabase exige SUPABASE_URL e SUPABASE_KEY.')
    client = create_client(url, key)
    now = datetime.now(timezone.utc).isoformat()
    rows = []
    for p in products:
        rows.append({'item_id': p['id'], 'source_part_num': p['id'], 'title': p['name'],
                     'summary': p['description'], 'price': p['price'], 'currency': 'BRL',
                     'uom': p['unit_of_measure'], 'active': is_available(p), 'stock': p['stock'],
                     'category': p['category'], 'gtin': p['gtin'], 'ncm': p['ncm'],
                     'unspsc': p['unspsc'] or '', 'manufacturer_name': p['brand'] or '',
                     'updated_at': now})
        # Só envia imagem quando o ERP tem, para não apagar a cadastrada na loja.
    for i in range(0, len(rows), 500):
        client.table('produtos_macedo').upsert(rows[i:i + 500], on_conflict='item_id').execute()
    images = [{'item_id': p['id'], 'image_url': p['image_url']} for p in products if p['image_url']]
    for row in images:
        client.table('produtos_macedo').update({'image_url': row['image_url']}).eq('item_id', row['item_id']).execute()


def sync():
    products, skipped = fetch_products()
    available = [p for p in products if is_available(p)]
    if not available:
        raise SyncError('Nenhum produto disponível na consulta. A loja foi mantida como estava.')
    if os.getenv('SQL_DESTINO', 'arquivo') == 'supabase':
        save_supabase(products)
    else:
        save_cache(available)
    return {'disponiveis': len(available), 'sem_estoque': len(products) - len(available), 'ignorados': skipped}


def inspect_database():
    from sqlalchemy import inspect
    engine = _engine()
    try:
        inspector = inspect(engine)
        pattern = re.compile(r'prod|estoq|preco|preço|item|marca|grupo|classe|categ', re.I)
        names = [(t, 'tabela') for t in inspector.get_table_names()] + [(v, 'view') for v in inspector.get_view_names()]
        found = [n for n in names if pattern.search(n[0])]
        print(f'{len(names)} tabelas/views no banco; {len(found)} parecem ligadas a produto:\n')
        for name, kind in found:
            print(f'{name} ({kind})\n   ' + ', '.join(c['name'] for c in inspector.get_columns(name)) + '\n')
    finally:
        engine.dispose()


def main():
    parser = argparse.ArgumentParser(description='Sincroniza os produtos do SQL do ERP com a loja.')
    group = parser.add_mutually_exclusive_group()
    for flag in ('--testar', '--inspecionar', '--previa'):
        group.add_argument(flag, action='store_true')
    args = parser.parse_args()
    load_dotenv(os.path.join(BASE_DIR, '.env'))
    try:
        if args.testar:
            engine = _engine()
            with engine.connect():
                print('Conexão OK.')
            engine.dispose()
        elif args.inspecionar:
            inspect_database()
        elif args.previa:
            products, skipped = fetch_products(limit=5)
            print(json.dumps(products, ensure_ascii=False, indent=2))
            print(f'{len(products)} lidos, {skipped} ignorados (sem código, nome ou preço). Nada foi gravado.')
        else:
            r = sync()
            print(f"Loja atualizada: {r['disponiveis']} disponíveis, {r['sem_estoque']} sem estoque, "
                  f"{r['ignorados']} ignorados (sem código, nome ou preço).")
    except SyncError as e:
        sys.exit(f'ERRO: {e}')
    except ModuleNotFoundError as e:
        sys.exit(f'ERRO: falta instalar o driver "{e.name}". Veja CONECTAR_SQL.md.')
    except Exception as e:
        # SQLAlchemy repete a consulta e um link na mensagem; a primeira linha basta.
        sys.exit(f'ERRO: {str(getattr(e, "orig", None) or e).splitlines()[0]}')


if __name__ == '__main__':
    main()
