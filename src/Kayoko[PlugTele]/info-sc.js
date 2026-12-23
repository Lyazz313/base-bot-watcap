const handler = async ({ conn, m }) => {
    const text = `
Kayoko Multiverse 🌿 || XiaZira Floryn Comunity🌊
<blockquote>╔══════════════════════════════╗</blockquote>
<blockquote>   🚀 SCRIPT KAYOKO MULTIVERSE 🚀</blockquote>
<blockquote>     WhatsApp Automation Bot</blockquote>
<blockquote>╚══════════════════════════════╝</blockquote>

<b>✨ Solusi Bot WhatsApp Modern & Powerful ✨\nStabil • Lengkap • Siap Pakai • Update Terus</b>

╭───〔 🔥 KEUNGGULAN BOT 🔥 〕───╮
│ ⚙️ Type Plugin   :: ESM × CJS
│ 🔤 Lang          :: Js × Ts × Py
│ 🏢 Support       :: WhatsApp Business - Beta - Original
│ 🧩 Button        :: All Button Supported
│ 🎯 Prefix        :: Prefix & No Prefix (Custom Prefix)
│ 📦 Feature       :: 1500+ Fitur Aktif
│ 🟢 NodeJS        :: v21 (Latest)
│ 🔐 Pairing Code  :: Custom Pairing
│ 🧭 Menu Mode     :: 4 Tampilan Menu
│ 🔑 APIKEY        :: Free Premium Apikey
│ ♻️ Update        :: Lifetime Update
╰───────── ꒰ 🚀 ꒱ ─────────╯

<b>💰 PAKET HARGA</b>
━━━━━━━━━━━━━━━━━━
<blockquote>🏆 ADMIN STAFF LIFETIME</blockquote>
│ ✨ IDR 80.000
│ ♻️ Hak Jual Ulang Resmi
│ 🛠️ Kelola Sistem Reseller dan Pengguna
│ ♾️ Free Update Selamanya
│ 🔒 Dukungan Prioritas
<blockquote>💱 RESELLER LIFETIME</blockquote>
│ ✨ IDR 60.000
│ ♻️ Hak Jual Ulang Resmi
│ ♾️ Free Update selama nya
│ 💸 Peluang Bisnis Digital
<blockquote>🥇 PREMIUM LIFETIME</blockquote>
│ ✨ IDR 45.000
│ ♾️️ Free Update Selamanya
│ ⭐ Rekomendasi!
<blockquote>🥈 STANDAR</blockquote>
│ ✨ IDR 30.000
│ 🔄 Free Update 3x
│ 👍 Cocok Pemula
<blockquote>🥉 BASIC*</blockquote>
│ ✨ IDR 20.000
│ 🚫 Tanpa Update
│ 💡 Versi Hemat
━━━━━━━━━━━━━━━━━━

╭───〔 📞 KONTAK PENJUAL 📞 〕───╮
│ 📲 WhatsApp  : wa.me/6285973056944
│ 💬 Telegram  : t.me/XiaZira_FlorynSupport
│ 📸 Instagram : instagram.com/yui_risu67
│ 🎵 TikTok    : https://tiktok.com/@piuciyu
╰──────────────────────────────╯
Ketik: <code>/buysc</code> untuk pembelian otomatis.
`;

    // Mengirim pesan teks
    await conn.sendMessage(m.chat.id, text, {
        reply_to_message_id: m.message_id,
        parse_mode: 'HTML',
        reply_markup: {
            inline_keyboard: [
                [{ text: "Hubungi Telegram", url: "https://t.me/XiaZira_FlorynSupport" }],
                [{ text: "Hubungi TikTok", url: "https://tiktok.com/@piuciyu" }],
                [{ text: "Hubungi Instagram", url: "https://instagram.com/yui_risu67" }],
                [{ text: "Hubungi Whatsapp", url: "https://wa.me/6285973056944" }]
             ]
        }
    });
};

handler.help = ['script', 'sc'];
handler.tags = ['main'];
handler.command = ["script", "sc"];

export default handler;