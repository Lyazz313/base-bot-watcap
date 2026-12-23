import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

// ✅ Fix __dirname untuk ESM
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const COMMAND_DIR = __dirname

export default {
  name: 'plugin-manager',
  register: (bot) => {

    // ─── ADD PLUGIN ───
    bot.command(['addp', 'addplugin', 'sp'], async (ctx) => {
      if (!ctx.isOwner(ctx)) return ctx.reply(ctx.ownerOnlyReply())

      const filename = ctx.message.text.split(' ')[1]
      if (!filename) return ctx.reply('contoh: /addp play.js')

      const code = ctx.message.reply_to_message?.text
      if (!code) return ctx.reply('reply ke pesan berisi code')

      // ✅ Fix validasi extension
      if (!filename.endsWith('.js') && !filename.endsWith('.cjs')) {
        return ctx.reply('file harus .js atau .cjs')
      }

      const filePath = path.join(COMMAND_DIR, filename)
      if (fs.existsSync(filePath)) return ctx.reply('plugin sudah ada')

      fs.writeFileSync(filePath, code)

      ctx.reply(`✅ plugin ditambahkan\n${filename}`)
    })

    // ─── LIST PLUGIN ───
    bot.command(['listp', 'listplugin'], async (ctx) => {
      if (!ctx.isOwner(ctx)) return ctx.reply(ctx.ownerOnlyReply())

      // ✅ Fix filter extension
      const files = fs.readdirSync(COMMAND_DIR)
        .filter(v => v.endsWith('.js') || v.endsWith('.cjs'))

      if (!files.length) return ctx.reply('tidak ada plugin')

      ctx.reply(
        '📦 daftar plugin:\n\n' +
        files.map(v => `- ${v}`).join('\n')
      )
    })

    // ─── DELETE PLUGIN ───
    bot.command(['delp', 'delplugin', 'dp'], async (ctx) => {
      if (!ctx.isOwner(ctx)) return ctx.reply(ctx.ownerOnlyReply())

      const filename = ctx.message.text.split(' ')[1]
      if (!filename) return ctx.reply('contoh: /delp play.js')

      const filePath = path.join(COMMAND_DIR, filename)
      if (!fs.existsSync(filePath)) return ctx.reply('plugin tidak ditemukan')

      fs.unlinkSync(filePath)

      ctx.reply(`🗑️ plugin dihapus\n${filename}`)
    })

    // ─── GET PLUGIN ───
    bot.command(['getp', 'getplugin', 'gp'], async (ctx) => {
      if (!ctx.isOwner(ctx)) return ctx.reply(ctx.ownerOnlyReply())

      const filename = ctx.message.text.split(' ')[1]
      if (!filename) return ctx.reply('contoh: /getp play.js')

      const filePath = path.join(COMMAND_DIR, filename)
      if (!fs.existsSync(filePath)) return ctx.reply('plugin tidak ditemukan')

      const code = fs.readFileSync(filePath, 'utf8')

      if (code.length > 3800) {
        return ctx.replyWithDocument(
          { source: Buffer.from(code), filename },
          { caption: `📄 ${filename}` }
        )
      }

      ctx.reply(
        `📄 ${filename}\n\n` +
        '```js\n' + code + '\n```',
        { parse_mode: 'Markdown' }
      )
    })

  }
}