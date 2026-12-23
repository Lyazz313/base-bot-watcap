import util from 'util'
import { exec } from 'child_process'
const execPromise = util.promisify(exec)

const handler = async ({ conn, m }) => {
  const userId = m.from?.id

  const isOwner = global.ownerTele.some(([id]) => id === userId.toString());

  if (!isOwner) {
    return conn.sendMessage(m.chat.id, '❌ Hanya owner yang bisa pakai perintah ini.', {
      reply_to_message_id: m.message_id
    })
  }

  const command = m.text.split(' ').slice(1).join(' ').trim()

  if (!command) {
    return conn.sendMessage(m.chat.id, '⚠️ Kirim perintah shell setelah `.exec`, contoh:\n`.exec ls -la`', {
      reply_to_message_id: m.message_id
    })
  }

  try {
    const { stdout, stderr } = await execPromise(command, { timeout: 10_000 })
    const output = (stdout + stderr).trim()
    const result = output.length > 3000
      ? output.slice(0, 3000) + '\n... (output terlalu panjang)'
      : output || '✅ Perintah berhasil tanpa output.'

    await conn.sendMessage(m.chat.id, `📥 *Hasil eksekusi:*\n\n\`\`\`\n${result}\n\`\`\``, {
      reply_to_message_id: m.message_id,
      parse_mode: 'Markdown'
    })
  } catch (err) {
    await conn.sendMessage(m.chat.id, `❌ *Gagal eksekusi:*\n\n\`\`\`\n${err.message}\n\`\`\``, {
      reply_to_message_id: m.message_id,
      parse_mode: 'Markdown'
    })
  }
}

handler.command = ['exec']
handler.help = ['exec <perintah shell>']
handler.tags = ['owner']

export default handler
