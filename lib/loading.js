export async function moonLoading(m, conn) {

const frames = [
`🌑 〔 ᴘʀᴏᴄᴇꜱꜱɪɴɢ ꜱʏꜱᴛᴇᴍ 〕
▰▱▱▱▱▱▱▱▱▱`,

`🌒 〔 ᴘʀᴏᴄᴇꜱꜱɪɴɢ ꜱʏꜱᴛᴇᴍ 〕
▰▰▱▱▱▱▱▱▱▱`,

`🌓 〔 ᴘʀᴏᴄᴇꜱꜱɪɴɢ ꜱʏꜱᴛᴇᴍ 〕
▰▰▰▰▱▱▱▱▱▱`,

`🌔 〔 ᴘʀᴏᴄᴇꜱꜱɪɴɢ ꜱʏꜱᴛᴇᴍ 〕
▰▰▰▰▰▰▱▱▱▱`,

`🌕 〔 ᴄᴏᴍᴘʟᴇᴛᴇ 〕
▰▰▰▰▰▰▰▰▰▰`
]

let { key } = await conn.sendMessage(
m.chat,
{ text: frames[0] },
{ quoted: m }
)

for (let i = 1; i < frames.length; i++) {
await new Promise(resolve => setTimeout(resolve, 700))

await conn.sendMessage(m.chat, {
text: frames[i],
edit: key
})
}

}