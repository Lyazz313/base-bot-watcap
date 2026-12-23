import config from '../../settings.js'

export default {
  name: "deladmin",
  description: "Hapus admin panel",

  register: (bot) => {
    bot.command(['deladmin', 'deladp'], async (ctx) => {

      if (String(ctx.from.id) !== config.ownerId) {
        return ctx.reply('⛔ Perintah ini khusus owner')
      }

      const args = ctx.message.text.split(' ')
      if (args.length < 2) {
        return ctx.reply('Format: /deladmin userId')
      }

      const userId = args[1]

      try {

        const res = await fetch(
          `${config.pterodactyl.domain}/api/application/users/${userId}`,
          {
            method: 'DELETE',
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${config.pterodactyl.apikey}`
            }
          }
        )

        if (res.ok) {
          await ctx.reply(`✅ Berhasil menghapus admin dengan ID: ${userId}`)
        } else {
          const error = await res.json()
          await ctx.reply(`❌ Gagal: ${JSON.stringify(error)}`)
        }

      } catch (error) {
        console.error(error)
        await ctx.reply('❌ Gagal menghapus admin')
      }

    })
  }
}