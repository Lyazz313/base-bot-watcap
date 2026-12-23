let lastMessage = {}

const sleep = ms => new Promise(res => setTimeout(res, ms))

const loadingBar = p => {
  const total = 10
  const filled = Math.floor(p / 10)
  return '█'.repeat(filled) + '░'.repeat(total - filled)
}

export async function showLoading(ctx, text) {
  const msg = await ctx.replyWithHTML(
    `⚡ <b>${text}</b>\n\n[░░░░░░░░░░] 0%`
  )

  for (let i = 20; i <= 100; i += 20) {
    await sleep(60)
    await ctx.telegram.editMessageText(
      ctx.chat.id,
      msg.message_id,
      null,
      `⚡ <b>${text}</b>\n\n[${loadingBar(i)}] ${i}%`,
      { parse_mode: 'HTML' }
    ).catch(() => {})
  }

  return msg.message_id
}

/* ================= ONE MESSAGE MODE ================= */

export async function clearLastMessage(ctx) {
  const chatId = ctx.chat.id
  if (lastMessage[chatId]) {
    await ctx.telegram.deleteMessage(chatId, lastMessage[chatId]).catch(() => {})
  }
}

export async function sendMessage(ctx, method, payload) {
  await clearLastMessage(ctx)

  let msg
  if (method === 'text') {
    msg = await ctx.replyWithHTML(payload.text, payload.options || {})
  } else if (method === 'photo') {
    msg = await ctx.replyWithPhoto(payload.photo, payload.options || {})
  }

  if (msg) lastMessage[ctx.chat.id] = msg.message_id
  return msg
}