import os
import pandas as pd
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

# Configurações do Supabase
url = os.getenv("SUPABASE_URL", "https://your-project.supabase.co")
key = os.getenv("SUPABASE_KEY", "your-anon-key")
supabase: Client = create_client(url, key)

def process_macedo_csv(file_path):
    # Lendo o CSV com o delimitador correto e tratando codificação
    # Usando sep=';' conforme exemplo do usuário, mas permitindo flexibilidade
    try:
        df = pd.read_csv(file_path, sep=';', encoding='utf-8')
    except UnicodeDecodeError:
        df = pd.read_csv(file_path, sep=';', encoding='latin1')
    
    # Limpeza e Mapeamento
    products_to_upsert = []
    
    # Função auxiliar para pegar coluna ignorando case e asteriscos
    def get_col(row, possibilities):
        for col in row.index:
            clean_col = str(col).lower().replace('*', '').strip()
            if clean_col in [p.lower() for p in possibilities]:
                return row[col]
        return None

    for _, row in df.iterrows():
        # Tentar achar o preço em diversas variações
        raw_price = str(get_col(row, ['Preço', 'Price', 'Preco']) or '0').replace(',', '.')
        try:
            clean_price = float(raw_price)
        except ValueError:
            clean_price = 0.0

        item_id = str(get_col(row, ['Número de peça do fornecedor', 'SKU', 'Part Number', 'Codigo', 'item_id']) or '')
        if not item_id or item_id == 'nan':
            continue

        product = {
            "item_id": item_id,
            "source_part_num": item_id,
            "source_part_aux_id": str(get_col(row, ['Número de peça auxiliar do fornecedor', 'Aux ID']) or ''),
            "title": str(get_col(row, ['Nome', 'Title', 'Nome do Produto']) or ''),
            "summary": str(get_col(row, ['Descrição', 'Description', 'Resumo']) or ''),
            "price": clean_price,
            "currency": str(get_col(row, ['Moeda', 'Currency']) or 'BRL'),
            "uom": str(get_col(row, ['Código de unidade de medida', 'UOM', 'Unidade']) or 'EA'),
            "active": True if str(get_col(row, ['ativo', 'Active']) or 'Sim').lower() in ['sim', 'true', 'yes', '1'] else False,
            "unspsc": str(get_col(row, ['Código UNSPSC', 'UNSPSC']) or ''),
            "manufacturer_name": str(get_col(row, ['Fabricante', 'Manufacturer']) or 'Macedo'),
            "image_url": str(get_col(row, ['URL da imagem', 'Image URL']) or ''),
            "updated_at": "now()"
        }
        products_to_upsert.append(product)

    if not products_to_upsert:
        return 0

    # Executa o UPSERT no Supabase (insere novo ou atualiza pelo item_id)
    # Nota: A tabela no Supabase deve existir com a PK item_id
    try:
        supabase.table("produtos_macedo").upsert(
            products_to_upsert, on_conflict="item_id"
        ).execute()
        
        # Registrar Log
        supabase.table("sync_logs").insert({
            "file_name": os.path.basename(file_path),
            "status": "Sucesso",
            "items_processed": len(products_to_upsert)
        }).execute()
    except Exception as e:
        print(f"Erro ao sincronizar com Supabase: {e}")
        # Log de falha
        try:
            supabase.table("sync_logs").insert({
                "file_name": os.path.basename(file_path),
                "status": f"Erro: {str(e)}",
                "items_processed": 0
            }).execute()
        except:
            pass
        raise e

    return len(products_to_upsert)
