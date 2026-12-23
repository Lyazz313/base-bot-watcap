const handler = async ({ conn, m }) => {
    const chatId = m.chat.id.toString();

    // Periksa apakah ini adalah grup
    if (m.chat.type !== 'group') {
        return conn.sendMessage(chatId, '❌ Perintah ini hanya bisa digunakan di dalam grup.', {
            reply_to_message_id: m.message_id
        });
    }

    try {
        // Ambil info admin grup
        const admins = await conn.getChatAdministrators(chatId);
        const adminCount = admins.length;

        // Ambil info grup untuk mendapatkan jumlah total anggota
        const chatInfo = await conn.getChat(chatId);
        const totalMembers = chatInfo.members_count;
        const nonAdminCount = totalMembers - adminCount;

        const message = `📊 *Statistik Anggota Grup*

👥 *Total Anggota:* ${totalMembers}
👑 *Total Admin:* ${adminCount}
👤 *Anggota Biasa:* ${nonAdminCount}

_Bot tidak bisa mendapatkan informasi nomor telepon anggota._
`;

        conn.sendMessage(chatId, message, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in checkmember plugin:", e);
        conn.sendMessage(chatId, `❌ Terjadi kesalahan saat mendapatkan informasi anggota grup: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['checkmember'];
handler.tags = ['group'];
handler.command = ['checkmember'];
handler.group = true;
handler.admin = true;

export default handler;