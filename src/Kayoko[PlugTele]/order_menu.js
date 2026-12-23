const loadingBar = async (conn, msg, text = 'Loading Menu') => {
  const chatId = msg.chat.id;
  let sentMsg = await conn.sendMessage(chatId, `${text}\n\n[░░░░░░░░░░] 0%`);

  for (let i = 1; i <= 10; i++) {
    let bar = '█'.repeat(i) + '░'.repeat(10 - i);
    let percent = i * 10;

    await new Promise(res => setTimeout(res, 50));

    await conn.editMessageText(
      `${text}\n\n[${bar}] ${percent}%`,
      {
        chat_id: chatId,
        message_id: sentMsg.message_id
      }
    ).catch(() => {});
  }

  return sentMsg;
};

// MENGGUNAKAN FORMAT HTML AGAR LEBIH AMAN (Bebas dari Bug Markdown)
const getMainMenuText = (from) => {
  const username = from.username ? `@${from.username}` : '-';
  // Melindungi nama user dari karakter HTML sensitif
  const safeName = (from.first_name || 'User').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  
  return `
👋 Halo <b>${safeName}</b>

━━━━━━━━━━━━━━━━━━━━━━━
👤 <b>INFORMASI USER</b>
━━━━━━━━━━━━━━━━━━━━━━━
• Username : ${username}
• ID       : <code>${from.id}</code>

━━━━━━━━━━━━━━━━━━━━━━━
🛒 <b>MENU TRANSAKSI</b>
━━━━━━━━━━━━━━━━━━━━━━━
• /buyadp
• /buyam
• /buyscript
• /buypanel
• /riwayatorder
• /buyress
━━━━━━━━━━━━━━━━━━━━━━━
✨ Gunakan bot dengan bijak.
`.trim();
};

const getOwnerMenuText = () => {
  return `
━━━━━━━━━━━━━━━━━━━━━━━━━
🔌 <b>KHUSUS OWNER</b>
━━━━━━━━━━━━━━━━━━━━━━━━━
│ • /installmodule
│ • /addplugin
│ • /delplugin
│ • /listplugin
│ • /getplugin
│ • /backupsc
│ • /restart
━━━━━━━━━━━━━━━━━━━━━━━━━
👥 <b>MANAJEMEN OWNER</b>
━━━━━━━━━━━━━━━━━━━━━━━━━
│ • /cadmin
│ • /addam
│ • /cekstock
│ • /delstock
│ • /address
│ • /delress
│ • /cekress
│ • /listress
│ • /listadmin
│ • /deladmin
│ • /clearsrv
│ • /clearofflineserver
│ • /listpanel
│ • /delpanel
━━━━━━━━━━━━━━━━━━━━━━━━━
📦 <b>MENU RESELLER PANEL</b>
━━━━━━━━━━━━━━━━━━━━━━━━━
│ • /createpanel
│ • /cekress
`.trim();
};

const handler = async ({ conn, m, args }) => {
  const command = m.text.slice(1).split(/ +/)[0].toLowerCase();

  if (command === 'order') {
    const load = await loadingBar(conn, m, '⏳ Menyiapkan menu...');
    await conn.deleteMessage(m.chat.id, load.message_id).catch(() => {});

    await conn.sendPhoto(
      m.chat.id,
      global.foto,
      {
        caption: getMainMenuText(m.from),
        parse_mode: 'HTML', // Diubah ke HTML
        reply_markup: {
          inline_keyboard: [
            [
              { text: "📊 Status Bot", callback_data: "order_ping" },
              { text: "🛒 Beli Panel", callback_data: "order_buypanel" }
            ],
            [
              { text: "📦 Riwayat Order", callback_data: "order_riwayatorder" }
            ],
            [
              { text: "👑 Owner & Ress", callback_data: "order_menuowner" }
            ]
          ]
        }
      }
    );
  } 
  
  else if (command === 'menuowner') {
    const load = await loadingBar(conn, m, '⏳ Membuka menu owner & reseller panel...');
    await conn.deleteMessage(m.chat.id, load.message_id).catch(() => {});

    await conn.sendPhoto(
      m.chat.id,
      global.foto,
      {
        caption: getOwnerMenuText(),
        parse_mode: 'HTML', // Diubah ke HTML
        reply_markup: {
          inline_keyboard: [
            [{ text: "🔙 Back to Menu", callback_data: "order_main" }],
            [{ text: "📞 Hubungi Owner", url: "https://t.me/XiaZira_FlorynSupport" }]
          ]
        }
      }
    );
  }
};

handler.command = ['order']
handler.help = ['order']
handler.tags = ['main'];

handler.callback = async ({ conn, callback_query, m }) => {
  const data = callback_query.data;
  const chatId = m.chat.id;
  const from = callback_query.from;

  if (data === 'order_main') {
    await conn.editMessageMedia(
      {
        type: 'photo',
        media: global.foto,
        caption: getMainMenuText(from),
        parse_mode: 'HTML' // Diubah ke HTML
      },
      {
        chat_id: chatId,
        message_id: m.message_id,
        reply_markup: {
          inline_keyboard: [
            [
              { text: "📊 Status Bot", callback_data: "order_ping" },
              { text: "🛒 Beli Panel", callback_data: "order_buypanel" }
            ],
            [
              { text: "📦 Riwayat Order", callback_data: "order_riwayatorder" }
            ],
            [
              { text: "👑 Owner & Ress", callback_data: "order_menuowner" }
            ]
          ]
        }
      }
    ).catch(() => {});
  } 
  
  else if (data === 'order_menuowner') {
    await conn.editMessageMedia(
      {
        type: 'photo',
        media: global.foto,
        caption: getOwnerMenuText(),
        parse_mode: 'HTML' // Diubah ke HTML
      },
      {
        chat_id: chatId,
        message_id: m.message_id,
        reply_markup: {
          inline_keyboard: [
            [{ text: "🔙 Back to Menu", callback_data: "order_main" }],
            [{ text: "📞 Hubungi Owner", url: "https://t.me/XiaZira_FlorynSupport" }]
          ]
        }
      }
    ).catch(() => {});
  } 
  
  else {
    const targetCommand = data.replace('order_', '');
    await conn.sendMessage(chatId, `/${targetCommand}`);
  }
};

export default handler;