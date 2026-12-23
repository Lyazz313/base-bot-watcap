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


import TelegramBot from 'node-telegram-bot-api'
import chokidar from 'chokidar'
import path from 'path'
import fs from 'fs/promises'
import chalk from 'chalk'
import PhoneNumber from 'awesome-phonenumber'
import urlRegexSafe from 'url-regex-safe'
import './settings.js'

const urlRegex = urlRegexSafe({ strict: false })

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

async function printLog(m) {
  const isCommand = m.text?.startsWith('/')
  const text = m.text || m.caption || ''
  const usedPlugin = isCommand ? text.split(' ')[0].slice(1) : '-'

  const chatInfo = m.chat
  const senderInfo = m.from

  const chatName =
    chatInfo.title ||
    senderInfo.first_name ||
    'Private Chat'

  const type =
    chatInfo.type === 'private'
      ? 'PRIVATE CHAT'
      : 'GROUP CHAT'

  const senderNumber = PhoneNumber(
    '+' + senderInfo.id
  ).getNumber('international')

  const sender =
    senderNumber +
    (senderInfo.first_name
      ? ' ~' + senderInfo.first_name
      : '')

  const isBotMessage =
    senderInfo?.is_bot ? 'YA' : 'NO'

  const mimeType =
    m.photo
      ? 'image'
      : m.video
        ? 'video'
        : m.document
          ? 'document'
          : m.audio
            ? 'audio'
            : 'text'

  const user =
    global.DATABASE?.data?.users?.[
    senderInfo.id
    ] || {}

  const headers = `
${glow('ฅ^•ﻌ•^ฅ')} ${glow(
    '✨ KAYOKO • TELEGRAM INFO ✨'
  )}

${line('╭═━━━━━━━━━━━━━━━━━━━━━━━━━━━━━═╮')}
${line('║')} 📨 ${glow('Type')}    ✦ ${chalk.whiteBright(type)}
${line('║')} 👤 ${glow('From')}    ✦ ${chalk.whiteBright(chatName)}
${line('║')} 📱 ${glow('Number')}  ✦ ${chalk.whiteBright(sender)}
${line('║')} 🤖 ${glow('Bot')}     ✦ ${chalk.whiteBright(isBotMessage)}
${line('║')} 🔌 ${glow('Plugin')}  ✦ ${chalk.whiteBright(usedPlugin)}
${line('║')} ⭐ ${glow('Exp')}     ✦ ${chalk.whiteBright(user.exp ?? '?')}
${line('║')} 🎚️ ${glow('Level')}   ✦ ${chalk.whiteBright(user.level ?? '?')}
${line('║')} 📦 ${glow('MIME')}    ✦ ${chalk.yellowBright(mimeType)}
${line('╰═━━━━━━━━━━━━━━━━━━━━━━━━━━━━━═╯')}

${glow('🌿 Kayoko Multiverse 🌿')}
${chalk.magentaBright(
    'XiaZira Floryn Community'
  )} ${chalk.cyanBright.bold(
    '|| Kayoko Telegram Online ⚡'
  )}
${chalk.blueBright(
    '╔════════════════════════════════╗'
  )}
${line('➤➤➤')} 👤  ${chalk.magentaBright.bold(
    'Contact XiaZira Floryn CEO'
  )}
  🍃 ${chalk.bold.cyanBright(
    '6285973056944 (alyadziru)'
  )}
  🍃 ${chalk.bold.cyanBright(
    '6282142642729 (Nexiro)'
  )}
  🍃 ${chalk.bold.cyanBright(
    '628811147684 (RyuZen)'
  )}
  🍃 ${chalk.bold.cyanBright(
    '6289508070064 (Sakata)'
  )}
${line('➤➤➤')} 👤  ${chalk.magentaBright.bold(
    'Contact XiaZira Floryn CEO'
  )}
${chalk.blueBright(
    '╚════════════════════════════════╝'
  )}
`

  console.log(headers)

  if (text) {
    let log = text.replace(/\u200e+/g, '')

    const mdRegex =
      /(?<=(?:^|[\s\n])\S?)(?:([*_~])(.+?)\1|```((?:.||[\n\r])+?)```)(?=\S?(?:[\s\n]|$))/g

    const mdFormat = (depth = 4) => (_, type, txt, mono) => {
      const styles = {
        _: 'italic',
        '*': 'bold',
        '~': 'strikethrough'
      }
      txt = txt || mono
      return !styles[type] || depth < 1
        ? txt
        : chalk[styles[type]](
          txt.replace(mdRegex, mdFormat(depth - 1))
        )
    }

    if (log.length < 4096)
      log = log.replace(urlRegex, url =>
        chalk.redBright(url)
      )

    log = log.replace(mdRegex, mdFormat(4))

    console.log(
      isCommand
        ? chalk.yellowBright(log)
        : log
    )
  }

  console.log()
}

const bot_tg = new TelegramBot(
  global.telegramBotToken,
  { polling: true }
)

const pluginsDir = path.join(
  process.cwd(),
  'src/Kayoko[PlugTELE]'
)

const plugins = new Map()

async function loadPlugins() {
  plugins.clear()
  const files = await fs.readdir(pluginsDir)

  for (const file of files) {
    if (!file.endsWith('.js')) continue

    const filePath = path.join(pluginsDir, file)
    const modulePath = `file://${filePath}?update=${Date.now()}`

    try {
      const { default: handler } =
        await import(modulePath)

      if (handler && handler.command) {
        const commands = Array.isArray(
          handler.command
        )
          ? handler.command
          : [handler.command]

        for (const cmd of commands)
          plugins.set(
            cmd.toLowerCase(),
            handler
          )
      }
    } catch (err) {
      console.error(
        chalk.red(
          `❌ Gagal memuat plugin ${file}:`
        ),
        err
      )
    }
  }
  console.log(chalk.hex('#8400ff').bold(`✅ Berhasil memuat ${plugins.size} plugin.`))
}

bot_tg.on('message', async msg => {
  await printLog(msg)

  if (!msg.text || !msg.text.startsWith('/'))
    return

  const args = msg.text
    .slice(1)
    .trim()
    .split(/ +/)

  const command = args.shift().toLowerCase()
  const handler = plugins.get(command)

  if (handler) {
    try {
      await handler({
        conn: bot_tg,
        m: msg,
        args
      })
    } catch (e) {
      console.error(e)
      bot_tg.sendMessage(
        msg.chat.id,
        `❌ Terjadi kesalahan pada perintah /${command}`
      )
    }
  }
})

bot_tg.on(
  'callback_query',
  async cb => {
    const data = cb.data
    const cmdName = data.split('_')[0]
    const handler = plugins.get(cmdName)

    if (
      handler &&
      typeof handler.callback === 'function'
    ) {
      try {
        await handler.callback({
          conn: bot_tg,
          callback_query: cb,
          m: cb.message
        })
      } catch (e) {
        console.error(
          `❌ Error Callback [${cmdName}]:`,
          e
        )
      }
    }

    await bot_tg
      .answerCallbackQuery(cb.id)
      .catch(() => { })
  }
)

loadPlugins()

chokidar
  .watch(pluginsDir)
  .on('change', async () => {
    await loadPlugins()
    console.log(
      chalk.yellow(
        '🔄 Plugins reloaded due to change...'
      )
    )
  })