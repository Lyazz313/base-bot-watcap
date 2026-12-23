import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');
const cooldownMs = 600000; // 10 menit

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

let pickRandom = (list) => list[Math.floor(Math.random() * list.length)];

let capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);

let clockString = (ms) => {
    let seconds = Math.floor((ms / 1000) % 60);
    let minutes = Math.floor((ms / (1000 * 60)) % 60);
    return `${minutes} menit ${seconds} detik`;
};

let handler = async ({ conn, m, args, usedPrefix }) => {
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
        
        const petTypes = ['kucing', 'anjing', 'naga', 'kuda', 'rubah', 'serigala', 'phonix', 'kyubi', 'centaur', 'griffin'];
        const foodKeys = petTypes.map(type => `anak${type}`);
        const lastClaimKeys = petTypes.map(type => `${type}lastclaim`);
        const itemKeys = ['petfood', 'ramuan'];
        
        // Inisialisasi properti pengguna
        [...petTypes, ...foodKeys, ...lastClaimKeys, ...itemKeys].forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = 0;
        });
        await saveDatabase(db);
        
        const type = (args[0] || '').toLowerCase();
        const foodType = (args[1] || '').toLowerCase();

        if (!type || !foodType) {
            let info = `乂 List Pet:\n${petTypes.map(pet => `• ${capitalize(pet)}`).join('\n')}\n\n*➠ Contoh:* /feed kucing petfood`;
            return conn.sendMessage(m.chat.id, info, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        let emo = (type === 'rubah' ? '🦊' : type === 'kucing' ? '🐈' : type === 'anjing' ? '🐕' : type === 'kuda' ? '🐎' : type === 'naga' ? '🐉' : '');

        if (!petTypes.includes(type)) {
            return conn.sendMessage(m.chat.id, `Hewan peliharaan tidak valid. Pilih dari:\n${petTypes.map(pet => `• ${capitalize(pet)}`).join('\n')}`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        let pet = {
            level: user[type],
            lastClaim: user[`${type}lastclaim`],
            foodKey: `anak${type}`,
            levelKey: type
        };

        if (pet.level === 0) return conn.sendMessage(m.chat.id, 'Anda belum memiliki hewan peliharaan ini!', { reply_to_message_id: m.message_id });
        if (pet.level === 15) return conn.sendMessage(m.chat.id, 'Hewan kamu telah mencapai level maksimal', { reply_to_message_id: m.message_id });

        let timeDifference = (new Date() - pet.lastClaim);
        let timeRemaining = cooldownMs - timeDifference;
        let formattedTime = clockString(timeRemaining);

        if (timeDifference > cooldownMs) {
            let increment = 0;
            if (foodType === 'petfood') {
                increment = 20;
                if ((user.petfood || 0) <= 0) {
                    return conn.sendMessage(m.chat.id, `Kamu tidak memiliki petfood. Silakan beli di */shop buy petfood*`, {
                        reply_to_message_id: m.message_id,
                        parse_mode: 'Markdown'
                    });
                }
                user.petfood -= 1;
            } else if (foodType === 'ramuan') {
                increment = 40;
                if ((user.ramuan || 0) <= 0) {
                    return conn.sendMessage(m.chat.id, `Kamu tidak memiliki ramuan. Silahkan buat ramuan dulu`, {
                        reply_to_message_id: m.message_id,
                        parse_mode: 'Markdown'
                    });
                }
                user.ramuan -= 1;
            } else {
                return conn.sendMessage(m.chat.id, 'Tolong pilih jenis makanan yang valid: *petfood* atau *ramuan*', {
                    reply_to_message_id: m.message_id,
                    parse_mode: 'Markdown'
                });
            }

            user[pet.foodKey] += increment;
            user[`${pet.levelKey}lastclaim`] = new Date() * 1;
            conn.sendMessage(m.chat.id, `Mengasih makan *${type}*...\n*${emo} ${capitalize(type)}:* ${pickRandom(['ɴʏᴜᴍᴍᴍ~', 'ᴛʜᴀɴᴋs', 'ᴛʜᴀɴᴋʏᴏᴜ ^-^', '...', 'ᴛʜᴀɴᴋ ʏᴏᴜ~', 'ᴀʀɪɢᴀᴛᴏᴜ ^-^'])}`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });

            let requiredPoints = ((pet.level * 100) - 1);
            if (user[pet.foodKey] > requiredPoints) {
                user[pet.levelKey] += 1;
                user[pet.foodKey] -= requiredPoints;
                conn.sendMessage(m.chat.id, `*Selamat!* ${capitalize(type)} kamu naik level!`, {
                    reply_to_message_id: m.message_id,
                    parse_mode: 'Markdown'
                });
            }
            await saveDatabase(db);
            
        } else {
            conn.sendMessage(m.chat.id, `Hewan peliharaan Anda kenyang, coba beri makan lagi dalam\n➞ *${formattedTime}*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
    } catch (e) {
        console.error("Error in feed plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['feed'];
handler.tags = ['rpg'];
handler.command = ['feed', 'feeding'];
handler.rpg = true;

export default handler;