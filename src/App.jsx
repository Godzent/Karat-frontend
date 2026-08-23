import React, { useState, useEffect } from 'react';
import { Camera, TrendingUp, Wallet, LogOut, Upload, BarChart3, ArrowUpRight, ArrowDownRight, RefreshCw } from 'lucide-react';

const API_BASE_URL = 'https://web-production-65513.up.railway.app/api';

const CRYPTO_NAMES = {
  BTC: 'Bitcoin',
  ETH: 'Ethereum',
  SOL: 'Solana',
  DOGE: 'Dogecoin'
};

const CRYPTO_ICONS = {
  BTC: '₿',
  ETH: 'Ξ',
  SOL: '◎',
  DOGE: 'Ð'
};

// ==================== PRICE CHANGE BADGE ====================
function PriceChange({ changePct }) {
  if (changePct === undefined || changePct === null) return null;
  const isUp = changePct >= 0;
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded-md ${
      isUp ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
    }`}>
      {isUp ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
      {Math.abs(changePct).toFixed(2)}%
    </span>
  );
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [activeView, setActiveView] = useState('dashboard');

  const [dashboard, setDashboard] = useState(null);
  const [portfolio, setPortfolio] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [cryptoPrices, setCryptoPrices] = useState({});
  const [pricesLoading, setPricesLoading] = useState(false);
  const [lastPriceUpdate, setLastPriceUpdate] = useState(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const [receiptAmount, setReceiptAmount] = useState('');
  const [storeName, setStoreName] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [receiptFile, setReceiptFile] = useState(null);

  // ==================== INIT ====================
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      setIsAuthenticated(true);
      fetchDashboard(savedToken);
      fetchCryptoPrices(savedToken);
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    const interval = setInterval(() => fetchCryptoPrices(token), 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [token]);

  useEffect(() => {
    if (activeView === 'portfolio' && token) fetchPortfolio();
  }, [activeView]);

  // ==================== AUTH ====================
  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/signup';
      const body = isLogin ? { email, password } : { email, password, name };
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Authentication failed');
      setToken(data.access_token);
      setUser(data.user);
      setIsAuthenticated(true);
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      fetchDashboard(data.access_token);
      fetchCryptoPrices(data.access_token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ==================== DATA FETCHING ====================
  const fetchDashboard = async (authToken) => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      const data = await response.json();
      setDashboard(data);
    } catch (err) {
      console.error('Dashboard error:', err);
    }
  };

  const fetchPortfolio = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/portfolio`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setPortfolio(data.holdings || []);
    } catch (err) {
      setError('Failed to load portfolio');
    } finally {
      setLoading(false);
    }
  };

  const fetchCryptoPrices = async (authToken) => {
    const t = authToken || token;
    if (!t) return;
    setPricesLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/crypto/prices`, {
        headers: { 'Authorization': `Bearer ${t}` }
      });
      const data = await response.json();
      if (data.prices) {
        setCryptoPrices(data.prices);
        setLastPriceUpdate(new Date());
      }
    } catch (err) {
      console.error('Crypto prices error:', err);
    } finally {
      setPricesLoading(false);
    }
  };

  // ==================== RECEIPT UPLOAD ====================
  const handleReceiptUpload = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!receiptFile) {
      setError('Please select a receipt image to upload.');
      setLoading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('receipt_image', receiptFile);
      formData.append('amount', receiptAmount);
      formData.append('store_name', storeName);
      formData.append('is_featured', isFeatured.toString());

      const response = await fetch(`${API_BASE_URL}/receipts/upload`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server error: invalid response from backend.');
      }

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Upload failed');

      const points = data.receipt?.points || 0;
      const usdValue = data.receipt?.share_value || 0;
      const roundUp = data.receipt?.round_up || 0;
      const cryptoEarned = data.receipt?.crypto_earned || 0;
      const cryptoSymbol = data.receipt?.crypto_symbol || 'BTC';

      alert(`Receipt uploaded! 🎉\n\n${points} points earned\n${cryptoEarned.toFixed(8)} ${cryptoSymbol} ($${usdValue.toFixed(2)})\n$${roundUp.toFixed(2)} round-up saved`);

      setReceiptAmount('');
      setStoreName('');
      setIsFeatured(false);
      setReceiptFile(null);
      fetchDashboard(token);
      setActiveView('dashboard');
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setToken(null);
    setUser(null);
    setDashboard(null);
    setPortfolio([]);
    setCryptoPrices({});
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  // ==================== LOGIN SCREEN ====================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
              Karat
            </h1>
            <p className="text-gray-600 text-sm">Earn crypto rewards on every purchase</p>
            <p className="text-xs text-purple-600 mt-2 bg-purple-50 px-3 py-1 rounded-full inline-block">
              🚀 Beta — Early Access
            </p>
          </div>

          <div className="flex gap-2 mb-6">
            <button onClick={() => setIsLogin(true)} className={`flex-1 py-2 rounded-lg font-semibold transition ${isLogin ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-600'}`}>Login</button>
            <button onClick={() => setIsLogin(false)} className={`flex-1 py-2 rounded-lg font-semibold transition ${!isLogin ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-600'}`}>Sign Up</button>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" placeholder="Your name" required={!isLogin} />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" placeholder="you@example.com" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" placeholder="••••••••" required />
            </div>
            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}
            <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition disabled:opacity-50">
              {loading ? 'Loading...' : isLogin ? 'Login' : 'Create Account'}
            </button>
          </form>
          <p className="text-xs text-gray-500 text-center mt-6">By continuing, you agree to our Terms of Service.</p>
        </div>
      </div>
    );
  }

  // ==================== MAIN APP ====================
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">

      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 shadow-lg">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold">Karat</h1>
            <button onClick={handleLogout} className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30 transition">
              <LogOut size={18} />
              <span className="text-sm">Logout</span>
            </button>
          </div>
          <p className="text-sm opacity-90 mb-4">Welcome back, {user?.name}!</p>
          {dashboard && (
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
                <div className="text-xs opacity-90">Round-Up Balance</div>
                <div className="text-2xl font-bold">${dashboard.roundup_balance?.toFixed(2) || '0.00'}</div>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
                <div className="text-xs opacity-90">Total Points</div>
                <div className="text-2xl font-bold">{dashboard.total_points?.toLocaleString() || '0'}</div>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 col-span-2">
                <div className="text-xs opacity-90">Crypto Portfolio Value</div>
                <div className="text-2xl font-bold">${dashboard.portfolio_value?.toFixed(2) || '0.00'}</div>
                {lastPriceUpdate && <div className="text-xs opacity-70 mt-1">Live prices as of {lastPriceUpdate.toLocaleTimeString()}</div>}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Nav */}
      <div className="bg-white shadow-md sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex justify-around py-3">
          {[['dashboard', TrendingUp, 'Home'], ['upload', Camera, 'Upload'], ['markets', BarChart3, 'Markets'], ['portfolio', Wallet, 'Portfolio']].map(([view, Icon, label]) => (
            <button key={view} onClick={() => setActiveView(view)} className={`flex flex-col items-center ${activeView === view ? 'text-purple-600' : 'text-gray-400'}`}>
              <Icon size={24} />
              <span className="text-xs mt-1">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto p-4">

        {/* DASHBOARD */}
        {activeView === 'dashboard' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl p-6 shadow-md">
              <h2 className="text-xl font-bold mb-4">How Karat Works</h2>
              <div className="space-y-3 text-sm">
                {[
                  'Upload receipts to earn points — converted to fractional crypto',
                  'Each purchase rounds up to the nearest dollar, saved as your investment balance',
                  'Watch your crypto grow with live Coinbase prices'
                ].map((text, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="bg-purple-100 text-purple-600 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 font-bold">{i + 1}</div>
                    <div>{text}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Crypto snapshot */}
            {Object.keys(cryptoPrices).length > 0 && (
              <div className="bg-white rounded-xl p-6 shadow-md">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold">Crypto Snapshot</h2>
                  <button onClick={() => fetchCryptoPrices()} className={`text-gray-400 hover:text-purple-600 transition ${pricesLoading ? 'animate-spin' : ''}`}>
                    <RefreshCw size={16} />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(cryptoPrices).slice(0, 4).map(([symbol, info]) => (
                    <div key={symbol} className="border rounded-lg p-3 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-sm">{CRYPTO_ICONS[symbol]} {symbol}</div>
                        <div className="text-sm text-gray-700">${info.price?.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
                      </div>
                      <PriceChange changePct={info.change_pct} />
                    </div>
                  ))}
                </div>
                <button onClick={() => setActiveView('markets')} className="text-purple-600 text-sm font-medium mt-3 hover:underline">View all markets →</button>
              </div>
            )}

            {/* Recent activity */}
            {dashboard?.recent_receipts?.length > 0 && (
              <div className="bg-white rounded-xl p-6 shadow-md">
                <h2 className="text-lg font-bold mb-4">Recent Activity</h2>
                {dashboard.recent_receipts.map((receipt) => (
                  <div key={receipt.id} className="border-b last:border-0 py-3">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <div className="font-semibold">{receipt.store}</div>
                        <div className="text-xs text-gray-500">{receipt.date} • ${receipt.amount.toFixed(2)}</div>
                      </div>
                      {receipt.is_featured && <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">Bonus!</span>}
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-green-50 rounded px-2 py-1">
                        <span className="text-gray-600">Round-up:</span>
                        <span className="font-semibold text-green-700 ml-1">${receipt.round_up.toFixed(2)}</span>
                      </div>
                      <div className="bg-purple-50 rounded px-2 py-1">
                        <span className="text-gray-600">Crypto:</span>
                        <span className="font-semibold text-purple-700 ml-1">${receipt.share_value.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* UPLOAD */}
        {activeView === 'upload' && (
          <div className="bg-white rounded-xl p-6 shadow-md">
            <h2 className="text-xl font-bold mb-4">Upload Receipt</h2>
            <p className="text-sm text-gray-600 mb-6">Upload your receipt to earn Bitcoin rewards and round-up savings!</p>

            <form onSubmit={handleReceiptUpload} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Receipt Image</label>
                <input type="file" accept="image/*" onChange={(e) => setReceiptFile(e.target.files[0])} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 bg-white" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Store Name</label>
                <input type="text" value={storeName} onChange={(e) => setStoreName(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" placeholder="Target, Walmart, etc." required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Receipt Total</label>
                <input type="number" step="0.01" value={receiptAmount} onChange={(e) => setReceiptAmount(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" placeholder="47.23" required />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="featured" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="w-4 h-4 text-purple-600 rounded" />
                <label htmlFor="featured" className="text-sm text-gray-700">Contains featured brand items (earn bonus points!)</label>
              </div>
              {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}
              <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition disabled:opacity-50 flex items-center justify-center gap-2">
                <Upload size={20} />
                {loading ? 'Uploading...' : 'Upload Receipt'}
              </button>
            </form>

            <div className="mt-6 bg-blue-50 rounded-lg p-4 text-sm">
              <div className="font-semibold text-blue-900 mb-2">₿ How Crypto Rewards Work:</div>
              <ul className="space-y-1 text-blue-800">
                <li>• Every receipt: 25 points minimum ($0.25 in BTC)</li>
                <li>• Featured brands: +25–475 bonus points!</li>
                <li>• 100 points = $1.00 in Bitcoin</li>
              </ul>
            </div>
          </div>
        )}

        {/* MARKETS */}
        {activeView === 'markets' && (
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Live Crypto</h2>
              <button onClick={() => fetchCryptoPrices()} className={`flex items-center gap-1 text-sm text-purple-600 hover:text-purple-800 transition ${pricesLoading ? 'opacity-50' : ''}`}>
                <RefreshCw size={14} className={pricesLoading ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>
            {lastPriceUpdate && <p className="text-xs text-gray-500 mb-4">Last updated: {lastPriceUpdate.toLocaleTimeString()} • Auto-refreshes every 5 min</p>}

            {Object.keys(cryptoPrices).length === 0 ? (
              <div className="text-center py-8 text-gray-500">{pricesLoading ? 'Loading live prices...' : 'No price data available'}</div>
            ) : (
              <div className="space-y-3">
                {Object.entries(cryptoPrices).map(([symbol, info]) => (
                  <div key={symbol} className="border rounded-lg p-4 hover:bg-gray-50 transition">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="text-2xl">{CRYPTO_ICONS[symbol]}</div>
                        <div>
                          <div className="font-bold text-lg">{symbol}</div>
                          <div className="text-xs text-gray-500">{CRYPTO_NAMES[symbol]}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-lg">${info.price?.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
                        <PriceChange changePct={info.change_pct} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4 bg-purple-50 rounded-lg p-3 text-xs text-purple-700">
              Prices from Coinbase. Beta version — real crypto trading coming soon.
            </div>
          </div>
        )}

        {/* PORTFOLIO */}
        {activeView === 'portfolio' && (
          <div className="bg-white rounded-xl p-6 shadow-md">
            <h2 className="text-xl font-bold mb-4">My Crypto Portfolio</h2>
            {loading ? (
              <div className="text-center py-8 text-gray-500">Loading...</div>
            ) : portfolio.length === 0 ? (
              <div className="text-center py-8">
                <Wallet size={48} className="mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500">No crypto yet. Upload receipts to start earning Bitcoin!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {portfolio.map((holding, idx) => {
                  const liveInfo = cryptoPrices[holding.symbol];
                  const livePrice = liveInfo?.price || holding.current_price;
                  const liveValue = holding.amount_crypto * livePrice;

                  return (
                    <div key={idx} className="border rounded-lg p-4 hover:bg-gray-50 transition">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-bold text-lg">{CRYPTO_ICONS[holding.symbol]} {holding.symbol}</div>
                          <div className="text-sm text-gray-600">{holding.amount_crypto.toFixed(8)} {holding.symbol}</div>
                          <div className="text-xs text-gray-500 mt-1">
                            {holding.source === 'receipt' ? '📸 Receipt rewards' :
                             holding.source === 'roundup' ? '💰 Round-ups' : '💰📸 Mixed'}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-lg">${liveValue.toFixed(2)}</div>
                          <div className="text-sm text-gray-500">${livePrice?.toLocaleString(undefined, { maximumFractionDigits: 2 })}/{holding.symbol}</div>
                          {liveInfo && <PriceChange changePct={liveInfo.change_pct} />}
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div className="border-t pt-4 mt-4">
                  <div className="flex justify-between items-center font-bold text-lg">
                    <span>Total Value</span>
                    <span className="text-purple-600">
                      ${portfolio.reduce((sum, h) => {
                        const p = cryptoPrices[h.symbol]?.price || h.current_price || 0;
                        return sum + h.amount_crypto * p;
                      }, 0).toFixed(2)}
                    </span>
                  </div>
                  {lastPriceUpdate && <div className="text-xs text-gray-400 text-right mt-1">Live prices as of {lastPriceUpdate.toLocaleTimeString()}</div>}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
