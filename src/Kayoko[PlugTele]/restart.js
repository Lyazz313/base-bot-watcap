import config from '../../settings.js'

export default {
  name: "restart",
  description: "Restart bot (tanpa down lama)",
  register: (bot) => {
    bot.command(['restart', 'r'], async (ctx) => {
      if (String(ctx.from.id) !== config.ownerId) {
        return ctx.reply('⛔ Perintah ini khusus owner')
      }

      await ctx.reply('♻️ Restarting bot...')

      setTimeout(() => {
        process.exit(1)
      }, 1500)
    })
  }
}