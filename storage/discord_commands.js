import { REST, Routes, SlashCommandBuilder } from 'discord.js'
import { config } from './settings.js'

// ===============================
// BUAT SEMUA SLASH COMMAND
// ===============================
const commands = [

  new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Cek ping bot'),

  new SlashCommandBuilder()
    .setName('menu')
    .setDescription('Menampilkan menu bot'),

  new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Menampilkan info user'),

  new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('Menampilkan info server')

].map(command => command.toJSON())

// ===============================
// DEPLOY FUNCTION
// ===============================
async function deployCommands() {
  const rest = new REST({ version: '10' }).setToken(config.token)

  try {
    console.log('⏳ Mendaftarkan slash command...')

    await rest.put(
      Routes.applicationGuildCommands(
        config.clientId,
        config.guildId
      ),
      { body: commands }
    )

    console.log('✅ Slash command berhasil didaftarkan!')
  } catch (error) {
    console.error('❌ Gagal mendaftarkan command:', error)
  }
}

// Jalankan deploy
deployCommands()