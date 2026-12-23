import axios from "axios";

// Fungsi untuk menghasilkan gambar dari API, tidak ada perubahan
async function generateImage(prompt, count = 1) {
    try {
        const url = `https://1yjs1yldj7.execute-api.us-east-1.amazonaws.com/default/ai_image?prompt=${encodeURIComponent(prompt)}&aspect_ratio=1:1&link=writecream.com`;

        const headers = {
            "User-Agent":
                "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Mobile Safari/537.36",
            "Referer": "https://www.writecream.com/ai-image-generator-free-no-sign-up/",
        };

        const images = [];
        for (let i = 0; i < count; i++) {
            const response = await axios.get(url, { headers });
            if (response.data && response.data.image_link) {
                images.push(response.data.image_link);
            }
        }
        return { success: true, imageUrls: images };
    } catch (error) {
        return {
            success: false,
            message: "Terjadi kesalahan",
            error: error.response ? error.response.data : error.message,
        };
    }
}

// Handler utama yang akan dipanggil oleh inti bot
const handler = async ({ conn, m, args }) => {
    // Cek apakah ada prompt
    if (!args.length) {
        return conn.sendMessage(m.chat.id, `Promptnya mana, Senpai?\nContoh: /aiimage A chibi anime girl with long yellow hair`, {
            reply_to_message_id: m.message_id
        });
    }

    const loadingMessage = await conn.sendMessage(m.chat.id, "Sabar ya, Senpai, aku buatin gambarnya...", {
        reply_to_message_id: m.message_id
    });

    const prompt = args.join(" ");
    const result = await generateImage(prompt, 4);

    if (result.success) {
        if (result.imageUrls.length === 0) {
            await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
            return conn.sendMessage(m.chat.id, "Yah, gagal bikin gambarnya, Senpai...", {
                reply_to_message_id: m.message_id
            });
        }

        const mediaGroup = result.imageUrls.map(url => ({
            type: 'photo',
            media: url,
        }));
        
        mediaGroup[0].caption = `🖼️ AI Image Generator\n\n🎨 Prompt: ${prompt}\nJadi ${mediaGroup.length} gambar nih, Senpai!`;

        await conn.sendMediaGroup(m.chat.id, mediaGroup, { reply_to_message_id: m.message_id });
        await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
    } else {
        await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
        conn.sendMessage(m.chat.id, `Gagal nih, Senpai: ${result.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

// Metadata yang dibutuhkan oleh inti bot Anda
handler.command = ["aiimage", "aigen"];
handler.help = ["aiimage <prompt>"];
handler.tags = ["ai"];

export default handler;