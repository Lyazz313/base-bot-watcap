import config from '../../settings.js'

export default {
  name: "listadmin",
  description: "List admin panel",
  register: (bot) => {
    bot.command(['listadmin', 'listadp'], async (ctx) => {
      if (String(ctx.from.id) !== config.ownerId) {
        return ctx.reply('⛔ Perintah ini khusus owner')
      }
      
      try {
        const res = await fetch(`${config.pterodactyl.domain}/api/application/users`, {
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.pterodactyl.apikey}`
          }
        })
        
        const data = await res.json()
        const users = data.data || []
        const admins = users.filter(user => user.attributes.root_admin)
        
        if (admins.length === 0) {
          return ctx.reply('Tidak ada admin panel')
        }
        
        let message = '*List Admin Panel ⤵️*\n\n'
        
        admins.forEach((admin, index) => {
          const attr = admin.attributes
          message += `*Admin #${index + 1}*\n` +
            `◦ ID User: *${attr.id}*\n` +
            `◦ Username: *${attr.username}*\n` +
            `◦ Nama: *${attr.first_name}*\n` +
            `◦ Email: *${attr.email}*\n\n`
        })
        
        await ctx.reply(message, { parse_mode: 'Markdown' })
        
      } catch (error) {
        console.error(error)
        await ctx.reply('❌ Gagal mengambil data admin')
      }
    })
  }
}