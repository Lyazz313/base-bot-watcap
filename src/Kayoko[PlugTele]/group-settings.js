const handler = async ({ conn, m }) => {
  const chat = m.chat
  const chatId = chat.id
  const senderId = m.from.id

  if (chat.type === 'private') {
    return conn.sendMessage(chatId, '❌ Fitur ini hanya bisa digunakan di grup.', {
      reply_to_message_id: m.message_id
    })
  }

  // ✅ Perbaikan: Mengambil status bot dan pengirim sekaligus
  const botInfo = await conn.getChatMember(chatId, conn.bot_tg.options.id)
  const senderInfo = await conn.getChatMember(chatId, senderId)

  const isBotAdmin = botInfo.status === 'administrator'
  const isSenderAdmin = ['administrator', 'creator'].includes(senderInfo.status)

  if (!isBotAdmin) return conn.sendMessage(chatId, '❌ Bot belum jadi admin.', {
    reply_to_message_id: m.message_id
  })
  if (!isSenderAdmin) return conn.sendMessage(chatId, '❌ Lu bukan admin.', {
    reply_to_message_id: m.message_id
  })

  let targetId = null

  // ✅ Perbaikan: Hanya menerima balasan atau ID numerik
  if (m.reply_to_message) {
    targetId = m.reply_to_message.from.id
  } else {
    const text = m.text?.split(' ')[1]
    if (text && /^\d+$/.test(text)) {
      targetId = parseInt(text)
    } else {
      return conn.sendMessage(chatId, '❌ Balas pesan user atau kirim ID-nya.\nContoh: `/kick 123456789`', {
        reply_to_message_id: m.message_id
      })
    }
  }

  const command = m.text?.split(' ')[0].split('@')[0].substring(1).toLowerCase()

  try {
    if (command === 'kick') {
      if (targetId === conn.bot_tg.options.id) return conn.sendMessage(chatId, '❌ Gak bisa kick bot sendiri.')
      await conn.banChatMember(chatId, targetId)
      return conn.sendMessage(chatId, '👢 User berhasil di-kick.')
    }

    if (command === 'admin') {
      await conn.promoteChatMember(chatId, targetId, {
        can_change_info: true,
        can_delete_messages: true,
        can_invite_users: true,
        can_restrict_members: true,
        can_pin_messages: true,
        can_promote_members: false // Hindari bot mempromosikan admin lain untuk menghindari risiko
      })
      return conn.sendMessage(chatId, '✅ User berhasil dijadikan admin.')
    }

    if (command === 'demote') {
      await conn.promoteChatMember(chatId, targetId, {
        can_change_info: false,
        can_delete_messages: false,
        can_invite_users: false,
        can_restrict_members: false,
        can_pin_messages: false,
        can_promote_members: false
      })
      return conn.sendMessage(chatId, '❎ User berhasil diturunkan dari admin.')
    }

  } catch (err) {
    console.error('Group command error:', err)
    return conn.sendMessage(chatId, `❌ Error: ${err.message}`, {
      reply_to_message_id: m.message_id
    })
  }
}

handler.command = ['admin', 'kick', 'demote']
handler.help = ['admin @/reply', 'kick @/reply', 'demote @/reply']
handler.tags = ['admin']
handler.private = false

export default handler
