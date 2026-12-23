let handler = async ({ conn, m, args, command }) => {
    try {
        const text = args.join(' ');
        const stat = command.substring(3).toLowerCase(); 
        
        if (!text) {
            let statsList = ['gay', 'pintar', 'cantik', 'ganteng', 'gabut', 'gila', 'lesbi', 'stress', 'bucin', 'jones', 'sadboy'].map(v => `• ${v.charAt(0).toUpperCase() + v.slice(1)}`).join('\n');
            return conn.sendMessage(m.chat.id, `Contoh penggunaan: */${command} i'm*\n\n*Pilih salah satu dari:*
${statsList}`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        const randomPercent = (101).getRandom();
        
        const message = `/${command} ${text}\n` +
                        `*${text}* is *${randomPercent}%* ${command.replace('how', '').toUpperCase()}`;
        
        conn.sendMessage(m.chat.id, message, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
        
    } catch (e) {
        console.error("Error in how plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['howgay <siapa?>', 'howpintar <siapa?>', 'howcantik <siapa?>', 'howganteng <siapa?>'];
handler.tags = ['fun'];
handler.command = [
    'howgay',
    'howpintar',
    'howcantik',
    'howganteng',
    'howgabut',
    'howgila',
    'howlesbi',
    'howstress',
    'howbucin',
    'howjones',
    'howsadboy'
];

if (!Number.prototype.getRandom) {
    Number.prototype.getRandom = function() {
        return Math.floor(Math.random() * (this + 1));
    };
}

export default handler;