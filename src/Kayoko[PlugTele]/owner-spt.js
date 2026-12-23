import fs from 'fs';
import syntaxError from 'syntax-error';
import path from 'path';
import chalk from 'chalk';
import { fileURLToPath } from 'url';

const _fs = fs.promises;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let handler = async ({ conn, m, args, usedPrefix, command }) => {
    const text = args.join(' ');
    if (!text) {
        return conn.sendMessage(m.chat.id, 
            `Penggunaan: */${command}* <nama_file>\nContoh: */${command}* myplugin.js`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    }

    if (!m.reply_to_message || !m.reply_to_message.text) {
        return conn.sendMessage(m.chat.id, `Balas (reply) kode yang ingin Anda simpan!`, {
            reply_to_message_id: m.message_id
        });
    }

    const fileContent = m.reply_to_message.text;
    let filename = text.trim();
    let fileExtension = '';

    const isESM = /import\s+.*?from\s+['"].*?['"]|export\s+(default|const|function|class)/.test(fileContent);
    const isCJS = /require\s*\(\s*['"].*?['"]\s*\)|module\.exports|exports\./.test(fileContent);

    if (isESM && !filename.endsWith('.mjs') && !filename.endsWith('.js')) {
        fileExtension = '.js';
    } else if (isCJS && !filename.endsWith('.cjs') && !filename.endsWith('.js')) {
        fileExtension = '.cjs';
    } else if (!filename.match(/\.(js|cjs|mjs)$/)) {
        fileExtension = '.js';
    }

    if (!filename.match(/\.(js|cjs|mjs)$/)) {
        filename += fileExtension;
    }

    const baseDir = path.resolve(process.cwd());
    const targetDir = path.join(baseDir, 'plugins_tele');
    const targetPath = path.join(targetDir, filename);

    try {
        syntaxError(fileContent, filename, {
            sourceType: isESM ? 'module' : 'script',
            allowReturnOutsideFunction: true,
            allowAwaitOutsideFunction: true
        });
    } catch (e) {
        return conn.sendMessage(m.chat.id, 
            `❌ *Syntax Error:*\n\n${e.message}`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    }

    try {
        if (!fs.existsSync(targetDir)) {
            await _fs.mkdir(targetDir, { recursive: true });
        }

        await _fs.writeFile(targetPath, fileContent);
        conn.sendMessage(m.chat.id, 
            `✅ Plugin berhasil disimpan:\n` +
            `📄 Nama: *${filename}*\n` +
            `📁 Lokasi: *plugins_tele/${filename}*\n` +
            `📦 Tipe: *${isESM ? 'ES Module' : isCJS ? 'CommonJS' : 'Unknown'}*`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
        console.log(chalk.green(`[SIMPAN PLUGIN TELE] '${filename}' disimpan ke plugins_tele.`));
    } catch (e) {
        console.error(chalk.red(`[ERROR SIMPAN PLUGIN TELE] ${filename}:`), e);
        conn.sendMessage(m.chat.id, `❌ Gagal menyimpan file: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.command = ['spt'];
handler.rowner = true;

export default handler;