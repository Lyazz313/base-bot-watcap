import fs from 'fs/promises';
import path from 'path';
// Tidak perlu import config, karena sudah di global

const allowedGroupsFile = path.resolve(process.cwd(), 'allowed_groups.json');

async function readAllowedGroups() {
  try {
    const data = await fs.readFile(allowedGroupsFile, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

async function writeAllowedGroups(groups) {
  const data = JSON.stringify(groups, null, 2);
  await fs.writeFile(allowedGroupsFile, data, 'utf8');
}

let handler = async ({ conn, m }) => {
  const chatId = m.chat.id;
  const userId = m.from?.id;
  const chatType = m.chat.type;

  // ➡️ Perbaikan di sini: Mengakses global.owner
  const isOwner = global.ownerTele.some(([id]) => id === userId.toString());

  if (!isOwner) {
    return conn.sendMessage(chatId, 'Perintah ini hanya bisa digunakan oleh 𝗢𝘄𝗻𝗲𝗿 bot.', {
      reply_to_message_id: m.message_id
    });
  }

  const args = m.text.split(' ');

  // ➡️ Logika baru untuk mengizinkan grup saat ini
  if (args.length === 1 && chatType === 'group') {
    const groupName = m.chat.title || 'Unknown Group';
    const targetId = chatId.toString();
    
    let allowedGroups = await readAllowedGroups();
    
    if (!allowedGroups.some(g => g.id === targetId)) {
      allowedGroups.push({ id: targetId, name: groupName });
      await writeAllowedGroups(allowedGroups);
      return conn.sendMessage(chatId, `✅ Grup **${groupName}** telah diizinkan. Bot sekarang bisa digunakan di sini.`, {
        parse_mode: 'Markdown',
        reply_to_message_id: m.message_id
      });
    } else {
      return conn.sendMessage(chatId, `⚠️ Grup ini sudah diizinkan.`, { reply_to_message_id: m.message_id });
    }
  }
  
  // ➡️ Logika untuk menampilkan daftar atau menambah/menghapus ID spesifik
  if (args.length > 1) {
    const action = args[1];
    const targetId = args[2];

    if (action === 'add' || action === 'remove') {
      if (!targetId) {
        return conn.sendMessage(chatId, 'Harap berikan ID grup.', { reply_to_message_id: m.message_id });
      }

      let allowedGroups = await readAllowedGroups();
      const groupName = 'Unknown Group'; // Nama grup target tidak diketahui
      const group = { id: targetId, name: groupName };

      if (action === 'add') {
        if (!allowedGroups.some(g => g.id === targetId)) {
          allowedGroups.push(group);
          await writeAllowedGroups(allowedGroups);
          conn.sendMessage(chatId, `✅ Grup dengan ID \`${targetId}\` telah diizinkan.`, { parse_mode: 'Markdown', reply_to_message_id: m.message_id });
        } else {
          conn.sendMessage(chatId, `⚠️ Grup dengan ID \`${targetId}\` sudah diizinkan.`, { parse_mode: 'Markdown', reply_to_message_id: m.message_id });
        }
      } else if (action === 'remove') {
        const index = allowedGroups.findIndex(g => g.id === targetId);
        if (index !== -1) {
          allowedGroups.splice(index, 1);
          await writeAllowedGroups(allowedGroups);
          conn.sendMessage(chatId, `❌ Izin grup dengan ID \`${targetId}\` telah dicabut.`, { parse_mode: 'Markdown', reply_to_message_id: m.message_id });
        } else {
          conn.sendMessage(chatId, `⚠️ Grup dengan ID \`${targetId}\` tidak ada dalam daftar yang diizinkan.`, { parse_mode: 'Markdown', reply_to_message_id: m.message_id });
        }
      }
    } else {
      conn.sendMessage(chatId, 'Perintah tidak valid. Gunakan `add` atau `remove`.', { reply_to_message_id: m.message_id });
    }
  } else {
    // Tampilkan daftar grup jika tidak ada argumen tambahan
    let allowedGroups = await readAllowedGroups();
    let message = `**Daftar Grup yang Diizinkan:**\n\n`;
    if (allowedGroups.length === 0) {
      message += 'Tidak ada grup yang diizinkan saat ini.';
    } else {
      for (const group of allowedGroups) {
        message += `├─ ID: \`${group.id}\`\n`;
        message += `└─ Nama: ${group.name}\n`;
      }
    }
    message += '\n**Cara Penggunaan:**\n';
    message += '`/izinkan` - Mengizinkan grup saat ini (hanya owner)\n';
    message += '`/izinkan add <ID_grup>` - Mengizinkan grup lain\n';
    message += '`/izinkan remove <ID_grup>` - Menghapus izin grup';

    return conn.sendMessage(chatId, message, { parse_mode: 'Markdown' });
  }
};

handler.before = async (m, { conn }) => {
    const chatId = m.chat.id;
    const chatType = m.chat.type;
    const text = m.text || '';
    const isCommand = text.startsWith('/');
    
    const bypassCommands = ['/start', '/menu', '/izinkan'];
    const command = text.split(' ')[0].toLowerCase();

    if (chatType === 'private' || bypassCommands.includes(command)) {
        return;
    }

    if (chatType === 'group' && isCommand) {
        const allowedGroups = await readAllowedGroups();
        if (!allowedGroups.some(g => g.id === chatId.toString())) {
            conn.sendMessage(chatId, '⚠️ Bot tidak diizinkan di grup ini. Silakan hubungi Ubed @Ubed2407bot (username)', {
                reply_to_message_id: m.message_id
            });
            throw new Error('Bot not allowed in this group.');
        }
    }
};

handler.command = ['izinkan'];
handler.tags = ['owner'];
handler.help = ['izinkan [add/remove] <ID>', 'izinkan'];

export default handler;
