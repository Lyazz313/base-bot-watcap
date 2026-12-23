import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Waktu cooldown dalam milidetik (20 menit)
const cooldownMs = 1200000;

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
        
        // Inisialisasi properti pengguna jika belum ada
        const initialProps = {
            stamina: 0, health: 100, damage: 0, lasthunt: 0, money: 0, exp: 0, tiketcoin: 0
        };
        Object.keys(initialProps).forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = initialProps[prop];
        });
        
        const pengirim = m.from.first_name || 'Pengguna';
        const now = new Date().getTime();
        const remainingTime = cooldownMs - (now - user.lasthunt);

        if (user.stamina <= 25) {
            return conn.sendMessage(m.chat.id, '😓 Stamina Anda tidak cukup. Anda perlu memulihkan stamina Anda terlebih dahulu.\nContoh: */eat ayamgoreng*', {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        if (remainingTime > 0) { 
            const timers = clockString(remainingTime);
            return conn.sendMessage(m.chat.id, `Tunggu ${timers} untuk bermain hunter lagi`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        const monsters = [
          { area: 1, name: "Goblin" }, { area: 1, name: "Slime" }, { area: 1, name: "Wolf" },
          { area: 2, name: "Nymph" }, { area: 2, name: "Skeleton" }, { area: 2, name: "Wolf" },
          { area: 3, name: "Baby Demon" }, { area: 3, name: "Ghost" }, { area: 3, name: "Zombie" },
          { area: 4, name: "Imp" }, { area: 4, name: "Witch" }, { area: 4, name: "Zombie" },
          { area: 5, name: "Ghoul" }, { area: 5, name: "Giant Scorpion" }, { area: 5, name: "Unicorn" },
          { area: 6, name: "Baby Robot" }, { area: 6, name: "Sorcerer" }, { area: 6, name: "Unicorn" },
          { area: 7, name: "Cecaelia" }, { area: 7, name: "Giant Piranha" }, { area: 7, name: "Mermaid" },
          { area: 8, name: "Giant Crocodile" }, { area: 8, name: "Nereid" }, { area: 8, name: "Mermaid" },
          { area: 9, name: "Demon" }, { area: 9, name: "Harpy" }, { area: 9, name: "Killer Robot" },
          { area: 10, name: "Dullahan" }, { area: 10, name: "Manticore" }, { area: 10, name: "Killer Robot" },
          { area: 11, name: "Baby Dragon" }, { area: 11, name: "Young Dragon" }, { area: 11, name: "Scaled Baby Dragon" },
          { area: 12, name: "Kid Dragon" }, { area: 12, name: "Not so young Dragon" }, { area: 12, name: "Scaled Kid Dragon" },
          { area: 13, name: "Definitely not so young Dragon" }, { area: 13, name: "Teen Dragon" }, { area: 13, name: "Scaled Teen Dragon" },
        ];
        
        let area_monsters = monsters[Math.floor(Math.random() * monsters.length)];
        let monster = area_monsters.name;
        let monsterName = monster.toUpperCase();
        
        let coins = parseInt(Math.floor(Math.random() * 735758));
        let exp = parseInt(Math.floor(Math.random() * 10000));
        let healing = Math.floor(Math.random() * 100);
        let damage = Math.floor(Math.random() * 150);
        let staminaLost = Math.floor(Math.random() * 100);

        user.health -= healing;
        user.stamina -= staminaLost;
        user.damage += damage;
        user.lasthunt = now;

        if (user.health < 0) {
            let msg = `*${pengirim}* Anda Mati Di Bunuh Oleh ${monsterName}`;
            user.health = 100;
            await saveDatabase(db);
            return conn.sendMessage(m.chat.id, msg, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
        }

        user.money += coins;
        user.exp += exp;
        user.tiketcoin += 1;
        await saveDatabase(db);

        let pesan = `Berhasil Menemukan *${monsterName}*\n*${pengirim}* Kamu Sudah Membunuhnya
Mendapatkan:
*💰 = [ ${coins.toLocaleString('id-ID')} ] Money*
*⭐ = [ ${exp.toLocaleString('id-ID')} ] XP*
\n*🔥 = [ ${damage} ] Damage*
*🩸 = [ -${healing} ] Health* (Tersisa ${user.health} Health)
*🌀 = [ -${staminaLost} ] Stamina* (Tersisa ${user.stamina} Stamina)
\n+1 Tiketcoin`;

        await conn.sendMessage(m.chat.id, pesan, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });

    } catch (e) {
        console.error("Error in hunter plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['hunter'];
handler.tags = ['rpg'];
handler.command = ['hunter', 'hunt'];
handler.rpg = true;

export default handler;