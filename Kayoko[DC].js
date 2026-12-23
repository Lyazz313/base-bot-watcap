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


import { 
  Client, 
  GatewayIntentBits, 
  Events, 
  EmbedBuilder 
} from 'discord.js'
import chalk from 'chalk'
import { config } from './settings.js'
import { createQris, checkStatus } from './lib/pakasir.js'

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
})

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return

  try {

    if (interaction.commandName === 'ping') {
      await interaction.reply(`🏓 Pong! ${client.ws.ping}ms`)
    }

    if (interaction.commandName === 'menu') {

      const embed = new EmbedBuilder()
        .setColor('#00bfff')
        .setTitle('🤖 MENU BOT')
        .setDescription(`
╔════════════════════════╗
      **🤖 BOT CONTROL PANEL**
╚════════════════════════╝

👋 Selamat datang!

📊 Available Commands:

🏓 /ping
     ➜ Check bot latency

📜 /menu
     ➜ Show this menu

🛒 /buy
     ➜ Membeli produk dari store

────────────────────────
⚡ Status: Online
🟢 Ready to serve
        `)
        .setImage('https://files.catbox.moe/j4osbi.jpg')
        .setFooter({ text: `Diminta oleh ${interaction.user.username}` })
        .setTimestamp()

      await interaction.reply({ embeds: [embed] })
    }

    if (interaction.commandName === 'buy') {

      const product = interaction.options.getString('produk')

      let price = 0
      let name = ''

      if (product === 'panel1gb') {
        price = 1000
        name = 'Panel Pterodactyl 1GB'
      }

      if (product === 'panel2gb') {
        price = 2000
        name = 'Panel Pterodactyl 2GB'
      }

      if (product === 'reseller') {
        price = 25000
        name = 'Reseller Panel'
      }

      if (!price) {
        return interaction.reply({
          content: '❌ Produk tidak ditemukan',
          ephemeral: true
        })
      }

      const orderId = 'XZ' + Date.now()

      // buat QRIS
      const payment = await createQris(orderId, price)

      const embed = new EmbedBuilder()
        .setColor('#00ff9d')
        .setTitle('🧾 INVOICE PEMBAYARAN')
        .setDescription(`
📦 Produk : **${name}**
💰 Harga : **Rp${price}**

🆔 Order ID : ${orderId}

Silahkan scan QRIS dibawah.

⏳ Pembayaran otomatis terdeteksi.
        `)
        .setImage(payment.qr_image)
        .setFooter({ text: 'Menunggu pembayaran...' })
        .setTimestamp()

      await interaction.reply({ embeds: [embed] })

      const startTime = Date.now()

      const interval = setInterval(async () => {

        const status = await checkStatus(orderId, price)

        if (status?.status === 'PAID') {

          clearInterval(interval)

          await interaction.followUp(`
✅ **Pembayaran berhasil!**

📦 Produk : ${name}

Produk sedang diproses oleh sistem.
Terima kasih telah membeli.
          `)

        }

        // timeout 5 menit
        if (Date.now() - startTime > 300000) {
          clearInterval(interval)

          await interaction.followUp(`
⚠️ Pembayaran expired.

Silahkan buat order baru jika ingin membeli.
          `)
        }

      }, 15000)

    }

  } catch (error) {
    console.error('❌ Error interaction:', error)
  }
})

client.on(Events.MessageCreate, async (message) => {

  if (message.author.bot) return
  if (!message.content.startsWith(config.prefix)) return

  const args = message.content
    .slice(config.prefix.length)
    .trim()
    .split(/ +/)

  const command = args.shift().toLowerCase()

  try {

    if (command === 'ping') {
      return message.reply(`🏓 Pong! ${client.ws.ping}ms`)
    }

    if (command === 'menu') {

      const embed = new EmbedBuilder()
        .setColor('#00bfff')
        .setTitle('🤖 MENU BOT')
        .setDescription(`
╔════════════════════════╗
      **🤖 BOT CONTROL PANEL**
╚════════════════════════╝

👋 Selamat datang!

📊 Available Commands:

🏓 /ping
📜 /menu
🛒 /buy

────────────────────────
⚡ Status: Online
🟢 Ready to serve
        `)
        .setImage('https://files.catbox.moe/j4osbi.jpg')
        .setFooter({ text: `Diminta oleh ${message.author.username}` })
        .setTimestamp()

      return message.reply({ embeds: [embed] })
    }

  } catch (error) {
    console.error('❌ Error prefix:', error)
  }
})

client.login(config.token)