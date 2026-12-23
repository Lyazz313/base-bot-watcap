import axios from 'axios';

// Handler utama yang akan dipanggil oleh inti bot
const handler = async ({ conn, m, args }) => {
    // Regex untuk mendeteksi URL Twitter yang valid
    const twitterUrlRegex = /(?:https?:\/\/)?(?:www\.)?twitter\.com\/(?:#!\/)?(\w+)\/status(?:es)?\/(\d+)/;
    const videoUrl = args.find(arg => twitterUrlRegex.test(arg));

    // Cek apakah user memberikan URL yang valid
    if (!videoUrl) {
        return conn.sendMessage(m.chat.id, `Mohon berikan tautan video Twitter yang valid, Senpai.\nContoh: /twdl https://twitter.com/9GAG/status/1661175429859012608`, {
            reply_to_message_id: m.message_id
        });
    }

    // Mengirim pesan loading
    const loadingMessage = await conn.sendMessage(m.chat.id, "Sabar ya, Senpai, aku lagi unduh videonya...", {
        reply_to_message_id: m.message_id
    });

    try {
        // Menyiapkan URL API dengan tautan dari user
        const apiUrl = `https://api.siputzx.my.id/api/d/twitter?url=${encodeURIComponent(videoUrl)}`;
        const { data } = await axios.get(apiUrl);

        // Memeriksa status respons dari API
        if (!data.status || !data.data || !data.data.downloadLink) {
            await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
            return conn.sendMessage(m.chat.id, data.message || "Maaf, video tidak ditemukan atau tautan tidak valid.", {
                reply_to_message_id: m.message_id
            });
        }

        const { downloadLink, videoTitle, videoDescription } = data.data;

        // Kirim video yang sudah diunduh
        await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
        await conn.sendVideo(m.chat.id, downloadLink, {
            caption: `*${videoTitle}*\n${videoDescription}\n\nSelamat menonton, Senpai!`,
            reply_to_message_id: m.message_id
        });
    } catch (error) {
        console.error("Error fetching Twitter video:", error);
        await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
        conn.sendMessage(m.chat.id, "Terjadi kesalahan teknis. Silakan coba lagi nanti.", {
            reply_to_message_id: m.message_id
        });
    }
};

// Metadata yang dibutuhkan oleh inti bot Anda
handler.command = ["twdl", "twitter"];
handler.help = ["twdl <url>"];
handler.tags = ["downloader"];

export default handler;