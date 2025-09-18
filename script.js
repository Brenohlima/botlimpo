const moment = require('moment-timezone');

// Definindo o fuso horário de Brasília e mostrando a hora atual
const brasiliaTime = moment.tz("America/Sao_Paulo");

console.log("Hora atual em Brasília: ", brasiliaTime.format('HH:mm:ss'));
