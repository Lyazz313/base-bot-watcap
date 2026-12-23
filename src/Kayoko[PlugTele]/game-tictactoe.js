import fs from 'fs/promises';
import path from 'path';
import TicTacToe from '../../lib/tictactoee.js';

const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');
const gameTimeout = 120000;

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

let handler = async ({ conn, m, command, text, args }) => {
    conn.game = conn.game || {};
    const chatID = m.chat.id.toString();
    const userId = m.from.id.toString();
    const usedPrefix = '/';

    const getRoomInChat = () => {
        return Object.values(conn.game).find(r => 
            r.id && r.id.startsWith('tictactoe-') && r.id.split('-')[1] === chatID
        );
    };

    let room = getRoomInChat();
    
    if (room && !(room.game instanceof TicTacToe)) {
        const newGameInstance = new TicTacToe(room.game.playerX, room.game.playerO);
        Object.assign(newGameInstance, room.game);
        room.game = newGameInstance;
    }
    
    const input = args[0] ? args[0].toLowerCase().trim() : '';
    const surrenderCommands = ['menyerah', 'nyerah', 'batal'];
    const targetRoomName = args[1] ? args[1].toLowerCase().trim() : '';

    // --- Logika untuk Bergabung (join) ---
    if (input === 'join') {
        const roomToJoin = Object.values(conn.game).find(r => 
            r.state === 'WAITING' && r.id.split('-')[1] === chatID && 
            (targetRoomName ? r.name === targetRoomName : true) && r.game.playerX !== userId
        );

        if (!roomToJoin) {
            return conn.sendMessage(chatID, '❌ Tidak ada game yang sedang menunggu di chat ini. Ketik */ttt* untuk membuat game baru.', { reply_to_message_id: m.message_id });
        }
        if (roomToJoin.game.playerX === userId) {
            return conn.sendMessage(chatID, 'Kamu adalah pembuat room ini. Tunggu partner bergabung, atau buat room baru dengan nama berbeda.', { reply_to_message_id: m.message_id });
        }
        
        roomToJoin.o = chatID;
        roomToJoin.game.playerO = userId;
        roomToJoin.state = 'PLAYING';
        
        let arr = roomToJoin.game.render().map(v => (v === 'X' ? '❌' : v === 'O' ? '⭕' : v));

        let buttons = [
            [{ text: arr[0], callback_data: `ttt|0|${roomToJoin.id}` }, { text: arr[1], callback_data: `ttt|1|${roomToJoin.id}` }, { text: arr[2], callback_data: `ttt|2|${roomToJoin.id}` }],
            [{ text: arr[3], callback_data: `ttt|3|${roomToJoin.id}` }, { text: arr[4], callback_data: `ttt|4|${roomToJoin.id}` }, { text: arr[5], callback_data: `ttt|5|${roomToJoin.id}` }],
            [{ text: arr[6], callback_data: `ttt|6|${roomToJoin.id}` }, { text: arr[7], callback_data: `ttt|7|${roomToJoin.id}` }, { text: arr[8], callback_data: `ttt|8|${roomToJoin.id}` }]
        ];

        let str = `
🎮 *TIC-TAC-TOE DIMULAI!* 🎮
Room ID: *${roomToJoin.id.replace('tictactoe-', '')}*
Mode: ${roomToJoin.name ? `Private Room (*${roomToJoin.name}*)` : 'Public Match'}

Giliran: *@${roomToJoin.game.currentTurn}* (Pembuat Room)
Untuk menyerah, ketik *${usedPrefix}ttt batal*.
`.trim();
        
        await conn.sendMessage(chatID, str, { reply_to_message_id: m.message_id, mentions: conn.parseMention(str), reply_markup: { inline_keyboard: buttons } });

        if (roomToJoin._timeout) {
            clearTimeout(roomToJoin._timeout);
            delete roomToJoin._timeout;
        }
        return;
    }

    // --- Logika untuk menyerah dan langkah bermain ---
    if (surrenderCommands.includes(input)) {
        if (!room) {
            return conn.sendMessage(chatID, `❌ Kamu tidak sedang dalam game yang aktif.`, { reply_to_message_id: m.message_id });
        }
        if (room.game.playerX !== userId && room.game.playerO !== userId) {
            return conn.sendMessage(chatID, `❌ Kamu bukan pemain di game ini.`, { reply_to_message_id: m.message_id });
        }
        
        const opponent = (room.game.playerX === userId) ? room.game.playerO : room.game.playerX;
        await conn.sendMessage(chatID, `😭 *@${m.from.username}* menyerah!\nGame dibatalkan.`, {
            reply_to_message_id: m.message_id,
            mentions: [`@${m.from.username}`]
        });
        delete conn.game[room.id];
        return;
    }
    
    const cellNumber = parseInt(input);
    if (room && room.state === 'PLAYING' && !isNaN(cellNumber) && cellNumber >= 1 && cellNumber <= 9) {
        if (room.game.currentTurn !== userId) {
            return conn.sendMessage(chatID, `❌ Ini bukan giliranmu! Giliran *@${room.game.currentTurn}*`, { reply_to_message_id: m.message_id, mentions: [`@${room.game.currentTurn}`] });
        }
        
        const result = room.game.turn(cellNumber - 1);

        if (result !== 1) {
            const errorMessages = {
                '-3': 'Game telah berakhir',
                '-2': 'Invalid (bukan giliran)',
                '-1': 'Posisi Invalid',
                '0': 'Kotak itu sudah terisi. Pilih kotak lain yang kosong!'
            };
            return conn.sendMessage(chatID, `❌ ${errorMessages[result]}`, { reply_to_message_id: m.message_id });
        }
        
        let arr = room.game.render().map(v => (v === 'X' ? '❌' : v === 'O' ? '⭕' : v));
        let buttons = [
            [{ text: arr[0], callback_data: `ttt|0|${room.id}` }, { text: arr[1], callback_data: `ttt|1|${room.id}` }, { text: arr[2], callback_data: `ttt|2|${room.id}` }],
            [{ text: arr[3], callback_data: `ttt|3|${room.id}` }, { text: arr[4], callback_data: `ttt|4|${room.id}` }, { text: arr[5], callback_data: `ttt|5|${room.id}` }],
            [{ text: arr[6], callback_data: `ttt|6|${room.id}` }, { text: arr[7], callback_data: `ttt|7|${room.id}` }, { text: arr[8], callback_data: `ttt|8|${room.id}` }]
        ];

        let winnerId = room.game.winner;
        let isDraw = room.game.turns >= 9 && !winnerId;

        let str = `
🎮 *TIC-TAC-TOE* 🎮
Room ID: *${room.id.replace('tictactoe-', '')}*
Mode: ${room.name ? `Private Room (*${room.name}*)` : 'Public Match'}

${arr.slice(0, 3).join('')}
${arr.slice(3, 6).join('')}
${arr.slice(6).join('')}
`.trim();
        
        try {
            const db = await loadDatabase();
            if (winnerId) {
                const winExp = 7500;
                str += `\n\n🎉 *Game Selesai!* 🎉\nPemenang: *@${winnerId}*! Selamat!`;
                if (!db[winnerId]) db[winnerId] = { exp: 0 };
                db[winnerId].exp += winExp;
                str += `\n✨ Mendapatkan *+${winExp} XP*!`;
                await saveDatabase(db);
                delete conn.game[room.id];
            } else if (isDraw) {
                const drawExp = 2000;
                str += `\n\n🤝 *Game Selesai!* 🤝\nPermainan berakhir Seri!`;
                if (!db[room.game.playerX]) db[room.game.playerX] = { exp: 0 };
                if (!db[room.game.playerO]) db[room.game.playerO] = { exp: 0 };
                db[room.game.playerX].exp += drawExp;
                db[room.game.playerO].exp += drawExp;
                str += `\n✨ Masing-masing mendapatkan *+${drawExp} XP*!`;
                await saveDatabase(db);
                delete conn.game[room.id];
            } else {
                str += `\n\nGiliran: *@${room.game.currentTurn}*`;
            }
            
            await conn.sendMessage(chatID, str, {
                reply_to_message_id: m.message_id, 
                mentions: conn.parseMention(str),
                reply_markup: winnerId || isDraw ? undefined : { inline_keyboard: buttons }
            });
        } catch (e) {
            console.error('Error in TicTacToe game update:', e);
            conn.sendMessage(chatID, `⚠️ Terjadi kesalahan saat memproses hasil game: ${e.message || e}.`, { reply_to_message_id: m.message_id });
            delete conn.game[room.id];
        }
        return;
    }

    // --- Logika untuk membuat game baru ---
    if (room) {
        return conn.sendMessage(chatID, `❌ Sudah ada game yang aktif di chat ini. Silakan bergabung dengan ketik *${usedPrefix}ttt join* atau tunggu game selesai.`, { reply_to_message_id: m.message_id });
    }

    room = {
        id: `tictactoe-${chatID}`, x: chatID, o: '',
        game: new TicTacToe(userId, ''), state: 'WAITING',
        name: text ? text.toLowerCase().trim() : ''
    };
    conn.game[room.id] = room;
    
    let waitMessage = `
⏳ *TIC-TAC-TOE* - Menunggu Partner! ⏳
Room ID: *${room.id.replace('tictactoe-', '')}*
Mode: ${room.name ? `Private Room (*${room.name}*)` : 'Public Match'}

Jika kamu ingin partner bergabung, minta mereka ketik:
*${usedPrefix}ttt join* ${room.name || ''}

Waktu tunggu: *${(gameTimeout / 1000).toFixed(0)} detik*.
Ketik *${usedPrefix}ttt batal* untuk membatalkan.
`.trim();

    conn.sendMessage(chatID, waitMessage, { reply_to_message_id: m.message_id });

    room._timeout = setTimeout(() => {
        if (conn.game[room.id] && conn.game[room.id].state === 'WAITING') {
            conn.sendMessage(chatID, '⏰ *Waktu habis!* Tidak ada partner yang bergabung. Game Tic-Tac-Toe dibatalkan.', { reply_to_message_id: m.message_id });
            delete conn.game[room.id];
        }
    }, gameTimeout);
};

