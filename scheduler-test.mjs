import 'dotenv/config'
import axios from 'axios';

// Configurações da API e mensagem
const apiEndpoint = 'https://botbot.chat/api/create-message';
const appkey = process.env.BOTBOT_APPKEY;
const authkey = process.env.BOTBOT_AUTHKEY;
// Usar o mesmo número do bot como remetente e destinatário
const senderNumber = process.env.BOTBOT_SENDER_NUMBER;
const receiverNumber = process.env.BOTBOT_RECEIVER_NUMBER;
const message = '.bcv';
const typingDelay = 3; // em segundos

if (!appkey || !authkey || !senderNumber || !receiverNumber) {
    console.warn('[SCHEDULER-TEST] Variáveis ausentes no .env: verifique BOTBOT_APPKEY, BOTBOT_AUTHKEY, BOTBOT_SENDER_NUMBER, BOTBOT_RECEIVER_NUMBER');
}

// Função para enviar a mensagem
async function sendMessage() {
    try {
        const response = await axios.post(apiEndpoint, {
            appkey: appkey,
            authkey: authkey,
            from: senderNumber,
            to: receiverNumber,
            message: message,
            typingDelay: typingDelay
        });
        console.log(`Mensagem enviada com sucesso: ${response.data}`);
    } catch (error) {
        console.error(`Erro ao enviar a mensagem: ${error.response ? error.response.data : error.message}`);
    }
}

// Enviar a mensagem imediatamente para teste
sendMessage();
