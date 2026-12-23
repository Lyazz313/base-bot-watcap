import fetch from 'node-fetch'

const handler = async ({ conn, m, text, usedPrefix, command, args }) => {
    let input_text;

    // Mengambil teks dari balasan atau argumen
    if (m.reply_to_message && m.reply_to_message.text) {
        input_text = m.reply_to_message.text;
    } else if (args.length > 0) {
        input_text = args.join(' ');
    } else {
        return conn.sendMessage(m.chat.id, `⚠️ Mohon balas pesan atau masukkan teks untuk membuat stiker.\nContoh: */brat hello world*`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    }

    const loadingMessage = await conn.sendMessage(m.chat.id, '⏳ Tunggu sebentar ya kak, stiker sedang dibuat...', {
        reply_to_message_id: m.message_id
    });
    
    try {
        const responseUrl = `https://aqul-brat.hf.space?text=${encodeURIComponent(input_text)}`;
        
        const apiResponse = await fetch(responseUrl);
        if (!apiResponse.ok) {
            throw new Error(`Gagal mengambil gambar dari API: ${apiResponse.statusText}`);
        }
        
        const imageBuffer = await apiResponse.buffer();

        await conn.deleteMessage(m.chat.id, loadingMessage.message_id);

        await conn.sendSticker(m.chat.id, imageBuffer, {
            reply_to_message_id: m.message_id
        });
        
    } catch (e) {
        await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
        let errorMessage = `❌ Gagal membuat stiker:\n${e.message || e}`;
        await conn.sendMessage(m.chat.id, errorMessage, {
            reply_to_message_id: m.message_id
        });
    }
}

handler.help = ['brat <text>']
handler.tags = ['sticker']
handler.command = ['brat']
handler.limit = true
handler.onlyprem = true

export default handler