import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');
const cooldownMs = 120000; // 2 menit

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
    let h = Math.floor(ms / 3600000);
    let m = Math.floor(ms / 60000) % 60;
    let s = Math.floor(ms / 1000) % 60;
    return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':');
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
        if (typeof user.lastmisi === 'undefined') user.lastmisi = 0;
        if (typeof user.ojekk === 'undefined') user.ojekk = 0;
        
        const now = new Date().getTime();
        const remainingTime = cooldownMs - (now - user.lastmisi);

        if (remainingTime > 0) {
            const timers = clockString(remainingTime);
            return conn.sendMessage(m.chat.id, `*Kakak sudah lelah, silahkan menunggu selama ${timers}, untuk sex kembali*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        const randomMoney = Math.floor(Math.random() * 3000000);
        const randomExp = Math.floor(Math.random() * 3000);
        const name = m.from.first_name || 'Pengguna';
        
        const story = `Kamu mencari pelanggan🔍..\n\n`
                      + `Kamu Mendapatkan Pelanggan Dan Pergi Ke Hotel 🏨\n\n`
                      + `Kamu Mulai Melakukan Sex Dengannya \n\n`
                      + `shhh ahhh fasterhhh baby mmaahh😋\n\n`
                      + `Enak banget sayangggg 🥵🥺\n\n`
                      + `aahhh dikit lagi keluar\nCrott💦💦💦`;

        user.money += randomMoney;
        user.exp += randomExp;
        user.ojekk += 1;
        user.lastmisi = now;
        
        await saveDatabase(db);
        
        const hsl = `
*—[ Hasil Open-BO* ${name} ]—*
➕ 💹 Uang = [ ${randomMoney.toLocaleString('id-ID')} ]
➕ ✨ Exp = [ ${randomExp.toLocaleString('id-ID')} ]
➕ 😍 Order Selesai = +1
➕ 📥 Total Order Sebelumnya = ${user.ojekk - 1}
`;

        conn.sendMessage(m.chat.id, `${story}\n\n${hsl}`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in BO plugin:", e);
        conn.sendMessage(m.chat.id, 'Terjadi kesalahan saat memproses perintah.', {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['BO'];
handler.tags = ['rpg'];
handler.command = ['BO'];
handler.level = 20;
handler.register = true;
handler.group = true;
handler.rpg = true;
handler.premium = true;
handler.energy = 40;

export default handler;