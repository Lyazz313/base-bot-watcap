import config from '../../settings.js';
import { createUser, createServer } from '../../lib/pterodactyl.js';
import { saveGiveaway, getGiveaway, deleteGiveaway } from '../../lib/database.js';

export default {
  name: "giveaway",
  description: "Giveaway Full Features (Public Server)",
  register: (bot) => {

    const initSession = (ctx) => {
      ctx.session = ctx.session || {};
    };

    bot.command('cgg', async (ctx) => {
      if (ctx.from.id.toString() !== config.ownerId.toString()) return;
      initSession(ctx);
      ctx.session.waitingScript = false;

      await ctx.replyWithHTML("<b>🎁 GIVEAWAY MENU (PUBLIC)</b>\nPilih jenis hadiah:", {
        reply_markup: {
          inline_keyboard: [
            [{ text: "🌍 Panel Public", callback_data: "gt_p" }, { text: "📜 Script Bot", callback_data: "gt_s" }]
          ]
        }
      });
    });

    bot.action('gt_p', async (ctx) => {
      const keyboard = [];
      let row = [];
      for (let i = 1; i <= 10; i++) {
        row.push({ text: `${i}GB`, callback_data: `gs_p_${i}gb` });
        if (row.length === 2) { keyboard.push(row); row = []; }
      }
      if (row.length > 0) keyboard.push(row);
      keyboard.push([{ text: "🚀 Unlimited", callback_data: "gs_p_unlimited" }]);
      
      await ctx.editMessageText("<b>📏 Pilih RAM Hadiah (PUBLIC):</b>", { 
        parse_mode: 'HTML', 
        reply_markup: { inline_keyboard: keyboard } 
      }).catch(() => {});
    });

    bot.action(/gs_p_(.+)/, async (ctx) => {
      const ram = ctx.match[1];
      const code = `RD-${Math.random().toString(36).toUpperCase().slice(-4)}`;
      
      try {
        saveGiveaway({ code, type: 'p', prize: `Panel Public ${ram.toUpperCase()}`, ram });

        const caption = 
          `✅ <b>Panel Public Giveaway Dibuat!</b>\n` +
          `══════════════════════\n` +
          `🎫 <b>Code:</b> <code>${code}</code>\n` +
          `📏 <b>RAM:</b> ${ram.toUpperCase()}\n` +
          `══════════════════════\n\n` +
          `<b>📝 INSTRUKSI SHARE:</b>\n` +
          `🎁 <b>GIVEAWAY PANEL PUBLIC FREE!</b>\n` +
          `Hadiah: Panel RAM ${ram.toUpperCase()}\n\n` +
          `Cara Claim:\n` +
          `1. Masuk ke @${ctx.botInfo.username}\n` +
          `2. Ketik: <code>/rd ${code}</code>\n\n` +
          `<i>Siapa cepat dia dapat! ⚡️</i>`;

        await ctx.editMessageText(caption, { parse_mode: 'HTML' });
      } catch (e) {
        ctx.reply("❌ Gagal menyimpan data giveaway ke database.");
      }
    });

    bot.action('gt_s', async (ctx) => {
      initSession(ctx);
      ctx.session.waitingScript = true;
      await ctx.editMessageText("<b>📁 Kirim File ZIP Script sekarang!</b>", { parse_mode: 'HTML' });
    });

    bot.on('document', async (ctx) => {
      initSession(ctx);
      if (ctx.from.id.toString() !== config.ownerId.toString()) return;
      if (!ctx.session.waitingScript) return;
      
      const code = `RD-${Math.random().toString(36).toUpperCase().slice(-4)}`;
      const fileName = ctx.message.document.file_name;
      const fileId = ctx.message.document.file_id;

      try {
        saveGiveaway({ code, type: 's', prize: fileName, fileId: fileId });
        ctx.session.waitingScript = false;

        const caption = 
          `✅ <b>Script Giveaway Berhasil Dibuat!</b>\n` +
          `══════════════════════\n` +
          `🎫 <b>Code:</b> <code>${code}</code>\n` +
          `📁 <b>File:</b> ${fileName}\n` +
          `══════════════════════\n\n` +
          `<b>📝 INSTRUKSI SHARE:</b>\n` +
          `🎁 <b>GIVEAWAY SCRIPT BOT FREE!</b>\n` +
          `Hadiah: Script ${fileName}\n\n` +
          `Cara Claim:\n` +
          `1. Masuk ke @${ctx.botInfo.username}\n` +
          `2. Ketik: <code>/rd ${code}</code>\n\n` +
          `<i>Buruan claim sebelum keduluan orang lain! 🚀</i>`;

        await ctx.replyWithHTML(caption);
      } catch (e) {
        ctx.reply("❌ Error saat menyimpan file script.");
      }
    });

    bot.command('rd', async (ctx) => {
      const args = ctx.message.text.split(' ');
      if (args.length < 2) return ctx.reply("⚠️ Format: /rd [KODE]");
      
      const code = args[1].toUpperCase();
      const data = getGiveaway(code);
      if (!data) return ctx.reply("❌ Kode salah atau sudah hangus!");

      const msgWait = await ctx.reply("⏳ Memproses hadiah, mohon tunggu...");

      try {
        if (data.type === 'p') {
          const specs = { 
            '1gb':[1024,1024,50], '2gb':[2048,2048,100], '3gb':[3072,3072,150], '4gb':[4096,4096,200], '5gb':[5120,5120,250],
            '6gb':[6144,6144,300], '7gb':[7168,7168,350], '8gb':[8192,8192,400], '9gb':[9216,9216,450], '10gb':[10240,10240,500],
            'unlimited':[0,0,0] 
          };
          const spec = specs[data.ram] || specs['1gb'];
          const [m, d, c] = spec;
          
          const uName = `pub${Math.floor(1000 + Math.random() * 8999)}`;
          const uPass = uName + "win";
          
          const uP = await createUser(uName, `${uName}@publicgv.com`, uName, uPass, 'public');
          await createServer(`GV-PUB-${data.ram.toUpperCase()}`, "Giveaway", uP.id, { ram: m, disk: d, cpu: c }, 'public');

          await ctx.replyWithHTML(
            `🎉 <b>REDEEM BERHASIL!</b>\n\n` +
            `🌍 Tipe: <b>PUBLIC SERVER</b>\n` +
            `📦 Hadiah: ${data.prize}\n` +
            `👤 User: <code>${uName}</code>\n` +
            `🔑 Pass: <tg-spoiler>${uPass}</tg-spoiler>`, 
            {
              reply_markup: { inline_keyboard: [[{ text: "🔗 Login Public", url: config.pterodactyl.public.domain }]] }
            }
          );
        } else {
          await ctx.replyWithDocument(data.fileId, { 
            caption: `🎉 <b>REDEEM BERHASIL!</b>\n📦 Hadiah: ${data.prize}` 
          });
        }

        deleteGiveaway(code);

        if (config.channelId) {
          const botUsername = ctx.botInfo.username;
          await ctx.telegram.sendMessage(config.channelId, 
            `🎊 <b>PEMENANG GIVEAWAY</b> 🎊\n` +
            `══════════════════════\n` +
            `👤 <b>Pemenang:</b> ${ctx.from.first_name}\n` +
            `🎁 <b>Hadiah:</b> ${data.prize}\n` +
            `🎫 <b>Kode:</b> <code>${code}</code>\n` +
            `✅ <b>Status:</b> Sukses Terkirim\n` +
            `══════════════════════`, { 
              parse_mode: 'HTML',
              reply_markup: {
                inline_keyboard: [
                  [{ text: '🛒 Buy Now', url: `https://t.me/${botUsername}?start=buypanel` }]
                ]
              }
            });
        }
      } catch (e) { 
        console.error(e);
        ctx.reply(`❌ Gagal: ${e.message}`); 
      } finally {
        ctx.telegram.deleteMessage(ctx.chat.id, msgWait.message_id).catch(() => {});
      }
    });

    bot.command('dc', async (ctx) => {
      if (ctx.from.id.toString() !== config.ownerId.toString()) return;
      const args = ctx.message.text.split(' ');
      if (args.length < 2) return ctx.reply("Gunakan: /dc [KODE]");
      deleteGiveaway(args[1].toUpperCase());
      await ctx.reply("🗑 Kode berhasil dihapus.");
    });

  }
};