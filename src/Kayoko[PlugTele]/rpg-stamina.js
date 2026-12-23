import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');
const staminaMax = 250;
const dehidrasiMax = 100;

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

let handler = async ({ conn, m, usedPrefix }) => {
    try {
        const userId = m.from.id.toString();
        const db = await loadDatabase();

        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah */daftar nama.umur*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        let user = db[userId];
        
        if (typeof user.stamina !== 'number' || isNaN(user.stamina)) user.stamina = staminaMax;
        if (typeof user.dehidrasi !== 'number' || isNaN(user.dehidrasi)) user.dehidrasi = 0;
        await saveDatabase(db);
        
        const staminaPercent = Math.floor((user.stamina / staminaMax) * 100);
        const dehidrasiPercent = Math.floor((user.dehidrasi / dehidrasiMax) * 100);

        let warning = '';
        if (user.stamina <= 0) warning += '⚠️ *Stamina habis!* Kamu tidak bisa melakukan aktivitas.\n';
        if (user.dehidrasi >= 100) warning += '⚠️ *Dehidrasi penuh!* Kamu harus minum sebelum beraktivitas.\n';
        
        const statusText = `
╭───〔 *STATUS RPG KAMU* 〕
│🩸 *Stamina:* ${user.stamina}/${staminaMax} (${staminaPercent}%)
│💧 *Dehidrasi:* ${user.dehidrasi}/${dehidrasiMax} (${dehidrasiPercent}%)
│
${warning.trim() || '✅ Kamu siap beraktivitas!'}
╰───────────────`.trim();

        conn.sendMessage(m.chat.id, statusText, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in stamina plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['stamina', 'dehidrasi'];
handler.tags = ['rpg'];
handler.command = ['stamina', 'dehidrasi'];
handler.rpg = true;

export default handler;