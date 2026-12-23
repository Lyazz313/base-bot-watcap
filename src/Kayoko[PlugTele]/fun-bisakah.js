// Handler utama yang akan dipanggil oleh inti bot
const handler = async ({ conn, m, args }) => {
    // Daftar jawaban yang akan dipilih secara acak
    const replies = [
        'Iya',
        'Sudah pasti',
        'Sudah pasti bisa',
        'Tidak',
        'Tentu tidak',
        'Sudah pasti tidak'
    ];

    // Cek apakah user hanya mengetik /bisakah tanpa pertanyaan
    if (!args.length) {
        return conn.sendMessage(m.chat.id, `Tanyakan sesuatu, Senpai. Misal: Bisakah aku terbang?`, {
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
handler.command = ["bisakah"];
handler.help = ["bisakah <pertanyaan>"];
handler.tags = ["fun"];

export default handler;