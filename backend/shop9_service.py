import json
import os
import time
import hashlib
import hmac
import requests
from datetime import datetime
from apscheduler.schedulers.background import BackgroundScheduler

import sql_sync

# Caminho absoluto: o mesmo arquivo, seja qual for a pasta de onde a API é iniciada
PRODUCTS_CACHE_FILE = sql_sync.CACHE_FILE
SHOP9_API_URL = os.getenv('SHOP9_API_URL')

def generate_mock_products():
    """Gera uma lista fictícia de produtos (parafusos) e salva em JSON."""
    products = [
        {
            "id": "SKU-1001",
            "name": "Parafuso Sextavado Aço Carbono M10 x 50mm",
            "description": "Parafuso sextavado de alta resistência, acabamento zincado. Ideal para construções metálicas.",
            "ncm": "73181500",
            "unspsc": "31161504",
            "unit_of_measure": "EA",
            "price": 1.25,
            "stock": 500
        },
        {
            "id": "SKU-1002",
            "name": "Parafuso Allen Cabeça Cilíndrica Inox M8 x 30mm",
            "description": "Parafuso Allen em aço inox 304, resistente à corrosão. Uso geral.",
            "ncm": "73181500",
            "unspsc": "31161504",
            "unit_of_measure": "EA",
            "price": 2.50,
            "stock": 300
        },
        {
            "id": "SKU-1003",
            "name": "Porca Sextavada M10 Zincada",
            "description": "Porca sextavada padrão DIN 934, acabamento zincado branco.",
            "ncm": "73181600",
            "unspsc": "31161727",
            "unit_of_measure": "EA",
            "price": 0.45,
            "stock": 1000
        },
        {
            "id": "SKU-1004",
            "name": "Arruela Lisa M10 Zincada",
            "description": "Arruela lisa padrão DIN 125, para uso com parafusos M10.",
            "ncm": "73182200",
            "unspsc": "31161807",
            "unit_of_measure": "EA",
            "price": 0.20,
            "stock": 2000
        },
        {
            "id": "SKU-1005",
            "name": "Bucha de Fixação Nylon S8",
            "description": "Bucha de nylon S8 com anel, para fixação em alvenaria. Pacote com 100.",
            "ncm": "39269090",
            "unspsc": "31162103",
            "unit_of_measure": "PK",
            "price": 15.90,
            "stock": 150
        },
        {
            "id": "SKU-2001",
            "name": "Chave de Fenda Cruzada (Philips) 1/4 x 6\"",
            "description": "Chave Philips em aço cromo-vanádio, cabo ergonômico emborrachado.",
            "ncm": "82054000",
            "unspsc": "27111701",
            "unit_of_measure": "EA",
            "price": 22.50,
            "stock": 50
        },
        {
            "id": "SKU-2002",
            "name": "Martelo Unha 25mm Cabo de Fibra",
            "description": "Martelo tipo unha com cabeça forjada e cabo de fibra de vidro de alta durabilidade.",
            "ncm": "82052000",
            "unspsc": "27111602",
            "unit_of_measure": "EA",
            "price": 45.90,
            "stock": 30
        },
        {
            "id": "SKU-2003",
            "name": "Furadeira de Impacto 500W 127V",
            "description": "Furadeira de impacto profissional, mandril de 1/2\", velocidade variável.",
            "ncm": "84672100",
            "unspsc": "27112703",
            "unit_of_measure": "EA",
            "price": 289.90,
            "stock": 10
        },
        {
            "id": "SKU-3001",
            "name": "Disco de Corte Fino Inox 115mm",
            "description": "Disco de corte fino para aço inox e metal, 115 x 1.0 x 22.23mm.",
            "ncm": "68042211",
            "unspsc": "31191600",
            "unit_of_measure": "EA",
            "price": 6.50,
            "stock": 500
        },
        {
            "id": "SKU-3002",
            "name": "Trena de Aço 5 Metros",
            "description": "Trena com fita de aço de 5 metros, trava automática e gancho magnético.",
            "ncm": "90178010",
            "unspsc": "27111803",
            "unit_of_measure": "EA",
            "price": 35.00,
            "stock": 80
        }
    ]
    
    save_products_to_cache(products)
    print(f"[{datetime.now()}] Cache de produtos atualizado (MOCK): {len(products)} itens.")

def fetch_products_from_api():
    """Busca produtos da API externa."""
    if not SHOP9_API_URL:
        print("SHOP9_API_URL não configurada.")
        return None

    try:
        print(f"[{datetime.now()}] Buscando produtos de {SHOP9_API_URL}...")
        response = requests.get(SHOP9_API_URL, timeout=10)
        response.raise_for_status()
        products = response.json()
        return products
    except Exception as e:
        print(f"Erro ao buscar produtos da API: {e}")
        return None

def save_products_to_cache(products):
    """Salva a lista de produtos no arquivo de cache."""
    with open(PRODUCTS_CACHE_FILE, 'w', encoding='utf-8') as f:
        json.dump(products, f, ensure_ascii=False, indent=2)

def update_product_cache():
    """Atualiza pelo SQL do ERP se configurado; senão, API ou mock."""
    if sql_sync.is_configured():
        try:
            print(f"[{datetime.now()}] Sincronizado com o SQL do ERP: {sql_sync.sync()}")
        except Exception as e:
            print(f"Erro ao sincronizar com o SQL do ERP, mantendo produtos atuais: {e}")
        return

    products = fetch_products_from_api()
    
    if products:
        save_products_to_cache(products)
        print(f"[{datetime.now()}] Cache de produtos atualizado via API: {len(products)} itens.")
    else:
        # Se falhar ou não tiver URL, usa o mock (apenas se o arquivo não existir ou forçado)
        # Mas como é um scheduler, talvez queiramos manter o cache antigo se a API falhar.
        # Por enquanto, se a API falhar, vamos gerar o mock apenas se não tivermos cache nenhum?
        # Ou sempre fallback para mock? O requisito diz "preparar para trabalhar com API".
        # Vamos assumir: Tenta API. Se der certo, salva. Se der errado e não tiver cache, gera mock.
        if not os.path.exists(PRODUCTS_CACHE_FILE):
             print("API falhou e sem cache local. Gerando mock.")
             generate_mock_products()
        else:
             print("API falhou. Mantendo cache existente.")

def get_cached_products():
    """Lê o arquivo de cache e retorna a lista."""
    if not os.path.exists(PRODUCTS_CACHE_FILE):
        update_product_cache()
        
    try:
        with open(PRODUCTS_CACHE_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return []

def verify_shop9_hmac(payload, received_signature, secret):
    """
    # TODO: Implementar verificação HMAC SHA256 real aqui.
    # O ERP enviaria um header 'X-Signature' contendo HMAC(timestamp + body, secret).
    # Exemplo de implementação futura:
    # expected = hmac.new(secret.encode(), payload.encode(), hashlib.sha256).hexdigest()
    # return hmac.compare_digest(expected, received_signature)
    """
    pass

def start_scheduler():
    scheduler = BackgroundScheduler()
    # Roda imediatamente e depois no intervalo configurado
    minutes = int(os.getenv('SQL_INTERVALO_MIN') or 15) if sql_sync.is_configured() else 60
    scheduler.add_job(update_product_cache, 'interval', minutes=minutes, next_run_time=datetime.now())
    scheduler.start()
