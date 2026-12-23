import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const handler = async ({ conn, m }) => {
  const pluginsDir = path.join(__dirname)
  const files = await fs.readdir(pluginsDir)
  let totalCommands = 0

  for (const file of files) {
    if (!file.endsWith('.js')) continue

    try {
      const plugin = await import(`file://${path.join(pluginsDir, file)}?v=${Date.now()}`)
      const commands = plugin?.default?.command

      if (commands) {
        if (Array.isArray(commands)) totalCommands += commands.length
        else totalCommands += 1
      }
    } catch (e) {
      console.log(`[ERROR] Gagal load ${file}:`, e.message)
    }
  }

  return conn.sendMessage(m.chat.id, `✅ Total fitur aktif: *${totalCommands}*`, {
    reply_to_message_id: m.message_id,
    parse_mode: 'Markdown'
  })
}

handler.command = ['totalfitur']
handler.help = ['totalfitur']
handler.tags = ['info']

export default handler