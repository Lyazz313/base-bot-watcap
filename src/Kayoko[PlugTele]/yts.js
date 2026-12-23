import ytSearch from 'yt-search';

const handler = async ({ conn, m, args }) => {
    const chatId = m.chat.id;
    const messageId = m.message_id;
    const query = args.join(' ');

    // Periksa apakah pengguna memasukkan kueri
    if (!query) {
        return conn.sendMessage(chatId, 'Masukkan judul lagu atau video yang ingin dicari, contoh: `/yts souqy asbsk`', {
            reply_to_message_id: messageId,
        });
    }

    // Kirim pesan "memproses"
    const loadingMessage = await conn.sendMessage(chatId, '⏳ Sedang mencari video...', {
        reply_to_message_id: messageId,
    });

    try {
        // Lakukan pencarian YouTube
        const result = await ytSearch(query);

        // Periksa apakah ada hasil
        if (!result || result.videos.length === 0) {
            await conn.deleteMessage(chatId, loadingMessage.message_id);
            return conn.sendMessage(chatId, '❌ Tidak ada hasil yang ditemukan untuk kueri tersebut.', {
                reply_to_message_id: messageId,
            });
        }

        // Ambil 10 hasil teratas
        const videos = result.videos.slice(0, 10);

        // Buat teks pesan
        let replyText = `*Hasil Pencarian YouTube untuk: ${query}*\n\n`;

        videos.forEach((video, index) => {
            replyText += `*${index + 1}. ${video.title}*\n`;
            replyText += `   > Penulis: ${video.author.name}\n`;
            replyText += `   > Durasi: ${video.timestamp}\n`;
            replyText += `   > Dilihat: ${video.views.toLocaleString()}\n`;
            replyText += `   > Link: ${video.url}\n\n`;
        });

        // Kirim hasilnya
        await conn.sendMessage(chatId, replyText, {
            reply_to_message_id: messageId,
            parse_mode: 'Markdown',
        });

        // Hapus pesan "memproses"
        await conn.deleteMessage(chatId, loadingMessage.message_id);
    } catch (error) {
        // Tangani error
        console.error('Error saat mencari YouTube:', error);
        await conn.deleteMessage(chatId, loadingMessage.message_id);
        conn.sendMessage(chatId, `❌ Terjadi kesalahan saat mencari video: ${error.message}`, {
            reply_to_message_id: messageId,
        });
    }
};

// Menetapkan command dan help
handler.command = ['yts', 'ytsearch'];
handler.help = ['yts <judul_video>'];
handler.tags = ['search'];

export default handler;