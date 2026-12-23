// Handler utama yang akan dipanggil oleh inti bot
const handler = async ({ conn, m }) => {
    const videoUrl = 'https://files.catbox.moe/icdzbo.mp4';
    const caption = 'Ku bunuh lo dengan ini!';

    try {
        await conn.sendVideo(m.chat.id, videoUrl, { caption: caption, reply_to_message_id: m.message_id });
    } catch (error) {
        console.error("Gagal mengirim video:", error);
        conn.sendMessage(m.chat.id, `Maaf, Senpai. Gagal mengirim video. Coba lagi nanti ya.`, {
            reply_to_message_id: m.message_id
        });
    }
};

// Metadata yang dibutuhkan oleh inti bot Anda
handler.command = ["bunuhlo"];
handler.help = ["bunuhlo"];
handler.tags = ["fun"];

export default handler;