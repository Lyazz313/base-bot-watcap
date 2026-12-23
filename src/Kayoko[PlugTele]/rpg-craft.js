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

let handler = async ({ conn, m, args }) => {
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
        
        const initialProps = {
            pickaxe: 0, sword: 0, pancingan: 0, armor: 0, atm: 0, wood: 0, rock: 0,
            iron: 0, string: 0, emerald: 0, diamond: 0, money: 0, pickaxedurability: 0,
            sworddurability: 0, armordurability: 0, peluru: 0
        };
        Object.keys(initialProps).forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = initialProps[prop];
        });
        await saveDatabase(db);

        const type = (args[0] || '').toLowerCase();
        
        const caption = `
▧ Pickaxe 
▧ Sword 
▧ Pancingan
▧ Armor
▧ Atm

*❏ Bahan Yang Di Butuhkan*
▧ Pickaxe 
〉 10 Wood
〉 5 Rock
〉 5 Iron
〉 20 String

▧ Sword 
〉 10 Wood
〉 15 Iron

▧ Pancingan 
〉 10 Wood
〉 2 Iron
〉 20 String

▧ Armor
〉 30 Iron
〉 1 Emerald
〉 5 Diamond

▧ Atm 
〉10K Money
〉3 Emerald
〉6 Diamond

Note:
Jika Ingin Craft Caranya
*Ketik /craft (barang yang mau di craft)*
Contoh:
*/craft sword*
Pastikan Kamu Memiliki Bahannya
`;
        
        switch (type) {
            case 'pickaxe':
                if (user.pickaxe > 0) return conn.sendMessage(m.chat.id, 'Kamu Sudah Memiliki Pickaxe', { reply_to_message_id: m.message_id });
                if (user.wood < 10 || user.rock < 5 || user.iron < 5 || user.string < 20) {
                    return conn.sendMessage(m.chat.id, 'Barang Tidak Cukup!\nUntuk Membuat Pickaxe. Kamu Memerlukan : \n10 Wood\n5 Iron\n20 String\n5 Rock', { reply_to_message_id: m.message_id });
                }
                user.wood -= 10;
                user.iron -= 5;
                user.rock -= 5;
                user.string -= 20;
                user.pickaxe += 1;
                user.pickaxedurability = 40;
                await saveDatabase(db);
                conn.sendMessage(m.chat.id, "Sukses membuat 1 Pickaxe", { reply_to_message_id: m.message_id });
                break;
            case 'sword':
                if (user.sword > 0) return conn.sendMessage(m.chat.id, 'Kamu Sudah Memiliki Sword', { reply_to_message_id: m.message_id });
                if (user.wood < 10 || user.iron < 15) {
                    return conn.sendMessage(m.chat.id, 'Barang Tidak Cukup!\nUntuk Membuat Sword. Kamu Memerlukan :\n10 Wood\n15 Iron', { reply_to_message_id: m.message_id });
                }
                user.wood -= 10;
                user.iron -= 15;
                user.sword += 1;
                user.sworddurability = 40;
                await saveDatabase(db);
                conn.sendMessage(m.chat.id, "Sukses Membuat 1 Sword", { reply_to_message_id: m.message_id });
                break;
            case 'pancingan':
                if (user.pancingan > 0) return conn.sendMessage(m.chat.id, 'Kamu Sudah Memiliki Pancingan', { reply_to_message_id: m.message_id });
                if (user.wood < 10 || user.iron < 2 || user.string < 20) {
                    return conn.sendMessage(m.chat.id, 'Barang Tidak Cukup!\nUntuk Membuat Pancingan. Kamu Memerlukan :\n10 Wood\n2 Iron\n20 String', { reply_to_message_id: m.message_id });
                }
                user.wood -= 10;
                user.iron -= 2;
                user.string -= 20;
                user.pancingan += 1;
                user.pancingandurability = 250;
                await saveDatabase(db);
                conn.sendMessage(m.chat.id, "Sukses Membuat 1 Pancingan", { reply_to_message_id: m.message_id });
                break;
            case 'armor':
                if (user.armor > 0) return conn.sendMessage(m.chat.id, 'Kamu Sudah Memiliki Armor', { reply_to_message_id: m.message_id });
                if (user.iron < 30 || user.emerald < 1 || user.diamond < 5) {
                    return conn.sendMessage(m.chat.id, 'Barang Tidak Cukup!\nUntuk Membuat Armor. Kamu Memerlukan :\n30 Iron \n1 Emerald\n5 Diamond', { reply_to_message_id: m.message_id });
                }
                user.emerald -= 1;
                user.iron -= 30;
                user.diamond -= 5;
                user.armor += 1;
                user.armordurability = 50;
                await saveDatabase(db);
                conn.sendMessage(m.chat.id, "Sukses Membuat 1 Armor", { reply_to_message_id: m.message_id });
                break;
            case 'atm':
                if (user.atm > 0) return conn.sendMessage(m.chat.id, 'Kamu Sudah Memiliki Atm', { reply_to_message_id: m.message_id });
                if (user.emerald < 3 || user.money < 10000 || user.diamond < 6) {
                    return conn.sendMessage(m.chat.id, 'Barang Tidak Cukup!\nUntuk Membuat Atm. Kamu Memerlukan :\n10K Money\n3 Emerald\n6 Diamond', { reply_to_message_id: m.message_id });
                }
                user.emerald -= 3;
                user.money -= 10000;
                user.diamond -= 6;
                user.atm += 1;
                user.fullatm = 5000000;
                await saveDatabase(db);
                conn.sendMessage(m.chat.id, "Sukses Membuat 1 Atm", { reply_to_message_id: m.message_id });
                break;
            default:
                await conn.sendMessage(m.chat.id, caption, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                return;
        }
    } catch (err) {
        console.error("Error in craft plugin:", err);
        conn.sendMessage(m.chat.id, "Error\n\n\n" + err.stack, { reply_to_message_id: m.message_id });
    }
}

handler.help = ['craft'];
handler.tags = ['rpg'];
handler.command = ['craft', 'crafting', 'chant'];
handler.rpg = true;

export default handler;