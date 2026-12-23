// lib/adp.js
import axios from 'axios'
import config from '../settings.js'

/**
 * Generate password acak
 * @param {number} length panjang password
 * @returns {string} password
 */
function generateRandomPassword(length = 10) {
  const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  let retVal = ""
  for (let i = 0, n = charset.length; i < length; i++) {
    retVal += charset.charAt(Math.floor(Math.random() * n))
  }
  return retVal
}

/**
 * Buat Admin Panel Pterodactyl
 * @param {string} username 
 * @returns {object} hasil
 */
export async function createAdminPanel(username) {
  const domain = config.pterodactyl.public.domain
  const apiKey = config.pterodactyl.public.apiKey

  const email = `${username}@gmail.com`
  const firstName = username.charAt(0).toUpperCase() + username.slice(1)
  const password = generateRandomPassword(10)

  try {
    const response = await axios.post(
      `${domain}/api/application/users`,
      {
        email,
        username,
        first_name: firstName,
        last_name: 'Admin',
        root_admin: true,
        language: 'en',
        password
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      }
    )

    return {
      success: true,
      user: response.data.attributes,
      password,
      domain
    }
  } catch (error) {
    const errorDetail = error.response?.data?.errors?.[0]?.detail || error.message
    return {
      success: false,
      message: errorDetail
    }
  }
}