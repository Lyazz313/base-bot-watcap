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

const buildCosts = {
    rumahsakit: { wood: 500, rock: 500, name: 'Rumah Sakit' },
    benteng: { wood: 700, rock: 700, name: 'Benteng' },
    camptroops: { wood: 900, rock: 900, name: 'Kamp Pasukan' },
    pertanian: { wood: 700, rock: 700, name: 'Pertanian' },
    pertambangan: { wood: 600, rock: 600, name: 'Pertambangan' }
};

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
        
        // Inisialisasi properti pengguna jika belum ada untuk menghindari error
        if (typeof user.wood === 'undefined') user.wood = 0;
        if (typeof user.rock === 'undefined') user.rock = 0;
        if (typeof user.fortress === 'undefined') user.fortress = 0;
        if (typeof user.pertanian === 'undefined') user.pertanian = 0;
        if (typeof user.camptroops === 'undefined') user.camptroops = 0;
        if (typeof user.tambang === 'undefined') user.tambang = 0;
        if (typeof user.rumahsakit === 'undefined') user.rumahsakit = 0;
        
        await saveDatabase(db);

        const fullText = (m.text || '').split(' ');
        const args = fullText.slice(1);
        const type = (args[0] || '').toLowerCase();
        const count = parseInt(args[1]) || 1;
        
        const caption = `*List Bangunan*
- Benteng
- Pertanian
- Camptroops
- Pertambangan
- Rumahsakit

Contoh: */bangun rumahsakit*
`;

        if (!buildCosts[type]) {
            return conn.sendMessage(m.chat.id, caption, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        const cost = buildCosts[type];
        const requiredWood = cost.wood * count;
        const requiredRock = cost.rock * count;

        if (user.wood >= requiredWood && user.rock >= requiredRock) {
            user.wood -= requiredWood;
            user.rock -= requiredRock;

            switch (type) {
                case 'benteng': user.fortress += count; break;
                case 'pertanian': user.pertanian += count; break;
                case 'camptroops': user.camptroops += count; break;
                case 'pertambangan': user.tambang += count; break;
                case 'rumahsakit': user.rumahsakit += count; break;
            }

            await saveDatabase(db);
            conn.sendMessage(m.chat.id, `Berhasil membangun *${cost.name}* sebanyak ${count} unit!`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        } else {
            conn.sendMessage(m.chat.id, `Sumber daya tidak cukup!\nButuh: ${requiredWood} Kayu & ${requiredRock} Batu`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

    } catch (e) {
        console.error("Error in build plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat membangun!`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['bangun', 'upgrade'];
handler.tags = ['rpg'];
handler.command = ['bangun', 'build', 'upgrade', 'upgd'];
handler.rpg = true;

export default handler;