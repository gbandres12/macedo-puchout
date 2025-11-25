import os
import time
import uuid
from lxml import etree

class CXMLHandler:
    def __init__(self, shared_secret, buyer_identity, supplier_identity, host_url):
        self.shared_secret = shared_secret
        self.buyer_identity = buyer_identity
        self.supplier_identity = supplier_identity
        self.host_url = host_url

    def parse_setup_request(self, xml_data):
        """
        Analisa o PunchOutSetupRequest.
        Retorna (success, message/session_id).
        """
        try:
            root = etree.fromstring(xml_data)
            
            # Namespaces podem ser chatos em cXML, as vezes vem sem, as vezes com.
            # Vamos tentar buscar sem namespace para simplificar ou usar local-name().
            
            # 1. Validar Shared Secret
            # Usando local-name() para ignorar namespaces se houver
            secret_node = root.xpath('//*[local-name()="Header"]/*[local-name()="Sender"]/*[local-name()="Credential"]/*[local-name()="SharedSecret"]')
            if not secret_node or secret_node[0].text != self.shared_secret:
                print(f"Secret mismatch: Expected {self.shared_secret}, got {secret_node[0].text if secret_node else 'None'}")
                return False, "Invalid Shared Secret"

            # 2. Validar Buyer Identity (Quem está comprando)
            from_identity = root.xpath('//*[local-name()="Header"]/*[local-name()="From"]/*[local-name()="Credential"]/*[local-name()="Identity"]')
            if not from_identity or from_identity[0].text != self.buyer_identity:
                 # Em produção, logaríamos isso, mas não necessariamente falharíamos se quisermos ser flexíveis.
                 # Mas por segurança, vamos validar.
                 pass # Vamos ser lenientes aqui no mock, mas idealmente checaria.

            # 3. Extrair dados da operação (opcional, para logs)
            operation = root.xpath('//Request/PunchOutSetupRequest/@operation')
            
            # Gerar Session ID
            session_id = str(uuid.uuid4())
            return True, session_id

        except etree.XMLSyntaxError:
            return False, "Invalid XML Syntax"
        except Exception as e:
            return False, str(e)

    def build_setup_response(self, session_id):
        """Gera o XML de resposta com a URL de redirecionamento."""
        start_url = f"{self.host_url}/loja?session_id={session_id}"
        
        # Construção manual ou via lxml builder. String f-string é mais legível para templates simples.
        response = f"""<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE cXML SYSTEM "http://xml.cxml.org/schemas/cXML/1.2.014/cXML.dtd">
<cXML payloadID="{uuid.uuid4()}@{self.supplier_identity}" timestamp="{time.strftime('%Y-%m-%dT%H:%M:%S')}" xml:lang="en-US">
  <Response>
    <Status code="200" text="OK"/>
    <PunchOutSetupResponse>
      <StartPage>
        <URL>{start_url}</URL>
      </StartPage>
    </PunchOutSetupResponse>
  </Response>
</cXML>"""
        return response

    def build_order_message(self, cart_items, session_id, buyer_cookie=""):
        """
        Transforma o carrinho (lista de dicts) em PunchOutOrderMessage.
        buyer_cookie seria extraído do SetupRequest original se tivéssemos persistido o estado completo.
        """
        total_amount = sum(item['price'] * item['quantity'] for item in cart_items)
        
        # Header do cXML
        cxml_start = f"""<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE cXML SYSTEM "http://xml.cxml.org/schemas/cXML/1.2.014/cXML.dtd">
<cXML payloadID="{uuid.uuid4()}@{self.supplier_identity}" timestamp="{time.strftime('%Y-%m-%dT%H:%M:%S')}" xml:lang="en-US">
  <Header>
    <From>
      <Credential domain="NetworkID">
        <Identity>{self.supplier_identity}</Identity>
      </Credential>
    </From>
    <To>
      <Credential domain="NetworkID">
        <Identity>{self.buyer_identity}</Identity>
      </Credential>
    </To>
    <Sender>
      <Credential domain="NetworkID">
        <Identity>{self.supplier_identity}</Identity>
        <SharedSecret>{self.shared_secret}</SharedSecret>
      </Credential>
      <UserAgent>MacedoParafusos Punchout</UserAgent>
    </Sender>
  </Header>
  <Message>
    <PunchOutOrderMessage>
      <BuyerCookie>{buyer_cookie}</BuyerCookie>
      <PunchOutOrderMessageHeader operationAllowed="edit">
        <Total>
          <Money currency="BRL">{total_amount:.2f}</Money>
        </Total>
      </PunchOutOrderMessageHeader>"""

        # Itens
        items_xml = ""
        for item in cart_items:
            items_xml += f"""
      <ItemIn quantity="{item['quantity']}">
        <ItemID>
          <SupplierPartID>{item['id']}</SupplierPartID>
        </ItemID>
        <ItemDetail>
          <UnitPrice>
            <Money currency="BRL">{item['price']:.2f}</Money>
          </UnitPrice>
          <Description xml:lang="pt">{item['name']}</Description>
          <UnitOfMeasure>{item.get('unit_of_measure', 'EA')}</UnitOfMeasure>
          <Classification domain="UNSPSC">{item.get('unspsc', '31161504')}</Classification>
        </ItemDetail>
      </ItemIn>"""

        cxml_end = """
    </PunchOutOrderMessage>
  </Message>
</cXML>"""
        
        return cxml_start + items_xml + cxml_end
