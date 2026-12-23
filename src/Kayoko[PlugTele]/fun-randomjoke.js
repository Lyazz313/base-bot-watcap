import axios from 'axios';

// Handler utama yang akan dipanggil oleh inti bot
const handler = async ({ conn, m, command }) => {
    // Mengirim pesan loading
    const loadingMessage = await conn.sendMessage(m.chat.id, "Sedang mencari lelucon kocak...", {
        reply_to_message_id: m.message_id
    });

    try {
        // Mengambil data lelucon dari API
        const api = await axios.get("https://candaan-api.vercel.app/api/text/random");
        const jokeText = api.data.data;

        // Menghapus pesan loading dan mengirim lelucon ke chat
        await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
        await conn.sendMessage(m.chat.id, jokeText, {
            reply_to_message_id: m.message_id
        });

    } catch (err) {
        // Menangani kesalahan jika gagal mengambil lelucon
        console.error("Error fetching joke:", err);
        await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
        await conn.sendMessage(m.chat.id, "404 Jokes Not Found", {
            reply_to_message_id: m.message_id
        });
    }
};

// Metadata yang dibutuhkan oleh inti bot Anda
handler.command = ["randomjoke"];
handler.tags = ["fun"];
handler.help = ["randomjoke"];

export default handler;