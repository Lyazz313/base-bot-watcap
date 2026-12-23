import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');
const cooldownMs = 24 * 60 * 60 * 1000; // 24 jam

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

function msToTime(duration) {
    let seconds = Math.floor((duration / 1000) % 60);
    let minutes = Math.floor((duration / (1000 * 60)) % 60);
    let hours = Math.floor((duration / (1000 * 60 * 60)) % 24);
    let days = Math.floor(duration / (1000 * 60 * 60 * 24));
    
    let parts = [];
    if (days > 0) parts.push(`${days} Hari`);
    if (hours > 0) parts.push(`${hours} Jam`);
    if (minutes > 0) parts.push(`${minutes} Menit`);
    if (seconds > 0) parts.push(`${seconds} Detik`);
    
    return parts.join(', ');
}

function performTraining() {
    const tasks = [
        { name: 'Kill Ants', success: Math.random() >= 0.2 },
        { name: 'Archery', success: Math.random() >= 0.2 },
        { name: 'Kill Goblin', success: Math.random() >= 0.2 },
        { name: 'Sword Training in Forest', success: Math.random() >= 0.2 },
        { name: 'Fight Orc', success: Math.random() >= 0.2 },
        { name: 'Conquer Small Dragon', success: Math.random() >= 0.2 },
        { name: 'Face Giant', success: Math.random() >= 0.2 },
        { name: 'Explore Dungeon', success: Math.random() >= 0.2 },
        { name: 'Face Minotaur', success: Math.random() >= 0.2 },
        { name: 'Train Martial Arts', success: Math.random() >= 0.2 }
    ];

    const pointsPerSuccess = 50;
    const successfulTasks = tasks.filter(task => task.success).length;
    const attackGained = successfulTasks * pointsPerSuccess;

    return {
        tasks,
        successfulTasks,
        attackGained
    };
}

let handler = async ({ conn, m, usedPrefix, command }) => {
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
        const now = new Date().getTime();
        
        const initialProps = { attack: 0, lastTraining: 0 };
        Object.keys(initialProps).forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = initialProps[prop];
        });
        await saveDatabase(db);
        
        if (now - user.lastTraining < cooldownMs) {
            const remainingTime = cooldownMs - (now - user.lastTraining);
            return conn.sendMessage(m.chat.id, `⏳ Kamu @${m.from.first_name}, perlu menunggu *${msToTime(remainingTime)}* sebelum kamu bisa berlatih lagi.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        let results = performTraining();
        user.attack += results.attackGained;
        user.lastTraining = now;
        await saveDatabase(db);
        
        let tasksSummary = results.tasks.map(task => `│${task.success ? '✅' : '❌'} ${task.name}`).join('\n');
        let finalMessage = `
⟣───「 *STATISTICS* 」───⟢
│🎯 [ *Player* : @${m.from.first_name} ]
│📃 [ *Successful Training* : ${results.successfulTasks}/${results.tasks.length} ]
│📋 [ *Info* : Good job! Keep training ]
⟣──────────⟢

⟣───「 *RESULTS* 」───⟢
${tasksSummary}
│
│💪 Attack diperoleh: *+${results.attackGained}*
⟣──────────⟢
`;

        conn.sendMessage(m.chat.id, finalMessage, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in training plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['training'];
handler.tags = ['rpg'];
handler.command = ['training'];
handler.rpg = true;

export default handler;