import os
from dotenv import load_dotenv
import mercadopago
import qrcode
import json
import requests
from datetime import datetime
import argparse

# Carrega as variáveis de ambiente
load_dotenv()

class MercadoPagoPix:
    def __init__(self):
        self.access_token = os.getenv("MP_ACCESS_TOKEN")
        self.sdk = mercadopago.SDK(self.access_token)

    def gerar_pix(self, valor, descricao="Pagamento PIX"):
        payment_data = {
            "transaction_amount": float(valor),
            "description": descricao,
            "payment_method_id": "pix",
            "payer": {
                "email": "cliente@email.com",
                "first_name": "Cliente",
                "last_name": "Sobrenome",
                "identification": {
                    "type": "CPF",
                    "number": "19119119100"
                }
            }
        }

        payment_response = self.sdk.payment().create(payment_data)
        payment = payment_response["response"]

        if "point_of_interaction" in payment:
            qr_code_base64 = payment["point_of_interaction"]["transaction_data"]["qr_code_base64"]
            qr_code = payment["point_of_interaction"]["transaction_data"]["qr_code"]
            
            return {
                "qr_code": qr_code,
                "qr_code_base64": qr_code_base64,
                "payment_id": payment["id"]
            }
        return None

    def gerar_qr_code(self, qr_code_data, nome_arquivo="qr_code_pix.png"):
        qr = qrcode.QRCode(version=1, box_size=10, border=5)
        qr.add_data(qr_code_data)
        qr.make(fit=True)
        
        imagem = qr.make_image(fill_color="black", back_color="white")
        imagem.save(nome_arquivo)
        return nome_arquivo

    def verificar_status_pagamento(self, payment_id):
        payment_response = self.sdk.payment().get(payment_id)
        if payment_response["status"] == 200:
            return payment_response["response"]["status"]
        return None

def main():
    parser = argparse.ArgumentParser(description='Gerar PIX via Mercado Pago')
    parser.add_argument('--valor', type=float, required=True, help='Valor do PIX')
    parser.add_argument('--telefone', type=str, help='Número do telefone do cliente')
    args = parser.parse_args()

    # Exemplo de uso
    mp_pix = MercadoPagoPix()
    
    # Gerar PIX com o valor especificado
    resultado_pix = mp_pix.gerar_pix(args.valor, f"Pagamento PIX de R$ {args.valor:.2f}")
    
    if resultado_pix:
        # Gerar QR Code
        qr_code_path = mp_pix.gerar_qr_code(resultado_pix["qr_code"])
        print(json.dumps({
            "success": True,
            "qr_code_path": qr_code_path,
            "payment_id": resultado_pix["payment_id"],
            "qr_code": resultado_pix["qr_code"]
        }))
        return 0
    else:
        print(json.dumps({
            "success": False,
            "error": "Erro ao gerar PIX"
        }))
        return 1

if __name__ == "__main__":
    exit(main())
