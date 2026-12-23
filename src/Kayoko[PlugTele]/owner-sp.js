import fs from 'fs'
import syntaxError from 'syntax-error'
import path from 'path'
import chalk from 'chalk'

const _fs = fs.promises

const handler = async ({ conn, m, text }) => {
  const chatId = m.chat.id
  const messageId = m.message_id

  const command = m.text?.split(' ')[0]?.replace('/', '') || 'sp'

  if (!text) {
    return await conn.sendMessage(chatId, `
📌 Penggunaan: /${command} <nama_file>
Contoh: /${command} myplugin
`.trim(), {
      reply_to_message_id: messageId
    })
  }

  const reply = m.reply_to_message
  if (!reply || !reply.text) {
    return await conn.sendMessage(chatId, '❌ Balas (reply) pesan yang berisi kode plugin JavaScript.', {
      reply_to_message_id: messageId
    })
  }

  const fileContent = reply.text
  let filename = text.trim()
  let fileExtension = ''

  const isESM = /import\s+.*?from\s+['"].*?['"]|export\s+(default|const|function|class)/.test(fileContent)
  const isCJS = /require\s*\(\s*['"].*?['"]\s*\)|module\.exports|exports\./.test(fileContent)

  if (isESM && !filename.endsWith('.mjs') && !filename.endsWith('.js')) {
    fileExtension = '.js'
  } else if (isCJS && !filename.endsWith('.cjs') && !filename.endsWith('.js')) {
    fileExtension = '.cjs'
  } else if (!isESM && !isCJS && !filename.match(/\.(js|cjs|mjs)$/)) {
    fileExtension = '.js'
  }

  if (!filename.match(/\.(js|cjs|mjs)$/)) {
    filename += fileExtension
  }

  const baseDir = process.cwd()
  const targetPath = path.join(baseDir, 'plugins', filename)

  try {
    syntaxError(fileContent, filename, {
      sourceType: isESM ? 'module' : 'script',
      allowReturnOutsideFunction: true,
      allowAwaitOutsideFunction: true
    })
  } catch (e) {
    return await conn.sendMessage(chatId, `❌ *Syntax Error:*\n\n${e.message}`, {
      reply_to_message_id: messageId,
      parse_mode: 'Markdown'
    })
  }

  try {
    const dir = path.dirname(targetPath)
    if (!fs.existsSync(dir)) {
      await _fs.mkdir(dir, { recursive: true })
    }

    await _fs.writeFile(targetPath, fileContent)

    await conn.sendMessage(chatId, `
✅ Plugin berhasil disimpan:
• Nama: *${filename}*
• Lokasi: *plugins/${filename}*
• Tipe: *${isESM ? 'ES Module' : isCJS ? 'CommonJS' : 'Unknown'}*
`.trim(), {
      reply_to_message_id: messageId,
      parse_mode: 'Markdown'
    })

    console.log(chalk.green(`[SAVE PLUGIN] '${filename}' disimpan.`))
  } catch (e) {
    console.error(chalk.red(`[SAVE PLUGIN ERROR] ${filename}:`), e)
    return await conn.sendMessage(chatId, `❌ Gagal menyimpan file:\n${e.message}`, {
      reply_to_message_id: messageId
    })
  }
}

handler.command = ['sp', 'saveplugin']
handler.help = ['sp <nama_file>']
handler.tags = ['owner']
handler.private = true
handler.rowner = true

export default handler