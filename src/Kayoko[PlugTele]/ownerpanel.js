import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import config from '../../settings.js'
import { createUser, createServer } from '../../lib/pterodactyl.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const dbPath = path.join(__dirname, '../../database/reseller.json')

const getRess = () => {
  if (!fs.existsSync(dbPath)) return {}
  return JSON.parse(fs.readFileSync(dbPath))
}

const saveRess = (data) => {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2))
}

/* ===== TANGGAL WITA ===== */
const today = () =>
  new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Makassar' })

/* ===== COUNTDOWN RESET ===== */
const getResetCountdown = () => {
  const now = new Date(
    new Date().toLocaleString('en-US', { timeZone: 'Asia/Makassar' })
  )
  const tomorrow = new Date(now)
  tomorrow.setHours(24, 0, 0, 0)
  const diff = tomorrow - now
  return `${Math.floor(diff / 3600000)} jam ${Math.floor(
    (diff % 3600000) / 60000
  )} menit`
}

/* ===== AUTO RESET JAM 00:00 WITA ===== */
setInterval(() => {
  const data = getRess()
  const t = today()
  let changed = false

  for (let id in data) {
    if (data[id].lastReset !== t) {
      data[id].limit = data[id].maxLimit || 3
      data[id].lastReset = t
      changed = true
    }
  }

  if (changed) {
    saveRess(data)
    console.log('[AUTO RESET] Limit reseller direset (WITA)')
  }
}, 60 * 1000)

