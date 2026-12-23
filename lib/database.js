import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'

// ================== FIX __dirname UNTUK ESM ==================
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// ================== PATH DATABASE ==================
const dbPath = path.join(__dirname, '../database/transaksi.json')
const gvPath = path.join(__dirname, '../database/giveaway.json')

// ================== HELPER SAFE JSON ==================
function safeReadJSON(filePath) {
  try {
    if (!fs.existsSync(filePath)) return {}
    const data = fs.readFileSync(filePath, 'utf8')
    return data ? JSON.parse(data) : {}
  } catch (err) {
    console.error('Database corrupt, resetting:', filePath)
    fs.writeFileSync(filePath, JSON.stringify({}, null, 2))
    return {}
  }
}

function safeWriteJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2))
}

// ================== INIT DATABASE ==================
function initDatabase() {
  const dbFolder = path.dirname(dbPath)

  if (!fs.existsSync(dbFolder)) {
    fs.mkdirSync(dbFolder, { recursive: true })
  }

  if (!fs.existsSync(dbPath)) safeWriteJSON(dbPath, {})
  if (!fs.existsSync(gvPath)) safeWriteJSON(gvPath, {})
}

// ================== TRANSAKSI ==================

export async function saveTransaction(data) {
  initDatabase()
  const db = safeReadJSON(dbPath)
  const userId = String(data.userId)

  if (!db[userId]) db[userId] = []

  db[userId].push({
    ...data,
    createdAt: new Date().toISOString()
  })

  safeWriteJSON(dbPath, db)
  return data
}

export async function getTransactions(userId) {
  initDatabase()
  const db = safeReadJSON(dbPath)
  return db[String(userId)] || []
}

export async function getAllTransactions() {
  initDatabase()
  const db = safeReadJSON(dbPath)
  return Object.values(db).flat()
}

export async function getTransaction(orderId) {
  initDatabase()
  const db = safeReadJSON(dbPath)

  for (const uid in db) {
    const trx = db[uid].find(x => x.orderId === orderId)
    if (trx) return trx
  }

  return null
}

// ================== GIVEAWAY ==================

export async function saveGiveaway(data) {
  initDatabase()
  const db = safeReadJSON(gvPath)

  db[data.code.toUpperCase()] = {
    ...data,
    createdAt: new Date().toISOString()
  }

  safeWriteJSON(gvPath, db)
  return true
}

export async function getGiveaway(code) {
  initDatabase()
  const db = safeReadJSON(gvPath)
  return db[code.toUpperCase()] || null
}

export async function deleteGiveaway(code) {
  initDatabase()
  const db = safeReadJSON(gvPath)

  if (db[code.toUpperCase()]) {
    delete db[code.toUpperCase()]
    safeWriteJSON(gvPath, db)
    return true
  }

  return false
}