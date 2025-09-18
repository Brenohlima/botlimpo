import 'dotenv/config';

// O restante do código do seu bot...

//REQUERINDO MODULOS
import {makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion} from '@whiskeysockets/baileys'
import * as eventosSocket from './bot/baileys/eventosSocket.js'
import {BotControle} from './bot/controles/BotControle.js'
import {MensagemControle} from './bot/controles/MensagemControle.js'
import configSocket from './bot/baileys/configSocket.js'
import moment from "moment-timezone"
import NodeCache from 'node-cache'
moment.tz.setDefault('America/Sao_Paulo')

// Log de diagnóstico do diretório de execução e do arquivo atual
console.log('[BOOT]', {
    cwd: process.cwd(),
    fileDir: new URL('.', import.meta.url).pathname
})

// Importação opcional do agendador (scheduler)
if (process.env.SCHEDULER_ENABLED === 'true') {
    import('./scheduler.mjs')
        .then(() => console.log('[SCHEDULER] Ativado via SCHEDULER_ENABLED=true'))
        .catch((e) => console.error('[SCHEDULER] Falha ao importar scheduler.mjs:', e))
} else {
    console.log('[SCHEDULER] Desativado (defina SCHEDULER_ENABLED=true para ativar)')
}

//Cache de tentativa de envios
const cacheTentativasEnvio = new NodeCache()

// Silenciamento de logs no console
function configurarFiltrosDeConsole() {
    const deveSilenciarBadMac = process.env.SILENCIAR_BAD_MAC === 'true' || process.env.SILENCIAR_LOGS === 'true'
    const deveSilenciarBCV = process.env.SILENCIAR_BCV_LOGS === 'true'

    const juntarArgs = (args) => args.map(a => {
        if (typeof a === 'string') return a
        try { return JSON.stringify(a) } catch { return String(a) }
    }).join(' ')

    if (deveSilenciarBadMac) {
        const origError = console.error
        console.error = (...args) => {
            const texto = juntarArgs(args)
            const matches = /Failed to decrypt message with any known session/i.test(texto)
                || /Session error:.*Bad MAC/i.test(texto)
                || /libsignal\/.+session_cipher\.js/i.test(texto)
                || /Closing (open|stale) open session/i.test(texto)
                || /Closing stale open session/i.test(texto)
                || /SessionEntry/i.test(texto)
                || /remoteIdentityKey/i.test(texto)
                || /pendingPreKey/i.test(texto)
                || /<Buffer\s+[0-9a-f]{2}(\s+[0-9a-f]{2})+/i.test(texto)
                || /\bbaseKey\b|\bindexInfo\b|\bcurrentRatchet\b|\bchainKey\b/i.test(texto)
            if (matches) return
            origError(...args)
        }
        const origWarn = console.warn
        console.warn = (...args) => {
            const texto = juntarArgs(args)
            const matches = /Failed to decrypt message with any known session/i.test(texto)
                || /Session error:.*Bad MAC/i.test(texto)
                || /Closing (open|stale) open session/i.test(texto)
                || /Closing stale open session/i.test(texto)
                || /SessionEntry/i.test(texto)
                || /<Buffer\s+[0-9a-f]{2}(\s+[0-9a-f]{2})+/i.test(texto)
                || /\bbaseKey\b|\bindexInfo\b|\bcurrentRatchet\b|\bchainKey\b/i.test(texto)
            if (matches) return
            origWarn(...args)
        }

        // Alguns desses logs vêm como console.log; filtrar também
        const origLogNoise = console.log
        console.log = (...args) => {
            const texto = juntarArgs(args)
            const matches = /Failed to decrypt message with any known session/i.test(texto)
                || /Session error:.*Bad MAC/i.test(texto)
                || /Closing (open|stale) open session/i.test(texto)
                || /Closing stale open session/i.test(texto)
                || /SessionEntry/i.test(texto)
                || /remoteIdentityKey/i.test(texto)
                || /pendingPreKey/i.test(texto)
                || /<Buffer\s+[0-9a-f]{2}(\s+[0-9a-f]{2})+/i.test(texto)
                || /\bbaseKey\b|\bindexInfo\b|\bcurrentRatchet\b|\bchainKey\b/i.test(texto)
            if (matches) return
            origLogNoise(...args)
        }
    }

    if (deveSilenciarBCV) {
        const origLog = console.log
        console.log = (...args) => {
            const texto = juntarArgs(args)
            if (texto.startsWith('[BCV]')) return
            origLog(...args)
        }
    }
}

