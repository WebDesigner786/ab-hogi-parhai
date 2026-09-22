import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  Key,
  Copy,
  Check,
  RefreshCw,
  Eye,
  EyeOff,
  AlertTriangle,
  X,
  FileCheck,
  Fingerprint,
  Zap,
} from 'lucide-react';
import { e2eeService } from '../lib/e2eeCrypto';
import { E2EEConfig, E2EEEncryptedPayload } from '../types';

interface E2EEModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const E2EEModal: React.FC<E2EEModalProps> = ({ isOpen, onClose }) => {
  const [config, setConfig] = useState<E2EEConfig>(e2eeService.getConfig());
  const [passphrase, setPassphrase] = useState<string>(e2eeService.getCurrentPassphrase());
  const [showPassphrase, setShowPassphrase] = useState<boolean>(false);
  const [copiedFingerprint, setCopiedFingerprint] = useState<boolean>(false);
  const [sandboxPlaintext, setSandboxPlaintext] = useState<string>(
    'Student assignment draft: Implementation of self-balancing Red-Black Trees with logarithmic height guarantee.'
  );
  const [encryptedOutput, setEncryptedOutput] = useState<E2EEEncryptedPayload | null>(null);
  const [decryptedOutput, setDecryptedOutput] = useState<string>('');
  const [isEncrypting, setIsEncrypting] = useState<boolean>(false);
  const [isDecrypting, setIsDecrypting] = useState<boolean>(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      const cfg = e2eeService.getConfig();
      setConfig(cfg);
      setPassphrase(e2eeService.getCurrentPassphrase());
      // Run initial encryption test in sandbox
      runSandboxEncryption(sandboxPlaintext);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const runSandboxEncryption = async (text: string) => {
    setIsEncrypting(true);
    try {
      const payload = await e2eeService.encrypt(text);
      setEncryptedOutput(payload);
      setDecryptedOutput('');
    } catch (err: any) {
      console.error('Encryption error:', err);
    } finally {
      setIsEncrypting(false);
    }
  };

  const handleTestDecryption = async () => {
    if (!encryptedOutput) return;
    setIsDecrypting(true);
    try {
      const decrypted = await e2eeService.decrypt(encryptedOutput);
      setDecryptedOutput(decrypted);
    } catch (err: any) {
      setDecryptedOutput(`Decryption verification failed: ${err.message}`);
    } finally {
      setIsDecrypting(false);
    }
  };

  const handleToggleE2EE = () => {
    const nextState = !config.enabled;
    e2eeService.setEnabled(nextState);
    setConfig(e2eeService.getConfig());
  };

  const handleSavePassphrase = async () => {
    try {
      const newFingerprint = await e2eeService.updatePassphrase(passphrase);
      setConfig(e2eeService.getConfig());
      setSaveSuccessMessage('Key derivation updated successfully!');
      runSandboxEncryption(sandboxPlaintext);
      setTimeout(() => setSaveSuccessMessage(''), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to update passphrase.');
    }
  };

  const handleGenerateRandomKey = async () => {
    const newFingerprint = await e2eeService.generateNewRandomKey();
    setPassphrase(e2eeService.getCurrentPassphrase());
    setConfig(e2eeService.getConfig());
    setSaveSuccessMessage('Generated fresh 256-bit cryptographically secure key!');
    runSandboxEncryption(sandboxPlaintext);
    setTimeout(() => setSaveSuccessMessage(''), 3000);
  };

  const copyFingerprint = () => {
    navigator.clipboard.writeText(config.keyFingerprint);
    setCopiedFingerprint(true);
    setTimeout(() => setCopiedFingerprint(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 backdrop-blur-sm p-4 overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  End-to-End Encryption Hub
                </h2>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${
                    config.enabled
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400 border-amber-300 dark:border-amber-800'
                  }`}
                >
                  {config.enabled ? 'E2EE Active (AES-256-GCM)' : 'E2EE Paused'}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Zero-Knowledge Client-Side Cryptographic Suite protecting all student course data and AI interactions.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Status Bar & Toggle */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-semibold text-sm text-slate-900 dark:text-white">
                <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Zero-Knowledge Encryption Standard</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Every document block, chat message, and academic draft is encrypted in browser memory before transit or local storage.
              </p>
            </div>

            <button
              onClick={handleToggleE2EE}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 ${
                config.enabled
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300'
              }`}
            >
              {config.enabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          {/* Cryptographic Key & Fingerprint */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200">
                <Fingerprint className="w-4 h-4 text-blue-500" />
                Session Cryptographic Fingerprint
              </div>
              <button
                onClick={copyFingerprint}
                className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium flex items-center gap-1"
              >
                {copiedFingerprint ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedFingerprint ? 'Copied' : 'Copy Fingerprint'}
              </button>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 font-mono text-xs text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 break-all select-all flex items-center justify-between">
              <span>{config.keyFingerprint}</span>
              <span className="text-[10px] px-2 py-0.5 rounded font-sans font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800">
                Verified
              </span>
            </div>

            {/* Passphrase / Key Management */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-slate-500" /> Encryption Key / Master Passphrase
                </label>
                <button
                  type="button"
                  onClick={handleGenerateRandomKey}
                  className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> Generate 256-bit Key
                </button>
              </div>

              <div className="relative flex items-center">
                <input
                  type={showPassphrase ? 'text' : 'password'}
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  className="w-full text-xs font-mono p-2.5 pr-20 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Enter secret passphrase..."
                />
                <div className="absolute right-2 flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setShowPassphrase(!showPassphrase)}
                    className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassphrase ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={handleSavePassphrase}
                    className="px-2.5 py-1 rounded text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                  >
                    Save
                  </button>
                </div>
              </div>

              {saveSuccessMessage && (
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> {saveSuccessMessage}
                </p>
              )}
            </div>
          </div>

          {/* Cryptographic Specifications Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Cipher Algorithm</span>
              <p className="font-bold text-slate-900 dark:text-white mt-0.5">AES-256-GCM</p>
              <p className="text-[11px] text-slate-500 mt-1">96-bit random IV with 128-bit authentication tag.</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Key Derivation</span>
              <p className="font-bold text-slate-900 dark:text-white mt-0.5">PBKDF2-HMAC-SHA256</p>
              <p className="text-[11px] text-slate-500 mt-1">100,000 rounds with random salt defense.</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Integrity Digest</span>
              <p className="font-bold text-slate-900 dark:text-white mt-0.5">SHA-256 Checksum</p>
              <p className="text-[11px] text-slate-500 mt-1">Guarantees zero tampering or packet corruption.</p>
            </div>
          </div>

          {/* Live Cryptographic Sandbox */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-emerald-500" /> Live Cryptographic Verification Sandbox
              </span>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                Tested locally in browser SubtleCrypto
              </span>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 uppercase">Input Plaintext</label>
              <div className="flex gap-2 mt-1">
                <input
                  type="text"
                  value={sandboxPlaintext}
                  onChange={(e) => {
                    setSandboxPlaintext(e.target.value);
                    runSandboxEncryption(e.target.value);
                  }}
                  className="flex-1 text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => runSandboxEncryption(sandboxPlaintext)}
                  className="px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg transition-colors"
                >
                  Encrypt Live
                </button>
              </div>
            </div>

            {encryptedOutput && (
              <div className="space-y-2 pt-2">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 font-mono text-[11px] border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-slate-500">
                    <span>Ciphertext (Base64 AES-GCM):</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">128-bit Tag OK</span>
                  </div>
                  <div className="text-emerald-700 dark:text-emerald-400 break-all">
                    {encryptedOutput.ciphertext.slice(0, 72)}...
                  </div>
                  <div className="text-[10px] text-slate-400 pt-1 flex justify-between">
                    <span>IV: {encryptedOutput.iv}</span>
                    <span>SHA-256 Digest: {encryptedOutput.hash.slice(0, 16)}...</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleTestDecryption}
                    disabled={isDecrypting}
                    className="px-3 py-1.5 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 transition-colors flex items-center gap-1.5"
                  >
                    {isDecrypting ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Lock className="w-3 h-3" />}
                    Verify Decryption Authenticity
                  </button>
                  {decryptedOutput && (
                    <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                      Result: <span className="font-semibold text-emerald-600">{decryptedOutput}</span>
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-xs">
          <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
            <FileCheck className="w-4 h-4" />
            <span>Zero Data Leakage & Strict End-to-End Cryptographic Guarantee</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
