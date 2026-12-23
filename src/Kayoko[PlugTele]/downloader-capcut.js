import axios from 'axios';

// Handler utama yang akan dipanggil oleh inti bot
const handler = async ({ conn, m, args }) => {
    // Cek apakah user memberikan URL
    if (!args.length) {
        return conn.sendMessage(m.chat.id, `Mohon berikan tautan video CapCut, Senpai.\nContoh: /capcut https://www.capcut.com/tv2/ZSSCR6UFU/`, {
            reply_to_message_id: m.message_id
        });
    }

    const capcutUrl = args[0];

    // Mengirim pesan loading
    const loadingMessage = await conn.sendMessage(m.chat.id, "Sabar ya, Senpai, aku lagi unduh videonya...", {
        reply_to_message_id: m.message_id
    });

    try {
        // Menyiapkan URL API dengan tautan dari user
        const apiUrl = `https://api.siputzx.my.id/api/d/capcutv2?url=${encodeURIComponent(capcutUrl)}`;
        const response = await axios.get(apiUrl);
        const data = response.data;

        // Memeriksa status respons dari API
        if (!data.status || !data.data || data.data.medias.length === 0) {
            await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
            return conn.sendMessage(m.chat.id, "Maaf, video tidak ditemukan atau tautan tidak valid.", {
                reply_to_message_id: m.message_id
            });
        }

        const videoTitle = data.data.title;
        const availableMedias = data.data.medias;

        // Mencari video terbaik (prioritas HD No Watermark, lalu No Watermark)
        const bestVideo = availableMedias.find(v => v.quality === 'HD No Watermark') || availableMedias.find(v => v.quality === 'No Watermark');
        
        if (bestVideo) {
            await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
            await conn.sendVideo(m.chat.id, bestVideo.url, {
                caption: `Video: *${videoTitle}*\nKualitas: *${bestVideo.quality}*\n\nSelamat menonton, Senpai!`,
                reply_to_message_id: m.message_id
            });
        } else {
            await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
            conn.sendMessage(m.chat.id, "Maaf, tidak dapat menemukan video yang dapat diunduh tanpa watermark dari tautan tersebut.", {
                reply_to_message_id: m.message_id
            });
        }
    } catch (error) {
        console.error("Error fetching CapCut video:", error);
        await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
        conn.sendMessage(m.chat.id, "Terjadi kesalahan teknis. Silakan coba lagi nanti.", {
            reply_to_message_id: m.message_id
        });
    }
};

// Metadata yang dibutuhkan oleh inti bot Anda
handler.command = ["capcut", "ccdl"];
handler.help = ["capcut <url>"];
handler.tags = ["downloader"];

export default handler;