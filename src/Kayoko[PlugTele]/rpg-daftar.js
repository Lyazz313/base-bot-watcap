import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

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

async function saveDatabase(db) {
    await fs.writeFile(DATABASE_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

const handler = async ({ conn, m, args, usedPrefix }) => {
    const userId = m.from.id.toString();

    if (args.length === 0) {
        return conn.sendMessage(m.chat.id, `⚠️ Format salah. Gunakan: *${usedPrefix}daftar nama.umur*\nContoh: *${usedPrefix}daftar ubed.23*`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    }
    
    const [name, ageStr] = args[0].split('.');
    const age = parseInt(ageStr);

    if (!name || isNaN(age) || age < 5 || age > 100) {
        return conn.sendMessage(m.chat.id, `⚠️ Nama tidak boleh kosong dan umur harus angka antara 5-100.`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    }

    try {
        const db = await loadDatabase();

        if (db[userId] && db[userId].registered) { // Pengecekan yang lebih kuat
            return conn.sendMessage(m.chat.id, '❌ Kamu sudah terdaftar di sistem RPG!', {
                reply_to_message_id: m.message_id
            });
        }

        db[userId] = {
            name: name,
            age: age,
            money: 1000,
            bank: 0,
            balance: 1000,
            registered: true
        };

        await saveDatabase(db);

        conn.sendMessage(m.chat.id, `✅ Pendaftaran berhasil! Selamat datang, ${name}!`, {
            reply_to_message_id: m.message_id
        });

    } catch (e) {
        console.error("Error in daftar plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat mendaftar. Silakan coba lagi.`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['daftar <nama>.<umur>'];
handler.tags = ['rpg'];
handler.command = ['daftar'];
handler.rpg = true;

export default handler;