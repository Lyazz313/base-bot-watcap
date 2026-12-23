import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');
const cooldownMs = 30 * 60 * 1000; // 30 menit

const orders = [
    'nasi goreng', 'ayam bakar', 'mie goreng', 'nasi uduk',
    'sate', 'bakso', 'soto', 'gado-gado', 'rendang', 'burger', 'pizza', 'sosis bakar', 'nasi padang', 'bakso bakar', 'martabak', 'ikan goreng', 'ikan bakar', 'rawon', 'sushi', 'ramen', 'es teh', 'kopi susu', 'kopi hitam', 'teh manis', 'es jeruk', 'es campur', 'coca cola'
];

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

function getRandomReward(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function msToTime(duration) {
    let seconds = Math.floor((duration / 1000) % 60);
    let minutes = Math.floor((duration / (1000 * 60)) % 60);
    let hours = Math.floor((duration / (1000 * 60 * 60)) % 24);

    let parts = [];
    if (hours > 0) parts.push(`${hours} jam`);
    if (minutes > 0) parts.push(`${minutes} menit`);
    if (seconds > 0) parts.push(`${seconds} detik`);
    return parts.join(', ');
}

let handler = async ({ conn, m }) => {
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

        const initialProps = {
            lastWarteg: 0, money: 0, exp: 0, common: 0, uncommon: 0
        };
        Object.keys(initialProps).forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = initialProps[prop];
        });
        await saveDatabase(db);
        
        if (now - user.lastWarteg < cooldownMs) {
            const remainingTime = cooldownMs - (now - user.lastWarteg);
            return conn.sendMessage(m.chat.id, `Kamu sudah melayani pelanggan seharian, istirahatlah sejenak.\nSisa waktu: *${msToTime(remainingTime)}*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        const servedCustomers = getRandomReward(3, 5); // Simulasikan 3-5 pelanggan
        const isSuccessful = Math.random() < 0.8; // 80% kemungkinan sukses
        let moneyReward = 0;
        let expReward = 0;
        let commonReward = 0;
        let uncommonReward = 0;
        
        if (isSuccessful) {
            for (let i = 0; i < servedCustomers; i++) {
                moneyReward += getRandomReward(100000, 2100000);
                expReward += getRandomReward(100000, 500000);
                commonReward += getRandomReward(1, 5);
                uncommonReward += getRandomReward(1, 3);
            }
        } else {
            moneyReward = getRandomReward(-2100000, -100000); // Penalty
        }
        
        user.money += moneyReward;
        user.exp += expReward;
        user.common += commonReward;
        user.uncommon += uncommonReward;
        user.lastWarteg = now;
        await saveDatabase(db);
        
        const userName = m.from.first_name || 'Pengguna';
        let message = `
*「 HASIL KERJA DI WARTEG 」*
🧑🏻‍🍳 *Player*: ${userName}
📜 *Jumlah Pelanggan*: ${servedCustomers}
`
if (moneyReward >= 0) {
    message += `
✅ Kamu berhasil melayani semua pelanggan!

💰 *Hadiah:*
Money: *Rp${moneyReward.toLocaleString('id-ID')}*
Exp: *${expReward.toLocaleString('id-ID')}*
Common Crate: *${commonReward}*
Uncommon Crate: *${uncommonReward}*
`
} else {
    message += `
❌ Kamu melakukan kesalahan fatal!
    
💸 *Denda:*
Money: *Rp${moneyReward.toLocaleString('id-ID')}*
`
}
message += `
--------------------------------
Warteg tutup. Kamu bisa buka lagi dalam 30 menit.
`;

        conn.sendMessage(m.chat.id, message, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in warteg plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['warteg'];
handler.tags = ['rpg'];
handler.command = ['warteg'];
handler.rpg = true;

export default handler;