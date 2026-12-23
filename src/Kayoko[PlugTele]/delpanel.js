import config from '../../settings.js'

export default {
  name: "delpanel",
  description: "Hapus panel",
  register: (bot) => {
    bot.command('delpanel', async (ctx) => {
      if (String(ctx.from.id) !== config.ownerId) {
        return ctx.reply('⛔ Perintah ini khusus owner')
      }
      
      const args = ctx.message.text.split(' ')
      if (args.length < 2) {
        return ctx.reply('Format: /delpanel serverId')
      }
      
      const serverId = args[1]
      
      try {
        const res = await fetch(`${config.pterodactyl.domain}/api/application/servers/${serverId}`, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.pterodactyl.apikey}`
          }
        })
        
        if (!res.ok) {
          return ctx.reply('❌ Server tidak ditemukan')
        }
        
        const serverData = await res.json()
        const serverName = serverData.attributes.name
        const userId = serverData.attributes.user
        
        await fetch(`${config.pterodactyl.domain}/api/application/servers/${serverId}`, {
          method: 'DELETE',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.pterodactyl.apikey}`
          }
        })
        
        await fetch(`${config.pterodactyl.domain}/api/application/users/${userId}`, {
          method: 'DELETE',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.pterodactyl.apikey}`
          }
        })
        
        await ctx.reply(`✅ Berhasil menghapus panel *${serverName}*`, { parse_mode: 'Markdown' })
        
      } catch (error) {
        console.error(error)
        await ctx.reply('❌ Gagal menghapus panel')
      }
    })
  }
}