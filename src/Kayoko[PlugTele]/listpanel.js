import config from '../../settings.js'
import { fetchServerList } from '../../lib/listpanel.js'

export default {
  name: "listpanel",
  description: "Lihat daftar server (Public/Private)",
  register: (bot) => {
    
    bot.command(['listpanel', 'listserver'], async (ctx) => {
      if (String(ctx.from.id) !== String(config.ownerId)) {
        return ctx.reply('⛔ Perintah ini khusus owner')
      }

      return ctx.reply('🖥️ *PILIH PANEL YANG INGIN DILIHAT*', {
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [
            [
              { text: '🌍 Panel Public', callback_data: 'list_public' },
              { text: '🔒 Panel Private', callback_data: 'list_private' }
            ]
          ]
        }
      })
    })

    bot.action(/list_(.+)/, async (ctx) => {
      const type = ctx.match[1] 
      
      await ctx.answerCbQuery().catch(() => {})
      await ctx.editMessageText(`⏳ Menghubungi API Panel ${type.toUpperCase()}...`).catch(() => {})

      const result = await fetchServerList(type);

      if (!result.success) {
        return ctx.editMessageText(`❌ *Gagal mengambil data*\nError: ${result.message}`, {
          parse_mode: 'Markdown',
          reply_markup: { inline_keyboard: [[{ text: '⬅️ Kembali', callback_data: 'back_to_list' }]] }
        }).catch(() => {})
      }

      const servers = result.data;
      
      if (servers.length === 0) {
        return ctx.editMessageText(`📭 Tidak ada server aktif di Panel *${type.toUpperCase()}*.`, {
          parse_mode: 'Markdown',
          reply_markup: { inline_keyboard: [[{ text: '⬅️ Kembali', callback_data: 'back_to_list' }]] }
        })
      }
      
      let message = `*📃 LIST SERVER PANEL ${type.toUpperCase()}*\n`
      message += `━━━━━━━━━━━━━━━━━━━━\n\n`
      
      servers.slice(0, 20).forEach((server, index) => {
        const s = server.attributes
        const ram = s.limits.memory === 0 ? '∞' : (s.limits.memory / 1024).toFixed(0) + 'GB'
        
        // Membersihkan karakter markdown pada nama server
        const cleanName = s.name.replace(/[*_`]/g, '')
        
        message += `${index + 1}. *${cleanName}*\n`
        message += `   🆔 ID: \`${s.id}\` | 👤 User: \`${s.user}\` | ⚙️ ${ram} RAM\n\n`
      })
      
      if (servers.length > 20) message += `_...dan ${servers.length - 20} server lainnya._\n`
      message += `━━━━━━━━━━━━━━━━━━━━\n`
      message += `📊 *Total:* ${servers.length} Server`
      
      await ctx.editMessageText(message, {
        parse_mode: 'Markdown',
        reply_markup: { inline_keyboard: [[{ text: '⬅️ Kembali', callback_data: 'back_to_list' }]] }
      }).catch(() => {})
    })

    bot.action('back_to_list', async (ctx) => {
      await ctx.editMessageText('🖥️ *PILIH PANEL YANG INGIN DILIHAT*', {
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [
            [
              { text: '🌍 Panel Public', callback_data: 'list_public' },
              { text: '🔒 Panel Private', callback_data: 'list_private' }
            ]
          ]
        }
      }).catch(() => {})
    })
  }
}
