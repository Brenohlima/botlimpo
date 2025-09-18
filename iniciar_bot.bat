@echo off
REM Inicia o bot a partir da pasta correta do projeto
cd /d "C:\Users\Usuario\Downloads\bot6"
REM Abre o CMD minimizado e mantém a janela (uso do /k). Para fechar ao terminar, troque /k por /c.
start "BotWhatsApp" /min cmd /k "node app.js"