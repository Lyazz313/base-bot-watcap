/*
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🌿 KAYOKO MULTIVERSE - SYSTEM CORE 🌿
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

[ 👑 DEVELOPER ]
➤ alyadziruスジ |•| Ceo Founder XiaZira_Floryn Communityy

[ 📢 OFFICIAL CHANNEL ]
➤ https://whatsapp.com/channel/0029VbBzTBQCBtx7cp7d2l2T

[ 🌏 COMMUNITY ]
➤ XiaZira Floryn Community 🌊

[ 🎵 TIKTOK ]
➤ https://tiktok.com/@piuciyu

[ 📸 INSTAGRAM ]
➤ https://instagram.com/yui_risu67

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🍃 Powered By Nature Technology 🍃
⚡ Kayoko Engine • Multiverse Edition
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
*/

process.on('uncaughtException', (err) => console.log('❌ Uncaught Exception:', err));
process.on('unhandledRejection', (reason) => console.log('❌ Unhandled Rejection:', reason));
import console from 'node:console';
import chalk from 'chalk';
import pino from 'pino';
import readline from 'readline';
import fs from 'fs';
import path from 'path';
import { Boom } from '@hapi/boom';
import moment from 'moment-timezone';
import {
    default as makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    makeCacheableSignalKeyStore,
    jidDecode,
    downloadMediaMessage,
    Browsers,
    fetchLatestBaileysVersion,
} from '@whiskeysockets/baileys';
import {
    Client,
    GatewayIntentBits,
    Events,
    EmbedBuilder
} from 'discord.js';
import { handler, participantsUpdate, onCall } from './handler.js'
import { init, config } from './settings.js';
import { getBuffer, getSizeMedia } from './src/core/message.js';
import { imageToWebp, videoToWebp, writeExifImg, writeExifVid } from './src/lib/exif.js';
import MediaHandler from './src/core/media.js';
import { setupBot } from './src/lib/setup.js';
import { smsg } from './src/core/serialize.js';
import { useSQLiteAuthState } from './src/auth/index.js';
import { dbGame } from './assets/games/dbgame.js';

const USE_PAIRING_CODE = true;
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
})

function question(query) {
    process.stdin.resume();
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });
    return new Promise((resolve) => {
        rl.question(query, (ans) => {
            rl.close();
            resolve(ans);
        });
    });
}

const ownerNumber = '6285973056944'
const botName = global.namebot
const author = global.author
const mode = global.settings?.self ? "self👥" : "public🌍"
const uptime = process.uptime()
const nodeVer = process.version
const time = moment().tz("Asia/Jakarta").format("DD/MM/YYYY HH:mm:ss")
const fkontak = {
    "key": {
        "participant": '0@s.whatsapp.net',
        "remoteJid": "0@s.whatsapp.net",
        "fromMe": false,
        "id": "Halo",
    },
    "message": {
        "conversation": `✨ Anda Telah Login Ke ${botName}! ✨`,
    }
};
const more = String.fromCharCode(8206)
const readmore = more.repeat(4001)
let ip = "Unknown"
try {
    const res = await axios.get("https://api.ipify.org?format=json")
    ip = res.data.ip
} catch { }

let deskripsi = `💥 *DUAR* 💥${readmore}
╭━━━〔 🚀 BOT ONLINE REPORT 〕━━━⬣
┃ 🤖 Bot Name   : ${botName}
┃ 🌍 Mode       : ${mode}
┃ 🕒 Time       : ${time}
┃ 🌐 VPS IP     : ${ip}
┃
┃ ⚙️ Node Ver   : ${nodeVer}
┃ ⏳ Uptime     : ${Math.floor(uptime)} /sec
╰━━━━━━━━━━━━━━━━━━━━━━⬣

Bot berhasil pairing dan siap digunakan.
Powered by ${author}`

const mulaiTindakan = [
    { header: '🌊 List Menu Kayoko', title: 'Start Your Adventure!', description: 'Mulai Petualangan Dengan .menu!', id: '.menu' },
    { header: '🏠 Our Home', title: 'Gabung Ke Komunitas Sekarang Juga!', description: 'Join Our Home!', id: '.botgc' },
    { header: '📈 Lihat Statistik Server', title: 'Lihat Kecepatan Bot', description: 'Kecepatan Server⚡', id: '.ping' },
    { header: 'ℹ️ Info Bot', title: 'Informasi umum tentang bot', description: 'Uptime, mode, dll.', id: '.sc' }
];
let interactiveButtons = [
    {
        name: 'single_select',
        buttonParamsJson: JSON.stringify({
            title: 'Continue Adventure',
            sections: [{ title: 'Pilih Tindakan Selanjutnya!', highlight_label: 'Pilih Salah Satu', rows: mulaiTindakan }]
        })
    },
    {
        name: 'cta_url',
        buttonParamsJson: JSON.stringify({
            display_text: 'Developer Channel',
            url: 'https://whatsapp.com/channel/0029VbBzTBQCBtx7cp7d2l2T',
            merchant_url: 'https://whatsapp.com/channel/0029VbBzTBQCBtx7cp7d2l2T'
        })
    }
];
const jid = ownerNumber + '@s.whatsapp.net'

