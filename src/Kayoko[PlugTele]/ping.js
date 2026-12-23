import os from 'os'
import fs from 'fs'
import path from 'path'
import fetch from 'node-fetch'
import { performance } from 'perf_hooks'
import { sizeFormatter } from 'human-readable'
import FormData from 'form-data'

const format = sizeFormatter({
  std: 'JEDEC',
  decimalPlaces: 2,
  keepTrailingZeroes: false,
  render: (literal, symbol) => `${literal} ${symbol}B`,
})

const handler = async ({ conn, m }) => {
  const chatId = m.chat.id
  const start = performance.now()
  await conn.sendMessage(chatId, '⏳ Testing speed...')

  const botEnd = performance.now()
  const botSpeed = (botEnd - start).toFixed(2)

  let downloadSpeed = 'Error'
  try {
    const httpStart = performance.now()
    await fetch('https://www.google.com')
    const httpEnd = performance.now()
    downloadSpeed = (httpEnd - httpStart).toFixed(2) + ' ms'
  } catch {
    downloadSpeed = 'Timeout/Error'
  }
  let uploadSpeed = 'Error'
  try {
    const form = new FormData()
    form.append('file', Buffer.from('uploadtest'), 'test.txt')
    const uploadStart = performance.now()
    await fetch('https://httpbin.org/post', {
      method: 'POST',
      body: form,
    })
    const uploadEnd = performance.now()
    uploadSpeed = (uploadEnd - uploadStart).toFixed(2) + ' ms'
  } catch {
    uploadSpeed = 'Timeout/Error'
  }
  const uptime = process.uptime() * 1000
  const used = process.memoryUsage()
  const cpus = os.cpus()
  const cpu = cpus[0]

  const sessionPath = path.resolve('sessions')
  let sessionSize = 0
  try {
    sessionSize = fs.statSync(sessionPath).size
  } catch {
    sessionSize = 0
  }

  const totalMem = os.totalmem()
  const freeMem = os.freemem()

  const clockString = ms => {
    const d = Math.floor(ms / 86400000)
    const h = Math.floor(ms / 3600000) % 24
    const m = Math.floor(ms / 60000) % 60
    const s = Math.floor(ms / 1000) % 60
    return `${d} Days\n${h} Hours\n${m} Minutes\n${s} Seconds`
  }

  const result = `
⏱️ *Runtime:* ${clockString(uptime)}
⚡ *Bot Response:* ${botSpeed} ms

🌐 *Download:* ${downloadSpeed}
📤 *Upload:* ${uploadSpeed}

📁 *Session Size:* ${format(sessionSize)}
💻 *Platform:* ${os.platform()}
🏷️ *Hostname:* ${os.hostname()}

📦 *Memory:*
• Used: ${format(totalMem - freeMem)} / ${format(totalMem)}
• Free: ${format(freeMem)}

🧠 *CPU:*
• Model: ${cpu.model}
• Speed: ${cpu.speed > 0 ? cpu.speed + ' MHz' : 'Unknown'}
• Core(s): ${cpus.length}
`.trim()

  await conn.sendMessage(chatId, result, {
    reply_to_message_id: m.message_id,
    parse_mode: 'Markdown'
  })
}

handler.command = ['infoserver', 'ping']
handler.help = ['ping', 'speed', 'info']
handler.tags = ['info', 'tools']

export default handler
