import os
from flask import Flask, request, Response, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from cxml_handler import CXMLHandler
from shop9_service import start_scheduler, get_cached_products
import sql_sync
from sync_service import process_macedo_csv, supabase, Client
import tempfile

# Carregar variáveis de ambiente
load_dotenv()

app = Flask(__name__)
CORS(app) # Permitir requisições do Frontend (React)

# Configurações
COUPA_SHARED_SECRET = os.getenv('COUPA_SHARED_SECRET')
COUPA_BUYER_IDENTITY = os.getenv('COUPA_BUYER_IDENTITY')
COUPA_SUPPLIER_IDENTITY = os.getenv('COUPA_SUPPLIER_IDENTITY')
HOST_URL = os.getenv('HOST_URL')

# Inicializar Handler
cxml_handler = CXMLHandler(
    COUPA_SHARED_SECRET, 
    COUPA_BUYER_IDENTITY, 
    COUPA_SUPPLIER_IDENTITY, 
    HOST_URL
)

# Iniciar Scheduler do Mock de Produtos
start_scheduler()

# Armazenamento simples de sessões em memória (Em produção usar Redis/DB)
# Mapeia session_id -> dados do setup (se necessário)
active_sessions = {}

@app.route('/cxml/setup', methods=['POST'])
def punchout_setup():
    """Recebe o PunchOutSetupRequest do Coupa."""
    xml_data = request.data
    
    success, result = cxml_handler.parse_setup_request(xml_data)
    
    if not success:
        return Response(f"Error: {result}", status=400)
    
    session_id = result
    active_sessions[session_id] = {"created_at": os.times()}
    
    response_xml = cxml_handler.build_setup_response(session_id)
    return Response(response_xml, mimetype='text/xml')

def fetch_active_products(page_size=1000):
    """Busca todos os ativos; o Supabase devolve no máximo 1000 linhas por consulta."""
    rows = []
    while True:
        page = (supabase.table("produtos_macedo").select("*").eq("active", True)
                .order("item_id").range(len(rows), len(rows) + page_size - 1).execute().data)
        rows.extend(page)
        if len(page) < page_size:
            return rows

@app.route('/api/products', methods=['GET'])
def list_products():
    """Retorna a lista de produtos. SQL do ERP em arquivo, senão Supabase, senão cache."""
    if sql_sync.is_configured() and os.getenv('SQL_DESTINO', 'arquivo') == 'arquivo':
        return jsonify(get_cached_products())

    try:
        rows = fetch_active_products()
        if rows:
            # Transformar campos para manter compatibilidade com o front antigo se necessário
            # O front espera: id, name, description, price, stock, unspsc, unit_of_measure
            # O CSV mapeia para: item_id, title, summary, price, etc.
            formatted_products = []
            for p in rows:
                formatted_products.append({
                    "id": p.get("item_id"),
                    "name": p.get("title"),
                    "description": p.get("summary"),
                    "price": p.get("price"),
                    "stock": p.get("stock"), # None quando a origem (CSV) não informa estoque
                    "unspsc": p.get("unspsc"),
                    "unit_of_measure": p.get("uom"),
                    "ncm": p.get("ncm"),
                    "brand": p.get("manufacturer_name"),
                    "category": p.get("category"),
                    "gtin": p.get("gtin"),
                    "image_url": p.get("image_url")
                })
            return jsonify(formatted_products)
    except Exception as e:
        print(f"Erro ao buscar do Supabase, usando cache: {e}")
    
    products = get_cached_products()
    return jsonify(products)

@app.route('/api/punchout/checkout', methods=['POST'])
def punchout_checkout():
    """
    Recebe o carrinho do frontend e retorna o HTML de auto-submit para o Coupa.
    """
    data = request.json
    session_id = data.get('session_id')
    cart_items = data.get('items', [])
    
    if session_id not in active_sessions:
        # Em dev, as vezes reiniciamos o server e perdemos a sessão.
        # Vamos permitir passar se for dev, ou retornar erro.
        # return jsonify({"error": "Sessão inválida ou expirada"}), 403
        pass 

    # Gerar o cXML de Pedido
    order_cxml = cxml_handler.build_order_message(cart_items, session_id)
    
    # Codificar para enviar no form (hidden field)
    # O Coupa espera que o cXML seja postado para uma URL de retorno.
    # Na verdade, no fluxo clássico, o Browser faz o POST.
    # O SetupRequest original continha a BrowserFormPost URL.
    # Como não persistimos o XML de entrada completo no mock, vamos assumir uma URL padrão de teste
    # ou precisaríamos ter extraído isso no parse_setup_request.
    
    # MOCK: Vamos assumir que a URL de retorno veio no setup. 
    # Para teste local, podemos usar um echo server ou apenas retornar o XML para debug.
    # Mas o requisito pede um HTML com form.
    
    # TODO: Em produção, extrair 'BrowserFormPost' do SetupRequest e salvar na sessão.
    coupa_return_url = "https://httpbin.org/post" # URL de teste para ver o que foi enviado
    
    # Escapar aspas duplas para o value do input HTML
    cxml_safe = order_cxml.replace('"', '&quot;')
    
    html_response = f"""
    <html>
    <body onload="document.forms[0].submit()">
        <form action="{coupa_return_url}" method="POST">
            <input type="hidden" name="cxml-urlencoded" value="{cxml_safe}">
        </form>
        <p>Enviando pedido para o Coupa...</p>
    </body>
    </html>
    """
    
    return Response(html_response, mimetype='text/html')

# --- ENDPOINTS ADMIN ---

@app.route('/api/admin/upload-csv', methods=['POST'])
def admin_upload_csv():
    """Recebe um arquivo CSV e processa via sync_service."""
    if 'file' not in request.files:
        return jsonify({"error": "Nenhum arquivo enviado"}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "Nome de arquivo vazio"}), 400

    try:
        # Salvar temporariamente para processar
        with tempfile.NamedTemporaryFile(delete=False, suffix='.csv') as tmp:
            file.save(tmp.name)
            tmp_path = tmp.name

        count = process_macedo_csv(tmp_path)
        os.remove(tmp_path)
        
        return jsonify({"message": f"Sucesso! {count} itens processados.", "count": count})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/admin/products', methods=['GET'])
def admin_list_products():
    """Busca produtos diretamente do Supabase."""
    try:
        response = supabase.table("produtos_macedo").select("*").execute()
        return jsonify(response.data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/admin/logs', methods=['GET'])
def admin_list_logs():
    """Busca logs de sincronização do Supabase."""
    try:
        response = supabase.table("sync_logs").select("*").order("created_at", desc=True).limit(20).execute()
        return jsonify(response.data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(port=5000, debug=True)
