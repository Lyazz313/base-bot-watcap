import config from '../../settings.js'

export default {
  name: "clearserverpanel",
  description: "Hapus semua server & user non-admin",
  register: (bot) => {
    bot.command(['clearserverpanel', 'clearsrv'], async (ctx) => {
      if (String(ctx.from.id) !== config.ownerId) {
        return ctx.reply('⛔ Perintah ini khusus owner')
      }
      
      await ctx.reply('🔄 Memproses penghapusan semua user & server non-admin...')
      
      try {
        const headers = {
          'Authorization': `Bearer ${config.pterodactyl.apikey}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
        
        const usersRes = await fetch(`${config.pterodactyl.domain}/api/application/users`, { headers })
        const usersData = await usersRes.json()
        const users = usersData.data || []
        
        const serversRes = await fetch(`${config.pterodactyl.domain}/api/application/servers`, { headers })
        const serversData = await serversRes.json()
        const servers = serversData.data || []
        
        let deletedCount = 0
        
        for (const user of users) {
          if (user.attributes.root_admin) {
            continue
          }
          
          const userId = user.attributes.id
          const userServers = servers.filter(srv => srv.attributes.user === userId)
          
          for (const server of userServers) {
            await fetch(`${config.pterodactyl.domain}/api/application/servers/${server.attributes.id}`, {
              method: 'DELETE',
              headers
            })
            deletedCount++
          }
          
          await fetch(`${config.pterodactyl.domain}/api/application/users/${userId}`, {
            method: 'DELETE',
            headers
          })
        }
        
        await ctx.reply(`✅ Berhasil menghapus ${deletedCount} user & server non-admin.`)
        
      } catch (error) {
        console.error(error)
        await ctx.reply(`❌ Gagal: ${error.message}`)
      }
    })
  }
}