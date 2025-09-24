const crypto = require('crypto')
const algorithm = 'aes-256-cbc' //Using AES encryption
const key = process.env.CRYPTO_KEY
const iv = process.env.CRYPTO_IV

function decryptData(encryptedData) {
  // Validate input argument
  if (!encryptedData) {
    throw new Error('Missing required argument: encryptedData')
  }

  console.log(encryptedData)

  try {
    // Decode IV from base64 (assuming base64 encoding)
    const iv_1 = Buffer.from(iv, 'hex')

    // Convert key string to Buffer (assuming hex string)
    const keyBuffer = Buffer.from(key, 'hex')

    // Create a decipher object with AES-256-CBC algorithm
    const decipher = crypto.createDecipheriv('aes-256-cbc', keyBuffer, iv_1)

    // Set auto padding (optional, depending on encryption setup)
    decipher.setAutoPadding(true) // Adjust based on your encryption process

    let decrypted = ''

    // Decrypt data in chunks
    decipher.on('data', (chunk) => {
      decrypted += chunk.toString('utf8') // Assuming UTF-8 encoding
    })

    decipher.on('end', () => {
      // Handle decrypted data
      console.log('Decrypted data:', decrypted)
    })

    decipher.on('error', (error) => {
      console.error('Decryption error:', error)
    })

    // Write encrypted data to decipher stream (assuming base64 encoding)
    decipher.write(encryptedData, 'base64')
    decipher.end()

    return decrypted // Optional, if needed before 'end' event
  } catch (error) {
    console.error('Error:', error)
    return null // Or handle the error differently
  }
}

function encryptData(text) {
  try {
    // Convert key and iv to Buffer (assuming hex strings)
    const keyBuffer = Buffer.from(key, 'hex')
    const ivBuffer = Buffer.from(iv, 'hex')

    // Create a cipher object with AES-256-CBC algorithm
    const cipher = crypto.createCipheriv('aes-256-cbc', keyBuffer, ivBuffer)

    // Set auto padding (optional, depending on encryption setup)
    cipher.setAutoPadding(true) // Adjust based on your encryption process

    // Encrypt the data
    let encrypted = cipher.update(text, 'utf8', 'base64')
    encrypted += cipher.final('base64')

    return encrypted
  } catch (error) {
    console.error('Error:', error)
    return null // Or handle the error differently
  }
}

module.exports = { decryptData, encryptData }