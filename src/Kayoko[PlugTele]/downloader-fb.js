import fetch from 'node-fetch';

// ➡️ Fungsi untuk membersihkan karakter Markdown yang tidak valid
function escapeMarkdown(text) {
    if (!text) return '';
    return text.replace(/([_*`[\]()])/g, '\\$1');
}

// --- KODE SCAPER UNTUK FACEBOOK DOWNLOADER ---
const fbDownloader = async (url) => {
    const apikey = 'zahra999'; // Ganti dengan apikey Anda jika ada
    const apiUrl = `https://api.maelyn.sbs/api/facebook?url=${encodeURIComponent(url)}&apikey=${apikey}`;

    try {
        const response = await fetch(apiUrl);
        const json = await response.json();

        if (json.status !== 'Success' || !json.result || !json.result.medias) {
            throw new Error(json.message || 'Gagal mendapatkan data dari API. Pastikan URL valid.');
        }

        const {
            title,
            medias,
            thumbnail
        } = json.result;

        // Cari URL video dengan kualitas terbaik (HD)
        const hdVideo = medias.find(media => media.quality === 'hd');
        const sdVideo = medias.find(media => media.quality === 'sd');
        const videoUrl = hdVideo ? hdVideo.url : sdVideo ? sdVideo.url : null;
        
        if (!videoUrl) {
            throw new Error('Tidak ada video yang dapat diunduh dari URL ini.');
        }
        
        return {
            title,
            downloadUrl: videoUrl,
            thumbnailUrl: thumbnail
        };
    } catch (e) {
        throw e;
    }
}
// --- AKHIR KODE SCAPER ---

let handler = async ({ conn, m, args }) => {
    const chatId = m.chat.id;
    const messageId = m.message_id;
    const url = args[0];
    
    if (!url || !/^https?:\/\/(www\.)?(facebook\.com|fb\.watch|fb\.me)\//.test(url)) {
        return conn.sendMessage(chatId, `• *Contoh* : /fbdl [facebook video url]`, {
            reply_to_message_id: messageId
        });
    }
    
    const loadingMessage = await conn.sendMessage(chatId, '⏳ Sedang memproses...', {
        reply_to_message_id: messageId
    });

    try {
        const result = await fbDownloader(url);

        if (!result.downloadUrl) {
            await conn.deleteMessage(chatId, loadingMessage.message_id);
            return conn.sendMessage(chatId, '*Tidak ada media yang ditemukan.*', {
                reply_to_message_id: messageId
            });
        }
        
        const caption = `┌─⭓「 *Facebook Downloader* 」
│ *• Judul :* ${escapeMarkdown(result.title)}
└───────────────⭓`.trim();

        // Mengirimkan video yang diunduh
        await conn.sendVideo(chatId, result.downloadUrl, {
            caption,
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

handler.command = ['fbdl', 'fb','facebook'];
handler.help = ['fbdl <url>'];
handler.tags = ['downloader'];
export default handler;