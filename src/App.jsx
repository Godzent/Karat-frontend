import React, { useState, useEffect } from 'react';
import { TrendingUp, Wallet, LogOut, Upload, BarChart3, ArrowUpRight, ArrowDownRight, RefreshCw, LayoutDashboard, Moon, Sun, Clock, X, Settings, User, Send } from 'lucide-react';

const API_BASE_URL = 'https://web-production-65513.up.railway.app/api';

const CRYPTO_NAMES = { BTC: 'Bitcoin', ETH: 'Ethereum', SOL: 'Solana', DOGE: 'Dogecoin' };
const CRYPTO_ICONS = { BTC: '₿', ETH: 'Ξ', SOL: '◎', DOGE: 'Ð' };

// Crypto amounts from rewards are tiny (e.g. 0.00000038 BTC); show up to 8 decimals without trailing zeros.
function formatCrypto(amount) {
  if (amount === undefined || amount === null || !isFinite(amount)) return '—';
  return Number(amount).toFixed(amount < 1 ? 8 : 4).replace(/\.?0+$/, '');
}

// New rewards are held for a few days (abuse check) before they count. Shows e.g. "Dec 15".
function formatReleaseDate(iso) {
  if (!iso) return null;
  const date = new Date(iso);
  return isNaN(date) ? null : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function PendingNote({ releaseAt }) {
  const date = formatReleaseDate(releaseAt);
  return (
    <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg px-3 py-2 text-xs text-amber-700 dark:text-amber-400 mb-6">
      ⏳ Pending a quick check{date ? ` — counts toward your balance on ${date}` : ''}.
    </div>
  );
}

function ReceiptStatus({ receipt }) {
  if (receipt.status === 'pending') {
    const date = formatReleaseDate(receipt.release_at);
    return <div className="text-xs text-amber-600 dark:text-amber-400">⏳ Pending{date ? ` until ${date}` : ''}</div>;
  }
  if (receipt.status === 'rejected') {
    return <div className="text-xs text-red-600 dark:text-red-400">Not approved</div>;
  }
  return <div className="text-xs text-gray-500 dark:text-gray-400">${receipt.share_value.toFixed(3)} crypto</div>;
}

const CATEGORY_ICONS = {
  grocery: '🛒', restaurant: '🍔', gas: '⛽', pharmacy: '💊',
  retail: '🛍️', entertainment: '🎬', travel: '✈️', other: '🧾'
};

function PriceChange({ changePct }) {
  if (changePct === undefined || changePct === null) return null;
  const isUp = changePct >= 0;
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded-md ${isUp ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400'}`}>
      {isUp ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
      {Math.abs(changePct).toFixed(2)}%
    </span>
  );
}

// ==================== UPLOAD MODAL ====================
function UploadModal({ onClose, onSuccess, token }) {
  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptAmount, setReceiptAmount] = useState('');
  const [storeName, setStoreName] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!receiptFile) { setError('Please select a receipt image.'); return; }
    setLoading(true); setError('');
    try {
      const formData = new FormData();
      formData.append('receipt_image', receiptFile);
      formData.append('amount', receiptAmount);
      formData.append('store_name', storeName);
      if (zipCode) formData.append('zip_code', zipCode);
      const response = await fetch(`${API_BASE_URL}/receipts/upload`, {
        method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: formData
      });
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) throw new Error('Server error.');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Upload failed');
      onSuccess(data.receipt);
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex justify-between items-center p-5 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-lg font-bold dark:text-white">Upload Receipt</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-6 text-center cursor-pointer hover:border-purple-400 transition relative">
            <div className="text-3xl mb-2">📸</div>
            <div className="font-medium text-sm dark:text-white">{receiptFile ? receiptFile.name : 'Tap to select receipt'}</div>
            <div className="text-xs text-gray-400 mt-1">Any store, any amount</div>
            <input type="file" accept="image/*" onChange={(e) => setReceiptFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Store Name</label>
            <input type="text" value={storeName} onChange={(e) => setStoreName(e.target.value)} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" placeholder="Target, Walmart, etc." required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Receipt Total</label>
            <input type="number" step="0.01" value={receiptAmount} onChange={(e) => setReceiptAmount(e.target.value)} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" placeholder="47.23" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Zip Code <span className="text-gray-400 font-normal">(optional)</span></label>
            <input type="text" value={zipCode} onChange={(e) => setZipCode(e.target.value)} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" placeholder="e.g. 90210" maxLength={10} />
          </div>
          <div className="text-xs text-gray-400">Up to 5 receipts a day, one per store.</div>
          {error &&<div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">{error}</div>}
          <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition disabled:opacity-50 flex items-center justify-center gap-2">
            <Upload size={18} />{loading ? 'Uploading...' : 'Upload & Earn'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ==================== SUCCESS MODAL ====================
function SuccessModal({ receipt, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
        <div className="text-5xl mb-4">🎉</div>
        <div className="text-xl font-bold mb-2 dark:text-white">Receipt uploaded!</div>
        <div className="text-sm text-gray-500 dark:text-gray-400 mb-6">You just earned crypto. Check your portfolio to see it grow.</div>
        <PendingNote releaseAt={receipt?.release_at} />
        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700 flex justify-around mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{receipt?.points ?? '—'}</div>
            <div className="text-xs text-gray-400">Points earned</div>
          </div>
          <div className="w-px bg-gray-200 dark:bg-gray-700"></div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{formatCrypto(receipt?.crypto_earned)}</div>
            <div className="text-xs text-gray-400">
              {receipt?.crypto_symbol || 'Crypto'} earned{receipt?.share_value != null && ` ($${receipt.share_value.toFixed(3)})`}
            </div>
          </div>
        </div>
        <button onClick={onClose} className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2">
          <LayoutDashboard size={18} />Back to dashboard
        </button>
      </div>
    </div>
  );
}

// ==================== WITHDRAWAL MODAL ====================
function WithdrawalModal({ holding, cryptoPrices, token, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const livePrice = cryptoPrices[holding.symbol]?.price || 0;
  const usdValue = holding.amount_crypto * livePrice;

  const handleWithdraw = async () => {
    setLoading(true); setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/wallet/withdraw`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol: holding.symbol, amount_crypto: holding.amount_crypto })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Withdrawal failed');
      onSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg font-bold dark:text-white">Withdraw {holding.symbol}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"><X size={20} /></button>
        </div>
        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 mb-5">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">Amount</span>
            <span className="font-bold dark:text-white">{holding.amount_crypto.toFixed(8)} {holding.symbol}</span>
          </div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">USD Value</span>
            <span className="font-bold text-purple-600">${usdValue.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500 dark:text-gray-400">Network fee</span>
            <span className="text-sm text-gray-500 dark:text-gray-400">Varies by network</span>
          </div>
        </div>
        <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-3 text-xs text-amber-700 dark:text-amber-400 mb-5">
          ⚠️ Withdrawals are sent to your saved wallet address. Make sure it's correct in Settings before proceeding.
        </div>
        {error && <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm mb-4">{error}</div>}
        {usdValue < 5 ? (
          <div className="text-center text-sm text-gray-500 dark:text-gray-400 py-2">
            Minimum withdrawal is $5.00. Keep earning to unlock withdrawal!
          </div>
        ) : (
          <button onClick={handleWithdraw} disabled={loading} className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-xl font-semibold disabled:opacity-50 flex items-center justify-center gap-2">
            <Send size={16} />{loading ? 'Processing...' : `Withdraw ${holding.symbol}`}
          </button>
        )}
      </div>
    </div>
  );
}

// ==================== PROFILE PAGE ====================
function ProfilePage({ token, onBack, darkMode, setDarkMode }) {
  const [profile, setProfile] = useState(null);
  const [walletAddress, setWalletAddress] = useState('');
  const [selectedCrypto, setSelectedCrypto] = useState('BTC');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/profile`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        setProfile(data);
        setWalletAddress(data.wallet_address || '');
        setSelectedCrypto(data.receipt_crypto || 'BTC');
        setName(data.name || '');
      } catch (err) {
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [token]);

  const handleSave = async () => {
    setSaving(true); setError(''); setSaved(false);
    try {
      const response = await fetch(`${API_BASE_URL}/profile/update`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ wallet_address: walletAddress, receipt_crypto: selectedCrypto, name })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Save failed');
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-950 dark:to-gray-900">
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 shadow-lg">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <button onClick={onBack} className="bg-white/20 p-2 rounded-lg hover:bg-white/30 transition">
            <X size={18} />
          </button>
          <h1 className="text-xl font-bold">Profile & Settings</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-4">
        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading...</div>
        ) : (
          <>
            {/* Account info */}
            <div className="bg-white dark:bg-gray-900 rounded-xl p-5 shadow-md border border-gray-100 dark:border-gray-800">
              <h2 className="font-bold text-lg mb-4 dark:text-white flex items-center gap-2"><User size={18} /> Account</h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                  <input type="text" value={profile?.email || ''} disabled className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-400 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed" />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Member since</span>
                  <span className="font-medium dark:text-white">{profile?.member_since}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Total points earned</span>
                  <span className="font-medium text-purple-600">{profile?.total_points?.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Reward crypto */}
            <div className="bg-white dark:bg-gray-900 rounded-xl p-5 shadow-md border border-gray-100 dark:border-gray-800">
              <h2 className="font-bold text-lg mb-4 dark:text-white">Reward Crypto</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Choose which crypto you earn from receipt uploads</p>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(CRYPTO_NAMES).map(([symbol, name]) => (
                  <button key={symbol} onClick={() => setSelectedCrypto(symbol)}
                    className={`rounded-xl p-3 text-center border-2 transition ${selectedCrypto === symbol ? 'border-purple-600 bg-purple-50 dark:bg-purple-900/20' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'}`}>
                    <div className="text-xl">{CRYPTO_ICONS[symbol]}</div>
                    <div className="font-semibold text-sm mt-1 dark:text-white">{name}</div>
                    <div className="text-xs text-gray-400">{symbol}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Wallet address */}
            <div className="bg-white dark:bg-gray-900 rounded-xl p-5 shadow-md border border-gray-100 dark:border-gray-800">
              <h2 className="font-bold text-lg mb-2 dark:text-white flex items-center gap-2"><Wallet size={18} /> Withdrawal Wallet</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Add your crypto wallet address to withdraw your earnings</p>
              <input
                type="text"
                value={walletAddress}
                onChange={(e) => setWalletAddress(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 outline-none font-mono text-sm"
                placeholder="e.g. bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh"
              />
              <div className="mt-2 text-xs text-gray-400">Make sure this matches your chosen reward crypto ({selectedCrypto})</div>
            </div>

            {/* Dark mode */}
            <div className="bg-white dark:bg-gray-900 rounded-xl p-5 shadow-md border border-gray-100 dark:border-gray-800">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="font-bold dark:text-white">Dark Mode</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Switch between light and dark theme</p>
                </div>
                <button onClick={() => setDarkMode(!darkMode)} className={`relative w-12 h-6 rounded-full transition-colors ${darkMode ? 'bg-purple-600' : 'bg-gray-300'}`}>
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${darkMode ? 'translate-x-7' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>

            {error && <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">{error}</div>}

            <button onClick={handleSave} disabled={saving} className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-xl font-semibold disabled:opacity-50 flex items-center justify-center gap-2">
              {saving ? 'Saving...' : saved ? '✓ Saved!' : 'Save Changes'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ==================== ONBOARDING ====================
function Onboarding({ onComplete }) {
  const [step, setStep] = useState(1);
  const [selectedCrypto, setSelectedCrypto] = useState('BTC');
  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptAmount, setReceiptAmount] = useState('');
  const [storeName, setStoreName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [earned, setEarned] = useState(null);
  const dots = [step === 1, step === 2, step === 3 || step === 4];

  // Save the chosen reward crypto before the first upload, so that receipt is paid in it.
  const handleChooseCrypto = async () => {
    setLoading(true); setError('');
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/profile/update`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ receipt_crypto: selectedCrypto })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save your choice');
      setStep(2);
    } catch (err) {
      setError(err.message || 'Could not save your choice');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!receiptFile) { setError('Please select a receipt image.'); return; }
    setLoading(true); setError('');
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('receipt_image', receiptFile);
      formData.append('amount', receiptAmount);
      formData.append('store_name', storeName);
      const response = await fetch(`${API_BASE_URL}/receipts/upload`, {
        method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: formData
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Upload failed');
      setEarned(data.receipt);
      setStep(4);
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-950 dark:to-gray-900 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl w-full max-w-md p-6">
        {step === 1 && (
          <>
            <div className="rounded-xl p-6 text-white text-center mb-5" style={{background:'linear-gradient(135deg,#7c3aed,#2563eb)'}}>
              <div className="text-3xl mb-2">₿</div>
              <div className="text-xl font-bold mb-1">Welcome to Karat</div>
              <div className="text-sm opacity-80">First, pick your crypto reward</div>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Which crypto do you want to earn?</p>
            <div className="grid grid-cols-2 gap-3 mb-5">
              {Object.entries(CRYPTO_NAMES).map(([symbol, name]) => (
                <button key={symbol} onClick={() => setSelectedCrypto(symbol)}
                  className={`rounded-xl p-4 text-center border-2 transition ${selectedCrypto === symbol ? 'border-purple-600 bg-purple-50 dark:bg-purple-900/20' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'}`}>
                  <div className="text-2xl">{CRYPTO_ICONS[symbol]}</div>
                  <div className="font-semibold text-sm mt-1 dark:text-white">{name}</div>
                  <div className="text-xs text-gray-400">{symbol}</div>
                </button>
              ))}
            </div>
            {error && <div className="text-red-600 text-xs bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg mb-3">{error}</div>}
            <button onClick={handleChooseCrypto} disabled={loading} className="w-full py-3 rounded-xl text-white font-semibold disabled:opacity-50" style={{background:'linear-gradient(135deg,#7c3aed,#2563eb)'}}>
              {loading ? 'Saving...' : `Continue with ${CRYPTO_NAMES[selectedCrypto]}`}
            </button>
          </>
        )}
        {step === 2 && (
          <>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0" style={{background:'linear-gradient(135deg,#7c3aed,#2563eb)'}}>1</div>
              <div>
                <div className="font-semibold dark:text-white">Upload your first receipt</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Earn your first {selectedCrypto} now</div>
              </div>
            </div>
            <form onSubmit={handleUpload} className="space-y-3 mb-4">
              <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-6 text-center cursor-pointer hover:border-purple-400 transition relative">
                <div className="text-3xl mb-2">📸</div>
                <div className="font-medium text-sm dark:text-white">{receiptFile ? receiptFile.name : 'Tap to select receipt'}</div>
                <div className="text-xs text-gray-400 mt-1">Any store, any amount</div>
                <input type="file" accept="image/*" onChange={(e) => setReceiptFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" />
              </div>
              <input type="text" value={storeName} onChange={(e) => setStoreName(e.target.value)} placeholder="Store name" required className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-lg text-sm outline-none focus:ring-2 focus:ring-purple-400" />
              <input type="number" step="0.01" value={receiptAmount} onChange={(e) => setReceiptAmount(e.target.value)} placeholder="Receipt total (e.g. 47.23)" required className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-lg text-sm outline-none focus:ring-2 focus:ring-purple-400" />
              {error && <div className="text-red-600 text-xs bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">{error}</div>}
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg px-3 py-2 text-xs text-blue-700 dark:text-blue-300">Every receipt earns you points that convert to {selectedCrypto}</div>
              <button type="submit" disabled={loading} className="w-full py-3 rounded-xl text-white font-semibold disabled:opacity-50 flex items-center justify-center gap-2" style={{background:'linear-gradient(135deg,#7c3aed,#2563eb)'}}>
                <Upload size={16} />{loading ? 'Uploading...' : 'Upload & Earn'}
              </button>
            </form>
            <button onClick={() => setStep(1)} className="w-full py-2 rounded-xl text-gray-500 dark:text-gray-400 text-sm border border-gray-200 dark:border-gray-700 mb-2">Change crypto choice</button>
            <button onClick={() => setStep(3)} className="w-full py-2 text-gray-400 text-sm">Skip for now</button>
          </>
        )}
        {step === 3 && (
          <>
            <div className="text-center mb-5">
              <div className="text-xs font-semibold tracking-widest text-purple-600 uppercase mb-1">How Karat works</div>
              <div className="text-xl font-bold dark:text-white">Here's what to expect</div>
            </div>
            <div className="space-y-3 mb-6">
              {[
                ['📸','Upload any receipt','Grocery stores, restaurants, retail — any purchase counts.'],
                ['⚡','Earn points on every receipt','Points count toward your balance after a quick 3-day check.'],
                [`${CRYPTO_ICONS[selectedCrypto]}`,`Points become ${selectedCrypto}`,'Your points automatically convert to fractional crypto in your portfolio.'],
                ['📈','Watch it grow','Live crypto prices update your portfolio value in real time.'],
              ].map(([icon, title, desc]) => (
                <div key={title} className="flex items-start gap-3 bg-gray-50 dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{background:'linear-gradient(135deg,#7c3aed,#2563eb)'}}>{icon}</div>
                  <div>
                    <div className="font-semibold text-sm dark:text-white">{title}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => onComplete(selectedCrypto)} className="w-full py-3 rounded-xl text-white font-semibold flex items-center justify-center gap-2" style={{background:'linear-gradient(135deg,#7c3aed,#2563eb)'}}>
              <LayoutDashboard size={18} />Go to dashboard
            </button>
          </>
        )}
        {step === 4 && (
          <div className="text-center py-4">
            <div className="text-5xl mb-4">🎉</div>
            <div className="text-xl font-bold mb-2 dark:text-white">First receipt uploaded!</div>
            <div className="text-sm text-gray-500 dark:text-gray-400 mb-6">You just earned your first {selectedCrypto}. Check your portfolio to see it grow.</div>
            <PendingNote releaseAt={earned?.release_at} />
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700 flex justify-around mb-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{earned?.points ?? '—'}</div>
                <div className="text-xs text-gray-400">Points earned</div>
              </div>
              <div className="w-px bg-gray-200 dark:bg-gray-700"></div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{formatCrypto(earned?.crypto_earned)}</div>
                <div className="text-xs text-gray-400">{earned?.crypto_symbol || selectedCrypto} earned</div>
              </div>
            </div>
            <button onClick={() => onComplete(selectedCrypto)} className="w-full py-3 rounded-xl text-white font-semibold flex items-center justify-center gap-2" style={{background:'linear-gradient(135deg,#7c3aed,#2563eb)'}}>
              <LayoutDashboard size={18} />Go to dashboard
            </button>
          </div>
        )}
        <div className="flex justify-center gap-2 mt-5">
          {dots.map((active, i) => (
            <div key={i} className={`w-2 h-2 rounded-full transition-all ${active ? 'bg-purple-600' : 'bg-gray-200 dark:bg-gray-700'}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

// ==================== MAIN APP ====================
export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [activeView, setActiveView] = useState('dashboard');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showWithdrawal, setShowWithdrawal] = useState(false);
  const [withdrawalHolding, setWithdrawalHolding] = useState(null);
  const [lastReceipt, setLastReceipt] = useState(null);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true');

  const [dashboard, setDashboard] = useState(null);
  const [portfolio, setPortfolio] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cryptoPrices, setCryptoPrices] = useState({});
  const [pricesLoading, setPricesLoading] = useState(false);
  const [lastPriceUpdate, setLastPriceUpdate] = useState(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (savedToken && savedUser) {
      setToken(savedToken); setUser(JSON.parse(savedUser)); setIsAuthenticated(true);
      fetchDashboard(savedToken); fetchCryptoPrices(savedToken);
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    const interval = setInterval(() => fetchCryptoPrices(token), 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [token]);

  useEffect(() => {
    if (activeView === 'portfolio' && token) fetchPortfolio();
    if (activeView === 'history' && token) fetchHistory();
  }, [activeView]);

  const handleAuth = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/signup';
      const body = isLogin ? { email, password } : { email, password, name };
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Authentication failed');
      setToken(data.access_token); setUser(data.user); setIsAuthenticated(true);
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      fetchDashboard(data.access_token); fetchCryptoPrices(data.access_token);
      if (!isLogin) setShowOnboarding(true);
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  const fetchDashboard = async (authToken) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard`, { headers: { 'Authorization': `Bearer ${authToken}` } });
      const data = await response.json();
      setDashboard(data);
    } catch (err) { console.error('Dashboard error:', err); }
  };

  const fetchPortfolio = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/portfolio`, { headers: { 'Authorization': `Bearer ${token}` } });
      const data = await response.json();
      setPortfolio(data.holdings || []);
    } catch (err) { setError('Failed to load portfolio'); } finally { setLoading(false); }
  };

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard`, { headers: { 'Authorization': `Bearer ${token}` } });
      const data = await response.json();
      setHistory(data.recent_receipts || []);
    } catch (err) { setError('Failed to load history'); } finally { setLoading(false); }
  };

  const fetchCryptoPrices = async (authToken) => {
    const t = authToken || token; if (!t) return;
    setPricesLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/crypto/prices`, { headers: { 'Authorization': `Bearer ${t}` } });
      const data = await response.json();
      if (data.prices) { setCryptoPrices(data.prices); setLastPriceUpdate(new Date()); }
    } catch (err) { console.error('Crypto prices error:', err); } finally { setPricesLoading(false); }
  };

  const handleUploadSuccess = (receipt) => {
    setShowUpload(false);
    setLastReceipt(receipt);
    setShowSuccess(true);
    fetchDashboard(token);
  };

  const handleLogout = () => {
    setIsAuthenticated(false); setToken(null); setUser(null);
    setDashboard(null); setPortfolio([]); setCryptoPrices({});
    localStorage.removeItem('token'); localStorage.removeItem('user'); localStorage.removeItem('onboarding_complete');
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-950 dark:to-gray-900 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-8 w-full max-w-md">
          <div className="flex justify-end mb-2">
            <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition">
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">Karat</h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Earn crypto rewards on every purchase</p>
            <p className="text-xs text-purple-600 dark:text-purple-400 mt-2 bg-purple-50 dark:bg-purple-900/20 px-3 py-1 rounded-full inline-block">🚀 Beta — Early Access</p>
          </div>
          <div className="flex gap-2 mb-6">
            <button onClick={() => setIsLogin(true)} className={`flex-1 py-2 rounded-lg font-semibold transition ${isLogin ? 'bg-purple-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>Login</button>
            <button onClick={() => setIsLogin(false)} className={`flex-1 py-2 rounded-lg font-semibold transition ${!isLogin ? 'bg-purple-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>Sign Up</button>
          </div>
          <form onSubmit={handleAuth} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" placeholder="Your name" required={!isLogin} />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" placeholder="you@example.com" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" placeholder="••••••••" required minLength={isLogin ? undefined : 8} />
            </div>
            {error && <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">{error}</div>}
            <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition disabled:opacity-50">
              {loading ? 'Loading...' : isLogin ? 'Login' : 'Create Account'}
            </button>
          </form>
          <p className="text-xs text-gray-500 dark:text-gray-600 text-center mt-6">By continuing, you agree to our Terms of Service.</p>
        </div>
      </div>
    );
  }

  if (showOnboarding) return <Onboarding onComplete={() => { setShowOnboarding(false); localStorage.setItem('onboarding_complete', 'true'); fetchDashboard(token); }} />;

  if (showProfile) return <ProfilePage token={token} onBack={() => setShowProfile(false)} darkMode={darkMode} setDarkMode={setDarkMode} />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-950 dark:to-gray-900">

      {showUpload && <UploadModal token={token} onClose={() => setShowUpload(false)} onSuccess={handleUploadSuccess} />}
      {showSuccess && <SuccessModal receipt={lastReceipt} onClose={() => { setShowSuccess(false); setActiveView('dashboard'); }} />}
      {showWithdrawal && withdrawalHolding && <WithdrawalModal holding={withdrawalHolding} cryptoPrices={cryptoPrices} token={token} onClose={() => setShowWithdrawal(false)} onSuccess={(data) => { setShowWithdrawal(false); alert(data.message); fetchPortfolio(); }} />}

      {/* HEADER */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 shadow-lg">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold">Karat</h1>
            <div className="flex items-center gap-2">
              <button onClick={() => setDarkMode(!darkMode)} className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition">
                {darkMode ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <button onClick={() => setShowProfile(true)} className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition">
                <Settings size={16} />
              </button>
              <button onClick={handleLogout} className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30 transition">
                <LogOut size={18} /><span className="text-sm">Logout</span>
              </button>
            </div>
          </div>
          <p className="text-sm opacity-75 mb-1">Welcome back, {user?.name}!</p>
          <div className="text-3xl font-bold mb-1">${dashboard?.portfolio_value?.toFixed(2) || '0.00'}</div>
          <div className="text-xs opacity-60 mb-4">Portfolio value • Live prices</div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3">
              <div className="text-xs opacity-75">Total Points</div>
              <div className="text-xl font-bold">{dashboard?.total_points?.toLocaleString() || '0'}</div>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3">
              <div className="text-xs opacity-75">Pending</div>
              <div className="text-xl font-bold">{dashboard?.pending_points?.toLocaleString() || '0'} pts</div>
              {dashboard?.next_release_at && <div className="text-xs opacity-75">Next on {formatReleaseDate(dashboard.next_release_at)}</div>}
            </div>
          </div>
        </div>
      </div>

      {/* NAV — Home, History, Markets, Portfolio */}
      <div className="bg-white dark:bg-gray-900 shadow-md sticky top-0 z-10 border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-4xl mx-auto flex justify-around py-3">
          {[['dashboard', TrendingUp, 'Home'], ['history', Clock, 'History'], ['markets', BarChart3, 'Markets'], ['portfolio', Wallet, 'Wallet']].map(([view, Icon, label]) => (
            <button key={view} onClick={() => setActiveView(view)} className={`flex flex-col items-center ${activeView === view ? 'text-purple-600' : 'text-gray-400 dark:text-gray-600'}`}>
              <Icon size={24} /><span className="text-xs mt-1">{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4">

        {/* DASHBOARD */}
        {activeView === 'dashboard' && (
          <div className="space-y-4">

            {/* Upload CTA */}
            <button onClick={() => setShowUpload(true)} className="w-full bg-white dark:bg-gray-900 rounded-xl p-4 shadow-md border border-gray-100 dark:border-gray-800 flex items-center justify-between hover:border-purple-300 dark:hover:border-purple-700 transition">
              <div className="text-left">
                <div className="font-bold text-gray-900 dark:text-white">Upload a receipt</div>
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Earn points → get crypto</div>
              </div>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0" style={{background:'linear-gradient(135deg,#7c3aed,#2563eb)'}}>📸</div>
            </button>

            {/* Live crypto */}
            {Object.keys(cryptoPrices).length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-xl p-5 shadow-md border border-gray-100 dark:border-gray-800">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold dark:text-white">Live crypto</h2>
                  <div className="flex items-center gap-2">
                    <button onClick={() => fetchCryptoPrices()} className={`text-gray-400 hover:text-purple-600 transition ${pricesLoading ? 'animate-spin' : ''}`}><RefreshCw size={15} /></button>
                    <button onClick={() => setActiveView('markets')} className="text-xs text-purple-600 dark:text-purple-400 font-medium hover:underline">View all →</button>
                  </div>
                </div>
                <div className="space-y-2">
                  {Object.entries(cryptoPrices).slice(0, 2).map(([symbol, info]) => (
                    <div key={symbol} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                      <div className="flex items-center gap-3">
                        <div className="text-xl">{CRYPTO_ICONS[symbol]}</div>
                        <div>
                          <div className="font-bold text-sm dark:text-white">{symbol}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{CRYPTO_NAMES[symbol]}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold dark:text-white">${info.price?.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
                        <PriceChange changePct={info.change_pct} />
                      </div>
                    </div>
                  ))}
                </div>
                {lastPriceUpdate && <div className="text-xs text-gray-400 mt-3">Updated {lastPriceUpdate.toLocaleTimeString()}</div>}
              </div>
            )}

            {/* Recent activity */}
            {dashboard?.recent_receipts?.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-xl p-5 shadow-md border border-gray-100 dark:border-gray-800">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold dark:text-white">Recent activity</h2>
                  <button onClick={() => setActiveView('history')} className="text-xs text-purple-600 dark:text-purple-400 font-medium hover:underline">View all →</button>
                </div>
                {dashboard.recent_receipts.slice(0, 3).map((receipt) => (
                  <div key={receipt.id} className="flex items-center justify-between py-3 border-b dark:border-gray-800 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-lg">{CATEGORY_ICONS[receipt.category] || '🧾'}</div>
                      <div>
                        <div className="font-semibold text-sm dark:text-white">{receipt.store}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{receipt.date} • ${receipt.amount.toFixed(2)}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-purple-600 dark:text-purple-400">+{receipt.points} pts</div>
                      <ReceiptStatus receipt={receipt} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Empty state */}
            {(!dashboard?.recent_receipts || dashboard.recent_receipts.length === 0) && (
              <div className="bg-white dark:bg-gray-900 rounded-xl p-8 shadow-md border border-gray-100 dark:border-gray-800 text-center">
                <div className="text-4xl mb-3">📸</div>
                <div className="font-bold dark:text-white mb-1">No receipts yet</div>
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-4">Upload your first receipt to start earning crypto</div>
                <button onClick={() => setShowUpload(true)} className="px-6 py-2 rounded-xl text-white font-semibold text-sm" style={{background:'linear-gradient(135deg,#7c3aed,#2563eb)'}}>
                  Upload receipt
                </button>
              </div>
            )}
          </div>
        )}

        {/* HISTORY */}
        {activeView === 'history' && (
          <div className="bg-white dark:bg-gray-900 rounded-xl p-5 shadow-md border border-gray-100 dark:border-gray-800">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold dark:text-white">Receipt history</h2>
              <button onClick={() => setShowUpload(true)} className="flex items-center gap-1 text-sm text-white px-3 py-1.5 rounded-lg font-medium" style={{background:'linear-gradient(135deg,#7c3aed,#2563eb)'}}>
                <Upload size={14} />Upload
              </button>
            </div>
            {loading ? (
              <div className="text-center py-8 text-gray-500">Loading...</div>
            ) : history.length === 0 ? (
              <div className="text-center py-8">
                <Clock size={48} className="mx-auto text-gray-300 dark:text-gray-700 mb-3" />
                <p className="text-gray-500 dark:text-gray-400">No receipts yet. Upload one to get started!</p>
              </div>
            ) : (
              <div className="space-y-1">
                {history.map((receipt) => (
                  <div key={receipt.id} className="flex items-center justify-between py-3 border-b dark:border-gray-800 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-lg">{CATEGORY_ICONS[receipt.category] || '🧾'}</div>
                      <div>
                        <div className="font-semibold text-sm dark:text-white flex items-center gap-2">
                          {receipt.store}
                          {receipt.is_featured && <span className="text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 px-1.5 py-0.5 rounded-full">Bonus</span>}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{receipt.date} • ${receipt.amount.toFixed(2)}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-purple-600 dark:text-purple-400">+{receipt.points} pts</div>
                      <ReceiptStatus receipt={receipt} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* MARKETS */}
        {activeView === 'markets' && (
          <div className="bg-white dark:bg-gray-900 rounded-xl p-5 shadow-md border border-gray-100 dark:border-gray-800">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold dark:text-white">Live crypto</h2>
              <button onClick={() => fetchCryptoPrices()} className={`flex items-center gap-1 text-sm text-purple-600 dark:text-purple-400 hover:text-purple-800 transition ${pricesLoading ? 'opacity-50' : ''}`}>
                <RefreshCw size={14} className={pricesLoading ? 'animate-spin' : ''} />Refresh
              </button>
            </div>
            {lastPriceUpdate && <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">Updated {lastPriceUpdate.toLocaleTimeString()} • Auto-refreshes every 5 min</p>}
            {Object.keys(cryptoPrices).length === 0 ? (
              <div className="text-center py-8 text-gray-500">{pricesLoading ? 'Loading live prices...' : 'No price data available'}</div>
            ) : (
              <div className="space-y-3">
                {Object.entries(cryptoPrices).map(([symbol, info]) => (
                  <div key={symbol} className="flex justify-between items-center p-4 border dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">{CRYPTO_ICONS[symbol]}</div>
                      <div>
                        <div className="font-bold dark:text-white">{symbol}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{CRYPTO_NAMES[symbol]}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold dark:text-white">${info.price?.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
                      <PriceChange changePct={info.change_pct} />
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3 text-xs text-purple-700 dark:text-purple-400">Prices from Coinbase. Beta — real crypto trading coming soon.</div>
          </div>
        )}

        {/* WITHDRAW */}
        {activeView === 'portfolio' && (
          <div className="space-y-4">

            {/* Balance header */}
            <div className="rounded-xl p-5 text-white shadow-md" style={{background:'linear-gradient(135deg,#7c3aed,#2563eb)'}}>
              <div className="text-xs opacity-75 mb-1">Total balance</div>
              <div className="text-3xl font-bold mb-1">
                ${portfolio.reduce((sum, h) => { const p = cryptoPrices[h.symbol]?.price || 0; return sum + h.amount_crypto * p; }, 0).toFixed(2)}
              </div>
              <div className="text-xs opacity-60">
                Across all crypto holdings{dashboard?.pending_points > 0 && ` • +${dashboard.pending_points.toLocaleString()} pts pending`}
              </div>
            </div>

            {/* Withdrawal notice */}
            {dashboard?.withdrawals_enabled ? (
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 flex gap-3 items-start">
                <span className="text-xl">⚠️</span>
                <div>
                  <div className="font-semibold text-amber-700 dark:text-amber-400 text-sm mb-1">$5.00 minimum withdrawal</div>
                  <div className="text-xs text-amber-600 dark:text-amber-500">Holdings below $5.00 show a progress bar. Keep uploading receipts to unlock withdrawal.</div>
                </div>
              </div>
            ) : (
              <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-xl p-4 flex gap-3 items-start">
                <span className="text-xl">🚀</span>
                <div>
                  <div className="font-semibold text-purple-700 dark:text-purple-400 text-sm mb-1">Withdrawals are coming soon</div>
                  <div className="text-xs text-purple-600 dark:text-purple-500">Your balance is safe and keeps growing. Keep uploading receipts — you'll be able to withdraw once payouts launch ($5.00 minimum).</div>
                </div>
              </div>
            )}

            {/* Wallet status */}
            {(() => {
              const walletAddress = localStorage.getItem('wallet_address') || '';
              return (
                <div className="bg-white dark:bg-gray-900 rounded-xl p-4 shadow-md border border-gray-100 dark:border-gray-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{background:'linear-gradient(135deg,#7c3aed,#2563eb)'}}>👛</div>
                    <div>
                      <div className="font-semibold text-sm dark:text-white">Withdrawal wallet</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {walletAddress ? `${walletAddress.slice(0, 16)}...` : 'No wallet set'}
                      </div>
                    </div>
                  </div>
                  <button onClick={() => setShowProfile(true)} className={`text-xs px-3 py-1.5 rounded-full font-medium ${walletAddress ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400'}`}>
                    {walletAddress ? '✓ Set' : '+ Add wallet'}
                  </button>
                </div>
              );
            })()}

            {/* No wallet warning */}
            <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800 rounded-xl p-3 flex gap-2 items-center text-xs text-purple-700 dark:text-purple-400">
              <span>💡</span>
              <span>Go to <button onClick={() => setShowProfile(true)} className="font-semibold underline">Settings</button> to add your crypto wallet address before withdrawing.</span>
            </div>

            {/* Holdings */}
            {loading ? (
              <div className="text-center py-8 text-gray-500">Loading...</div>
            ) : portfolio.length === 0 ? (
              <div className="bg-white dark:bg-gray-900 rounded-xl p-8 shadow-md border border-gray-100 dark:border-gray-800 text-center">
                <Wallet size={48} className="mx-auto text-gray-300 dark:text-gray-700 mb-3" />
                <p className="text-gray-500 dark:text-gray-400 mb-4">No crypto yet. Upload receipts to start earning!</p>
                <button onClick={() => setShowUpload(true)} className="px-6 py-2 rounded-xl text-white font-semibold text-sm" style={{background:'linear-gradient(135deg,#7c3aed,#2563eb)'}}>Upload receipt</button>
              </div>
            ) : (
              <>
                <div className="text-xs font-semibold text-gray-400 dark:text-gray-600 uppercase tracking-widest px-1">Your holdings</div>
                {portfolio.map((holding, idx) => {
                  const liveInfo = cryptoPrices[holding.symbol];
                  const livePrice = liveInfo?.price || holding.current_price || 0;
                  const liveValue = holding.amount_crypto * livePrice;
                  const progress = Math.min((liveValue / 5) * 100, 100);
                  const unlocked = liveValue >= 5;
                  return (
                    <div key={idx} className="bg-white dark:bg-gray-900 rounded-xl p-4 shadow-md border border-gray-100 dark:border-gray-800">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-3">
                          <div className="text-2xl">{CRYPTO_ICONS[holding.symbol]}</div>
                          <div>
                            <div className="font-bold dark:text-white">{CRYPTO_NAMES[holding.symbol]}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">{holding.amount_crypto.toFixed(8)} {holding.symbol}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-lg dark:text-white">${liveValue.toFixed(2)}</div>
                          <PriceChange changePct={liveInfo?.change_pct} />
                        </div>
                      </div>

                      {unlocked && !dashboard?.withdrawals_enabled ? (
                        <div className="w-full py-2.5 rounded-xl text-sm font-semibold text-center bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                          $5.00 reached • Withdrawals coming soon
                        </div>
                      ) : unlocked ? (
                        <button onClick={() => { setWithdrawalHolding(holding); setShowWithdrawal(true); }}
                          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-white" style={{background:'linear-gradient(135deg,#7c3aed,#2563eb)'}}>
                          <Send size={14} />Withdraw {holding.symbol} → My Wallet
                        </button>
                      ) : (
                        <div>
                          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1.5">
                            <span>Progress to withdrawal</span>
                            <span>${liveValue.toFixed(2)} / $5.00</span>
                          </div>
                          <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2 mb-2 overflow-hidden">
                            <div className="h-2 rounded-full transition-all" style={{width:`${progress}%`, background:'linear-gradient(135deg,#7c3aed,#2563eb)'}} />
                          </div>
                          <div className="text-center text-xs text-gray-400 dark:text-gray-600">
                            ${(5 - liveValue).toFixed(2)} more needed to unlock withdrawal
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}