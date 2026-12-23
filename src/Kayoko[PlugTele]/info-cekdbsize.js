import fs from 'fs';
import path from 'path';

let handler = async ({ conn, m, usedPrefix, command }) => {
    // Path ke database.json (diubah sesuai lokasi yang benar)
    const dbPath = path.join(process.cwd(), 'database', 'rpgtele.json');

    try {
        if (!fs.existsSync(dbPath)) {
            return conn.sendMessage(m.chat.id, '❌ File database/rpgtele.json tidak ditemukan.', {
                reply_to_message_id: m.message_id
            });
        }

        const stats = fs.statSync(dbPath);
        const sizeInBytes = stats.size;
        const sizeInKB = (sizeInBytes / 1024).toFixed(2);
        const sizeInMB = (sizeInBytes / (1024 * 1024)).toFixed(2);

        const message = `📦 *Ukuran Database Saat Ini*\n\n` +
            `🗂️ Ukuran dalam Byte: *${sizeInBytes} B*\n` +
            `📁 Ukuran dalam KB: *${sizeInKB} KB*\n` +
            `💾 Ukuran dalam MB: *${sizeInMB} MB*`;

        conn.sendMessage(m.chat.id, message, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    } catch (err) {
        console.error(err);
        conn.sendMessage(m.chat.id, '⚠️ Gagal membaca ukuran database.', {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['cekdbsize'];
handler.tags = ['info'];
handler.command = ['cekdbsize', 'cekdbukuran'];
handler.owner = true;

export default handler;