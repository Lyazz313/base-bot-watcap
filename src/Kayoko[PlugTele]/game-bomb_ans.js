import fs from 'fs/promises';
import path from 'path';
import { bomb } from './bomb_state.js';

// Fungsi pembantu untuk memuat dan menyimpan database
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

// Fungsi pembantu
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function formatNumber(number) {
    return number.toLocaleString();
}

export async function before({ conn, m }) {
    let id = m.chat.id;
    let timeout = 180000;
    
    // Cek apakah ada game yang sedang berjalan di chat ini
    if (!bomb[id]) return true;

    // Cek apakah pesan adalah balasan dari pesan game
    if (!m.reply_to_message || m.reply_to_message.message_id !== bomb[id][0].message_id) {
        return true;
    }

    const body = m.text;
    const isSurrender = /^((me)?nyerah|surr?ender)$/i.test(body);

    if (isSurrender) {
        await conn.sendMessage(id, `🚩 Menyerah :(`, { reply_to_message_id: m.message_id });
        clearTimeout(bomb[id][2]);
        delete bomb[id];
        return true;
    }

    if (!isNaN(body) && body >= 1 && body <= 9) {
        try {
            let db = await loadDatabase();
            let users = db[m.from.id.toString()];
            if (!users) {
                return conn.sendMessage(id, 'Kamu belum terdaftar di sistem RPG.', { reply_to_message_id: m.message_id });
            }

            let json = bomb[id][1].find(v => v.position == body);
            if (!json) {
                return conn.sendMessage(id, `🚩 Untuk membuka kotak kirim angka 1 - 9`, { reply_to_message_id: m.message_id });
            }

            if (json.emot === '💥') {
                json.state = true;
                let grid = bomb[id][1];
                let teks = `
乂  *B O M B*
${grid.slice(0, 3).map(v => v.state ? v.emot : v.number).join('')}
${grid.slice(3, 6).map(v => v.state ? v.emot : v.number).join('')}
${grid.slice(6).map(v => v.state ? v.emot : v.number).join('')}

Timeout: *${((timeout / 1000) / 60)} menit*
*Permainan selesai!*, kotak berisi bom terbuka: (- *${formatNumber(reward)}*)
                `.trim();

                let reward = randomInt(100, 80000);
                users.exp < reward ? users.exp = 0 : users.exp -= reward;
                await saveDatabase(db);
                
                await conn.sendMessage(id, teks, { reply_to_message_id: m.message_id });
                clearTimeout(bomb[id][2]);
                delete bomb[id];

            } else if (json.state) {
                return conn.sendMessage(id, `🚩 Kotak ${json.number} sudah di buka silahkan pilih kotak yang lain.`, { reply_to_message_id: m.message_id });
            } else {
                json.state = true;
                let changes = bomb[id][1];
                let open = changes.filter(v => v.state && v.emot != '💥').length;
                let reward = randomInt(100, 80000);

                if (open >= 8) {
                    let teks = `
乂  *B O M B* 💣
${changes.slice(0, 3).map(v => v.state ? v.emot : v.number).join('')}
${changes.slice(3, 6).map(v => v.state ? v.emot : v.number).join('')}
${changes.slice(6).map(v => v.state ? v.emot : v.number).join('')}

Timeout: *${((timeout / 1000) / 60)} menit*
*Permainan selesai!* kotak berisi bom tidak terbuka: (+ *${formatNumber(reward)}*)
                    `.trim();

                    users.exp += reward;
                    await saveDatabase(db);
                    
                    await conn.sendMessage(id, teks, { reply_to_message_id: m.message_id });
                    clearTimeout(bomb[id][2]);
                    delete bomb[id];
                    
                } else {
                    let teks = `
乂  *B O M B* 💣
Kirim angka *1* - *9* untuk membuka *9* kotak nomor di bawah ini:
${changes.slice(0, 3).map(v => v.state ? v.emot : v.number).join('')}
${changes.slice(3, 6).map(v => v.state ? v.emot : v.number).join('')}
${changes.slice(6).map(v => v.state ? v.emot : v.number).join('')}

Timeout: *${((timeout / 1000) / 60)} menit*
Kotak berisi bom tidak terbuka: (+ *${formatNumber(reward)}*)
                    `.trim();

                    users.exp += reward;
                    await saveDatabase(db);

                    await conn.editMessageText(teks, {
                        chat_id: id,
                        message_id: bomb[id][0].message_id
                    });
                }
            }
        } catch (e) {
            console.error(e);
            return conn.sendMessage(id, "Terjadi kesalahan saat memproses jawaban.", { reply_to_message_id: m.message_id });
        }
    }

    return true;
}

export const exp = 0;