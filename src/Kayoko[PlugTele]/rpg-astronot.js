import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Konstanta
const cooldownTime = 25 * 60 * 1000; // 25 menit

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

// Fungsi untuk mendapatkan integer acak
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Fungsi untuk menghitung hadiah eksplorasi
function calculateReward(user, userId, crashed) {
    let planets = [
        'Mars', 'Bulan', 'Neptunus', 'Jupiter', 'Saturnus', 'Venus', 'Merkurius', 'Uranus', 'Pluto', 'Europa', 'Titan',
        'Ganymede', 'Callisto', 'Io', 'Rhea', 'Enceladus', 'Mimas', 'Dione', 'Iapetus', 'Oberon', 'Miranda', 'Triton',
        'Proteus', 'Nereid', 'Charon', 'Makemake', 'Haumea', 'Eris', 'Sedna', 'Ceres', 'Vesta', 'Pallas', 'Hygeia'
    ];
    let exploredPlanets = planets.sort(() => 0.5 - Math.random()).slice(0, 3);

    let randomMoney = randomInt(100000, 2000000);
    let randomExp = randomInt(1000, 100000);
    let randomPotion = randomInt(5, 15);
    let randomCoal = randomInt(10, 300);
    let randomIron = randomInt(10, 150);
    let randomAerozine = randomInt(1, 20);
    
    let resultText = '';

    if (crashed) {
        randomMoney = 100000;
        randomPotion = 1;
        randomCoal = 1; 
        randomIron = 1;
        resultText = '💥 Kamu menabrak benda luar angkasa! Hadiahmu dikurangi sebagai penalti.\n\n';
    }

    user.money = (user.money || 0) + randomMoney;
    user.exp = (user.exp || 0) + randomExp;
    user.potion = (user.potion || 0) + randomPotion;
    user.coal = (user.coal || 0) + randomCoal;
    user.iron = (user.iron || 0) + randomIron;
    user.aerozine = (user.aerozine || 0) - randomAerozine;

    resultText += `🚀 Kamu telah menjelajahi luar angkasa:
\n🌎 Planet yang dieksplorasi:\n- ${exploredPlanets.join('\n- ')}\n
🛍 *Hasil eksplorasi*:
- Money:   Rp.${randomMoney.toLocaleString('id-ID')}
- Exp:   ${randomExp.toLocaleString('id-ID')}
- Potion:   ${randomPotion}
- Coal:   ${randomCoal}
- Iron:   ${randomIron}\n
⛽ Aerozine yang digunakan:   ${randomAerozine}
    `;

    return resultText;
}

const handler = async ({ conn, m, usedPrefix }) => {
    try {
        const userId = m.from.id.toString();
        const db = await loadDatabase();

        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah *${usedPrefix}daftar nama.umur*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        let user = db[userId];
        const currentTime = Date.now();

        if (user.lastAstronot && (currentTime - user.lastAstronot) < cooldownTime) {
            let remaining = Math.floor((cooldownTime - (currentTime - user.lastAstronot)) / 60000);
            return conn.sendMessage(m.chat.id, `⏳ Tunggu *${remaining} menit* sebelum perjalanan berikutnya.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        if ((user.aerozine || 0) < 20) {
            return conn.sendMessage(m.chat.id, `⛽ Kamu butuh minimal 20 Aerozine untuk memulai perjalanan.\n🛒 Beli terlebih dahulu dengan cara */foodbuy aerozine 20*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        conn.sendMessage(m.chat.id, '🚀 Perjalanan kamu dimulai!', { reply_to_message_id: m.message_id });

        const chance = Math.random();
        const isCrashed = chance <= 0.45;
        
        // Memastikan properti ada sebelum digunakan
        if (typeof user.money === 'undefined') user.money = 0;
        if (typeof user.exp === 'undefined') user.exp = 0;
        if (typeof user.potion === 'undefined') user.potion = 0;
        if (typeof user.coal === 'undefined') user.coal = 0;
        if (typeof user.iron === 'undefined') user.iron = 0;
        if (typeof user.aerozine === 'undefined') user.aerozine = 0;

        const resultMessage = calculateReward(user, userId, isCrashed);

        user.lastAstronot = currentTime;
        await saveDatabase(db);
        
        // Mengirim pesan hasil eksplorasi
        conn.sendMessage(m.chat.id, resultMessage, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (error) {
        console.error(`Error in .astronot command: ${error}`);
        conn.sendMessage(m.chat.id, '❌ Terjadi kesalahan saat memproses perintah. Silakan coba lagi.', {
            reply_to_message_id: m.message_id
        });
    }
}

handler.help = ['astronot'];
handler.tags = ['rpg'];
handler.command = ['astronot'];
handler.limit = 5;
handler.register = true;
handler.group = true;
handler.rpg = true;

export default handler;