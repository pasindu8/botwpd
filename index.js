const express = require('express')
const qrcode = require('qrcode-terminal')
const {
    makeWASocket,
    useMultiFileAuthState,
    fetchLatestBaileysVersion,
    DisconnectReason
} = require('@whiskeysockets/baileys')

// ✅ වෙනම හදපු homePage.js file එක link කිරීම
const getHomePage = require('./homePage')

const app = express()
const PORT = process.env.PORT || 3000

// 🔐 API Key එක (කැමති රහස් පදයක් දාන්න)
const API_KEY = process.env.API_KEY || 'PDBOT_SECRET_123'

// ⏱️ Cooldown කාලය (පැය 1ක් = 3600000 ms) - එකම කෙනාට spam වෙන එක නවත්තන්න
const COOLDOWN_MS = 60 * 60 * 1000
const repliedUsers = new Map()

app.use(express.json())

let sock
let isConnected = false

// ✅ ලස්සන Home Page එක පෙන්වන GET / route එක
app.get('/', (req, res) => {
    res.send(getHomePage(isConnected))
})

// 📞 Sri Lankan Phone Number එක නිවැරදිව Format කරන function එක
function formatPhoneNumber(number) {
    let cleaned = number.toString().replace(/\D/g, '') // අංක නොවන දේවල් අයින් කරනවා
    if (cleaned.startsWith('0')) {
        cleaned = '94' + cleaned.slice(1) // 072... -> 9472...
    }
    return `${cleaned}@s.whatsapp.net`
}

// ⏳ Typing indicator එකත් එක්ක පොඩි delay එකක් දීලා මැසේජ් යවන function එක
async function sendWithTyping(jid, text) {
    await sock.sendPresenceUpdate('composing', jid)
    await new Promise((resolve) => setTimeout(resolve, 1500)) // තත්පර 1.5ක් typing පෙන්නනවා
    await sock.sendMessage(jid, { text })
    await sock.sendPresenceUpdate('paused', jid)
}

async function startSock() {
    const { state, saveCreds } = await useMultiFileAuthState('sessions')
    const { version } = await fetchLatestBaileysVersion()

    sock = makeWASocket({
        version,
        auth: state,
        browser: ['Ubuntu', 'Chrome', '22.04.4']
    })

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update

        if (qr) {
            qrcode.generate(qr, { small: true })
            console.log('✅ Please scan the QR code above!')
        }

        if (connection === 'close') {
            isConnected = false
            const statusCode = lastDisconnect?.error?.output?.statusCode
            const shouldReconnect = statusCode !== DisconnectReason.loggedOut

            console.log('🔌 Disconnected. Reconnecting?', shouldReconnect)

            if (shouldReconnect) {
                setTimeout(() => startSock(), 5000)
            } else {
                console.log('🛑 Not reconnecting. Reason:', DisconnectReason[statusCode])
            }
        } else if (connection === 'open') {
            isConnected = true
            console.log('✅ WhatsApp connected!')
        }
    })

    // ✅ Auto-reply to incoming messages (Groups & Status skip කරලා)
    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return // පරණ sync වෙන මැසේජ් skip කරනවා

        const msg = messages[0]
        const remoteJid = msg.key.remoteJid

        // තමන්ගේ මැසේජ්, Groups (@g.us), සහ Status (status@broadcast) skip කරනවා
        if (
            msg.key.fromMe ||
            !msg.message ||
            !remoteJid ||
            remoteJid.endsWith('@g.us') ||
            remoteJid === 'status@broadcast'
        ) {
            return
        }

        try {
            const text = (
                msg.message.conversation ||
                msg.message.extendedTextMessage?.text ||
                ''
            ).trim().toLowerCase()

            // 1. Cooldown check කරලා ප්‍රධාන auto-reply එක යවනවා
            const now = Date.now()
            const lastReplied = repliedUsers.get(remoteJid)

            if (!lastReplied || now - lastReplied > COOLDOWN_MS) {
                await sendWithTyping(
                    remoteJid,
                    'My New WhatsApp Number is 0723051652 (PDBOT🤖)'
                )
                repliedUsers.set(remoteJid, now)
                console.log('📩 Auto-replied to', remoteJid)
            }

            // 2. 'hi' කියලා එව්වොත් 'hello' කියලා යවනවා
            if (text === 'hi') {
                await sendWithTyping(remoteJid, 'hello')
                console.log('✅ Auto-replied hello to', remoteJid)
            }
        } catch (err) {
            console.error('❌ Auto-reply error:', err)
        }
    })
}

// 🟢 Start bot
startSock()

// ✅ API to send messages via Postman (API Key ආරක්ෂාව එක්ක)
app.post('/send-message', async (req, res) => {
    // 1. API Key check කිරීම
    const userApiKey = req.headers['x-api-key']
    if (userApiKey !== API_KEY) {
        return res.status(401).json({ status: 'error', message: 'Unauthorized: Invalid API Key' })
    }

    // 2. Bot connect වෙලාද බැලීම
    if (!isConnected || !sock) {
        return res.status(503).json({ status: 'error', message: 'WhatsApp is not connected yet' })
    }

    const { number, message } = req.body
    if (!number || !message) {
        return res.status(400).json({ status: 'error', message: 'Missing number or message' })
    }

    try {
        const jid = formatPhoneNumber(number)

        // 3. ඒ number එකේ WhatsApp තියෙනවද බැලීම
        const [exists] = await sock.onWhatsApp(jid)
        if (!exists?.exists) {
            return res.status(404).json({ status: 'error', message: 'Number is not registered on WhatsApp' })
        }

        await sock.sendMessage(jid, { text: message })
        res.json({ status: 'success', to: jid, message })
    } catch (err) {
        res.status(500).json({ status: 'error', error: err.message })
    }
})

// 🟢 Start Express server
app.listen(PORT, () => {
    console.log(`🚀 API running on http://localhost:${PORT}`)
})