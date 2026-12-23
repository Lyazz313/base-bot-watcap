import fs from 'fs/promises';
import path from 'path';

const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');
const cooldownMs = 10 * 60 * 1000; // 10 menit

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

let handler = async ({ conn, m, args, command }) => {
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
        const now = Date.now();

        // Inisialisasi properti pengguna
        const initialProps = {
            money: 0, exp: 0, rock: 0, gold: 0, berlian: 0, lastMining: 0, level: 1
        };
        Object.keys(initialProps).forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = initialProps[prop];
        });
        await saveDatabase(db);
        
        if (user.lastMining && now - user.lastMining < cooldownMs) {
            let sisaMs = cooldownMs - (now - user.lastMining);
            let mnt = Math.floor(sisaMs / 60000);
            let dtk = Math.floor((sisaMs % 60000) / 1000);
            return conn.sendMessage(m.chat.id, `⛏️ Kamu sudah menambang!\nTunggu *${mnt} menit ${dtk} detik* lagi.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        const type = (args[0] || '').toLowerCase();
        if (!['gunung', 'gua', 'sungai'].includes(type)) {
            return conn.sendMessage(m.chat.id, `Pilih jenis tambang:\n\n*/mining gunung*\n*/mining gua*\n*/mining sungai*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        await conn.sendMessage(m.chat.id, `⛏️ Menambang di *${type.toUpperCase()}*...`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
        await new Promise(r => setTimeout(r, 2000));

        let chance = Math.random();
        if (chance < 0.05) {
            user.lastMining = now;
            await saveDatabase(db);
            return conn.sendMessage(m.chat.id, `Sayang sekali, kamu tidak menemukan apapun saat menambang di *${type}*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        let lucky = chance > 0.90;
        let multiplier = 1 + (user.level || 1) * 0.05;

        let rock = Math.floor(Math.random() * 10 * multiplier);
        let gold = Math.floor(Math.random() * 5 * multiplier);
        let berlian = Math.floor(Math.random() * 3 * multiplier);

        switch (type) {
            case 'gunung':
                rock += Math.floor(Math.random() * 5 + 5);
                break;
            case 'gua':
                berlian += Math.floor(Math.random() * 2 + 2);
                break;
            case 'sungai':
                gold += Math.floor(Math.random() * 3 + 2);
                break;
        }

        if (lucky) {
            rock += 5;
            gold += 3;
            berlian += 2;
        }

        user.rock += rock;
        user.gold += gold;
        user.berlian += berlian;
        user.exp += 500;
        user.lastMining = now;
        await saveDatabase(db);

        let hasil = `*⛏️ MINING DI ${type.toUpperCase()} SELESAI!*\n\n`;
        hasil += `🪨 Rock: +${rock}\n`;
        hasil += `🥇 Gold: +${gold}\n`;
        hasil += `💎 Berlian: +${berlian}\n`;
        hasil += `⭐ EXP: +500\n`;

        if (lucky) hasil += `\n✨ *KAMU BERUNTUNG!* Bonus hasil tambang!`;

        await conn.sendMessage(m.chat.id, hasil, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in mining plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['mining <jenis>'];
handler.tags = ['rpg'];
handler.command = ['mining'];
handler.rpg = true;

export default handler;