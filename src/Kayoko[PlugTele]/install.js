import exec from 'child_process'

export default {
  name: 'install',
  description: 'Install npm package langsung dari bot',
  register: (bot) => {
    bot.command(['install', 'installm', 'installmodule'], async (ctx) => {
        
       if (!ctx.isOwner(ctx)) return ctx.reply(ctx.ownerOnlyReply())
      
      try {
        const text = ctx.message.text.split(' ').slice(1).join(' ')
        if (!text) return ctx.reply('contoh: /install axios')

        await ctx.reply('📦 installing package...')

        exec(`npm install ${text}`, { cwd: process.cwd() }, (err, stdout, stderr) => {
          if (err) {
            return ctx.reply(`❌ gagal install\n\n${stderr.slice(0, 3500)}`)
          }

          let output = stdout || stderr
          if (output.length > 3800) output = output.slice(0, 3800)

          ctx.reply(`✅ install sukses\n\n${output}`)
        })

      } catch (e) {
        console.error(e)
        ctx.reply('error saat install package')
      }
    })
  }
}