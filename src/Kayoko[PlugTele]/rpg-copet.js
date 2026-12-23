import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Waktu cooldown dalam milidetik (3 jam)
const cooldownMs = 10800000;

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

function clockString(ms) {
  let d = isNaN(ms) ? '--' : Math.floor(ms / 86400000);
  let h = isNaN(ms) ? '--' : Math.floor(ms / 3600000) % 24;
  let m = isNaN(ms) ? '--' : Math.floor(ms / 60000) % 60;
  let s = isNaN(ms) ? '--' : Math.floor(ms / 1000) % 60;
  let text = '';
  if (d > 0) text += `${d} Hari `;
  if (h > 0) text += `${h} Jam `;
  if (m > 0) text += `${m} Menit `;
  if (s > 0) text += `${s} Detik`;
  return text.trim() || '0 Detik';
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
        const now = new Date().getTime();
        
        // Inisialisasi properti pengguna
        if (typeof user.stamina === 'undefined') user.stamina = 100;
        if (typeof user.lastrob === 'undefined') user.lastrob = 0;
        if (typeof user.ojekk === 'undefined') user.ojekk = 0;
        if (typeof user.money === 'undefined') user.money = 0;
        if (typeof user.exp === 'undefined') user.exp = 0;
        
        if (user.stamina < 20) {
            return conn.sendMessage(m.chat.id, `Stamina anda tidak cukup untuk bekerja\nharap isi stamina anda dengan */eat*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        const remainingTime = cooldownMs - (now - user.lastrob);
        if (remainingTime > 0) {
            const timers = clockString(remainingTime);
            return conn.sendMessage(m.chat.id, `Kamu masih kelelahan untuk bekerja\nHarap tunggu *${timers}* lagi untuk mencopet`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        const ran1 = Math.floor(Math.random() * 10) * 1000;
        const ran2 = Math.floor(Math.random() * 10) * 10;
        
        user.money += ran1;
        user.exp += ran2;
        user.stamina -= 20;
        user.ojekk += 1;
        user.lastrob = now;
        
        await saveDatabase(db);

        const narration = `
🔍Mencari orang.....
🚶         🚕
✔️ Mengincar target....
🚶     🚶
➕ Memulai aksi....
🚶
➕ Merampok....
         🚕
         
         
         
🚶
➕ 💹Berhasil kabur....
`.trim();

        const hsl = `
*—[ Hasil copet ]—*
 ➕ 💹 Uang = [ ${ran1.toLocaleString('id-ID')} ]
 ➕ ✨ Exp = [ ${ran2.toLocaleString('id-ID')} ] 		 
 ➕ 📦 Copet Selesai = +1

Dan stamina anda berkurang -20
`.trim();

        await conn.sendMessage(m.chat.id, `${narration}\n\n${hsl}`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in copet plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah. Silakan coba lagi.`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['copet'];
handler.tags = ['rpg'];
handler.command = ['copet'];
handler.group = true;
handler.rpg = true;

export default handler;