// Logika callback untuk tombol
handler.callback = async ({ conn, callback_query, m }) => {
    conn.game = conn.game || {};
    const chatID = m.chat.id.toString();
    const userId = m.from.id.toString();
    const [command, posStr, roomId] = callback_query.data.split('|');
    const pos = parseInt(posStr);

    let room = conn.game[roomId];
    
    if (!room || room.state !== 'PLAYING' || room.game.playerX !== userId && room.game.playerO !== userId) {
        await conn.answerCallbackQuery(callback_query.id, { text: 'Game sudah berakhir atau bukan giliranmu!', show_alert: true });
        return;
    }
    
    if (room.game.currentTurn !== userId) {
        await conn.answerCallbackQuery(callback_query.id, { text: `Bukan giliranmu! Giliran @${room.game.currentTurn}.`, show_alert: true });
        return;
    }
    
    const result = room.game.turn(pos);

    if (result === 0) {
        await conn.answerCallbackQuery(callback_query.id, { text: 'Kotak itu sudah terisi. Pilih kotak lain yang kosong!', show_alert: true });
        return;
    }
    
    let arr = room.game.render().map(v => (v === 'X' ? '❌' : v === 'O' ? '⭕' : v));

    let buttons = [
        [{ text: arr[0], callback_data: `ttt|0|${room.id}` }, { text: arr[1], callback_data: `ttt|1|${room.id}` }, { text: arr[2], callback_data: `ttt|2|${room.id}` }],
        [{ text: arr[3], callback_data: `ttt|3|${room.id}` }, { text: arr[4], callback_data: `ttt|4|${room.id}` }, { text: arr[5], callback_data: `ttt|5|${room.id}` }],
        [{ text: arr[6], callback_data: `ttt|6|${room.id}` }, { text: arr[7], callback_data: `ttt|7|${room.id}` }, { text: arr[8], callback_data: `ttt|8|${room.id}` }]
    ];
    
    const winnerId = room.game.winner;
    const isDraw = room.game.turns >= 9 && !winnerId;

    let str = `
🎮 *TIC-TAC-TOE* 🎮
Room ID: *${room.id.replace('tictactoe-', '')}*
Mode: ${room.name ? `Private Room (*${room.name}*)` : 'Public Match'}

Giliran: *@${room.game.currentTurn}*
    `.trim();

    try {
        const db = await loadDatabase();
        if (winnerId) {
            const winExp = 7500;
            str += `\n\n🎉 *Game Selesai!* 🎉\nPemenang: *@${winnerId}*! Selamat!`;
            if (!db[winnerId]) db[winnerId] = { exp: 0 };
            db[winnerId].exp += winExp;
            str += `\n✨ Mendapatkan *+${winExp} XP*!`;
            await saveDatabase(db);
            delete conn.game[room.id];
        } else if (isDraw) {
            const drawExp = 2000;
            str += `\n\n🤝 *Game Selesai!* 🤝\nPermainan berakhir Seri!`;
            if (!db[room.game.playerX]) db[room.game.playerX] = { exp: 0 };
            if (!db[room.game.playerO]) db[room.game.playerO] = { exp: 0 };
            db[room.game.playerX].exp += drawExp;
            db[room.game.playerO].exp += drawExp;
            str += `\n✨ Masing-masing mendapatkan *+${drawExp} XP*!`;
            await saveDatabase(db);
            delete conn.game[room.id];
        } else {
            str = `
🎮 *TIC-TAC-TOE* 🎮
Room ID: *${room.id.replace('tictactoe-', '')}*
Mode: ${room.name ? `Private Room (*${room.name}*)` : 'Public Match'}

${arr.slice(0, 3).join('')}
${arr.slice(3, 6).join('')}
${arr.slice(6).join('')}

Giliran: *@${room.game.currentTurn}*
Untuk menyerah, ketik *${usedPrefix}ttt batal*.
`.trim();
        }
        
        await conn.answerCallbackQuery(callback_query.id);
        await conn.editMessageText(str, {
            chat_id: chatID,
            message_id: m.message_id,
            reply_markup: winnerId || isDraw ? undefined : { inline_keyboard: buttons }
        });
    } catch (e) {
        console.error('Error in TicTacToe callback:', e);
        await conn.answerCallbackQuery(callback_query.id, { text: '❌ Terjadi kesalahan teknis.', show_alert: true });
        delete conn.game[room.id];
    }
};

handler.help = ['tictactoe [nama_room]', 'ttt [nama_room]', 'ttt join [nama_room]'];
handler.tags = ['game'];
handler.command = ["tictactoe", "ttt"];
handler.group = true;
handler.private = false;

export default handler;