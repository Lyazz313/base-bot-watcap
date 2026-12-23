const escape = (str) => String(str).replace(/[_*`[\]()~>#+=|{}.!-]/g, '\\$&')

const handler = async ({ conn, m, args }) => {
  const text = m.text || ''
  const isGroup = m.chat.type !== 'private'
  const chatId = m.chat.id
  const messageId = m.message_id
  let targetUser = m.from
  let username = targetUser.username ? `@${targetUser.username}` : targetUser.first_name
  let userId = targetUser.id

  if (m.reply_to_message?.from) {
    targetUser = m.reply_to_message.from
    username = targetUser.username ? `@${targetUser.username}` : targetUser.first_name
    userId = targetUser.id
  }

  if (m.entities) {
    const mention = m.entities.find(e => e.type === 'mention')
    if (mention) {
      const mentionText = text.slice(mention.offset, mention.offset + mention.length)
      const usernameOnly = mentionText.replace('@', '')
      try {
        const resolved = await conn.getChat(`@${usernameOnly}`)
        if (resolved?.id) {
          userId = resolved.id
          username = resolved.username ? `@${resolved.username}` : resolved.first_name || mentionText
        }
      } catch {
        userId = 'Unknown (Belum pernah chat bot)'
        username = mentionText
      }
    }
  }

  let info = `*User Info*\n`
  info += `Name: ${escape(username)}\n`
  info += `ID: \`${escape(userId)}\`\n`
  if (isGroup) {
    info += `\n*Group Info*\n`
    info += `Name: \`${escape(m.chat.title)}\`\n`
    info += `Chat ID: \`${escape(chatId)}\``
  }

  return conn.sendMessage(chatId, info, {
    parse_mode: 'MarkdownV2',  // ← ganti ke MarkdownV2
    reply_to_message_id: messageId
  })
}

handler.command = ['id', 'cekid']
handler.help = ['id [@user/reply]']
handler.tags = ['tools']

export default handler