import axios from "axios";

let conversations = {}; // Penyimpanan percakapan pengguna
const timeout = 60000; // 1 menit

// Fungsi untuk percakapan AI, tidak ada perubahan karena platform-agnostik
const chatWithAI = async (text, logic) => {
    try {
        let response = await axios.post("https://chateverywhere.app/api/chat/", {
            "model": {
                "id": "gpt-4",
                "name": "GPT-4",
                "maxLength": 32000,
                "tokenLimit": 8000,
                "completionTokenLimit": 5000,
                "deploymentName": "gpt-4"
            },
            "messages": [
                {
                    "pluginId": null,
                    "content": text,
                    "role": "user"
                }
            ],
            "prompt": logic,
            "temperature": 0.5
        }, {
            headers: {
                "Accept": "/*/",
                "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, seperti Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
            }
        });
        return response.data;
    } catch (error) {
        console.error(`[ERROR] Gagal mendapatkan respons dari AI:`, error);
        return null;
    }
};

const handler = async ({ conn, m, args }) => {
    const text = args.join(" ");

    if (!text && !m.reply_to_message) {
        return conn.sendMessage(m.chat.id, `📌 Apa yang ingin kamu tanyakan, sensei?\n\nContoh: */aiubed* Halo bot`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    }

    try {
        await conn.sendChatAction(m.chat.id, 'typing');
        const loadingMessage = await conn.sendMessage(m.chat.id, '💬 Sedang memproses...', { reply_to_message_id: m.message_id });

        let d = new Date();
        let locale = 'id';
        let jam = d.toLocaleTimeString("en-US", { timeZone: "Asia/Jakarta" });
        let hari = d.toLocaleDateString(locale, { weekday: 'long' });
        let tgl = d.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });

        let logic = `Kamu adalah Ubed. Kamu pemalu, manja, mudah marah, tapi peka. Kamu dibuat oleh Ubed. Gunakan kata khas *sensei* untuk panggilan orang. Gunakan emoji dalam setiap jawaban agar terasa lebih ekspresif. Gunakan format tanggal ${tgl}, jam ${jam}, hari ${hari}`;

        let userId = m.from.id.toString();

        // **🗨️ Menjaga kelangsungan percakapan**
        const quoted = m.reply_to_message;
        if (quoted && quoted.from.is_bot && quoted.text?.includes("[AI-UBED]")) {
            conversations[userId] = `${conversations[userId] || ""}\nUser: ${text}`;
        } else {
            conversations[userId] = `User: ${text}`;
        }

        let response = await chatWithAI(conversations[userId], logic);
        await conn.deleteMessage(m.chat.id, loadingMessage.message_id);

        if (!response) {
            await conn.sendMessage(m.chat.id, "❌ Maaf, terjadi kesalahan dalam memproses jawaban.", {
                reply_to_message_id: m.message_id
            });
            return;
        }

        conversations[userId] += `\nBot: ${response}`;

        await conn.sendMessage(m.chat.id, `[AI-UBED] ${response}`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

        // Hapus percakapan setelah 1 menit
        setTimeout(() => {
            delete conversations[userId];
        }, timeout);

    } catch (e) {
        console.error(`[ERROR] Terjadi kesalahan:`, e);
        await conn.sendMessage(m.chat.id, `❌ Terjadi error: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ["ai <teks>", "ai <teks>"];
handler.tags = ["ai"];
handler.command = ["ai", "ai"];

export default handler;