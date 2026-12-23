import fetch from 'node-fetch';

let handler = async ({ conn, m, args }) => {
    const chatId = m.chat.id;
    const messageId = m.message_id;
    const tweetText = args.join(' ');

    if (!tweetText) {
        return conn.sendMessage(chatId, `❗ Masukkan teks untuk tweet Anda.\n\nContoh: \n\`.tweet Halo, ini tweet palsu dari bot!\``, {
            reply_to_message_id: messageId,
            parse_mode: 'Markdown'
        });
    }

    const loadingMessage = await conn.sendMessage(chatId, '⏳ Sedang membuat tweet...', {
        reply_to_message_id: messageId
    });

    try {
        const name = m.pushName || 'Pengguna';
        const username = 'Ubedbot'; // Menggunakan username yang Anda tentukan

        // Menggunakan URL profil dan foto tweet yang Anda berikan
        const profilePhotoUrl = 'https://avatars.githubusercontent.com/u/159487561?v=4';
        const imageInTweetUrl = 'https://files.cloudkuimages.guru/images/JXwOGl1c.jpg';

        const theme = 'dark';
        const client = 'Twitter for iPhone';
        const retweets = 1000;
        const quotes = 200;
        const likes = 5000;

        const apiUrl = `https://api.siputzx.my.id/api/m/tweet?` +
            `profile=${encodeURIComponent(profilePhotoUrl)}&` +
            `name=${encodeURIComponent(name)}&` +
            `username=${encodeURIComponent(username)}&` +
            `tweet=${encodeURIComponent(tweetText)}&` +
            `image=${encodeURIComponent(imageInTweetUrl)}&` + 
            `theme=${encodeURIComponent(theme)}&` +
            `retweets=${encodeURIComponent(retweets)}&` +
            `quotes=${encodeURIComponent(quotes)}&` +
            `likes=${encodeURIComponent(likes)}&` +
            `client=${encodeURIComponent(client)}`;

        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(`API error: ${response.status} ${response.statusText}`);
        }

        const buffer = await response.buffer();
        
        await conn.sendPhoto(chatId, buffer, {
            caption: '✔️ Tweet berhasil dibuat!',
            reply_to_message_id: messageId
        });

        await conn.deleteMessage(chatId, loadingMessage.message_id);

    } catch (error) {
        await conn.deleteMessage(chatId, loadingMessage.message_id);
        conn.sendMessage(chatId, `❌ Terjadi kesalahan: ${error.message}`, {
            reply_to_message_id: messageId
        });
    }
};

handler.command = ['tweet', 'faketweet'];
handler.help = ['tweet <teks>'];
handler.tags = ['fun'];

export default handler;