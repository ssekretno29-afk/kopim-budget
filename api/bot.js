import { Bot, webhookCallback } from 'grammy';

const bot = new Bot(process.env.TELEGRAM_BOT_TOKEN);
bot.command('start', (ctx) => ctx.reply('Бот жив!'));

export default webhookCallback(bot, 'next-js');
