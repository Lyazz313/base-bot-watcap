import fs from 'fs/promises'
import path from 'path'

// ================== HELPER ==================
function escapeMarkdown(text = '') {
  return text.replace(/[_*[\]()~`>#+=|{}.!-]/g, '\\$&')
}

// ================== DATABASE PATH ==================
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json')

// ================== LOAD DATABASE ==================
async function loadDatabase() {
  try {
    const data = await fs.readFile(DATABASE_PATH, 'utf-8')
    return JSON.parse(data)
  } catch (e) {
    if (e.code === 'ENOENT') {
      await fs.writeFile(DATABASE_PATH, JSON.stringify({}), 'utf-8')
      return {}
    }
    throw e
  }
}

// ================== HANDLER ==================
const handler = async ({ conn, m }) => {
  const ownerID = '8205437798'
  const ownerUsername = '@XiaZira_FlorynSupport'
  const whatsappLink = 'https://wa.me/6285973056944'

  // Ambil info owner
  const botInfo = await conn.getChat(ownerID)
  const ownerName = botInfo?.first_name || 'Kayoko Bot'

  // Escape markdown (FIX UTAMA)
  const safeOwnerName = escapeMarkdown(ownerName)
  const safeUsername = escapeMarkdown(ownerUsername)

  // Ambil foto profil
  let ppUrl = null
  try {
    const photos = await conn.getUserProfilePhotos(ownerID)
    ppUrl = photos?.photos?.[0]?.[0]?.file_id || null
  } catch {}

  const caption = `
╭━━━━「 *I N F O  O W N E R* 」
┊ *💌 Nama :* ${safeOwnerName}
┊ *✨ Username :* ${safeUsername}
┊ *🌟 ID :* \`${ownerID}\`
┊
┊ Hai, Senpai! 👋
┊ Ini adalah informasi pemilik dari *Kayoko Multiverse*.
┊ Jika ada pertanyaan atau masalah,
┊ silakan hubungi beliau.
╰═┅═━––––––─ׄ✧
`.trim()

  const buttons = {
    inline_keyboard: [
      [{ text: '👤 Owner', url: `tg://user?id=${ownerID}` }],
      [{ text: '📞 WhatsApp', url: whatsappLink }]
    ]
  }

  // Kirim pesan
  if (ppUrl) {
    await conn.sendPhoto(m.chat.id, ppUrl, {
      caption,
      parse_mode: 'Markdown',
      reply_markup: buttons,
      reply_to_message_id: m.message_id
    })
  } else {
    await conn.sendMessage(m.chat.id, caption, {
      parse_mode: 'Markdown',
      reply_markup: buttons,
      reply_to_message_id: m.message_id
    })
  }
}

// ================== META ==================
handler.help = ['owner']
handler.tags = ['main']
handler.command = ['owner']

export default handler