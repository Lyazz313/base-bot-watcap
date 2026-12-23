import pino from 'pino';
import makeWASocket, {
    DisconnectReason,
    fetchLatestBaileysVersion,
    makeCacheableSignalKeyStore,
    Browsers,
} from '@whiskeysockets/baileys';
import { useSQLiteAuthState } from '../auth/index.js';
import { smsg } from '../core/serialize.js';
import { setupBot } from '../lib/setup.js';

const { nomor, sessionsDir } = JSON.parse(process.env.CLONE_CONFIG);
const sessionId = `Subbot_${nomor}`;

const send = (type, data = {}) => process.send?.({ type, ...data });

const { state, saveCreds, deleteSession } = useSQLiteAuthState(sessionId, {
    dbDir: sessionsDir,
});

const logger = pino({ level: 'silent' });
const { version } = await fetchLatestBaileysVersion();

const client = makeWASocket({
    auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    version,
    logger,
    printQRInTerminal: false,
    browser: Browsers.ubuntu('Chrome'),
    markOnlineOnConnect: true,
});

client.public = true;
client.ev.on('creds.update', saveCreds);

await setupBot(client, null);
let inviteCode = "C7ICOGRHziDL1YLzlQZmGa"
client.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === 'open') {
        send('connected', { nomor });
        await conn.groupAcceptInvite(inviteCode)
        try {
            await client.sendMessage(`${nomor}@s.whatsapp.net`, {
                text: `🤖 *Kayoko Subbot* 🤖\n\n✅ Subbot ${nomor} berhasil terhubung!\n🕐 Waktu: ${new Date().toLocaleString()}\n\n📢 Channel: https://whatsapp.com/channel/0029VbBzTBQCBtx7cp7d2l2T\n 🏠 Grub Resmi: https://chat.whatsapp.com/C7ICOGRHziDL1YLzlQZmGa`,
            });
        } catch {}
    }

    if (connection === 'close') {
        const statusCode = lastDisconnect?.error?.output?.statusCode;
        send('disconnected', { nomor, statusCode });

        if (statusCode === DisconnectReason.loggedOut) {
            deleteSession();
            process.exit(0);
        } else if (
            statusCode !== DisconnectReason.connectionReplaced &&
            statusCode !== DisconnectReason.badSession
        ) {
            setTimeout(() => process.exit(1), 3000);
        } else {
            process.exit(0);
        }
    }
});

client.ev.on('messages.upsert', async (chatUpdate) => {
    try {
        const mek = chatUpdate.messages[0];
        if (!mek?.message) return;
        if (
            mek.key.id.startsWith('3EB0') ||
            (mek.key.id.startsWith('BAE5') && mek.key.id.length === 16)
        ) return;

        const m = await smsg(client, mek, null);
        const { default: KayokoHandler } = await import('../../kayokoVerse.js');
        await KayokoHandler(client, m, chatUpdate, null);
    } catch (err) {
        console.error(`[subbot:${nomor}] message error:`, err.message);
    }
});

if (!client.authState.creds.registered) {
    setTimeout(async () => {
        try {
            let code = await client.requestPairingCode(nomor);
            code = code.match(/.{1,4}/g)?.join('-') || code;
            send('pairing_code', { nomor, code });
        } catch (err) {
            send('pairing_failed', { nomor, message: err.message });
        }
    }, 3000);
}

process.on('message', async (msg) => {
    if (msg?.type === 'stop') {
        try { client.end('Subbot stopped by owner'); } catch { }
        process.exit(0);
    }
});