configurarFiltrosDeConsole()

// Função para limpar mensagens automaticamente
async function autoClear() {
    try {
        // Limpa o console usando o comando apropriado para cada sistema operacional
        const { exec } = await import('child_process');
        const clearCommand = process.platform === 'win32' ? 'cls' : 'clear';
        exec(clearCommand, (error) => {
            if (error) {
                console.error('Erro ao limpar console:', error);
                return;
            }
        });

        const mensagemControle = new MensagemControle();
        const quantidadeAntes = await mensagemControle.contarMensagens();
        console.log(`[AUTO-CLEAR] Iniciando limpeza automática... (${quantidadeAntes} mensagens encontradas)`);
        
        await mensagemControle.limparMensagensArmazenadas();
        
        const quantidadeDepois = await mensagemControle.contarMensagens();
        console.log(`[AUTO-CLEAR] Limpeza concluída! Mensagens removidas: ${quantidadeAntes - quantidadeDepois}`);
    } catch (error) {
        console.error('[AUTO-CLEAR] Erro durante a limpeza:', error);
    }
}

// Agendamento do auto-clear fixo (a cada 60 minutos)
function obterIntervaloAutoClearMs() {
    const escolhido = 60 // minutos fixos
    return { ms: escolhido * 60_000, escolhido }
}

function agendarAutoClear() {
    const { ms, escolhido } = obterIntervaloAutoClearMs()
    console.log(`[AUTO-CLEAR] Próxima execução em ~${escolhido} min`)
    setTimeout(async () => {
        await autoClear()
        agendarAutoClear()
    }, ms)
}

// Inicia o agendamento (padrão: 60 a 60 minutos)
agendarAutoClear()

async function connectToWhatsApp(){
    let inicializacaoCompleta = false, eventosEsperando = []
    const { state : estadoAuth , saveCreds } = await useMultiFileAuthState('sessao')
    let {version : versaoWaWeb} = await fetchLatestBaileysVersion()
    const c = makeWASocket(configSocket(estadoAuth, cacheTentativasEnvio, versaoWaWeb))
    const bot = new BotControle()

    //Limpando mensagens armazenadas da sessão anterior
    await new MensagemControle().limparMensagensArmazenadas()
    
    //Escutando novos eventos
    c.ev.process(async(events)=>{
        //Obtendo dados do bot
        const botInfo  = await bot.obterInformacoesBot()

        //Atualização na conexão
        if(events['connection.update']){
            const update = events['connection.update']
            const { connection } = update
            let necessarioReconectar = false
            if(connection == 'open'){
                await eventosSocket.conexaoAberta(c, botInfo)
                inicializacaoCompleta = await eventosSocket.atualizacaoDadosGrupos(c, botInfo)
                await eventosSocket.realizarEventosEspera(c, eventosEsperando)
            } else if (connection == 'close'){
                necessarioReconectar = await eventosSocket.conexaoEncerrada(update, botInfo)
            }
            if(necessarioReconectar) connectToWhatsApp()
        }

        // Atualização nas credenciais
        if(events['creds.update']){
            await saveCreds()
        }

        // Ao receber novas mensagens
        if(events['messages.upsert']){
            const m = events['messages.upsert']
            if(inicializacaoCompleta) await eventosSocket.receberMensagem(c, m, botInfo)
            else eventosEsperando.push({evento: 'messages.upsert', dados: m})
        }

        //Ao haver mudanças nos participantes de um grupo
        if(events['group-participants.update']){
            const atualizacao = events['group-participants.update']
            if(inicializacaoCompleta) await eventosSocket.atualizacaoParticipantesGrupo(c, atualizacao, botInfo)
            else eventosEsperando.push({evento: 'group-participants.update', dados: atualizacao})
        }

        //Ao ser adicionado em novos grupos
        if(events['groups.upsert']){
            const grupo = events['groups.upsert']
            if(inicializacaoCompleta) await eventosSocket.adicionadoEmGrupo(c, grupo, botInfo)
            else eventosEsperando.push({evento: 'groups.upsert', dados: grupo})
        }

        //Ao atualizar dados do grupo
        if(events['groups.update']){
            const grupos = events['groups.update']
            if (grupos.length == 1 && grupos[0].participants == undefined){
                if(inicializacaoCompleta) await eventosSocket.atualizacaoDadosGrupo(grupos[0])
                else eventosEsperando.push({evento: 'groups.update', dados: grupos})
            }
        }

    })
}

// Execução principal
connectToWhatsApp()
