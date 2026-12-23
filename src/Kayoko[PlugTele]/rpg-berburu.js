import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Waktu cooldown dalam milidetik (50 menit)
const cooldownMs = 50 * 60 * 1000;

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
    let m = isNaN(ms) ? '--' : Math.floor(ms / 60000) % 60;
    let s = isNaN(ms) ? '--' : Math.floor(ms / 1000) % 60;
    return `*${m}* Menit *${s}* Detik`;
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

        // --- Perbaikan: Inisialisasi semua properti hewan dan damage ---
        const animalProps = ['pistol', 'peluru', 'lastberburu', 'banteng', 'harimau', 'gajah', 'kambing', 'panda', 'buaya', 'kerbau', 'sapi', 'monyet', 'babihutan', 'babi', 'ayam', 'damage'];
        animalProps.forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = 0;
        });

        if (user.pistol < 1) return conn.sendMessage(m.chat.id, `Kamu Harus Memiliki Pistol, Beli Pistol Dulu Sana!`, { reply_to_message_id: m.message_id });
        if (user.peluru < 50) return conn.sendMessage(m.chat.id, `Peluru Kamu harus 50!`, { reply_to_message_id: m.message_id });
        
        const now = new Date().getTime();
        const remainingTime = cooldownMs - (now - user.lastberburu);

        if (remainingTime > 0) {
            const timers = clockString(remainingTime);
            return conn.sendMessage(m.chat.id, `\nKayaknya kamu udah kelelahan nih.\nIstirahat dulu ya, biar bisa berburu lagi dalam ${timers}.\nJangan sampe sakit ya, jagoanku!`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        const random = () => Math.floor(Math.random() * 51);
        const randomDamage = () => Math.floor(Math.random() * 260);
        const ammoSpent = Math.floor(Math.random() * 11);
        
        user.lastberburu = now;
        
        const rbrb = {};
        rbrb.banteng = random();
        rbrb.harimau = random();
        rbrb.gajah = random();
        rbrb.kambing = random();
        rbrb.panda = random();
        rbrb.buaya = random();
        rbrb.kerbau = random();
        rbrb.sapi = random();
        rbrb.monyet = random();
        rbrb.babihutan = random();
        rbrb.babi = random();
        rbrb.ayam = random();
        rbrb.damage = randomDamage();

        user.banteng += rbrb.banteng;
        user.harimau += rbrb.harimau;
        user.gajah += rbrb.gajah;
        user.kambing += rbrb.kambing;
        user.panda += rbrb.panda;
        user.buaya += rbrb.buaya;
        user.kerbau += rbrb.kerbau;
        user.sapi += rbrb.sapi;
        user.monyet += rbrb.monyet;
        user.babihutan += rbrb.babihutan;
        user.babi += rbrb.babi;
        user.ayam += rbrb.ayam;
        user.damage += rbrb.damage;
        user.peluru -= ammoSpent;

        await saveDatabase(db);
        
        const userName = conn.getName(m.sender);

        const caption = `
*《 Hasil Berburu ${userName} 》*
	
- 🐂 = [ ${rbrb.banteng} ]        - 🐐 = [ ${rbrb.kambing} ]
- 🐃 = [ ${rbrb.kerbau} ]        - 🐗 = [ ${rbrb.babihutan} ]
- 🐅 = [ ${rbrb.harimau} ]        - 🐼 = [ ${rbrb.panda} ]
- 🐮 = [ ${rbrb.sapi} ]        - 🐖 = [ ${rbrb.babi} ]
- 🐘 = [ ${rbrb.gajah} ]        - 🐊 = [ ${rbrb.buaya} ]
- 🐒 = [ ${rbrb.monyet} ]        - 🐓 = [ ${rbrb.ayam} ]

Ketik: */kandang* Untuk Menampilkan Hasilnya
Peluru  🪡 - ${ammoSpent}
Damage  💥 ${rbrb.damage}
`.trim();
        
        await conn.sendMessage(m.chat.id, `Lagi asik berburu...`, { reply_to_message_id: m.message_id });
        setTimeout(() => conn.sendMessage(m.chat.id, `${userName} Dapet nih..`, { reply_to_message_id: m.message_id }), 1000);
        setTimeout(() => conn.sendMessage(m.chat.id, `Nah ini dia, hasil buruanmu!`, { reply_to_message_id: m.message_id }), 2000);
        setTimeout(() => conn.sendMessage(m.chat.id, caption, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' }), 3000);

    } catch (e) {
        console.error("Error in berburu plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['berburu'];
handler.tags = ['rpg'];
handler.command = ['berburu'];
handler.group = true;
handler.rpg = true;

export default handler;