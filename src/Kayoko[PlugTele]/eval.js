import util from 'util'

const handler = async ({ conn, m }) => {
  const userId = m.from?.id
  const isOwner = global.ownerTele.some(([id]) => id === userId.toString());

  if (!isOwner) {
    return conn.sendMessage(m.chat.id, '❌ Hanya owner yang boleh pakai perintah ini.', {
      reply_to_message_id: m.message_id
    })
  }

  const raw = m.text.split(' ').slice(1).join(' ')
  if (!raw) {
    return conn.sendMessage(m.chat.id, '⚠️ Kirim JavaScript yang mau dieval.\nContoh: `.eval 1+1`', {
      reply_to_message_id: m.message_id
    })
  }

  try {
    let result = await eval(`(async () => { ${raw} })()`)
    if (typeof result !== 'string') result = util.inspect(result)
    const trimmed = result.length > 3000 ? result.slice(0, 3000) + '\n... (output dipotong)' : result

    await conn.sendMessage(m.chat.id, `📤 *Eval result:*\n\`\`\`\n${trimmed}\n\`\`\``, {
      reply_to_message_id: m.message_id,
      parse_mode: 'Markdown'
    })
  } catch (err) {
    await conn.sendMessage(m.chat.id, `❌ *Eval error:*\n\`\`\`\n${err.message}\n\`\`\``, {
      reply_to_message_id: m.message_id,
      parse_mode: 'Markdown'
    })
  }
}

handler.command = ['eval']
handler.help = ['eval <kode js>']
handler.tags = ['owner']

export default handler
