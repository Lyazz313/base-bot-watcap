import fetch from 'node-fetch';

// ➡️ Fungsi untuk membersihkan karakter Markdown yang tidak valid
function escapeMarkdown(text) {
    if (!text) return '';
    return text.replace(/([_*`[\]()])/g, '\\$1');
}

// --- KODE SCAPER UNTUK YOUTUBE PLAY ---
const ytPlayAudio = async (query) => {
    const apikey = 'zahra999'; // Ganti dengan apikey Anda jika ada
    const apiUrl = `https://api.maelyn.sbs/api/youtube/play?q=${encodeURIComponent(query)}&apikey=${apikey}`;

    try {
        const response = await fetch(apiUrl);
        const json = await response.json();

        if (json.status !== 'Success' || !json.result || !json.result.url) {
            throw new Error(json.message || 'Gagal mendapatkan data dari API.');
        }

        const {
            title,
            channel,
            url: downloadUrl,
            size,
            thumbnails,
            duration,
            statistics: {
                viewCount,
                likeCount
            }
        } = json.result;

        // Konversi ukuran dari string "9.05 MB" menjadi angka
        const sizeMB = parseFloat(size.replace(/MB|GB/, '')) * (size.includes('GB') ? 1024 : 1);
        
        return {
            title,
            channel,
            downloadUrl,
            sizeMB,
            thumbnailUrl: thumbnails.high.url,
            duration,
            viewCount,
            likeCount
        };
    } catch (e) {
        throw e;
    }
}
// --- AKHIR KODE SCAPER ---

let handler = async ({ conn, m, args }) => {
    const chatId = m.chat.id;
    const messageId = m.message_id;
    const text = args.join(' ');
    
    if (!text) {
        return conn.sendMessage(chatId, `• *Contoh* : /playmp3 [youtube url/judul]`, {
            reply_to_message_id: messageId
        });
    }
    
    const loadingMessage = await conn.sendMessage(chatId, '⏳ Sedang memproses...', {
        reply_to_message_id: messageId
    });

    try {
        const result = await ytPlayAudio(text);

        if (!result.downloadUrl) {
            await conn.deleteMessage(chatId, loadingMessage.message_id);
            return conn.sendMessage(chatId, '*Tidak ada audio yang ditemukan.*', {
                reply_to_message_id: messageId
            });
        }
        
        const caption = `┌─⭓「 *Youtube Downloader Audio* 」
│ *• Judul :* ${escapeMarkdown(result.title)}
│ *• Channel :* ${escapeMarkdown(result.channel)}
│ *• Durasi :* ${result.duration}
│ *• Ukuran :* ${result.sizeMB.toFixed(2)} MB
└───────────────⭓`.trim();

        await conn.sendAudio(chatId, result.downloadUrl, {
            caption,
            fileName: `${result.title}.mp3`,
            thumbnail: result.thumbnailUrl,
            reply_to_message_id: messageId,
            parse_mode: 'Markdown'
        });
        
        await conn.deleteMessage(chatId, loadingMessage.message_id);

    } catch (error) {
        await conn.deleteMessage(chatId, loadingMessage.message_id);
        conn.sendMessage(chatId, `❌ Terjadi kesalahan: ${error.message}`, {
            reply_to_message_id: messageId
        });
    }
};

handler.command = ['playmp3', 'ytaudio'];
handler.help = ['playmp3 <url|judul>'];
handler.tags = ['downloader'];
export default handler;