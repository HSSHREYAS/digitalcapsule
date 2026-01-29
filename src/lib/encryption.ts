import crypto from 'crypto';

const ALGORITHM = 'aes-256-cbc';
const IV_LENGTH = 16; // AES block size

function getEncryptionKey(): Buffer {
    const key = process.env.ENCRYPTION_KEY;
    if (!key) {
        throw new Error('ENCRYPTION_KEY environment variable is not set');
    }
    // Key should be 32 bytes (64 hex characters)
    if (key.length !== 64) {
        throw new Error('ENCRYPTION_KEY must be 64 hex characters (32 bytes)');
    }
    return Buffer.from(key, 'hex');
}

/**
 * Encrypt a plain text string using AES-256-CBC
 * Returns a string in format: iv:encrypted (both hex encoded)
 */
export function encrypt(text: string): string {
    const iv = crypto.randomBytes(IV_LENGTH);
    const key = getEncryptionKey();
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    // Store IV with encrypted data
    return `${iv.toString('hex')}:${encrypted}`;
}

/**
 * Decrypt an encrypted string using AES-256-CBC
 * Expects input in format: iv:encrypted (both hex encoded)
 */
export function decrypt(encryptedText: string): string {
    const parts = encryptedText.split(':');
    if (parts.length !== 2) {
        throw new Error('Invalid encrypted text format');
    }

    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];
    const key = getEncryptionKey();

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);

    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
}

/**
 * Check if a string appears to be encrypted
 */
export function isEncrypted(text: string): boolean {
    const parts = text.split(':');
    if (parts.length !== 2) return false;
    // IV should be 32 hex characters (16 bytes)
    if (parts[0].length !== 32) return false;
    // Both parts should be valid hex
    const hexRegex = /^[0-9a-fA-F]+$/;
    return hexRegex.test(parts[0]) && hexRegex.test(parts[1]);
}
