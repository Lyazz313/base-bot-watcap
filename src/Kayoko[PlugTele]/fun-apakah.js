// Handler utama yang akan dipanggil oleh inti bot
const handler = async ({ conn, m, args }) => {
    // Daftar jawaban yang akan dipilih secara acak
    const replies = [
        'Ya',
        'Mungkin iya',
        'Pakek Nanya',
        'Mana Ku Tau',
        'Mungkin',
        'Mungkin tidak',
        'Tidak',
        'Tidak mungkin'
    ];

    // Cek apakah user hanya mengetik /apakah tanpa pertanyaan
    if (!args.length) {
        return conn.sendMessage(m.chat.id, `Apa yang ingin kamu tanyakan, Senpai?`, {
            reply_to_message_id: m.message_id
        });
    }

    // Ambil jawaban acak dari daftar replies
    const randomReply = replies[Math.floor(Math.random() * replies.length)];

    // Kirim jawaban acak ke chat
    await conn.sendMessage(m.chat.id, `💭 **${randomReply}**`, {
        reply_to_message_id: m.message_id
    });
};

// Metadata yang dibutuhkan oleh inti bot Anda
handler.command = ["apakah"];
handler.help = ["apakah <pertanyaan>"];
handler.tags = ["fun"];

export default handler;