import schedule
import time
from datetime import datetime
import discord
from discord.ext import commands
import asyncio

# Variável global para controlar o agendamento
schedule_active = False

async def send_bcv(ctx):
    try:
        # Verifica se o horário atual é 6 da manhã
        current_time = datetime.now().strftime('%H:%M')
        if current_time == '06:00':
            # Aguarda 30 segundos apenas no primeiro agendamento
            await asyncio.sleep(30)
        # Aqui você coloca o código existente do comando BCV
        await ctx.send('Executando comando BCV...')
    except Exception as e:
        print(f"Erro ao executar BCV: {e}")

async def verificar_execucao_bcv(ctx):
    try:
        # Envia o comando .bcv
        await ctx.send('.bcv')
        # Aguarda por uma resposta do bot
        def check(m):
            return m.author == ctx.bot.user and 'Executando comando BCV...' in m.content
        
        # Espera por uma resposta por até 10 segundos
        response = await ctx.bot.wait_for('message', timeout=10.0, check=check)
        if response:
            print('Comando .bcv executado com sucesso.')
    except asyncio.TimeoutError:
        print('Nenhuma resposta do bot, reenviando comando .bcv')
        await send_bcv(ctx)

# Modificar o comando para verificar a execução
@commands.command(name='bcv')
async def bcv_command(ctx):
    await verificar_execucao_bcv(ctx)

def schedule_checker(bot, ctx):
    while True:
        if schedule_active:
            schedule.run_pending()
        time.sleep(1)

async def setup_schedule(ctx):
    global schedule_active
    
    if schedule_active:
        await ctx.send("O agendamento já está ativo!")
        return

    schedule_active = True
    
    # Configurando os horários
    schedule.every().day.at("06:00").do(lambda: asyncio.create_task(send_bcv(ctx)))
    schedule.every().day.at("12:00").do(lambda: asyncio.create_task(send_bcv(ctx)))
    schedule.every().day.at("15:00").do(lambda: asyncio.create_task(send_bcv(ctx)))
    schedule.every().day.at("19:00").do(lambda: asyncio.create_task(send_bcv(ctx)))
    
    await ctx.send("✅ Agendamento ativado com sucesso!\nO comando BCV será executado todos os dias às:\n- 06:00\n- 12:00\n- 15:00\n- 19:00")

async def stop_schedule(ctx):
    global schedule_active
    schedule_active = False
    schedule.clear()
    await ctx.send("❌ Agendamento desativado!")

# Comando para ativar o agendamento
@commands.command(name='ativar_bcv')
async def activate_schedule(ctx):
    await setup_schedule(ctx)

# Comando para desativar o agendamento
@commands.command(name='desativar_bcv')
async def deactivate_schedule(ctx):
    await stop_schedule(ctx)

def setup(bot):
    bot.add_command(activate_schedule)
    bot.add_command(deactivate_schedule)
    bot.add_command(bcv_command)
    # Iniciando o checker em uma thread separada
    asyncio.get_event_loop().create_task(asyncio.to_thread(schedule_checker, bot, commands.Context))
