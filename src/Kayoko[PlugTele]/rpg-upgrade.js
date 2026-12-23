import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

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
        const type = (args[0] || '').toLowerCase();
        
        // Inisialisasi properti pengguna
        const initialProps = {
            wood: 0, rock: 0, string: 0, money: 0, iron: 0, fishingrod: 0, pickaxe: 0, sword: 0,
            fishingroddurability: 0, pickaxedurability: 0, sworddurability: 0
        };
        Object.keys(initialProps).forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = initialProps[prop];
        });
        await saveDatabase(db);

        const lmao1 = `Gunakan Format */${command} [type]*\ncontoh */${command} fishingrod*\n\n` +
                       `*📌List yang Bisa Di Upgrade*\n` +
                       `🎣FishingRod\n` +
                       `⛏️Pickaxe\n` +
                       `⚔️Sword`;

        switch (type) {
            case 'fishingrod':
                if (user.fishingrod === 0) {
                    return conn.sendMessage(m.chat.id, `Anda belum memiliki *🎣FishingRod*\nUntuk mendapatkannya ketik */craft pancingan*`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                if (user.fishingrod >= 9) return conn.sendMessage(m.chat.id, `*🎣FishingRod* kamu sudah level max`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                
                let _kayu = user.fishingrod * 25;
                let _string = user.fishingrod * 15;
                let _money = user.fishingrod * 10000;
                
                if (user.wood < _kayu || user.string < _string || user.money < _money) {
                    let missing = `Material kamu kurang!!\n`;
                    if (user.wood < _kayu) missing += `\n🪵Kayu Kamu Kurang *${_kayu - user.wood}*`;
                    if (user.string < _string) missing += `\n🧶String Kamu Kurang *${_string - user.string}*`;
                    if (user.money < _money) missing += `\n💰Uang Kamu Kurang *${_money - user.money}*`;
                    return conn.sendMessage(m.chat.id, missing, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                user.fishingrod += 1;
                user.wood -= _kayu;
                user.string -= _string;
                user.money -= _money;
                user.fishingroddurability = 0;
                user.fishingroddurability += user.fishingrod * 50;
                await saveDatabase(db);
                conn.sendMessage(m.chat.id, `Succes mengupgrade *🎣FishingRod* ke level ${user.fishingrod}`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                break;

            case 'pickaxe':
                if (user.pickaxe === 0) {
                    return conn.sendMessage(m.chat.id, `Anda belum memiliki *⛏️Pickaxe*\nUntuk memilikinya ketik */craft pickaxe*`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                if (user.pickaxe >= 9) return conn.sendMessage(m.chat.id, `*⛏️Pickaxe* kamu sudah level max!!`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                
                let __batu = user.pickaxe * 25;
                let __kayu = user.pickaxe * 15;
                let __money = user.pickaxe * 15000;
                
                if (user.rock < __batu || user.wood < __kayu || user.money < __money) {
                    let missing = `Material Anda Kurang!!\n`;
                    if (user.rock < __batu) missing += `\n🪨Batu kamu kurang *${__batu - user.rock}*`;
                    if (user.wood < __kayu) missing += `\n🪵Kayu kamu kurang *${__kayu - user.wood}*`;
                    if (user.money < __money) missing += `\n💰Uang kamu kurang *${__money - user.money}*`;
                    return conn.sendMessage(m.chat.id, missing, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                user.pickaxe += 1;
                user.wood -= __kayu;
                user.rock -= __batu;
                user.money -= __money;
                user.pickaxedurability = 0;
                user.pickaxedurability += user.pickaxe * 50;
                await saveDatabase(db);
                conn.sendMessage(m.chat.id, `Succes mengupgrade *⛏️Pickaxe* ke level ${user.pickaxe}`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                break;
                
            case 'sword':
                if (user.sword === 0) {
                    return conn.sendMessage(m.chat.id, `Anda belum memiliki *⚔️Sword*\nUntuk memilikinya ketik */craft sword*`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                if (user.sword >= 9) return conn.sendMessage(m.chat.id, `*⚔️Sword* kamu sudah level max!!`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                
                let _iron = user.sword * 25;
                let ___kayu = user.sword * 15;
                let ___money = user.sword * 10000;
                
                if (user.iron < _iron || user.wood < ___kayu || user.money < ___money) {
                    let missing = `Material Anda Kurang!!\n`;
                    if (user.iron < _iron) missing += `\n⛓️Iron kamu kurang *${_iron - user.iron}*`;
                    if (user.wood < ___kayu) missing += `\n🪵Kayu kamu kurang *${___kayu - user.wood}*`;
                    if (user.money < ___money) missing += `\n💰Uang kamu kurang *${___money - user.money}*`;
                    return conn.sendMessage(m.chat.id, missing, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                user.sword += 1;
                user.iron -= _iron;
                user.wood -= ___kayu;
                user.money -= ___money;
                user.sworddurability = 0;
                user.sworddurability += user.sword * 50;
                await saveDatabase(db);
                conn.sendMessage(m.chat.id, `Succes mengupgrade *⚔️Sword* ke level ${user.sword}`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                break;

            default:
                return conn.sendMessage(m.chat.id, lmao1, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
        }
    } catch (e) {
        console.error("Error in upgrade plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['upgrade'];
handler.tags = ['rpg'];
handler.command = ['upgrade', 'up'];
handler.rpg = true;

export default handler;