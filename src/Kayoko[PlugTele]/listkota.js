import fetch from 'node-fetch'

const handler = async ({ conn, m, text }) => {
  const chatId = m.chat.id
  const messageId = m.message_id || m.message_id

  let page = 1
  if (text && !isNaN(text)) {
    page = parseInt(text)
  }

  try {
    const res = await fetch('https://cloudku.us.kg/api/murotal/kota')
    const json = await res.json()

    if (!json?.status || !Array.isArray(json.result)) {
      throw new Error('Gagal ambil data kota.')
    }

    const kotaList = json.result
    const perPage = 10
    const offset = (page - 1) * perPage
    const kotaSlice = kotaList.slice(offset, offset + perPage)

    const buttons = kotaSlice.map((k, index) => [{
      text: `${offset + index + 1}. ${k.lokasi}`,
      callback_data: `sholat_${k.id}`
    }])

    const navButtons = []
    if (offset > 0) {
      navButtons.push({
        text: 'Prev',
        callback_data: `kotalist_${page - 1}`
      })
    }
    if (offset + perPage < kotaList.length) {
      navButtons.push({
        text: 'Next',
        callback_data: `kotalist_${page + 1}`
      })
    }

    if (navButtons.length > 0) {
      buttons.push(navButtons)
    }

    const totalPages = Math.ceil(kotaList.length / perPage)
    const messageText = `Pilih lokasi untuk melihat jadwal sholat:\n\nHalaman ${page} dari ${totalPages}`

    await conn.sendMessage(chatId, messageText, {
      reply_to_message_id: messageId,
      reply_markup: { inline_keyboard: buttons }
    })

  } catch (err) {
    console.error('Error in kotalist handler:', err)
    await conn.sendMessage(chatId, 'Gagal mengambil daftar kota.', {
      reply_to_message_id: messageId
    })
  }
}

handler.before = async (m, { conn }) => {
  const data = m.callback_query?.data
  if (!data?.startsWith('kotalist_')) return

  const chatId = m.callback_query.message.chat.id
  const messageId = m.callback_query.message.message_id
  const page = parseInt(data.split('_')[1]) || 1

  try {
    const res = await fetch('https://cloudku.us.kg/api/murotal/kota')
    const json = await res.json()

    if (!json?.status || !Array.isArray(json.result)) {
      throw new Error('Gagal ambil data kota.')
    }

    const kotaList = json.result
    const perPage = 10
    const offset = (page - 1) * perPage
    const kotaSlice = kotaList.slice(offset, offset + perPage)

    const buttons = kotaSlice.map((k, index) => [{
      text: `${offset + index + 1}. ${k.lokasi}`,
      callback_data: `sholat_${k.id}`
    }])

    const navButtons = []
    if (offset > 0) {
      navButtons.push({
        text: 'Prev',
        callback_data: `kotalist_${page - 1}`
      })
    }
    if (offset + perPage < kotaList.length) {
      navButtons.push({
        text: 'Next',
        callback_data: `kotalist_${page + 1}`
      })
    }

    if (navButtons.length > 0) {
      buttons.push(navButtons)
    }

    const totalPages = Math.ceil(kotaList.length / perPage)
    const messageText = `Pilih lokasi untuk melihat jadwal sholat:\n\nHalaman ${page} dari ${totalPages}`

    await conn.editMessageText(messageText, {
      chat_id: chatId,
      message_id: messageId,
      reply_markup: { inline_keyboard: buttons }
    })

    await conn.answerCallbackQuery(m.callback_query.id)
  } catch (err) {
    console.error('Error in callback kotalist:', err)
    await conn.answerCallbackQuery(m.callback_query.id, {
      text: 'Gagal ambil data kota.'
    })
  }
}

handler.command = ['kotalist', 'listkota']
handler.tags = ['islami']
handler.help = ['kotalist']
handler.private = false
handler.callback = /^(kotalist_|sholat_)/

export default handler
