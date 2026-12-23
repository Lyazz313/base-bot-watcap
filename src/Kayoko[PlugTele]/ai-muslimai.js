import axios from 'axios'; // Menggunakan axios untuk konsistensi, sama dengan plugin lain

// Handler utama yang akan dipanggil oleh inti bot
const handler = async ({ conn, m, args }) => {
    // Mengambil pertanyaan dari argumen
    const query = args.join(' ');

    if (!query) {
        return conn.sendMessage(m.chat.id, `Mohon sertakan pertanyaan Anda, Senpai.\nContoh: /muslimai apa itu sholat?`, {
            reply_to_message_id: m.message_id
        });
    }

    // Menyiapkan URL dengan query yang di-encode
    const url = `https://api.siputzx.my.id/api/ai/muslimai?query=${encodeURIComponent(query)}`;

    // Mengirim pesan loading
    const loadingMessage = await conn.sendMessage(m.chat.id, "Sabar ya, Senpai, aku lagi cari jawabannya...", {
        reply_to_message_id: m.message_id
    });

    try {
        // Mengambil data dari API menggunakan axios
        const response = await axios.get(url);
        const data = response.data;

        // Memeriksa status respons dari API
        if (data.status) {
            await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
            conn.sendMessage(m.chat.id, data.data, {
                reply_to_message_id: m.message_id
            });
        } else {
            await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
            conn.sendMessage(m.chat.id, "Maaf, terjadi kesalahan saat menghubungi API. Silakan coba lagi nanti.", {
                reply_to_message_id: m.message_id
            });
        }
    } catch (error) {
        console.error("Error saat memanggil API MuslimAI:", error);
        await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
        conn.sendMessage(m.chat.id, "Maaf, terjadi kesalahan teknis. Silakan coba lagi nanti.", {
            reply_to_message_id: m.message_id
        });
    }
};

// Metadata yang dibutuhkan oleh inti bot Anda
handler.command = ["muslimai"];
handler.help = ["muslimai <pertanyaan>"];
handler.tags = ["ai"];

export default handler;