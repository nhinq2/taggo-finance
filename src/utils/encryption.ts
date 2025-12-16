export interface EncryptedPayload {
    data: string;
    iv: string;
    tag: string;
}

const encryptedSecretKey = import.meta.env.VITE_SECRET_KEY || '';
const encryptedSalt = import.meta.env.VITE_SALT || '';
class ApiEncryption {
    private secretKey: string;

    constructor(secretKey: string = encryptedSecretKey) {
        this.secretKey = secretKey;
    }

    // AES-256-GCM Encryption
    async encrypt(data: any): Promise<EncryptedPayload> {
        try {
            // Convert secret key to crypto key
            const keyMaterial = await this.getKeyMaterial(this.secretKey);
            const key = await this.deriveKey(keyMaterial);

            // Generate random IV
            const iv = crypto.getRandomValues(new Uint8Array(12));

            // Encode data
            const encoded = new TextEncoder().encode(JSON.stringify(data));

            // Encrypt
            const ciphertext = await crypto.subtle.encrypt(
                { name: 'AES-GCM', iv },
                key,
                encoded
            );

            // Return encrypted payload
            return {
                data: this.bufferToBase64(ciphertext),
                iv: this.bufferToBase64(iv.buffer),
                tag: this.bufferToBase64(ciphertext)
            };
        } catch (error) {
            console.error('Encryption error:', error);
            throw error;
        }
    }

    // AES-256-GCM Decryption
    async decrypt<T = any>(encryptedPayload: EncryptedPayload): Promise<T> {
        try {
            const keyMaterial = await this.getKeyMaterial(this.secretKey);
            const key = await this.deriveKey(keyMaterial);

            const ciphertext = this.base64ToBuffer(encryptedPayload.data);
            const tag = this.base64ToBuffer(encryptedPayload.tag);

            // Join ciphertext + tag into one ArrayBuffer
            const combined = new Uint8Array(ciphertext.byteLength + tag.byteLength);
            combined.set(new Uint8Array(ciphertext), 0);
            combined.set(new Uint8Array(tag), ciphertext.byteLength);

            const decrypted = await crypto.subtle.decrypt(
                { name: "AES-GCM", iv: this.base64ToBuffer(encryptedPayload.iv) },
                key,
                combined.buffer
            );

            return JSON.parse(new TextDecoder().decode(decrypted));
        } catch (error) {
            console.error('Decryption error:', error);
            throw error;
        }
    }

    // Helper: Get key material from password
    private async getKeyMaterial(password: string): Promise<CryptoKey> {
        const enc = new TextEncoder();
        return await crypto.subtle.importKey(
            'raw',
            enc.encode(password),
            { name: 'PBKDF2' },
            false,
            ['deriveBits', 'deriveKey']
        );
    }

    // Helper: Derive AES key from key material
    private async deriveKey(keyMaterial: CryptoKey): Promise<CryptoKey> {
        return await crypto.subtle.deriveKey(
            {
                name: 'PBKDF2',
                salt: new TextEncoder().encode(encryptedSalt),
                iterations: 100000,
                hash: 'SHA-256'
            },
            keyMaterial,
            { name: 'AES-GCM', length: 256 },
            false,
            ['encrypt', 'decrypt']
        );
    }

    // Helper: Buffer to Base64
    private bufferToBase64(buffer: ArrayBuffer): string {
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.length; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return btoa(binary);
    }

    // Helper: Base64 to Buffer
    private base64ToBuffer(base64: string): ArrayBuffer {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        return bytes.buffer;
    }
}

// Export a singleton instance for easy use
export const encryption = new ApiEncryption();

export default ApiEncryption;
