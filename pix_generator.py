import os
from python_pix import Payload
import qrcode
from datetime import datetime
from dotenv import load_dotenv
import requests

# Carrega as variáveis de ambiente
load_dotenv()

class GeradorPix:
    def __init__(self):
        # Substitua com suas informações do PIX
        self.nome = "Seu Nome"
        self.chave_pix = "sua_chave_pix"  # CPF, telefone, email ou chave aleatória
        self.cidade = "Sua Cidade"
        
    def gerar_codigo_pix(self, valor, descricao=""):
        payload = Payload(
            nome_titular=self.nome,
            chave_pix=self.chave_pix,
            valor=valor,
            cidade=self.cidade,
            descricao=descricao
        )
        
        return payload.gerar_payload()
    
    def gerar_qr_code(self, codigo_pix, nome_arquivo="qr_code_pix.png"):
        qr = qrcode.QRCode(version=1, box_size=10, border=5)
        qr.add_data(codigo_pix)
        qr.make(fit=True)
        
        imagem = qr.make_image(fill_color="black", back_color="white")
        imagem.save(nome_arquivo)
        return nome_arquivo
    
    def enviar_whatsapp(self, numero_telefone, imagem_path, mensagem=""):
        # Aqui você precisará implementar a integração com a API do WhatsApp Business
        # Este é um exemplo usando a API do WhatsApp Cloud
        
        WHATSAPP_TOKEN = os.getenv("WHATSAPP_TOKEN")
        WHATSAPP_URL = "https://graph.facebook.com/v12.0/YOUR_PHONE_NUMBER_ID/messages"
        
        headers = {
            "Authorization": f"Bearer {WHATSAPP_TOKEN}",
        }
        
        # Este é um exemplo básico. Você precisará adaptar conforme a API que escolher usar
        data = {
            "messaging_product": "whatsapp",
            "to": numero_telefone,
            "type": "image",
            "image": {
                "link": imagem_path
            }
        }
        
        if mensagem:
            data["text"] = {"body": mensagem}
            
        response = requests.post(WHATSAPP_URL, headers=headers, json=data)
        return response.status_code == 200

def main():
    # Exemplo de uso
    gerador = GeradorPix()
    
    # Gerar código PIX de R$ 100,00
    codigo_pix = gerador.gerar_codigo_pix(100.00, "Pagamento de teste")
    
    # Gerar QR Code
    qr_code_path = gerador.gerar_qr_code(codigo_pix)
    
    # Enviar para WhatsApp (exemplo)
    numero = "5511999999999"  # Formato: DDI + DDD + número
    mensagem = "Aqui está seu código PIX para pagamento!"
    sucesso = gerador.enviar_whatsapp(numero, qr_code_path, mensagem)
    
    if sucesso:
        print("QR Code enviado com sucesso!")
    else:
        print("Erro ao enviar QR Code")

if __name__ == "__main__":
    main()
