import axios from 'axios';
import schedule from 'node-schedule';

// Configurações da API e mensagem (credenciais vindas do .env)
const apiEndpoint = 'https://botbot.chat/api/create-message';
const appkey = process.env.BOTBOT_APPKEY;
const authkey = process.env.BOTBOT_AUTHKEY;
const senderNumber = process.env.BOTBOT_SENDER_NUMBER;
const receiverNumber = process.env.BOTBOT_RECEIVER_NUMBER;
const message = '.bcv';
const typingDelay = 3; // em segundos

if (!appkey || !authkey || !senderNumber || !receiverNumber) {
    console.warn('[SCHEDULER] Variáveis ausentes no .env: verifique BOTBOT_APPKEY, BOTBOT_AUTHKEY, BOTBOT_SENDER_NUMBER, BOTBOT_RECEIVER_NUMBER');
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

// Geração dinâmica de horários: a cada 2h30, das 06:00 até 19:00
function generateScheduleTimes() {
    const times = [];
    // Início às 06:00
    let hour = 6;
    let minute = 0;

    // Intervalo de 150 minutos (2h30)
    const stepMinutes = 150;

    // Gerar horários até ultrapassar 19:00
    while (true) {
        times.push({ hour, minute });
        // parar se próximo passo ultrapassar 19:00
        const total = hour * 60 + minute + stepMinutes;
        if (total > 19 * 60) break;
        hour = Math.floor(total / 60);
        minute = total % 60;
    }

    // Observação: Isso gera: 06:00, 08:30, 11:00, 13:30, 16:00, 18:30
    // Pedido do usuário: adicionar um envio extra às 19:30
    times.push({ hour: 19, minute: 30 });

    return times;
}

// Evitar inicialização duplicada
if (globalThis.__SCHEDULER_INITIALIZED__) {
    console.log('[SCHEDULER] Já inicializado; ignorando agendamento duplicado');
} else {
    globalThis.__SCHEDULER_INITIALIZED__ = true;
    const scheduleTimes = generateScheduleTimes();

    scheduleTimes.forEach((time) => {
        const rule = new schedule.RecurrenceRule();
        rule.tz = 'America/Sao_Paulo';
        rule.hour = time.hour;
        rule.minute = time.minute;

        schedule.scheduleJob(rule, sendMessage);
        const hh = String(time.hour).padStart(2, '0');
        const mm = String(time.minute).padStart(2, '0');
        console.log(`[SCHEDULER] Mensagem agendada para ${hh}:${mm} (America/Sao_Paulo)`);
    });
}
