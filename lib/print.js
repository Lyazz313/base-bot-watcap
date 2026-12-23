/*
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🌿 KAYOKO MULTIVERSE - SYSTEM CORE 🌿
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

[ 👑 DEVELOPER ]
➤ alyadziruスジ |•| Ceo Founder XiaZira_Floryn Communityy

[ 📢 OFFICIAL CHANNEL ]
➤ https://whatsapp.com/channel/0029VbBzTBQCBtx7cp7d2l2T

[ 🌏 COMMUNITY ]
➤ XiaZira Floryn Community 🌊

[ 🎵 TIKTOK ]
➤ https://tiktok.com/@piuciyu

[ 📸 INSTAGRAM ]
➤ https://instagram.com/yui_risu67

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🍃 Powered By Nature Technology 🍃
⚡ Kayoko Engine • Multiverse Edition
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
*/

import { WAMessageStubType } from '@whiskeysockets/baileys'
import PhoneNumber from 'awesome-phonenumber'
import chalk from 'chalk'
import { watchFile } from 'fs'

const terminalImage = global.opts['img'] ? require('terminal-image') : ''
const urlRegex = (await import('url-regex-safe')).default({ strict: false })

const neon = [
  chalk.redBright,
  chalk.yellowBright,
  chalk.greenBright,
  chalk.cyanBright,
  chalk.blueBright,
  chalk.magentaBright
]
let neonIndex = 0
const glow = txt => neon[neonIndex++ % neon.length].bold(txt)
const line = txt =>
  txt
    .split('')
    .map(c => glow(c))
    .join('')

export default async function (m, conn = { user: {} }) {
  let _name = await conn.getName(m.sender)
  let sender =
    PhoneNumber('+' + m.sender.replace('@s.whatsapp.net', '')).getNumber(
      'international'
    ) + (_name ? ' ~' + _name : '')
  let chat = await conn.getName(m.chat)

  let img
  try {
    if (global.opts['img']) {
      img = /sticker|image/gi.test(m.mtype)
        ? await terminalImage.buffer(await m.download())
        : false
    }
  } catch { }

  let user = global.DATABASE.data.users[m.sender]
  let type = m.isGroup ? 'GROUP CHAT' : 'PRIVATE CHAT'
  let isBot = m.isBaileys ? 'YA' : 'NO'
  let plugin = m.plugin || '-'

  let headers = `
${glow('ฅ^•ﻌ•^ฅ')} ${glow('✨ KAYOKO • WHATSAPP INFO ✨')}

${line('╭═━━━━━━━━━━━━━━━━━━━━━━━━━━━━━═╮')}
${line('║')} 📨 ${glow('Type')}    ✦ ${chalk.whiteBright(type)}
${line('║')} 👤 ${glow('From')}    ✦ ${chalk.whiteBright(chat)}
${line('║')} 📱 ${glow('Number')}  ✦ ${chalk.whiteBright(sender)}
${line('║')} 🤖 ${glow('Bot')}     ✦ ${chalk.whiteBright(isBot)}
${line('║')} 🔌 ${glow('Plugin')}  ✦ ${chalk.whiteBright(plugin)}
${line('║')} ⭐ ${glow('Exp')}     ✦ ${chalk.whiteBright(user?.exp ?? '?')}
${line('║')} 🎚️ ${glow('Level')}   ✦ ${chalk.whiteBright(user?.level ?? '?')}
${line('║')} 📦 ${glow('MIME')}    ✦ ${chalk.yellowBright(
    m.messageStubType
      ? WAMessageStubType[m.messageStubType]
      : m.mtype
  )
    }
${line('╰═━━━━━━━━━━━━━━━━━━━━━━━━━━━━━═╯')}

${glow('🌿 Kayoko Multiverse 🌿')}
${chalk.magentaBright('XiaZira Floryn Community')} ${chalk.cyanBright.bold(
      '|| Kayoko Bot Online ⚡'
    )}
${chalk.blueBright('╔════════════════════════════════╗')}
${line('➤➤➤')} 👤  ${chalk.magentaBright.bold('Contact XiaZira Floryn CEO')}
  🍃 ${chalk.bold.cyanBright('6285973056944 (alyadziru)')}
  🍃 ${chalk.bold.cyanBright('6282142642729 (Nexiro)')}
  🍃 ${chalk.bold.cyanBright('628811147684 (RyuZen)')}
  🍃 ${chalk.bold.cyanBright('6289508070064 (Sakata)')}
${line('➤➤➤')} 👤  ${chalk.magentaBright.bold('Contact XiaZira Floryn CEO')}
${chalk.blueBright('╚════════════════════════════════╝')}
`

  console.log(headers)

  if (img) console.log(img.trimEnd())

  if (typeof m.text === 'string' && m.text) {
    let log = m.text.replace(/\u200e+/g, '')
    let mdRegex =
      /(?<=(?:^|[\s\n])\S?)(?:([*_~])(.+?)\1|```((?:.||[\n\r])+?)```)(?=\S?(?:[\s\n]|$))/g

    let mdFormat = (depth = 4) => (_, type, text, mono) => {
      let styles = { _: 'italic', '*': 'bold', '~': 'strikethrough' }
      text = text || mono
      return !styles[type] || depth < 1
        ? text
        : chalk[styles[type]](text.replace(mdRegex, mdFormat(depth - 1)))
    }

    if (log.length < 4096)
      log = log.replace(urlRegex, url => chalk.redBright(url))

    log = log.replace(mdRegex, mdFormat(4))
    console.log(m.isCommand ? chalk.yellowBright(log) : log)
  }

  console.log()
}

let file = global.__filename(import.meta.url)
watchFile(file, () => {
  console.log(chalk.redBright("Update 'lib/print.js'"))
})
