import axios from 'axios'
import fs from 'fs'

let handler = async ({ conn, m, args, usedPrefix, command }) => {
    const chatId = m.chat.id
    const messageId = m.message_id
    
    // Ambil teks dari argumen
    const text = args.join(' ')
    
    if (!text) {
        return conn.sendMessage(chatId, { text: `Contoh penggunaan:\n*${usedPrefix}${command} pou*` }, {
            reply_to_message_id: messageId,
            parse_mode: 'Markdown'
        });
    }

    const loadingMessage = await conn.sendMessage(chatId, { text: '⏳ Sedang mencari APK...' }, {
        reply_to_message_id: messageId
    });

    try {
        const { data } = await axios.get(`https://api.siputzx.my.id/api/apk/an1?search=${encodeURIComponent(text)}`);
        
        await conn.deleteMessage(chatId, loadingMessage.message_id);

        if (!data.status || !data.data || data.data.length === 0) {
            return conn.sendMessage(chatId, { text: '❌ Tidak ditemukan hasil untuk pencarian kamu.' }, {
                reply_to_message_id: messageId
            });
        }
        
        let results = data.data.slice(0, 5);
        for (let apk of results) {
            await conn.sendMessage(chatId, {
                photo: { url: apk.image },
                caption:
`📱 *${apk.title}*
👤 *Developer:* ${apk.developer}
⭐ *Rating:* ${apk.rating.value} (${apk.rating.percentage}%)
📦 *Tipe:* ${apk.type}
🔗 *Link:* ${apk.link}`
            }, {
                reply_to_message_id: messageId,
                parse_mode: 'Markdown'
            });
        }
        
        await conn.sendMessage(chatId, { text: '✅ Pencarian selesai.' }, {
            reply_to_message_id: messageId
        });

    } catch (err) {
        await conn.deleteMessage(chatId, loadingMessage.message_id);
        console.error(err);
        conn.sendMessage(chatId, { text: `❌ Terjadi kesalahan saat mengambil data: ${err.message}` }, {
            reply_to_message_id: messageId
        });
    }
};

handler.help = ['an1 <keyword>'];
handler.tags = ['apk', 'search'];
handler.command = ['an1'];
handler.limit = true;

export default handler;