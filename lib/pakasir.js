import axios from 'axios'
import config from '../settings.js'

export async function createQris(orderId, amount) {
  const { data } = await axios.post(
    'https://app.pakasir.com/api/transactioncreate/qris',
    {
      project: config.pakasir.slug,
      order_id: orderId,
      amount,
      api_key: config.pakasir.apikey
    },
    {
      headers: { 'Content-Type': 'application/json' }
    }
  )
  
  if (!data || !data.payment) throw new Error('Gagal membuat QRIS')
  return data.payment
}

export async function checkStatus(orderId, amount) {
  const { data } = await axios.get(
    `https://app.pakasir.com/api/transactiondetail`,
    {
      params: {
        project: config.pakasir.slug,
        order_id: orderId,
        amount,
        api_key: config.pakasir.apikey
      }
    }
  )
  
  return data?.transaction
}

// Optional default export
export default {
  createQris,
  checkStatus
}