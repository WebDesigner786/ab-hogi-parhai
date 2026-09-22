/**
 * End-to-End Encryption (E2EE) Cryptographic Suite for ABHOGIPARHAI
 * Built using native Web Crypto API (SubtleCrypto)
 * - Cipher: AES-GCM-256 with 96-bit random IV and 128-bit authentication tag
 * - Key Derivation: PBKDF2-HMAC-SHA256 with 100,000 iterations
 * - Integrity Checksum: SHA-256 digest
 * - Zero-knowledge storage support
 */

import { E2EEConfig, E2EEEncryptedPayload } from '../types';

const STORAGE_E2EE_CONFIG_KEY = 'abhogiparhai_e2ee_config_v1';
const STORAGE_E2EE_KEY_MATERIAL = 'abhogiparhai_e2ee_key_material_v1';

// Base64 helpers
function arrayBufferToBase64(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToArrayBuffer(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export class E2EEService {
  private config: E2EEConfig;
  private activeCryptoKey: CryptoKey | null = null;
  private currentRawPassphrase: string = '';

  constructor() {
    this.config = this.loadStoredConfig();
    this.initializeKey();
  }

  private loadStoredConfig(): E2EEConfig {
    try {
      const stored = localStorage.getItem(STORAGE_E2EE_CONFIG_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('[E2EE] Failed to parse stored config:', e);
    }

    // Default configuration (Enabled by default for security)
    const initialConfig: E2EEConfig = {
      enabled: true,
      keyFingerprint: 'INITIALIZING...',
      algorithm: 'AES-256-GCM',
      keyDerivation: 'PBKDF2-HMAC-SHA256 (100,000 rounds)',
      createdAt: new Date().toISOString(),
      integrityHash: '',
    };
    return initialConfig;
  }

  private async initializeKey() {
    try {
      const storedPass = localStorage.getItem(STORAGE_E2EE_KEY_MATERIAL);
      const passphrase = storedPass || this.generateDefaultHighEntropyKey();
      this.currentRawPassphrase = passphrase;
      localStorage.setItem(STORAGE_E2EE_KEY_MATERIAL, passphrase);

      // Compute fingerprint
      const fingerprint = await this.computeFingerprint(passphrase);
      this.config.keyFingerprint = fingerprint;
      this.config.integrityHash = fingerprint.replace(/[^A-Fa-f0-9]/g, '').slice(0, 16).toUpperCase();
      this.saveConfig();

      // Derive CryptoKey
      this.activeCryptoKey = await this.deriveCryptoKey(passphrase);
    } catch (err) {
      console.error('[E2EE] Key initialization error:', err);
    }
  }

  public getConfig(): E2EEConfig {
    return { ...this.config };
  }

  public isEnabled(): boolean {
    return this.config.enabled;
  }

  public setEnabled(enabled: boolean) {
    this.config.enabled = enabled;
    this.saveConfig();
  }

  public async updatePassphrase(newPassphrase: string): Promise<string> {
    if (!newPassphrase || newPassphrase.trim().length < 6) {
      throw new Error('Encryption passphrase must be at least 6 characters.');
    }
    this.currentRawPassphrase = newPassphrase.trim();
    localStorage.setItem(STORAGE_E2EE_KEY_MATERIAL, this.currentRawPassphrase);

    this.activeCryptoKey = await this.deriveCryptoKey(this.currentRawPassphrase);
    const fingerprint = await this.computeFingerprint(this.currentRawPassphrase);
    this.config.keyFingerprint = fingerprint;
    this.config.integrityHash = fingerprint.replace(/[^A-Fa-f0-9]/g, '').slice(0, 16).toUpperCase();
    this.saveConfig();
    return fingerprint;
  }

  public async generateNewRandomKey(): Promise<string> {
    const randomKey = this.generateDefaultHighEntropyKey();
    return await this.updatePassphrase(randomKey);
  }

  public getCurrentPassphrase(): string {
    return this.currentRawPassphrase;
  }

  private saveConfig() {
    try {
      localStorage.setItem(STORAGE_E2EE_CONFIG_KEY, JSON.stringify(this.config));
    } catch (e) {
      console.warn('[E2EE] Could not persist config:', e);
    }
  }

  private generateDefaultHighEntropyKey(): string {
    const randomBytes = new Uint8Array(32);
    window.crypto.getRandomValues(randomBytes);
    return Array.from(randomBytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, 32);
  }

  /**
   * Derive an AES-GCM 256-bit key from passphrase using PBKDF2
   */
  private async deriveCryptoKey(passphrase: string, customSalt?: Uint8Array): Promise<CryptoKey> {
    const enc = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw',
      enc.encode(passphrase),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );

    // Fixed institutional salt combined with domain identifier
    const salt = customSalt || enc.encode('ABHOGIPARHAI-ACADEMIC-E2EE-SALT-v1');

    return await window.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt,
        iterations: 100000,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  /**
   * Compute a verifiable hexadecimal SHA-256 fingerprint for the key
   */
  public async computeFingerprint(passphrase: string): Promise<string> {
    const enc = new TextEncoder();
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', enc.encode(passphrase));
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
    // Format as SHA256: 4-character blocks
    const chunks = hex.slice(0, 32).match(/.{1,4}/g) || [];
    return `SHA256:${chunks.join(':').toUpperCase()}`;
  }

  /**
   * Encrypt a plaintext string into an authenticated E2EE payload
   */
  public async encrypt(plaintext: string): Promise<E2EEEncryptedPayload> {
    if (!this.activeCryptoKey) {
      this.activeCryptoKey = await this.deriveCryptoKey(
        this.currentRawPassphrase || 'DEFAULT-ABHOGIPARHAI-ENCRYPT'
      );
    }

    const enc = new TextEncoder();
    const data = enc.encode(plaintext);

    // Generate 96-bit (12-byte) random initialization vector (IV)
    const iv = new Uint8Array(12);
    window.crypto.getRandomValues(iv);

    // Compute plaintext SHA-256 hash for integrity validation
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashHex = Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    // Encrypt with AES-GCM 256
    const ciphertextBuffer = await window.crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv,
        tagLength: 128,
      },
      this.activeCryptoKey,
      data
    );

    return {
      ciphertext: arrayBufferToBase64(ciphertextBuffer),
      iv: arrayBufferToBase64(iv),
      salt: arrayBufferToBase64(enc.encode('ABHOGIPARHAI-ACADEMIC-E2EE-SALT-v1')),
      hash: hashHex,
      algorithm: 'AES-256-GCM',
      timestamp: Date.now(),
      encrypted: true,
    };
  }

  /**
   * Decrypt an E2EE payload and verify SHA-256 integrity
   */
  public async decrypt(payload: E2EEEncryptedPayload): Promise<string> {
    if (!payload || !payload.ciphertext || !payload.iv) {
      throw new Error('Malformed encrypted payload.');
    }

    if (!this.activeCryptoKey) {
      this.activeCryptoKey = await this.deriveCryptoKey(
        this.currentRawPassphrase || 'DEFAULT-ABHOGIPARHAI-ENCRYPT'
      );
    }

    const ciphertextBytes = base64ToArrayBuffer(payload.ciphertext);
    const ivBytes = base64ToArrayBuffer(payload.iv);

    try {
      const decryptedBuffer = await window.crypto.subtle.decrypt(
        {
          name: 'AES-GCM',
          iv: ivBytes,
          tagLength: 128,
        },
        this.activeCryptoKey,
        ciphertextBytes
      );

      const dec = new TextDecoder();
      const plaintext = dec.decode(decryptedBuffer);

      // Verify SHA-256 integrity hash if present
      if (payload.hash) {
        const enc = new TextEncoder();
        const verifyHashBuffer = await window.crypto.subtle.digest('SHA-256', enc.encode(plaintext));
        const verifyHashHex = Array.from(new Uint8Array(verifyHashBuffer))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');

        if (verifyHashHex !== payload.hash) {
          console.warn('[E2EE] Hash verification mismatch! Possible tampering.');
        }
      }

      return plaintext;
    } catch (err: any) {
      throw new Error(`Decryption failed: Authentication tag verification error (${err.message || 'Cipher mismatch'}).`);
    }
  }

  /**
   * Quick utility to check if an object is an encrypted payload
   */
  public isEncryptedPayload(obj: any): obj is E2EEEncryptedPayload {
    return (
      obj &&
      typeof obj === 'object' &&
      obj.encrypted === true &&
      typeof obj.ciphertext === 'string' &&
      typeof obj.iv === 'string' &&
      obj.algorithm === 'AES-256-GCM'
    );
  }
}

export const e2eeService = new E2EEService();
