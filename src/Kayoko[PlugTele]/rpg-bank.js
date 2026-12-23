import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Fungsi untuk memuat database
async function loadDatabase() {
    try {
        const data = await fs.readFile(DATABASE_PATH, 'utf-8');
        return JSON.parse(data);
    } catch (e) {
        if (e.code === 'ENOENT') {
            await fs.writeFile(DATABASE_PATH, JSON.stringify({}), 'utf-8');
            return {};
        }
        throw e;
    }
}

const handler = async ({ conn, m, args, usedPrefix, command }) => {
    const userId = m.from.id.toString();
    
    // Pengecekan pendaftaran
    const db = await loadDatabase();
    if (!db[userId] || !db[userId].registered) {
        return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah *${usedPrefix}daftar nama.umur*.`, {
            reply_to_message_id: m.message_id
        });
    }

    const user = db[userId];
    const name = user.name || (m.from.first_name || 'Pengguna');
    const money = user.money || 0;
    const bank = user.bank || 0;
    const balance = user.balance || (money + bank);

    const formatRupiah = angka => 'Rp ' + angka.toLocaleString('id-ID');

    const fullInfoText = `
✨ *Nama:* ${name}
💸 *Saldo Dompet:* ${formatRupiah(money)}
🏦 *Saldo Bank:* ${formatRupiah(bank)}
💰 *Total Balance:* Bc.${balance}
✅ *Terdaftar:* Terdaftar ✅
`.trim();

    await conn.sendMessage(m.chat.id, fullInfoText, {
        reply_to_message_id: m.message_id,
        parse_mode: 'Markdown'
    });
};

handler.help = ['bank', 'dompet', 'balance'];
handler.tags = ['rpg', 'main'];
handler.command = ['bank', 'dompet', 'balance', 'bal'];
handler.rpg = true;
handler.register = true;

export default handler;