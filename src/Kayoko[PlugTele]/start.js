import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { performance } from 'perf_hooks';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);
const pluginsDir = path.join(dirname);

const COMMANDS_PER_PAGE = 5;
const MAX_TEXT_LENGTH = 4000;

// Variabel untuk menyimpan cache daftar perintah
let cachedCommands = null;

function escapeMarkdown(text) {
  if (!text) return '';
  return text.replace(/([_*`[\]()])/g, '\\$1');
}

async function generateFullMenuContent(currentPage, name, isOwner) {
  const groups = await loadCommands();
  if (!groups) {
    return { text: 'Gagal memuat daftar plugin.', buttons: null, success: false };
  }

  const allCommands = [];
  for (const [tag, commands] of Object.entries(groups)) {
    allCommands.push({
      tag: tag.charAt(0).toUpperCase() + tag.slice(1),
      commands: commands
    });
  }

  const totalPages = Math.ceil(allCommands.length / COMMANDS_PER_PAGE);
  const startIndex = (currentPage - 1) * COMMANDS_PER_PAGE;
  const endIndex = startIndex + COMMANDS_PER_PAGE;
  const pageCommands = allCommands.slice(startIndex, endIndex);

  let fullTextMessage = `╭━━━━「 *INFO PENGGUNA* 」
┊ *💌 Nama :* ${escapeMarkdown(name)}
┊ *📊 Status :* ${isOwner ? 'Developer' : 'Pengguna'}
┊ *✨ Role :* ${isOwner ? 'Owner' : 'User'}
╰═┅═━––––––─ׄ✧\n`;

  for (const group of pageCommands) {
    fullTextMessage += `╭━━━━「 *${group.tag.toUpperCase()}* 」
┊ ${group.commands.map(cmd => `\`/${escapeMarkdown(cmd)}\``).join('\n┊ ')}
╰═┅═━––––––─ׄ✧\n`;
  }
  
  fullTextMessage += `╭━━━━「 *HALAMAN* 」
┊ *Halaman:* ${currentPage} dari ${totalPages}
╰═┅═━––––––─ׄ✧`;
  
  return { text: fullTextMessage, buttons: createMenuButtons(currentPage, totalPages), success: true };
}

let handler = async ({ conn, m }) => {
  const t = performance.now();
  const name = m.from?.first_name || 'User';
  const userId = m.from?.id;
  const isOwner = global.owner.some(([id]) => id === userId.toString());
  const role = isOwner ? 'Developer' : 'Pengguna';

  const args = m.text?.split(' ') || [];
  let command = m.text?.startsWith('/') ? m.text.split(' ')[0].substring(1) : m.text;

  if (command === 'start' || command === 'menu' || command === 'menu_all') {
    const currentPage = parseInt(args[1]) || 1;
    const { text, buttons, success } = await generateFullMenuContent(currentPage, name, isOwner);

    if (!success) {
      return conn.sendMessage(m.chat.id, text, { reply_to_message_id: m.message_id });
    }

    let captionMessage = text;

    await conn.sendMessage(m.chat.id, captionMessage, {
        reply_markup: buttons,
        reply_to_message_id: m.message_id,
        parse_mode: 'Markdown'
    });
  }
};

async function loadCommands() {
  if (cachedCommands) {
    return cachedCommands;
  }

  const groups = {};
  try {
    const files = await fs.readdir(pluginsDir);
    for (const file of files) {
      if (!file.endsWith('.js')) continue;
      const filePath = path.join(pluginsDir, file);
      const modulePath = `file://${filePath}?v=${Date.now()}`;
      try {
        const plugin = (await import(modulePath)).default;
        if (!plugin?.command || !plugin?.tags) continue;
        const commands = Array.isArray(plugin.command) ? plugin.command : [plugin.command];
        const tags = Array.isArray(plugin.tags) ? plugin.tags : [plugin.tags];
        for (const tag of tags) {
          if (!groups[tag]) groups[tag] = [];
          
          for (const cmd of commands) {
              if (!groups[tag].includes(cmd)) {
                  groups[tag].push(cmd);
              }
          }
        }
      } catch (pluginErr) {
        console.error(`Error loading plugin ${file}:`, pluginErr);
        continue;
      }
    }
    // Simpan hasil ke cache setelah pemuatan
    cachedCommands = groups;
    return groups;
  } catch (err) {
    console.error('Error reading plugins directory:', err);
    return null;
  }
}

function createMenuButtons(currentPage, totalPages) {
  const keyboard = [];
  const paginationRow = [];

  if (totalPages > 1) {
    if (currentPage > 1) {
      paginationRow.push({ text: '◀️ Previous', callback_data: `menu_all ${currentPage - 1}` });
    }
    paginationRow.push({ text: `Page ${currentPage}/${totalPages}`, callback_data: 'menunoop' });
    if (currentPage < totalPages) {
      paginationRow.push({ text: 'Next ▶️', callback_data: `menu_all ${currentPage + 1}` });
    }
  }

  // Baris navigasi yang disesuaikan
  if (paginationRow.length > 0) {
    keyboard.push(paginationRow);
  }

  // Baris tombol dengan 2 tombol per baris untuk kesejajaran
  keyboard.push([
    { text: 'Developer', url: 'https://t.me/@XiaZira_FlorynSupport' },
    { text: 'WhatsApp', url: 'https://wa.me/6285973056944' }
  ]);

  keyboard.push([
    { text: '🏠 Home', callback_data: `menu_all 1` },
    { text: '🔄 Refresh', callback_data: `menu_all ${currentPage}` }
  ]);
  
  // Tombol Close di baris terpisah
  keyboard.push([
    { text: '❌ Close', callback_data: 'menu_close' }
  ]);

  return { inline_keyboard: keyboard };
}

handler.callback = async ({ conn, callback_query }) => {
  const data = callback_query.data;
  const messageId = callback_query.message.message_id;
  const chatId = callback_query.message.chat.id;
  const fromUser = callback_query.from;
  const name = fromUser.first_name || 'User';
  const isOwner = global.owner.some(([id]) => id === fromUser.id.toString());
  
  if (data === 'menunoop') {
    return conn.answerCallbackQuery(callback_query.id, { text: 'Current page indicator', show_alert: false });
  }

  if (data === 'menu_close') {
      await conn.deleteMessage(chatId, messageId);
      return conn.answerCallbackQuery(callback_query.id, { text: 'Menu ditutup.', show_alert: false });
  }

  const args = data.split(' ');
  const pageNum = parseInt(args[1]) || 1;

  const { text, buttons, success } = await generateFullMenuContent(pageNum, name, isOwner);
  
  if (!success) {
      return conn.answerCallbackQuery(callback_query.id, { text: text, show_alert: true });
  }

  let captionMessage = text;
  
  try {
    await conn.editMessageText(captionMessage, {
      chat_id: chatId,
      message_id: messageId,
      parse_mode: 'Markdown',
      reply_markup: buttons
    });
    await conn.answerCallbackQuery(callback_query.id, { text: `Berpindah ke halaman ${pageNum}`, show_alert: false });
  } catch (e) {
    console.error("Gagal mengedit pesan menu:", e);
    await conn.sendMessage(chatId, captionMessage, {
        reply_markup: buttons,
        reply_to_message_id: messageId,
        parse_mode: 'Markdown'
    });
    await conn.answerCallbackQuery(callback_query.id, { text: `Gagal memperbarui menu. Coba lagi.`, show_alert: true });
  }
};

handler.command = ['menu', 'menu_all'];
handler.help = ['menu'];
handler.tags = ['main'];

export default handler;