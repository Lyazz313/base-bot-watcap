import fs from 'fs/promises';
import path from 'path';
import moment from 'moment-timezone';

const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');
const cooldownMs = 15 * 60 * 1000;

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

const activities = {
    'lari': ['lari pagi', 20, 10],
    'olahraga': ['olahraga', 25, 15],
    'jalan': ['jalan-jalan', 10, 5],
    'sekolah': ['sekolah', 15, 8],
    'pt': ['kerja di pt', 30, 20],
    'pln': ['kerja pln', 28, 18],
    'kuliah': ['kuliah', 20, 10],
    'bola': ['main bola', 25, 15],
    'futsal': ['main futsal', 28, 20],
    'balap': ['balap liar', 35, 25],
    'nonton': ['menonton bola', 5, 3],
    'jaga': ['jaga ade dirumah', 12, 5],
    'omelan': ['denger Omelan ibu', 8, 4],
    'jemur': ['berjemur', 10, 5],
    'pantai': ['kepantai', 15, 7],
    'liburan': ['liburan', 20, 10],
    'pacaran': ['pacaran', 30, 15]
};

const handler = async ({ conn, m, text, command }) => {
    try {
        const userId = m.from.id.toString();
        const db = await loadDatabase();

        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah */daftar nama.umur*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        const user = db[userId];
        const args = (text || '').split(' ');
        const act = (args[0] || '').toLowerCase();

        const initialProps = {
            stamina: 100, dehidrasi: 0, lastAktifitas: 0, money: 0, exp: 0
        };
        Object.keys(initialProps).forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = initialProps[prop];
        });

        if (!(act in activities)) {
            let list = Object.values(activities).map(([label]) => `⬡ ${label}`).join('\n');
            return conn.sendMessage(m.chat.id, `🔰 *Aktifitas RPG*\n\nGunakan: */aktifitas [nama]*\nContoh: */aktifitas lari*\n\n${list}`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        const last = user.lastAktifitas || 0;
        const now = new Date().getTime();
        
        if (now - last < cooldownMs) {
            const remaining = (cooldownMs - (now - last));
            const remainingMinutes = Math.floor(remaining / (60 * 1000));
            const remainingSeconds = Math.floor((remaining % (60 * 1000)) / 1000);
            const formattedTime = `${remainingMinutes} menit ${remainingSeconds} detik`;
            
            return conn.sendMessage(m.chat.id, `⏳ Kamu baru saja melakukan aktivitas!\nTunggu *${formattedTime}* lagi.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        const [label, staminaCost, dehydrationCost] = activities[act];

        if (user.stamina < staminaCost) {
            return conn.sendMessage(m.chat.id, `⚠️ Stamina kamu tidak cukup untuk *${label}*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        if (user.dehidrasi > 90) {
            return conn.sendMessage(m.chat.id, `⚠️ Dehidrasi kamu terlalu tinggi. Minum air dulu!`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        user.stamina -= staminaCost;
        user.dehidrasi += dehydrationCost;
        user.lastAktifitas = now;
        
        let moneyReward = Math.floor(Math.random() * 4900000) + 100000;
        let expReward = Math.floor(Math.random() * 1400) + 100;

        user.money += moneyReward;
        user.exp += expReward;
        
        await saveDatabase(db);
        
        conn.sendMessage(m.chat.id, `🎯 Kamu melakukan *${label}*\n- 🔋 -${staminaCost} Stamina\n- 💧 +${dehydrationCost} Dehidrasi\n\n🎁 *Hadiah:*\n- 💵 Rp${moneyReward.toLocaleString('id-ID')}\n- ✨ ${expReward} Exp`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error(`Error in aktifitas plugin: ${e}`);
        return conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['aktifitas'];
handler.tags = ['rpg'];
handler.command = ['aktifitas', 'aktivitas'];
handler.register = true;
handler.rpg = true;

export default handler;