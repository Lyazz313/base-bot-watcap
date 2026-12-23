import fetch from 'node-fetch';
import yts from 'yt-search';

// ➡️ Fungsi untuk membersihkan karakter Markdown yang tidak valid
function escapeMarkdown(text) {
    if (!text) return '';
    return text.replace(/([_*`[\]()])/g, '\\$1');
}

// --- KODE SCAPER UNTUK YOUTUBE ---
const ytMp4 = async (url) => {
    const apikey = 'zahra999'; // Ganti dengan apikey Anda jika ada
    const apiUrl = `https://api.maelyn.sbs/api/youtube/video?url=${url}&apikey=${apikey}`;

    try {
        const response = await fetch(apiUrl);
        const json = await response.json();

        if (json.status !== 'Success' || !json.result || !json.result.url) {
            throw new Error(json.message || 'Gagal mendapatkan data dari API.');
        }

        const {
            title,
            size,
            url: downloadUrl,
            statistics: {
                viewCount,
                likeCount
            }
        } = json.result;
        
        // Konversi ukuran dari string "5.41 MB" menjadi angka
        const sizeMB = parseFloat(size.replace(/MB|GB/, '')) * (size.includes('GB') ? 1024 : 1);
        
        return {
            title,
            downloadUrl,
            sizeMB,
            url,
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
        return conn.sendMessage(chatId, `• *Example* : /ytmp4 [youtube url/judul]`, {
            reply_to_message_id: messageId
        });
    }
    
    const loadingMessage = await conn.sendMessage(chatId, '⏳ Sedang memproses...', {
        reply_to_message_id: messageId
    });

    try {
        let videoUrl = text;
        if (!/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(text)) {
            const search = await yts.search(text);
            const video = search.videos[0];
            if (!video) throw new Error('Video tidak ditemukan berdasarkan judul tersebut.');
            videoUrl = video.url;
        }
        
        const result = await ytMp4(videoUrl);

        if (!result.downloadUrl) {
            await conn.deleteMessage(chatId, loadingMessage.message_id);
            return conn.sendMessage(chatId, '*Tidak ada media yang ditemukan.*', {
                reply_to_message_id: messageId
            });
        }
        
        const caption = `┌─⭓「 *Youtube Downloader* 」
│ *• Title :* ${escapeMarkdown(result.title)}
│ *• Viewers :* ${result.viewCount}
│ *• Likes :* ${result.likeCount}
│ *• Size :* ${result.sizeMB.toFixed(2)} MB
└───────────────⭓`.trim();

        if (result.sizeMB > 95) {
            await conn.sendDocument(chatId, result.downloadUrl, {
                caption,
                fileName: `${result.title}.mp4`,
                reply_to_message_id: messageId,
                parse_mode: 'Markdown'
            });
        } else {
            await conn.sendVideo(chatId, result.downloadUrl, {
                caption,
                reply_to_message_id: messageId,
                parse_mode: 'Markdown'
            });
        }
        
        await conn.deleteMessage(chatId, loadingMessage.message_id);

    } catch (error) {
        await conn.deleteMessage(chatId, loadingMessage.message_id);
        conn.sendMessage(chatId, `❌ Terjadi kesalahan: ${error.message}`, {
            reply_to_message_id: messageId
        });
    }
};

handler.command = ['ytmp4', 'ytvideo'];
handler.help = ['ytmp4 <url|judul>'];
handler.tags = ['downloader'];
export default handler;