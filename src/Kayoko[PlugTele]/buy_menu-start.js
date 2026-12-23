import config from '../../settings.js'

const getUptime = () => {
    const s = Math.floor(process.uptime())
    const d = Math.floor(s / 86400)
    const h = Math.floor((s % 86400) / 3600)
    const m = Math.floor((s % 3600) / 60)
    const sc = s % 60
    return `${d}d ${h}h ${m}m ${sc}s`
}

const getPing = () => `${Math.floor(Math.random() * 50 + 10)}ms`

const priceList = {
    buypanel: `Rp 10.000`,
    buyress: `Rp ${config.prices.resseller}`,
    buyresspv: `Rp ${config.prices.ressellerpv}`,
    buyadp: `Rp ${config.prices.adp}`,
    buysc: `Rp ${config.prices.script}`,
    buyam: `Rp ${config.prices.am}`
}

const MENUS = {
    main: (foto) => ({
        foto,
        caption:
`<blockquote><b>🌿 Kayoko Multiverse</b></blockquote>

 <b>Bot Name</b>   : ${global.namebot}
 <b>Version</b>    : ${global.version}
 <b>Ping</b>       : ${getPing()}
 <b>Uptime</b>     : ${getUptime()}
 <b>Developer</b>  : @XiaZira_FlorynSupport
 <b>Staff Teams</b>: 
    - @NeXiroOff
    - @ryuzenoffc
    - @SakataOfficiall

<blockquote><b>Other Features👑</b></blockquote>
- <code>/menu_all</code>
- <code>/menu</code>
- <code>/order</code>

<blockquote><b>⏬Lanjutkan aktivitas anda di bawah⏬</b></blockquote>`,
        keyboard: [
            [
                { text: '🛒 ORDER PANEL', callback_data: 'start_buypanel' },
                { text: '💰 RESELLER',    callback_data: 'start_buyress' }
            ],
            [
                { text: '🥇 RESELLER PV', callback_data: 'start_buyresspv' },
                { text: '⚡ ADMIN PANEL', callback_data: 'start_buyadp' }
            ],
            [
                { text: '📦 SCRIPT BOT',  callback_data: 'start_buysc' },
                { text: '📊 MY ORDERS',   callback_data: 'start_riwayat' }
            ],
            [
                { text: '💎 PRICE LIST',  callback_data: 'start_pricelist' },
                { text: '🆘 SUPPORT',     callback_data: 'start_support' }
            ],
            [
                { text: 'MULTI DEVICE', callback_data: 'start_menumd' }
            ],
            [
                { text: '🌐 Channel', url: global.linkch }
            ]
        ]
    }),

    buypanel: (foto) => ({
        foto,
        caption:
`<blockquote><b>🛒 ORDER PANEL</b></blockquote>

Cara order panel:
 * Ketik perintah <code>/buypanel</code>
 * Pilih jenis panel yang diinginkan
 * Ikuti instruksi selanjutnya

<blockquote><b>Info</b></blockquote>
 <b>Harga</b>  : Lihat /pricelist
 <b>Support</b>: @XiaZira_FlorynSupport`,
        keyboard: backButton()
    }),

    buyress: (foto) => ({
        foto,
        caption:
`<blockquote><b>💰 RESELLER</b></blockquote>

Info reseller:
 * Ketik perintah <code>/buyress</code>
 * Pilih paket reseller
 * Lakukan pembayaran sesuai instruksi

<blockquote><b>Keuntungan Reseller</b></blockquote>
 * Diskon khusus reseller
 * Support prioritas
 * Komisi menarik`,
        keyboard: backButton()
    }),

    buyresspv: (foto) => ({
        foto,
        caption:
`<blockquote><b>🥇 RESELLER PV</b></blockquote>

Info reseller PV:
 * Ketik perintah <code>/buyresspv</code>
 * Pilih paket reseller PV
 * Lakukan pembayaran sesuai instruksi

<blockquote><b>Keuntungan Reseller PV</b></blockquote>
 * Harga lebih murah dari reseller biasa
 * Akses fitur eksklusif
 * Support 24 jam`,
        keyboard: backButton()
    }),

    buyadp: (foto) => ({
        foto,
        caption:
`<blockquote><b>⚡ ADMIN PANEL</b></blockquote>

Info admin panel:
 * Ketik perintah <code>/buyadp</code>
 * Pilih jenis akses admin
 * Ikuti instruksi selanjutnya

<blockquote><b>Fitur Admin Panel</b></blockquote>
 * Kelola user & transaksi
 * Monitor aktivitas bot
 * Akses penuh ke sistem`,
        keyboard: backButton()
    }),

    buysc: (foto) => ({
        foto,
        caption:
`<blockquote><b>📦 SCRIPT BOT</b></blockquote>

Info script bot:
 * Ketik perintah <code>/buysc</code>
 * Pilih jenis script yang diinginkan
 * Ikuti instruksi pembayaran

<blockquote><b>Tersedia</b></blockquote>
 * Script WA Bot
 * Script Telegram Bot
 * Script Panel`,
        keyboard: backButton()
    }),

    riwayat: (foto) => ({
        foto,
        caption: `<blockquote><b>📊 MY ORDERS</b></blockquote>
        Lihat riwayat transaksi dan status pesanan Anda.
        <blockquote><i>Pastikan untuk memeriksa status pesanan secara berkala.</i></blockquote>
        ketik perintah <code>/riwayat</code> untuk melihat detail transaksi Anda.

            <blockquote><b>Keamanan Data</b></blockquote>
        <blockquote><i>Semua informasi transaksi disimpan dengan aman dan hanya dapat diakses oleh Anda.</i></blockquote>`,
        keyboard: backButton()
    }),

    pricelist: (foto) => ({
        foto,
        caption:
`<blockquote><b>💎 PRICE LIST</b></blockquote>

 *<b>Order Panel</b>   : ${priceList.buypanel}
 * <b>Reseller</b>      : ${priceList.buyress}
 * <b>Reseller PV</b>   : ${priceList.buyresspv}
 * <b>Admin Panel</b>   : ${priceList.buyadp}
 * <b>Script Bot</b>    : ${priceList.buysc}
 * <b>Am Premium</b>    : ${priceList.buyam}
<blockquote><i>Harga dapat berubah sewaktu-waktu</i></blockquote>`,
        keyboard: backButton()
    }),

    support: (foto) => ({
        foto,
        caption:
`<blockquote><b>🆘 SUPPORT</b></blockquote>

Butuh bantuan? Hubungi tim kami:

 Staff Teams: 
    - @XiaZira_FlorynSupport
    - @NeXiroOff
    - @ryuzenoffc
    - @SakataOfficiall

<blockquote><i>Jam aktif: 08.00 - 23.00 WIB</i></blockquote>`,
        keyboard: backButton()
    }),

    menumd: (foto) => ({
        foto,
        caption:
`<blockquote><b>🌐 Website</b></blockquote>

 * Kunjungi saluran kami untuk info lengkap

 * <b>Link</b> : ${global.linkch}

<blockquote><i>Jangan lupa bergabung untuk update terbaru!</i></blockquote>`,
        keyboard: backButton()
    }),
}

