#!/data/data/com.termux/files/usr/bin/bash

# Cores para melhor visualização
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Verificar se está rodando no Termux
if [[ ! -d "/data/data/com.termux/files/usr" ]]; then
    echo -e "${RED}ERRO: Este script deve ser executado no Termux.${NC}"
    exit 1
fi

echo -e "${YELLOW}=== Configurando ambiente no Termux ===${NC}"

# Atualizar pacotes
echo -e "${GREEN}[1/5] Atualizando pacotes...${NC}"
pkg update -y && pkg upgrade -y

# Instalar dependências do sistema
echo -e "${GREEN}[2/5] Instalando dependências do sistema...${NC}"
pkg install -y nodejs-lts python ffmpeg yarn git wget curl

# Configurar ambiente Python
echo -e "${GREEN}[3/5] Configurando ambiente Python...${NC}"
pip install --upgrade pip setuptools wheel

# Instalar dependências do Python
echo -e "${GREEN}[4/5] Instalando dependências do Python...${NC}"
pip install -r requirements.txt

# Configurar ambiente Node.js
echo -e "${GREEN}[5/5] Configurando ambiente Node.js...${NC}"

# Configuração do .gyp para compilação de addons nativos
mkdir -p "$HOME/.gyp"
echo '{ "target_defaults": { "cflags": [], "default_configuration": "Release", "defines": [] }, "variables": { } }' > "$HOME/.gyp/include.gypi"

# Instalar dependências do Node.js
echo -e "${YELLOW}Instalando dependências do Node.js...${NC}"
yarn install --ignore-engines

# Dar permissão de execução aos scripts
chmod +x *.sh

# Iniciar o bot
echo -e "${GREEN}=== Tudo pronto! Iniciando o bot... ===${NC}
${YELLOW}Se for a primeira execução, você precisará escanear o QR Code do WhatsApp.${NC}"

# Executar o bot
node --no-warnings app.js

echo -e "${RED}O bot foi encerrado.${NC} Verifique os logs acima para mais informações."
echo "Para reiniciar, execute: ./iniciar_termux.sh"
