import discord
from discord.ext import commands
import os

# Configuração do bot
intents = discord.Intents.default()
intents.message_content = True
bot = commands.Bot(command_prefix='!', intents=intents)

# Evento quando o bot estiver pronto
@bot.event
async def on_ready():
    print(f'Bot está online como {bot.user.name}')
    await bot.load_extension('scheduler')

# Comando BCV original (mantenha sua lógica atual aqui)
@bot.command(name='bcv')
async def bcv(ctx):
    await ctx.send('Executando comando BCV...')
    # Adicione aqui a lógica do seu comando BCV

# Rode o bot
bot.run('SEU_TOKEN_AQUI')  # Substitua com seu token do Discord
