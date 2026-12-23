import axios from 'axios';

let handler = async ({ conn, m }) => {
    try {
        let ccanime = (await axios.get(`https://raw.githubusercontent.com/ClayzaAubert/library/main/media/cosplayercina.json`)).data;
        let cc = await ccanime[Math.floor(ccanime.length * Math.random())];

        await conn.sendPhoto(m.chat.id, cc, {
            caption: '*ekhmmmm😋*',
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    } catch (e) {
        console.error("Error fetching ccanime:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat mengambil gambar.`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['ccanime'];
handler.tags = ['anime'];
handler.command = ['cc', 'ccanime'];

export default handler;