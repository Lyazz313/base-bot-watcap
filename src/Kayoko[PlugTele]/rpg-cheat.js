import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database RPG Anda
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Fungsi helper untuk membaca database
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

// Fungsi helper untuk menyimpan database
async function saveDatabase(db) {
    await fs.writeFile(DATABASE_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

// Fungsi helper untuk format waktu
function time(ms) {
    if (ms < 0) ms = 0;
    let d = isNaN(ms) ? '--' : Math.floor(ms / 86400000);
    let h = isNaN(ms) ? '--' : Math.floor(ms / 3600000) % 24;
    let m = isNaN(ms) ? '--' : Math.floor(ms / 60000) % 60;
    let s = isNaN(ms) ? '--' : Math.floor(ms / 1000) % 60;
    return [d, ' *Hari* ', h, ' *Jam* ', m, ' *Menit* ', s, ' *Detik* '].map(v => v.toString().padStart(2, 0)).join('');
}

let handler = async ({ conn, m }) => {
    try {
        const db = await loadDatabase();
        const userId = m.from.id.toString();
        let user = db[userId];
        const now = new Date().getTime();

        // Pengecekan apakah user terdaftar dan punya properti premium
        if (!user || user.premiumTime < now) {
            return conn.sendMessage(m.chat.id, '❌ Kamu bukan pengguna premium atau premium kamu sudah habis.', {
                reply_to_message_id: m.message_id
            });
        }
        
        // Pengecekan sisa premium
        const sisaPremium = user.premiumTime - now;
        if (sisaPremium < 2 * 24 * 60 * 60 * 1000) {
            return conn.sendMessage(m.chat.id, `⏳ Premium kamu kurang dari 2 hari.\n\nSisa waktu premium: ${time(sisaPremium)}\n\nFitur ini hanya bisa digunakan jika premium kamu lebih dari 2 hari.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        // Pengecekan cooldown
        if (!user.cheatTime) user.cheatTime = 0;
        if (now - user.cheatTime < 86400000) {
            const cooldown = user.cheatTime + 86400000 - now;
            return conn.sendMessage(m.chat.id, `⏳ Tunggu dulu ya...\nGunakan lagi setelah: ${time(cooldown)}`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        user.money = 999999999;
        user.limit = 999999999;
        user.exp = 999999999;
        user.cheatTime = now;
        
        await saveDatabase(db);

        conn.sendMessage(m.chat.id, `   [ *P R E M I U M* 👑 ]\n\n*Selamat Kamu Mendapatkan:*\n*Koin:* 999999999\n*Limit:* 999999999\n*Exp:* 999999999`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in cheat plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.command = ['cheat'];
handler.cooldown = 1;
handler.premium = true;

export default handler;