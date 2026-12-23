import config from '../../settings.js'

export default {
  name: "clearofflineserver",
  description: "Hapus semua server yang offline / suspended",
  register: (bot) => {
    bot.command(['clearofflineserver', 'clearsrvdead'], async (ctx) => {
      if (String(ctx.from.id) !== config.ownerId) {
        return ctx.reply('⛔ Perintah ini khusus owner')
      }

      await ctx.reply('🔍 Mencari server offline / suspended...')

      try {
        const headers = {
          'Authorization': `Bearer ${config.pterodactyl.apikey}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }

        const serversRes = await fetch(
          `${config.pterodactyl.domain}/api/application/servers?per_page=100`,
          { headers }
        )
        const serversData = await serversRes.json()
        const servers = serversData.data || []

        let deleted = 0

        for (const server of servers) {
          const attr = server.attributes

          // indikator server mati
          if (attr.is_suspended || attr.status === 'suspended') {
            await fetch(
              `${config.pterodactyl.domain}/api/application/servers/${attr.id}`,
              {
                method: 'DELETE',
                headers
              }
            )
            deleted++
          }
        }

        if (deleted === 0) {
          return ctx.reply('✅ Tidak ada server offline / suspended')
        }

        await ctx.reply(`🗑️ Berhasil menghapus ${deleted} server offline / suspended`)
      } catch (err) {
        console.error(err)
        await ctx.reply(`❌ Gagal menghapus server: ${err.message}`)
      }
    })
  }
}