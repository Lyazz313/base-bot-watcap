import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Waktu cooldown dalam milidetik (10 menit untuk semua resep)
const cooldownMs = 600000;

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

function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
}

function clockString(ms) {
    let m = isNaN(ms) ? '--' : Math.floor(ms / 60000) % 60;
    let s = isNaN(ms) ? '--' : Math.floor(ms / 1000) % 60;
    return `${m} menit ${s} detik`;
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
        
        // Inisialisasi semua properti yang dibutuhkan
        const initialProps = {
            apel: 0, anggur: 0, mangga: 0, pisang: 0, jeruk: 0,
            iron: 0, wood: 0, string: 0, sword: 0,
            emas: 0, lastramuanclaim: 0, lastpotionclaim: 0, laststringclaim: 0,
            lastswordclaim: 0, lastweaponclaim: 0, lastsironclaim: 0,
            ramuan: 0, potion: 0, weapon: 0,
            sworddurability: 0,
            money: 0,
        };
        Object.keys(initialProps).forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = initialProps[prop];
        });
        await saveDatabase(db);
        
        const type = (args[0] || '').toLowerCase();
        
        const menu = `*List Racikan*\n• Ramuan\n• Potion\n• String\n• Iron\n• Sword\n• Weapon\n• Pancingan\n\nContoh: */${command} ramuan*`;
        
        if (!type) {
            return conn.sendMessage(m.chat.id, menu, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        const now = new Date().getTime();
        let lastClaim, recipe, result;

        switch (type) {
            case 'ramuan':
                lastClaim = user.lastramuanclaim;
                recipe = { apel: 500, anggur: 500, mangga: 500, pisang: 500, jeruk: 500 };
                if (now - lastClaim < cooldownMs) {
                    return conn.sendMessage(m.chat.id, `Kamu sudah meracik ramuan. Tunggu *${clockString(cooldownMs - (now - lastClaim))}* lagi.`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                if (user.apel < recipe.apel || user.anggur < recipe.anggur || user.mangga < recipe.mangga || user.pisang < recipe.pisang || user.jeruk < recipe.jeruk) {
                    return conn.sendMessage(m.chat.id, `Pastikan kamu memiliki semua buah buahan (masing-masing 500) untuk bisa meracik ramuan.`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                user.apel -= recipe.apel; user.anggur -= recipe.anggur; user.mangga -= recipe.mangga; user.pisang -= recipe.pisang; user.jeruk -= recipe.jeruk;
                user.ramuan += pickRandom([1, 2, 3, 4, 5]);
                user.lastramuanclaim = now;
                result = `Berhasil Meracik Ramuan!\n\nSelamat Kamu Mendapatkan *${user.ramuan}* Ramuan`;
                break;
                
            case 'potion':
                lastClaim = user.lastpotionclaim;
                recipe = { apel: 500, anggur: 500, mangga: 500, pisang: 500, jeruk: 500 };
                if (now - lastClaim < cooldownMs) {
                    return conn.sendMessage(m.chat.id, `Kamu sudah meracik potion. Tunggu *${clockString(cooldownMs - (now - lastClaim))}* lagi.`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                if (user.apel < recipe.apel || user.anggur < recipe.anggur || user.mangga < recipe.mangga || user.pisang < recipe.pisang || user.jeruk < recipe.jeruk) {
                    return conn.sendMessage(m.chat.id, `Pastikan kamu memiliki semua buah buahan (masing-masing 500) untuk bisa meracik potion.`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                user.apel -= recipe.apel; user.anggur -= recipe.anggur; user.mangga -= recipe.mangga; user.pisang -= recipe.pisang; user.jeruk -= recipe.jeruk;
                user.potion += pickRandom([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
                user.lastpotionclaim = now;
                result = `Berhasil Meracik Potion!\n\nSelamat Kamu Mendapatkan *${user.potion}* Potion`;
                break;

            case 'string':
                lastClaim = user.laststringclaim;
                recipe = { apel: 500, anggur: 500, mangga: 500, pisang: 500, jeruk: 500 };
                if (now - lastClaim < cooldownMs) {
                    return conn.sendMessage(m.chat.id, `Kamu sudah meracik string. Tunggu *${clockString(cooldownMs - (now - lastClaim))}* lagi.`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                if (user.apel < recipe.apel || user.anggur < recipe.anggur || user.mangga < recipe.mangga || user.pisang < recipe.pisang || user.jeruk < recipe.jeruk) {
                    return conn.sendMessage(m.chat.id, `Pastikan kamu memiliki semua buah buahan (masing-masing 500) untuk bisa meracik string.`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                user.apel -= recipe.apel; user.anggur -= recipe.anggur; user.mangga -= recipe.mangga; user.pisang -= recipe.pisang; user.jeruk -= recipe.jeruk;
                user.string += pickRandom([1, 2, 3, 4]);
                user.laststringclaim = now;
                result = `Berhasil Meracik String!\n\nSelamat Kamu Mendapatkan *${user.string}* String`;
                break;

            case 'iron':
                lastClaim = user.lastsironclaim;
                recipe = { emas: 5, string: 5 };
                if (now - lastClaim < cooldownMs) {
                    return conn.sendMessage(m.chat.id, `Kamu sudah meracik iron. Tunggu *${clockString(cooldownMs - (now - lastClaim))}* lagi.`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                if (user.emas < recipe.emas || user.string < recipe.string) {
                    return conn.sendMessage(m.chat.id, `Pastikan kamu memiliki Emas (*5*) dan String (*5*) untuk bisa meracik iron.`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                user.emas -= recipe.emas; user.string -= recipe.string;
                user.iron += pickRandom([1, 2]);
                user.lastsironclaim = now;
                result = `Berhasil Meracik Iron!\n\nSelamat Kamu Mendapatkan *${user.iron}* Iron`;
                break;

            case 'sword':
                lastClaim = user.lastswordclaim;
                recipe = { iron: 5, wood: 500, string: 10 };
                if (now - lastClaim < cooldownMs) {
                    return conn.sendMessage(m.chat.id, `Kamu sudah meracik sword. Tunggu *${clockString(cooldownMs - (now - lastClaim))}* lagi.`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                if (user.iron < recipe.iron || user.wood < recipe.wood || user.string < recipe.string) {
                    return conn.sendMessage(m.chat.id, `Pastikan kamu memiliki Iron (*5*), Wood (*500*) dan String (*10*) untuk bisa meracik sword.`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                user.iron -= recipe.iron; user.wood -= recipe.wood; user.string -= recipe.string;
                user.sword += pickRandom([1, 2]);
                user.lastswordclaim = now;
                result = `Berhasil Meracik Sword!\n\nSelamat Kamu Mendapatkan *${user.sword}* Sword`;
                break;

            case 'weapon':
                lastClaim = user.lastweaponclaim;
                recipe = { iron: 10, wood: 1000, string: 10, sword: 10 };
                if (now - lastClaim < cooldownMs) {
                    return conn.sendMessage(m.chat.id, `Kamu sudah meracik weapon. Tunggu *${clockString(cooldownMs - (now - lastClaim))}* lagi.`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                if (user.iron < recipe.iron || user.wood < recipe.wood || user.string < recipe.string || user.sword < recipe.sword) {
                    return conn.sendMessage(m.chat.id, `Pastikan kamu memiliki Iron (*10*), Wood (*1000*), String (*10*), dan Sword (*10*) untuk bisa meracik weapon.`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                user.iron -= recipe.iron; user.wood -= recipe.wood; user.string -= recipe.string; user.sword -= recipe.sword;
                user.weapon += 1;
                user.lastweaponclaim = now;
                result = `Berhasil Meracik Weapon!\n\nSelamat Kamu Mendapatkan *1* Weapon`;
                break;
            
            case 'pancingan':
                lastClaim = user.lastsmancingclaim;
                recipe = { wood: 500, string: 5, rock: 10 };
                if (now - lastClaim < cooldownMs) {
                    return conn.sendMessage(m.chat.id, `Kamu sudah meracik pancingan. Tunggu *${clockString(cooldownMs - (now - lastClaim))}* lagi.`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                if (user.pancingan >= 5) {
                    return conn.sendMessage(m.chat.id, `Pancingan kamu sudah Level Max`, { reply_to_message_id: m.message_id });
                }
                if (user.wood < recipe.wood || user.string < recipe.string || user.rock < recipe.rock) {
                    return conn.sendMessage(m.chat.id, `Pastikan kamu memiliki Wood (*500*), String (*5*), dan Rock (*10*) untuk bisa meracik pancingan.`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                user.wood -= recipe.wood; user.string -= recipe.string; user.rock -= recipe.rock;
                user.pancingandurability += 150;
                user.lastsmancingclaim = now;
                if (user.pancingan === 0) {
                    user.pancingan = 1;
                    result = `Berhasil Meracik Pancingan!\n\nSelamat Kamu Mendapatkan *1* Pancingan`;
                } else {
                    user.pancingan += 1;
                    result = `Pancingan kamu berhasil naik level!\n\nSekarang pancingan kamu Level *${user.pancingan}*`;
                }
                break;

            default:
                return conn.sendMessage(m.chat.id, menu, {
                    reply_to_message_id: m.message_id,
                    parse_mode: 'Markdown'
                });
        }
        
        await saveDatabase(db);
        conn.sendMessage(m.chat.id, result, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in meracik plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['meracik'];
handler.tags = ['rpg'];
handler.command = ['meracik', 'racik'];
handler.rpg = true;

export default handler;