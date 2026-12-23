let handler = async ({ conn, m }) => {
  const loadingMessage = await conn.sendMessage(m.chat.id, '⏳ Sedang mengambil video...', {
    reply_to_message_id: m.message_id
  });

  const videos = [
    { url: 'https://k.top4top.io/m_2442ag1hz0.mp4' },
    { url: 'https://e.top4top.io/m_2442zoq1q0.mp4' },
    { url: 'https://d.top4top.io/m_2442fhuc30.mp4' },
    { url: 'https://j.top4top.io/m_24422gftd0.mp4' },
    { url: 'https://b.top4top.io/m_2443t8ab30.mp4' },
    { url: 'https://a.top4top.io/m_2443wc3wp0.mp4' },
    { url: 'https://b.top4top.io/m_2443mcw8l0.mp4' },
    { url: 'https://e.top4top.io/m_2444w606q1.mp4' },
    { url: 'https://d.top4top.io/m_24441r8490.mp4' },
    { url: 'https://g.top4top.io/m_2442x0pz10.mp4' }
  ];

  let randomVideo = videos[Math.floor(Math.random() * videos.length)];

  try {
    await conn.sendVideo(m.chat.id, randomVideo.url, {
      caption: '✅ Asupan Notnot',
      reply_to_message_id: m.message_id,
      parse_mode: 'Markdown'
    });

    await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
  } catch (e) {
    console.error("Error fetching notnot:", e);
    await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
    conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat mengambil video.`, {
      reply_to_message_id: m.message_id
    });
  }
};

handler.help = ['notnot'];
handler.tags = ['asupan'];
handler.command = ['notnot'];

export default handler;