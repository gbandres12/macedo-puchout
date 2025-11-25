import requests
import uuid

# Config
URL = "http://127.0.0.1:5000/cxml/setup"
SHARED_SECRET = "supersecret123"
BUYER_IDENTITY = "CoupaBuyer"
SUPPLIER_IDENTITY = "MacedoParafusos"

def simulate_setup():
    payload_id = f"{uuid.uuid4()}@{BUYER_IDENTITY}"
    
    xml_request = f"""<?xml version="1.0" encoding="UTF-8"?>
    <!DOCTYPE cXML SYSTEM "http://xml.cxml.org/schemas/cXML/1.2.014/cXML.dtd">
    <cXML payloadID="{payload_id}" timestamp="2023-10-27T10:00:00" xml:lang="en-US">
      <Header>
        <From>
          <Credential domain="NetworkID">
            <Identity>{BUYER_IDENTITY}</Identity>
          </Credential>
        </From>
        <To>
          <Credential domain="NetworkID">
            <Identity>{SUPPLIER_IDENTITY}</Identity>
          </Credential>
        </To>
        <Sender>
          <Credential domain="NetworkID">
            <Identity>{BUYER_IDENTITY}</Identity>
            <SharedSecret>{SHARED_SECRET}</SharedSecret>
          </Credential>
          <UserAgent>Coupa Procurement 1.0</UserAgent>
        </Sender>
      </Header>
      <Request>
        <PunchOutSetupRequest operation="create">
          <BuyerCookie>34234234ADFSDF234234</BuyerCookie>
          <BrowserFormPost>
            <URL>https://httpbin.org/post</URL>
          </BrowserFormPost>
        </PunchOutSetupRequest>
      </Request>
    </cXML>"""
    
    try:
        print(f"Sending POST to {URL}...")
        response = requests.post(URL, data=xml_request, headers={'Content-Type': 'text/xml'})
        
        print(f"Status Code: {response.status_code}")
        print("Response Body:")
        print(response.text)
        
        if response.status_code == 200:
            print("\nSUCCESS! Use the URL above to access the store.")
        else:
            print("\nFAILED.")
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    simulate_setup()
