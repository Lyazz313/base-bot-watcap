import fetch from 'node-fetch';

let handler = async ({ conn, m, args }) => {
    const chatId = m.chat.id;
    const messageId = m.message_id;

    // Ambil semua kemungkinan objek pesan balasan
    const replyMessage = m.reply_to_message;
    const quotedMessage = m.quoted_message;
    const scale = args[0] ? parseInt(args[0]) : 2;

    let photoMessage;

    // Logika pengecekan yang lebih fleksibel
    if (m.photo) {
        // Kasus 1: Pengguna mengirim foto dengan caption /upscale
        photoMessage = m;
    } else if (replyMessage && replyMessage.photo) {
        // Kasus 2: Pengguna membalas foto tanpa caption
        photoMessage = replyMessage;
    } else if (quotedMessage && quotedMessage.photo) {
        // Kasus 3: Pengguna membalas foto yang memiliki caption
        photoMessage = quotedMessage;
    }

    if (!photoMessage || (scale !== 2 && scale !== 4)) {
        let exampleText = `❗ Harap balas sebuah foto untuk meningkatkan kualitasnya.\n\n` +
                          `*Format penggunaan:*\n` +
                          `\`.upscale <skala>\`\n` +
                          `\n` +
                          `*Contoh:*\n` +
                          `\`.upscale 4\` (untuk meningkatkan kualitas 4x)\n` +
                          `\n` +
                          `_Skala yang didukung hanya 2 atau 4._`;

        return conn.sendMessage(chatId, exampleText, {
            reply_to_message_id: messageId,
            parse_mode: 'Markdown'
        });
    }

    const loadingMessage = await conn.sendMessage(chatId, `⏳ Sedang meningkatkan kualitas gambar ${scale}x...`, {
        reply_to_message_id: messageId
    });

    try {
        const fileId = photoMessage.photo[photoMessage.photo.length - 1].file_id;
        const imageUrl = await conn.getFileLink(fileId);

        const apiUrl = `https://api.siputzx.my.id/api/iloveimg/upscale?` +
            `image=${encodeURIComponent(imageUrl)}&` +
            `scale=${encodeURIComponent(scale)}`;

        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(`API error: ${response.status} ${response.statusText}`);
        }

        const buffer = await response.buffer();
        
        await conn.sendPhoto(chatId, buffer, {
            caption: `✔️ Gambar berhasil ditingkatkan ${scale}x!`,
            reply_to_message_id: messageId
        });

        await conn.deleteMessage(chatId, loadingMessage.message_id);

    } catch (error) {
        await conn.deleteMessage(chatId, loadingMessage.message_id);
        conn.sendMessage(chatId, `❌ Terjadi kesalahan: ${error.message}`, {
            reply_to_message_id: messageId
        });
    }
};

handler.command = ['upscale', 'hd'];
handler.help = ['upscale <skala>'];
handler.tags = ['image'];

export default handler;