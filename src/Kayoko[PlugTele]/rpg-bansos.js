import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Waktu cooldown dalam milidetik (50 menit)
const cooldownMs = 50 * 60 * 1000;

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

// Fungsi untuk menyimpan database
async function saveDatabase(db) {
    await fs.writeFile(DATABASE_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

function formatTime(ms) {
    let minutes = Math.floor(ms / 60000);
    let seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes} menit ${seconds} detik`;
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
        if (typeof user.lastbansos === 'undefined') user.lastbansos = 0;
        
        const now = new Date().getTime();
        const remainingTime = cooldownMs - (now - user.lastbansos);
        
        const kb = 'https://telegra.ph/file/afcf9a7f4e713591080b5.jpg';
        const mb = 'https://telegra.ph/file/d31fcc46b09ce7bf236a7.jpg';

        if (remainingTime > 0) {
            const timers = formatTime(remainingTime);
            return conn.sendMessage(m.chat.id, `*Sudah Melakukan Korupsi!* 💰\nHarus menunggu selama agar bisa korupsi bansos kembali\n▸ 🕓 ${timers}`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        const Aku = Math.floor(Math.random() * 101);
        const Kamu = Math.floor(Math.random() * 81);
        
        user.lastbansos = now;
        
        if (Aku > Kamu) {
            const penalty = 3000000;
            if (user.money < penalty) {
                user.money = 0;
            } else {
                user.money -= penalty;
            }
            await saveDatabase(db);
            conn.sendPhoto(m.chat.id, kb, {
                caption: `*Kamu Tertangkap!* Korupsi dana bansos 🕴️💰, Denda *${penalty.toLocaleString('id-ID')}* rupiah 💵`,
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        } else if (Aku < Kamu) {
            const reward = 3000000;
            user.money += reward;
            await saveDatabase(db);
            conn.sendPhoto(m.chat.id, mb, {
                caption: `*Berhasil Korupsi!* Dana bansos 🕴️💰, Dapatkan *${reward.toLocaleString('id-ID')}* rupiah 💵`,
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        } else {
            conn.sendMessage(m.chat.id, `*Maaf!* Kamu tidak berhasil melakukan korupsi bansos dan kamu tidak akan masuk penjara karena kamu *melarikan diri* 🏃`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
            await saveDatabase(db);
        }
    } catch (e) {
        console.error("Error in bansos plugin:", e);
        conn.sendMessage(m.chat.id, 'Terjadi kesalahan saat memproses perintah.', {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['bansos'];
handler.tags = ['rpg'];
handler.command = ['bansos', 'korupsi'];
handler.group = true;
handler.rpg = true;

export default handler;