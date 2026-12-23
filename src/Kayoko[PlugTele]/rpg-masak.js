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
    const userId = m.from.id.toString();
    const db = await loadDatabase();

    try {
        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah */daftar nama.umur*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        let user = db[userId];
        
        // Inisialisasi properti pengguna jika belum ada
        const initialProps = {
            ayam: 0, sapi: 0, ikan: 0, lele: 0, coal: 0, ayambakar: 0, steak: 0, ikanbakar: 0, lelebakar: 0
        };
        Object.keys(initialProps).forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = initialProps[prop];
        });
        
        await saveDatabase(db);
        
        const type = (args[0] || '').toLowerCase();
        const count = parseInt(args[1]) || 1;
        
        const cok = `「 *C O O K I N G* 」\n\n` +
                    `* 🍖 Ayam Bakar\n` +
                    `* 🥩 Steak\n` +
                    `* 🐟 Ikan Bakar\n` +
                    `* 🐟 Lele Bakar\n\n` +
                    `Contoh penggunaan: */masak ayambakar 2*`;

        let waktuMasak = 0;
        let bahan = '';
        let coalNeeded = 1;
        
        if (count > 20 && count <= 150) {
            coalNeeded = 3;
        } else if (count > 150 && count <= 500) {
            coalNeeded = 5;
        } else if (count > 500) {
            coalNeeded = 10;
        }

        switch (type) {
            case 'ayambakar':
                waktuMasak = 3;
                bahan = `${count} Ayam dan ${coalNeeded} coal`;
                if (user.ayam >= count && user.coal >= coalNeeded) {
                    user.ayam -= count;
                    user.coal -= coalNeeded;
                    user.ayambakar += count;
                    await saveDatabase(db);
                    conn.sendMessage(m.chat.id, `Sukses memasak *${count} Ayam Bakar* 🍖\nWaktu Selesai: ${waktuMasak} menit`, {
                        reply_to_message_id: m.message_id,
                        parse_mode: 'Markdown'
                    });
                } else conn.sendMessage(m.chat.id, `Anda tidak memiliki bahan yang cukup untuk memasak Ayam Bakar\nAnda butuh ${bahan} untuk memasak`, {
                    reply_to_message_id: m.message_id,
                    parse_mode: 'Markdown'
                });
                break;
            case 'steak':
                waktuMasak = 4;
                bahan = `${count} Sapi dan ${coalNeeded} coal`;
                if (user.sapi >= count && user.coal >= coalNeeded) {
                    user.sapi -= count;
                    user.coal -= coalNeeded;
                    user.steak += count;
                    await saveDatabase(db);
                    conn.sendMessage(m.chat.id, `Sukses memasak *${count} Steak* 🥩\nWaktu Selesai: ${waktuMasak} menit`, {
                        reply_to_message_id: m.message_id,
                        parse_mode: 'Markdown'
                    });
                } else conn.sendMessage(m.chat.id, `Anda tidak memiliki bahan yang cukup untuk memasak Steak\nAnda butuh ${bahan} untuk memasak`, {
                    reply_to_message_id: m.message_id,
                    parse_mode: 'Markdown'
                });
                break;
            case 'ikanbakar':
                waktuMasak = 2;
                bahan = `${count} Ikan dan ${coalNeeded} coal`;
                if (user.ikan >= count && user.coal >= coalNeeded) {
                    user.ikan -= count;
                    user.coal -= coalNeeded;
                    user.ikanbakar += count;
                    await saveDatabase(db);
                    conn.sendMessage(m.chat.id, `Sukses memasak *${count} Ikan Bakar* 🐟\nWaktu Selesai: ${waktuMasak} menit`, {
                        reply_to_message_id: m.message_id,
                        parse_mode: 'Markdown'
                    });
                } else conn.sendMessage(m.chat.id, `Anda tidak memiliki bahan yang cukup untuk memasak Ikan Bakar\nAnda butuh ${bahan} untuk memasak`, {
                    reply_to_message_id: m.message_id,
                    parse_mode: 'Markdown'
                });
                break;
            case 'lelebakar':
                waktuMasak = 3;
                bahan = `${count} Lele dan ${coalNeeded} coal`;
                if (user.lele >= count && user.coal >= coalNeeded) {
                    user.lele -= count;
                    user.coal -= coalNeeded;
                    user.lelebakar += count;
                    await saveDatabase(db);
                    conn.sendMessage(m.chat.id, `Sukses memasak *${count} Lele Bakar* 🐟\nWaktu Selesai: ${waktuMasak} menit`, {
                        reply_to_message_id: m.message_id,
                        parse_mode: 'Markdown'
                    });
                } else conn.sendMessage(m.chat.id, `Anda tidak memiliki bahan yang cukup untuk memasak Lele Bakar\nAnda butuh ${bahan} untuk memasak`, {
                    reply_to_message_id: m.message_id,
                    parse_mode: 'Markdown'
                });
                break;
            default:
                await conn.sendMessage(m.chat.id, cok, {
                    reply_to_message_id: m.message_id,
                    parse_mode: 'Markdown'
                });
                return;
        }
    } catch (e) {
        console.error("Error in masak plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['cook'];
handler.tags = ['rpg'];
handler.command = ['masak', 'cook'];
handler.rpg = true;

export default handler;