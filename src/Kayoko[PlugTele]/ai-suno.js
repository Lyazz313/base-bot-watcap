import axios from 'axios';
import crypto from 'crypto';

// Fungsi untuk berinteraksi dengan API Suno, tidak ada perubahan karena platform-agnostik
async function suno(prompt, { style = '', title = '', instrumental = false } = {}) {
    if (!prompt) throw new Error('Prompt is required');
    if (typeof instrumental !== 'boolean') throw new Error('Instrumental must be a boolean');

    const { data: cf } = await axios.get('https://api.nekorinn.my.id/tools/rynn-stuff', {
        params: {
            mode: 'turnstile-min',
            siteKey: '0x4AAAAAAAgeJUEUvYlF2CzO',
            url: 'https://songgenerator.io/features/s-45',
            accessKey: '2c9247ce8044d5f87af608a244e10c94c5563b665e5f32a4bb2b2ad17613c1fc'
        }
    });

    const uid = crypto.createHash('md5').update(Date.now().toString()).digest('hex');
    const { data: task } = await axios.post('https://aiarticle.erweima.ai/api/v1/secondary-page/api/create', {
        prompt,
        channel: 'MUSIC',
        id: 1631,
        type: 'features',
        source: 'songgenerator.io',
        style,
        title,
        customMode: false,
        instrumental
    }, {
        headers: {
            uniqueid: uid,
            verify: cf.result.token
        }
    });

    while (true) {
        const { data } = await axios.get(`https://aiarticle.erweima.ai/api/v1/secondary-page/api/${task.data.recordId}`, {
            headers: {
                uniqueid: uid,
                verify: cf.result.token
            }
        });

        if (data?.data?.state === 'success') {
            try {
                let parsed = JSON.parse(data.data.completeData);
                return parsed;
            } catch {
                return data.data.completeData;
            }
        }

        await new Promise(res => setTimeout(res, 1500));
    }
}

const handler = async ({ conn, m, args }) => {
    const text = args.join(' ');
    if (!text) {
        return conn.sendMessage(m.chat.id, `Contoh: */suno* lagu tentang rasa cintaku kepada dia (perempuan), vokalis laki², nada lofi santai`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    }

    const loadingMessage = await conn.sendMessage(m.chat.id, 'Tunggu ya Kak, proses bisa memakan waktu 5-7 Menit...', {
        reply_to_message_id: m.message_id
    });
    
    try {
        let result = await suno(text);

        if (!result?.data?.length) {
            await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
            return conn.sendMessage(m.chat.id, '❌ Gagal dapetin hasil lagu.', {
                reply_to_message_id: m.message_id
            });
        }

        let audioUrl = result.data[0].audio_url;
        let songTitle = result.data[0].title || 'Suno Music';
        let lyrics = result.data[0].prompt || '';

        await conn.deleteMessage(m.chat.id, loadingMessage.message_id);

        await conn.sendAudio(m.chat.id, audioUrl, {
            caption: lyrics ? `*Lirik lagu: ${songTitle}*\n\n${lyrics}` : '',
            fileName: `${songTitle}.mp3`,
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    } catch (e) {
        await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
        conn.sendMessage(m.chat.id, `❌ Error kak: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

// Metadata yang dibutuhkan oleh inti bot Anda
handler.help = ['suno <prompt>'];
handler.tags = ['ai'];
handler.command = ['suno'];

export default handler;