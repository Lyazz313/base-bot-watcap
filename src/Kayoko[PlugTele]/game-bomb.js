import fs from 'fs/promises';
import path from 'path';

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

let timeout = 180000;
const wm = "© Kayoko Bot";

// Handler utama untuk memulai game
export const handler = async ({ conn, m }) => {
    conn.bomb = conn.bomb || {};
    let id = m.chat.id;
    let userId = m.from.id.toString();

    if (id in conn.bomb) {
        return conn.sendMessage(id, '*^ sesi ini belum selesai!*', {
            reply_to_message_id: conn.bomb[id][0].message_id
        });
    }

    try {
        const db = await loadDatabase();
        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(id, "Kamu belum terdaftar di sistem RPG. Ketik /daftar untuk mendaftar.", {
                reply_to_message_id: m.message_id
            });
        }
    } catch (e) {
        console.error(e);
        return conn.sendMessage(id, '❌ Terjadi kesalahan teknis saat memeriksa pendaftaran.', {
            reply_to_message_id: m.message_id
        });
    }

    const bom = ['💥', '✅', '✅', '✅', '✅', '✅', '✅', '✅', '✅'].sort(() => Math.random() - 0.5);
    const numberEmojis = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣'];
    const array = bom.map((v, i) => ({ emot: v, number: numberEmojis[i], position: i + 1, state: false }));

    let teks = `
乂  *B O M B*
Pilih salah satu kotak di bawah ini:
${array.slice(0, 3).map(v => v.state ? v.emot : v.number).join('')}
${array.slice(3, 6).map(v => v.state ? v.emot : v.number).join('')}
${array.slice(6).map(v => v.state ? v.emot : v.number).join('')}

Timeout: *${((timeout / 1000) / 60)} menit*
Jika mendapat kotak yang berisi bom maka point akan di kurangi.
`.trim();

    const buttons = [
        [
            { text: '1️⃣', callback_data: `bomb|1` }, { text: '2️⃣', callback_data: `bomb|2` }, { text: '3️⃣', callback_data: `bomb|3` }
        ],
        [
            { text: '4️⃣', callback_data: `bomb|4` }, { text: '5️⃣', callback_data: `bomb|5` }, { text: '6️⃣', callback_data: `bomb|6` }
        ],
        [
            { text: '7️⃣', callback_data: `bomb|7` }, { text: '8️⃣', callback_data: `bomb|8` }, { text: '9️⃣', callback_data: `bomb|9` }
        ]
    ];

    let msg = await conn.sendMessage(id, teks, { 
        reply_to_message_id: m.message_id,
        reply_markup: { inline_keyboard: buttons }
    });
    
    conn.bomb[id] = [
        msg,
        array,
        setTimeout(() => {
            if (conn.bomb[id]) {
                let v = conn.bomb[id][1].find(v => v.emot == '💥');
                conn.sendMessage(id, `*Waktu habis!*, Bom berada di kotak nomor ${v.position}.`, {
                    reply_to_message_id: conn.bomb[id][0].message_id
                });
                delete conn.bomb[id];
            }
        }, timeout),
        msg.message_id
    ];
};

// Fungsi callback untuk memproses jawaban
handler.callback = async ({ conn, callback_query, m }) => {
    let id = m.chat.id;
    let userId = m.from.id.toString();
    conn.bomb = conn.bomb || {};

    if (!(id in conn.bomb)) {
        await conn.answerCallbackQuery(callback_query.id, { text: 'Sesi game sudah berakhir.', show_alert: true });
        return;
    }

    const [, body] = callback_query.data.split('|');
    
    try {
        let db = await loadDatabase();
        let users = db[userId];

        let json = conn.bomb[id][1].find(v => v.position == body);
        if (!json || json.state) {
            await conn.answerCallbackQuery(callback_query.id, { text: 'Kotak ini sudah dibuka atau tidak valid.', show_alert: true });
            return;
        }

        let reward = randomInt(100, 80000);
        let teks;
        let buttons;
        
        if (json.emot === '💥') {
            json.state = true;
            let grid = conn.bomb[id][1];
            teks = `
乂  *B O M B*
${grid.slice(0, 3).map(v => v.state ? v.emot : v.number).join('')}
${grid.slice(3, 6).map(v => v.state ? v.emot : v.number).join('')}
${grid.slice(6).map(v => v.state ? v.emot : v.number).join('')}

*Permainan selesai!*, kotak berisi bom terbuka: (- *${formatNumber(reward)}*)
            `.trim();
            buttons = [
                [{ text: 'Main Lagi', callback_data: 'bomb' }]
            ];

            users.exp < reward ? users.exp = 0 : users.exp -= reward;
            await saveDatabase(db);
            
            clearTimeout(conn.bomb[id][2]);
            delete conn.bomb[id];

        } else {
            json.state = true;
            let changes = conn.bomb[id][1];
            let open = changes.filter(v => v.state && v.emot != '💥').length;
            users.exp += reward;
            await saveDatabase(db);

            if (open >= 8) {
                teks = `
乂  *B O M B*
${changes.slice(0, 3).map(v => v.state ? v.emot : v.number).join('')}
${changes.slice(3, 6).map(v => v.state ? v.emot : v.number).join('')}
${changes.slice(6).map(v => v.state ? v.emot : v.number).join('')}

*Permainan selesai!* semua kotak aman telah dibuka: (+ *${formatNumber(reward)}*)
                `.trim();
                buttons = [
                    [{ text: 'Main Lagi', callback_data: 'bomb' }]
                ];

                clearTimeout(conn.bomb[id][2]);
                delete conn.bomb[id];
                
            } else {
                teks = `
乂  *B O M B*
Pilih salah satu kotak di bawah ini:
${changes.slice(0, 3).map(v => v.state ? v.emot : v.number).join('')}
${changes.slice(3, 6).map(v => v.state ? v.emot : v.number).join('')}
${changes.slice(6).map(v => v.state ? v.emot : v.number).join('')}

Kotak aman telah dibuka: (+ *${formatNumber(reward)}*)
                `.trim();
                buttons = [
                    [
                        { text: '1️⃣', callback_data: `bomb|1` }, { text: '2️⃣', callback_data: `bomb|2` }, { text: '3️⃣', callback_data: `bomb|3` }
                    ],
                    [
                        { text: '4️⃣', callback_data: `bomb|4` }, { text: '5️⃣', callback_data: `bomb|5` }, { text: '6️⃣', callback_data: `bomb|6` }
                    ],
                    [
                        { text: '7️⃣', callback_data: `bomb|7` }, { text: '8️⃣', callback_data: `bomb|8` }, { text: '9️⃣', callback_data: `bomb|9` }
                    ]
                ];
            }
        }
        
        await conn.answerCallbackQuery(callback_query.id);
        await conn.editMessageText(teks, {
            chat_id: id,
            message_id: conn.bomb[id][0].message_id,
            reply_markup: { inline_keyboard: buttons }
        });

    } catch (e) {
        console.error(e);
        await conn.answerCallbackQuery(callback_query.id, { text: '❌ Terjadi kesalahan teknis.', show_alert: true });
    }
};

handler.help = ["bomb"];
handler.tags = ["game"];
handler.command = ["bomb"];

export default handler;