async function sendConnectedMessage(kayoko) {
    try {
        await kayoko.sendMessage(jid, {
            product: {
                productImage: { url: global.foto },
                productId: '9999999999999999',
                title: null,
                description: `Kayoko Multiverse By ${author}`,
                currencyCode: 'IDR',
                priceAmount1000: '0',
                retailerId: 'Bot Sudah Tersambung!',
                url: global.tt,
                productImageCount: 1
            },
            businessOwnerJid: '6285973056944@s.whatsapp.net', // Ganti dengan nomor owner Anda
            caption: deskripsi,
            title: `${author}`,
            subtitle: `Kayoko Multiverse 🌿`,
            footer: `> ${botName}`,
            interactiveButtons: interactiveButtons,
            hasMediaAttachment: false
        }, { quoted: fkontak });

    } catch (err) {
        console.log('❌ Gagal kirim connected message:', err.message)
    }
}

async function connectToWhatsApp() {
    const { version, isLatest } = await fetchLatestBaileysVersion();

    const { state, saveCreds } = await useSQLiteAuthState('kayoko_session', {
        dbDir: './KayokoSessions'
    });
    const logger = pino({ level: 'silent' });
    const kayoko = makeWASocket({
        version,
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(state.keys, logger),
        },
        logger,
        printQRInTerminal: !USE_PAIRING_CODE,
        browser: Browsers.ubuntu('Chrome'),
    });

    await setupBot(kayoko, null);

    kayoko.public = true;
    const deviceName = init.customPair;

    if (USE_PAIRING_CODE && !kayoko.authState.creds.registered) {
        const verifiedPhoneNumber = await dbGame(question, deviceName);

        const sleep = ms => new Promise(r => setTimeout(r, ms));

        try {
            const code = await kayoko.requestPairingCode(verifiedPhoneNumber, deviceName);
            console.log(chalk.hex('#00BFFF').bold('Kode Pairing Kamu ^-^'))
            console.log(chalk.hex('#87CEEB').bold('╔════════╗'))
            console.log(chalk.hex('#00BFFF').bold(code))
            console.log(chalk.hex('#87CEEB').bold('╚════════╝'))
            console.log()
            console.log(chalk.cyan.bold('                        WhatsApp × Telegram × Discord'))
            console.log()
            console.log(chalk.hex('#DC143C').bold('\n✅ Gunakan kode ini di perangkat (HP) Anda untuk login. Atau scan QR code jika pairing code tidak berhasil.'))

        } catch (e) {
            console.log(chalk.red('❌ Gagal meminta kode pairing dari WhatsApp! pastikan anda sudah benar benar login'),
                e.message
            );
        }
    }

    kayoko.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, receivedPendingNotifications } = update;

        if (connection === 'connecting') {
            console.log(chalk.yellow('Menghubungkan ke WhatsApp...'));
        }

        if (connection === 'close') {
            const reason = new Boom(lastDisconnect?.error)?.output?.statusCode;
            const shouldReconnect = reason !== DisconnectReason.loggedOut;

            console.log(chalk.red(`Koneksi tertutup: ${reason}`));

            if (reason === DisconnectReason.badSession) {
                console.log(chalk.red('Session rusak, hapus folder auth dan restart.'));
                process.exit(1);
            } else if (reason === DisconnectReason.connectionClosed) {
                console.log(chalk.yellow('Koneksi ditutup, menyambung ulang...'));
                connectToWhatsApp();
            } else if (reason === DisconnectReason.connectionLost) {
                console.log(chalk.yellow('Koneksi terputus, menyambung ulang...'));
                connectToWhatsApp();
            } else if (reason === DisconnectReason.connectionReplaced) {
                console.log(chalk.red('Sesi digantikan oleh koneksi baru.'));
                process.exit(1);
            } else if (reason === DisconnectReason.loggedOut) {
                console.log(chalk.red('Bot di-logout. Hapus folder auth dan restart.'));
                process.exit(1);
            } else if (reason === DisconnectReason.restartRequired) {
                console.log(chalk.yellow('Restart diperlukan, menyambung ulang...'));
                connectToWhatsApp();
            } else if (reason === DisconnectReason.timedOut) {
                console.log(chalk.yellow('Koneksi timeout, menyambung ulang...'));
                connectToWhatsApp();
            } else if (shouldReconnect) {
                console.log(chalk.yellow(`Menyambung ulang... (${reason})`));
                connectToWhatsApp();
            }
        }

        if (connection === 'open') {
            const phoneNumber = kayoko.user.id.split(':')[0];
            // =================== //
            console.log(chalk.hex('#00FF00').bold(`✅ Whatsapp Kayoko Bot terhubung ke WhatsApp:\nwa.me/${phoneNumber}`));
            // =================== //
            if (!global.telegramBotToken) {
                console.warn(chalk.red.bold('⚠️ Token Bot telegram tidak di temukan, bot tidak bisa di jalan kan'));
            } else {
                console.log(chalk.hex('#00BFFF').bold(`\n✅ Telegram Kayoko Bot terhubung ke Telegram\nhttps://t.me/@${global.telegramChatUsn}`))
            }
            // =================== //
            client.once(Events.ClientReady, (c) => {
                console.log(chalk.hex('#0015ff').bold(`✅ Discord Kayoko bot online sebagai ${c.user.tag}:\nhttps://discordapp.com/oauth2/authorize?client_id=${config.clientId}`))
            })
            // =================== //
           /** if (!config.accessToken) {
                console.warn(chalk.red.bold('⚠️ Token Bot Twitter tidak di temukan, bot tidak bisa di jalan kan'));
            } else {
                console.log(chalk.hex('#2f3d4b').bold(`\n✅ Twitter/X Kayoko Bot terhubung ke Twitter/X\nhttps://twitter.com/${global.twitterUsn}`))
            } */

            if (receivedPendingNotifications) {
                console.log(chalk.cyan('Semua notifikasi pending telah diterima.'));
            }
            await sendConnectedMessage(kayoko)
        }
    });

    kayoko.decodeJid = (jid) => {
        if (!jid) return jid;
        if (/:\d+@/gi.test(jid)) {
            const decode = jidDecode(jid);
            return decode?.user && decode?.server ? `${decode.user}@${decode.server}` : jid;
        }
        return jid;
    };

    kayoko.ev.on('messages.upsert', async (chatUpdate) => {
        await handler.call(chatUpdate);
        try {
            const mek = chatUpdate.messages[0];
            if (!mek.message) return;

            const botNumber = kayoko.decodeJid(kayoko.user.id);

            if (mek.key?.remoteJid === "status@broadcast") {
                const features = global.db?.database?.[botNumber]?.features || {};

                if (config.redsw === true) {
                    try {
                        await kayoko.readMessages([mek.key]);

                        if (config.redswrc === true) {
                            const reactions = ["🫪"];
                            const getreact = reactions[Math.floor(Math.random() * reactions.length)];
                            const targetJid = mek.key.remoteJidAlt || mek.key.remoteJid;
                            await kayoko.sendMessage(targetJid, { react: { text: getreact, key: mek.key } });
                            console.log(`melihat sw dari: ${mek.pushName || 'gatau'} ${targetJid}`);
                        }
                    } catch { }
                }
                return;
            }

            if (mek.key.id.startsWith('3EB0') || (mek.key.id.startsWith('BAE5') && mek.key.id.length === 16) || (mek.key.fromMe && mek.key.id.includes('BAE5'))) return;

            const m = await smsg(kayoko, mek, null);
            if (!kayoko.public && !mek.key.fromMe && chatUpdate.type === 'notify') return;


            const { default: msghandler } = await import('./src/kayokoVerse.js');
            msghandler(kayoko, m, chatUpdate, null);
        } catch (error) {
            console.error(chalk.red('Error pesan:'), error);
        }
    });
    kayoko.ev.on('group-participants.update', async (participantUpdate) => {
        await participantsUpdate.call(kayoko, participantUpdate);
    });
    kayoko.ev.on('call', async (callUpdate) => {
        await onCall.call(kayoko, callUpdate);
    });

    kayoko.ev.on('creds.update', saveCreds);
    kayoko.ev.on('error', (err) => console.error(chalk.red('Socket error:'), err));

    setInterval(() => {
        const usedMB = process.memoryUsage().rss / 1024 / 1024;
        if (usedMB >= 1800) {
            console.warn(`⚠️ [Watchdog] Auto-Restart dipicu: Penggunaan RAM mencengangkan (${usedMB.toFixed(2)} MB)`);
            process.exit(1);
        }
    }, 60000);

}

connectToWhatsApp().catch(err => console.error(chalk.red('Fatal error:'), err));