// ─── TOMBOL BACK ─────────────────────────────────────────────────────────────

const backButton = () => [[{ text: '« Kembali', callback_data: 'start_back' }]]

// ─── HANDLER ─────────────────────────────────────────────────────────────────

const handler = async ({ conn, m, args = [] }) => {
    const foto = global.foto
    const menu = MENUS.main(foto)

    return conn.sendPhoto(m.chat.id, menu.foto, {
        caption: menu.caption,
        parse_mode: 'HTML',
        reply_markup: { inline_keyboard: menu.keyboard }
    })
}

// ─── CALLBACK ────────────────────────────────────────────────────────────────

handler.callback = async ({ conn, callback_query }) => {
    const { id, message, data } = callback_query
    const chatId = message.chat.id
    const messageId = message.message_id
    const foto = global.foto

    await conn.answerCallbackQuery(id, { text: '⏳ Memuat...', show_alert: false }).catch(() => {})

    // Ambil key menu dari callback_data (start_buypanel → buypanel)
    const key = data.replace('start_', '')


    // BACK → kembali ke menu utama
    if (key === 'back') {
        const menu = MENUS.main(foto)
        return conn.editMessageCaption(menu.caption, {
            chat_id: chatId,
            message_id: messageId,
            parse_mode: 'HTML',
            reply_markup: { inline_keyboard: menu.keyboard }
        }).catch(console.error)
    }

    // Menu lainnya
    const menuFn = MENUS[key]
    if (!menuFn) return

    const menu = menuFn(foto)
    return conn.editMessageCaption(menu.caption, {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: 'HTML',
        reply_markup: { inline_keyboard: menu.keyboard }
    }).catch(console.error)
}

handler.command = ['start']
handler.help = ['start']
handler.tags = ['main']

export default handler