import json
import sqlite3

import pytest

import sql_sync


@pytest.fixture
def erp(tmp_path, monkeypatch):
    db = tmp_path / 'erp.db'
    with sqlite3.connect(db) as c:
        c.execute('create table PRODUTOS (COD int, NOME text, PRECO, SALDO real, OBS text)')
        c.executemany('insert into PRODUTOS values (?,?,?,?,?)', [
            (1, 'Parafuso', '1.234,50', 10, '09/01/24 AUTO: INATIVAR / B. GIRO\r\nZincado'),
            (2, 'Porca', 0.45, 0, None),
            (3, 'Sem preço', None, 5, None),
            (4, 'Arruela', 0.2, None, None)])
    query = tmp_path / 'q.sql'
    query.write_text("-- comentário; com ponto e vírgula\nselect COD as ID, NOME as name, PRECO as price, "
                     "SALDO as stock, OBS as description from PRODUTOS where NOME <> 'a:b;c';")
    monkeypatch.setenv('SQL_TIPO', 'sqlite')
    monkeypatch.setenv('SQL_BANCO', str(db))
    monkeypatch.setenv('SQL_CONSULTA', str(query))
    monkeypatch.delenv('SQL_DESTINO', raising=False)
    cache = tmp_path / 'cache.json'
    monkeypatch.setattr(sql_sync, 'save_cache', lambda p, _s=sql_sync.save_cache: _s(p, str(cache)))
    return query, cache


def test_sync_keeps_only_available(erp):
    assert sql_sync.sync() == {'disponiveis': 1, 'sem_estoque': 2, 'ignorados': 1}
    product, = json.loads(erp[1].read_text())
    assert (product['id'], product['price'], product['description']) == ('1', 1234.5, 'Zincado')


def test_empty_result_keeps_store(erp):
    erp[1].write_text('antigo')
    erp[0].write_text('select COD as id, NOME as name, PRECO as price from PRODUTOS where 1=0')
    with pytest.raises(sql_sync.SyncError):
        sql_sync.sync()
    assert erp[1].read_text() == 'antigo'


@pytest.mark.parametrize('sql', ['delete from PRODUTOS', 'select 1; drop table PRODUTOS',
                                 'select * into X from PRODUTOS', 'with a as (select 1) delete from PRODUTOS'])
def test_rejects_writes(erp, sql):
    erp[0].write_text(sql)
    with pytest.raises(sql_sync.SyncError):
        sql_sync.load_query()


def test_missing_column_is_explained(erp):
    erp[0].write_text('select COD as id, NOME as name from PRODUTOS')
    with pytest.raises(sql_sync.SyncError, match='price'):
        sql_sync.fetch_products()


def test_without_stock_column_everything_is_available(erp):
    erp[0].write_text('select COD as id, NOME as name, PRECO as price from PRODUTOS')
    assert sql_sync.sync()['disponiveis'] == 3
