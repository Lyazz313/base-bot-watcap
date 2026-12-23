import axios from 'axios';

// Handler utama yang akan dipanggil oleh inti bot
const handler = async ({ conn, m, command }) => {
    try {
        // Mengambil data JSON menggunakan axios
        const url = `https://github.com/ArifzynXD/database/raw/master/asupan/${command}.json`;
        const response = await axios.get(url);
        const data = response.data;

        if (!data || data.length === 0) {
            return conn.sendMessage(m.chat.id, "Gambar tidak ditemukan.", {
                reply_to_message_id: m.message_id
            });
        }

        // Memilih URL gambar secara acak dari array
        const randomImageUrl = data[Math.floor(Math.random() * data.length)].url;

        // Mengirim gambar sebagai respons
        await conn.sendPhoto(m.chat.id, randomImageUrl, {
            caption: `Ini dia, Senpai!`, // Anda bisa ganti caption-nya di sini
            reply_to_message_id: m.message_id
        });

    } catch (error) {
        console.error("Error fetching image:", error);
        conn.sendMessage(m.chat.id, "Terjadi kesalahan saat mengambil gambar. Silakan coba lagi nanti.", {
            reply_to_message_id: m.message_id
        });
    }
};

// Metadata yang dibutuhkan oleh inti bot Anda
handler.command = ["china"];
handler.help = ["china"];
handler.tags = ["asupan"];

export default handler;