export default {
  name: 'ownerpanel',
  description:
    'Owner Panel System + Reseller + Limit + Clear + SetLimit + ClearAll',
  register: (bot) => {
    const preset = {
      '1gb': [1000, 1000, 40],
      '2gb': [2000, 2000, 60],
      '3gb': [3000, 3000, 80],
      '4gb': [4000, 4000, 100],
      '5gb': [5000, 5000, 120],
      '6gb': [6000, 6000, 140],
      '7gb': [7000, 7000, 160],
      '8gb': [8000, 8000, 180],
      '9gb': [9000, 9000, 200],
      '10gb': [10000, 10000, 220],
      unlimited: [0, 0, 0]
    }

    const isOwner = (id) => String(id) === config.ownerId
    const isRess = (id) => !!getRess()[id]

    /* ================= ADD RESS ================= */
    bot.command('address', async (ctx) => {
      if (!isOwner(ctx.from.id)) return ctx.reply('⛔ Khusus Owner')

      const id = ctx.message.text.split(' ')[1]
      if (!id) return ctx.reply('⚠️ Format:\n/address user_id')

      const data = getRess()
      data[id] = { limit: 3, maxLimit: 3, lastReset: today() }
      saveRess(data)

      ctx.reply(`✅ Ress ditambahkan\n\n🆔 ID: ${id}\n🎯 Limit: 3 / hari`)
    })

    /* ================= DEL RESS ================= */
    bot.command('delress', async (ctx) => {
      if (!isOwner(ctx.from.id)) return ctx.reply('⛔ Khusus Owner')

      const id = ctx.message.text.split(' ')[1]
      if (!id) return ctx.reply('⚠️ Format:\n/delress user_id')

      const data = getRess()
      delete data[id]
      saveRess(data)

      ctx.reply('🗑 Reseller berhasil dihapus')
    })

    /* ================= CLEAR RESS ================= */
    bot.command('clearress', async (ctx) => {
      if (!isOwner(ctx.from.id)) return ctx.reply('⛔ Khusus Owner')

      const id = ctx.message.text.split(' ')[1]
      if (!id) return ctx.reply('⚠️ Format:\n/clearress user_id')

      const data = getRess()
      if (!data[id]) return ctx.reply('❌ User bukan reseller')

      data[id].limit = data[id].maxLimit || 3
      data[id].lastReset = today()
      saveRess(data)

      ctx.reply(
        `♻️ Limit reseller direset\n\n🆔 ID: ${id}\n🎯 Limit: ${data[id].limit}`
      )
    })

    /* ================= CLEAR ALL RESS ================= */
    bot.command('clearallress', async (ctx) => {
      if (!isOwner(ctx.from.id)) return ctx.reply('⛔ Khusus Owner')

      fs.writeFileSync(dbPath, JSON.stringify({}, null, 2))
      ctx.reply('🗑️ Semua reseller berhasil dihapus (CLEAR ALL)')
    })

    /* ================= SET LIMIT ================= */
    bot.command('setlimit', async (ctx) => {
      if (!isOwner(ctx.from.id)) return ctx.reply('⛔ Khusus Owner')

      const args = ctx.message.text.split(' ')
      if (args.length < 3)
        return ctx.reply('⚠️ Format:\n/setlimit user_id jumlah')

      const id = args[1]
      const limit = parseInt(args[2])
      if (isNaN(limit) || limit < 1)
        return ctx.reply('❌ Limit tidak valid')

      const data = getRess()
      if (!data[id]) return ctx.reply('❌ User bukan reseller')

      data[id].limit = limit
      data[id].maxLimit = limit
      saveRess(data)

      ctx.reply(
        `✅ Limit reseller diubah\n\n🆔 ID: ${id}\n🎯 Limit Baru: ${limit}`
      )
    })

    /* ================= LIST RESS ================= */
    bot.command('listress', async (ctx) => {
      if (!isOwner(ctx.from.id)) return ctx.reply('⛔ Khusus Owner')

      const data = getRess()
      if (!Object.keys(data).length)
        return ctx.reply('❌ Belum ada reseller')

      let txt = '📋 LIST RESELLER\n\n'
      for (let id in data) {
        txt += `• ${id}\n  🎯 ${data[id].limit}/${data[id].maxLimit}\n\n`
      }

      ctx.reply(txt)
    })

    /* ================= CEK RESS ================= */
    bot.command('cekress', async (ctx) => {
      const data = getRess()
      if (!data[ctx.from.id]) return ctx.reply('❌ Kamu bukan reseller')

      const r = data[ctx.from.id]
      ctx.reply(
        `👤 INFO RESELLER\n\n🎯 Limit: ${r.limit}/${r.maxLimit}\n⏳ Reset: ${getResetCountdown()}`
      )
    })

    /* ================= CREATE PANEL ================= */
    bot.command('createpanel', async (ctx) => {
      if (!isOwner(ctx.from.id) && !isRess(ctx.from.id))
        return ctx.reply('⛔ Khusus Owner & Reseller')

      const data = getRess()
      const r = data[ctx.from.id]

      if (r) {
        if (r.lastReset !== today()) {
          r.limit = r.maxLimit
          r.lastReset = today()
          saveRess(data)
        }
        if (r.limit <= 0)
          return ctx.reply(`❌ Limit harian habis (${r.maxLimit}x)`)
      }

      const args = ctx.message.text.split(' ')
      if (args.length < 3)
        return ctx.replyWithHTML(
          `⚠️ <b>Format</b>\n\n<code>/createpanel username user_id</code>`
        )

      const username = args[1].toLowerCase()
      const userId = args[2]

      const keyboard = [
        [
          { text: '1GB', callback_data: `panel|${username}|${userId}|1gb` },
          { text: '2GB', callback_data: `panel|${username}|${userId}|2gb` }
        ],
        [
          { text: '3GB', callback_data: `panel|${username}|${userId}|3gb` },
          { text: '4GB', callback_data: `panel|${username}|${userId}|4gb` }
        ],
        [
          { text: '5GB', callback_data: `panel|${username}|${userId}|5gb` },
          { text: '6GB', callback_data: `panel|${username}|${userId}|6gb` }
        ],
        [
          { text: '7GB', callback_data: `panel|${username}|${userId}|7gb` },
          { text: '8GB', callback_data: `panel|${username}|${userId}|8gb` }
        ],
        [
          { text: '9GB', callback_data: `panel|${username}|${userId}|9gb` },
          { text: '10GB', callback_data: `panel|${username}|${userId}|10gb` }
        ],
        [
          {
            text: '♾ Unlimited',
            callback_data: `panel|${username}|${userId}|unlimited`
          }
        ]
      ]

      ctx.replyWithHTML(
        `🎛 <b>PILIH SPESIFIKASI PANEL</b>\n\n👤 Username: <code>${username}</code>\n🆔 User ID: <code>${userId}</code>`,
        { reply_markup: { inline_keyboard: keyboard } }
      )
    })

    /* ================= CALLBACK ================= */
    bot.action(/^panel\|/, async (ctx) => {
      const data = ctx.callbackQuery.data
      const ress = getRess()

      const [, username, userId, spec] = data.split('|')
      const [ram, disk, cpu] = preset[spec]

      try {
        const notif = await ctx.reply('⏳ Creating panel...')

        const email = `${username}@gmail.com`
        const name = username[0].toUpperCase() + username.slice(1)
        const password =
          username + Math.floor(Math.random() * 9999)

        const user = await createUser(
          username,
          email,
          name,
          password,
          false
        )

        const server = await createServer(
          name,
          'Auto Create Panel',
          user.id,
          { ram, disk, cpu }
        )

        const domain = config.pterodactyl.domain
        const formatGB = (v) =>
          v === 0 ? '♾ Unlimited' : v / 1000 + 'GB'

        await ctx.telegram.sendMessage(
          userId,
          `✨ PANEL BERHASIL DIBUAT\n\n🌐 ${domain}\n👤 ${username}\n🔑 ${password}\n\n🧠 RAM: ${formatGB(
            ram
          )}\n💾 Disk: ${formatGB(disk)}\n🚀 CPU: ${
            cpu === 0 ? 'Unlimited' : cpu + '%'
          }`
        )

        await ctx.telegram.sendMessage(
          config.ownerId,
          `🚨 CREATE PANEL LOG\n\n` +
            `👤 Creator: ${ctx.from.id}\n` +
            `📦 Paket: ${formatGB(ram)}\n` +
            `👤 User: ${username}\n` +
            `🆔 Server ID: ${server.id}`
        )

        if (ress[ctx.from.id]) {
          ress[ctx.from.id].limit--
          saveRess(ress)
        }

        await ctx.telegram
          .deleteMessage(ctx.chat.id, notif.message_id)
          .catch(() => {})

        await ctx.reply('✅ Panel berhasil dibuat')
      } catch (e) {
        return ctx.reply(`❌ ERROR\n${e.message || e}`)
      }
    })
  }
}