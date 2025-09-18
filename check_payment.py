import os
from dotenv import load_dotenv
import mercadopago
import json
import argparse

# Carrega as variáveis de ambiente
load_dotenv()

def check_payment_status(payment_id):
    sdk = mercadopago.SDK(os.getenv("MP_ACCESS_TOKEN"))
    payment_response = sdk.payment().get(payment_id)
    
    if payment_response["status"] == 200:
        return {
            "success": True,
            "status": payment_response["response"]["status"],
            "status_detail": payment_response["response"]["status_detail"]
        }
    return {
        "success": False,
        "error": "Erro ao verificar pagamento"
    }

def main():
    parser = argparse.ArgumentParser(description='Verificar status do pagamento')
    parser.add_argument('--payment_id', type=str, required=True, help='ID do pagamento')
    args = parser.parse_args()

    result = check_payment_status(args.payment_id)
    print(json.dumps(result))
    return 0 if result["success"] else 1

if __name__ == "__main__":
    exit(main())
