import fs from 'fs/promises';
import path from 'path';

const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');
const petTypes = ['anjing', 'kucing', 'naga', 'kuda', 'rubah', 'serigala', 'phonix', 'kyubi', 'centaur', 'griffin'];
const cooldownTime = 15 * 60 * 1000;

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

function randomBetween(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

const handler = async ({ conn, m }) => {
    try {
        const userId = m.from.id.toString();
        const db = await loadDatabase();
        
        // Mengambil argumen dengan cara yang aman
        const fullText = m.text?.split(' ') || [];
        const args = fullText.slice(1);

        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah */daftar nama.umur*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        const petType = (args[0] || '').toLowerCase();

        if (!args[0] || !petTypes.includes(petType)) {
            return conn.sendMessage(m.chat.id, 
                `*Pilih Pet kamu*\n${petTypes.map(pet => `* ${capitalize(pet)}`).join('\n')}\n\n*Contoh*: */battlepet kucing*`,
                { reply_to_message_id: m.message_id, parse_mode: 'Markdown' }
            );
        }

        const user = db[userId];
        if (!user[petType] || user[petType] < 1) {
            return conn.sendMessage(m.chat.id, `⚠️ *Kamu belum memiliki pet ${capitalize(petType)}!*\nLatih dulu atau pilih pet lain.`, 
                { reply_to_message_id: m.message_id, parse_mode: 'Markdown' }
            );
        }

        const now = new Date().getTime();
        if (user.battleCooldown && (now - user.battleCooldown < cooldownTime)) {
            const remainingTime = Math.ceil((cooldownTime - (now - user.battleCooldown)) / 1000 / 60);
            return conn.sendMessage(m.chat.id, `⏳ *Tunggu ${remainingTime} menit lagi sebelum bisa bertarung lagi!*`,
                { reply_to_message_id: m.message_id, parse_mode: 'Markdown' }
            );
        }

        let opponentId;
        if (m.mentionedJid && m.mentionedJid.length > 0) {
            opponentId = m.mentionedJid[0].toString();
        } else {
            return conn.sendMessage(m.chat.id, `⚠️ Kamu harus menandai (tag) lawanmu. Contoh: */battlepet ${petType} @lawan*`,
                { reply_to_message_id: m.message_id, parse_mode: 'Markdown' }
            );
        }

        const opponent = db[opponentId];
        if (!opponent || !opponent.registered || opponentId === userId) {
            return conn.sendMessage(m.chat.id, `❌ Lawan tidak valid atau belum terdaftar di sistem RPG.`,
                { reply_to_message_id: m.message_id, parse_mode: 'Markdown' }
            );
        }

        if (!opponent[petType] || opponent[petType] < 1) {
            return conn.sendMessage(m.chat.id, `❌ Lawanmu tidak memiliki pet ${capitalize(petType)}!`,
                { reply_to_message_id: m.message_id, parse_mode: 'Markdown' }
            );
        }

        const userPetLevel = user[petType];
        const opponentPetLevel = opponent[petType];
        const opponentName = opponent.name || `@${opponentId.split('@')[0]}`;
        
        conn.sendMessage(m.chat.id, `🐾 *Pet Kamu* (${capitalize(petType)} Level ${userPetLevel}) menantang *${capitalize(petType)} milik ${opponentName}* (Level ${opponentPetLevel})!`, 
            { reply_to_message_id: m.message_id, parse_mode: 'Markdown' }
        );

        let chances = [];
        for (let i = 0; i < userPetLevel; i++) chances.push('player');
        for (let i = 0; i < opponentPetLevel; i++) chances.push('opponent');

        let playerPoints = 0;
        let opponentPoints = 0;

        for (let i = 0; i < 10; i++) {
            let winnerIndex = randomBetween(0, chances.length - 1);
            if (chances[winnerIndex] === 'player') playerPoints += 1;
            else opponentPoints += 1;
        }

        let resultMessage;
        if (playerPoints > opponentPoints) {
            let reward = (playerPoints - opponentPoints) * 20000;
            user.money = (user.money || 0) + reward;
            user.tiketcoin = (user.tiketcoin || 0) + 1;
            resultMessage = `🎉 *Selamat!* Pet Kamu (${capitalize(petType)} Level ${userPetLevel}) berhasil mengalahkan *${capitalize(petType)} milik ${opponentName}* (Level ${opponentPetLevel})!\n\n🏆 *Skor*: ${playerPoints * 10} - ${opponentPoints * 10}\n\n💰 *Hadiah*: Rp ${reward.toLocaleString('id-ID')}\n🎫 *Tiket Coin*: 1`;
        } else if (playerPoints < opponentPoints) {
            let penalty = (opponentPoints - playerPoints) * 10000;
            user.money = Math.max(0, (user.money || 0) - penalty);
            user.tiketcoin = (user.tiketcoin || 0) + 1;
            resultMessage = `😢 *Pet Kamu (${capitalize(petType)} Level ${userPetLevel}) kalah melawan ${capitalize(petType)} milik ${opponentName}* (Level ${opponentPetLevel}).\n\n❌ *Skor*: ${playerPoints * 10} - ${opponentPoints * 10}\n\n💸 *Denda*: Rp ${penalty.toLocaleString('id-ID')}\n🎫 *Tiket Coin*: 1`;
        } else {
            resultMessage = `🤝 *Pertarungan antara Pet Kamu (${capitalize(petType)} Level ${userPetLevel}) dan ${capitalize(petType)} milik ${opponentName} (Level ${opponentPetLevel}) berakhir imbang*.\n\n*Skor*: ${playerPoints * 10} - ${opponentPoints * 10}\nTidak ada hadiah atau denda.`;
        }
        
        user.battleCooldown = now;
        await saveDatabase(db);
        
        await conn.sendMessage(m.chat.id, resultMessage, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in battlepet plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['battlepet <nama_pet> <tag_lawan>'];
handler.tags = ['rpg'];
handler.command = ['battlepet'];
handler.rpg = true;

export default handler;