import axios from 'axios';

const types = {
  genre: {
    pop: 'Pop', rock: 'Rock', folk: 'Folk', rap: 'Rap',
    rnb: 'R&B', jazz: 'Jazz', classical: 'Classical',
    electronic: 'Electronic', country: 'Country', blues: 'Blues'
  },
  mood: {
    happy: 'Happy', sad: 'Sad', romantic: 'Romantic', energetic: 'Energetic',
    peaceful: 'Peaceful', melancholic: 'Melancholic', angry: 'Angry',
    hopeful: 'Hopeful', nostalgic: 'Nostalgic', uplifting: 'Uplifting'
  },
  structure: {
    verse_chorus: 'Verse + Chorus',
    verse_chorus_bridge: 'Verse + Chorus + Bridge',
    verse_prechorus_chorus: 'Verse + Pre-Chorus + Chorus',
    verse_chorus_bridge_chorus: 'Verse + Chorus + Bridge + Chorus',
    verse_only: 'Verse Only',
    chorus_only: 'Chorus Only'
  },
  language: {
    en: 'English',
    id: 'Indonesian'
  }
};

const handler = async ({ conn, m, args, command }) => {
  const text = args.join(' ');
  const [topic, genreKey = 'pop', moodKey = 'sad', structureKey = 'verse_chorus', langKey = 'id'] = text.split('|').map(v => v.trim());

  if (!topic) {
    return conn.sendMessage(m.chat.id, `🤖 *Generate Lirik AI*\n\nGunakan format:\n*/ailirik topik | genre | mood | struktur | bahasa*\n\nContoh:\n*/ailirik Hati yang gelap | rock | melancholic | verse_chorus | id*\n\nGenre: ${Object.keys(types.genre).join(', ')}\nMood: ${Object.keys(types.mood).join(', ')}\nStructure: ${Object.keys(types.structure).join(', ')}\nLanguage: en, id`, {
      reply_to_message_id: m.message_id,
      parse_mode: 'Markdown'
    });
  }

  await conn.sendMessage(m.chat.id, '🎵 Sedang membuat lirik...', { reply_to_message_id: m.message_id });

  const genre = types.genre[genreKey?.toLowerCase()] ? genreKey.toLowerCase() : 'pop';
  const mood = types.mood[moodKey?.toLowerCase()] ? moodKey.toLowerCase() : 'sad';
  const structure = types.structure[structureKey?.toLowerCase()] ? structureKey.toLowerCase() : 'verse_chorus';
  const language = types.language[langKey?.toLowerCase()] ? langKey.toLowerCase() : 'en';

  const payload = {
    topic,
    style: genre,
    mood,
    structure: structure.replace(/_/g, '-'),
    language
  };

  const headers = {
    'Content-Type': 'application/json',
    'Origin': 'https://lyricsintosong.ai',
    'Referer': 'https://lyricsintosong.ai/lyrics-generator',
    'User-Agent': 'Mozilla/5.0'
  };

  try {
    const res = await axios.post('https://lyricsintosong.ai/api/generate-lyrics', payload, { headers });
    const { title = 'Untitled', lyrics } = res?.data?.data || {};

    if (!lyrics) throw new Error('Lirik tidak ditemukan.');

    const result = `*🎤 Judul:* ${title}
*📝 Topik:* ${payload.topic}
*🎼 Genre:* ${types.genre[genre]}
*🎭 Mood:* ${types.mood[mood]}
*📐 Struktur:* ${types.structure[structure]}
*🌐 Bahasa:* ${language} (${types.language[language]})

🎶 *LIRIK:* 🎶

${lyrics}
`;

    conn.sendMessage(m.chat.id, result.trim(), {
      reply_to_message_id: m.message_id,
      parse_mode: 'Markdown'
    });
  } catch (err) {
    console.error('Error generate lirik:', err);
    conn.sendMessage(m.chat.id, `❌ *Gagal generate lirik!*\n\n_Error:_\n\`\`\`${err.message || err}\`\`\``, {
      reply_to_message_id: m.message_id,
      parse_mode: 'Markdown'
    });
  }
};

handler.help = ['lyricsgen'].map(v => v + ' <topik|genre|mood|struktur|bahasa>');
handler.tags = ['ai', 'music', 'tools'];
handler.command = ['lyricsgen', 'ailirik'];
handler.limit = true;
handler.register = true;

export default handler;