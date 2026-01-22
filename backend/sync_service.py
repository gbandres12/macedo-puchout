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
    
    for _, row in df.iterrows():
        # Limpar o preço (converte "2,61" para 2.61)
        # O usuário usa row['Preço*'], vamos garantir consistência
        raw_price = str(row.get('Preço*', '0')).replace(',', '.')
        try:
            clean_price = float(raw_price)
        except ValueError:
            clean_price = 0.0

        product = {
            "item_id": str(row.get('Número de peça do fornecedor*', row.get('SKU', ''))),
            "source_part_num": str(row.get('Número de peça do fornecedor*', row.get('SKU', ''))),
            "source_part_aux_id": str(row.get('Número de peça auxiliar do fornecedor', '')),
            "title": str(row.get('Nome*', '')),
            "summary": str(row.get('Descrição*', '')),
            "price": clean_price,
            "currency": str(row.get('Moeda*', 'BRL')),
            "uom": str(row.get('Código de unidade de medida*', 'EA')),
            "active": True if str(row.get('ativo*', 'Sim')).lower() == 'sim' else False,
            "unspsc": str(row.get('Código UNSPSC', '')),
            "manufacturer_name": str(row.get('Fabricante', '')),
            "image_url": str(row.get('URL da imagem', '')),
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
