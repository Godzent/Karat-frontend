import { useEffect } from 'react';

export default function Landing() {
  useEffect(() => {
    document.title = 'Karat — Earn Crypto on Every Purchase';
  }, []);

  return (
    <>
      <style>{`
        .landing * { box-sizing: border-box; margin: 0; padding: 0; }
        .landing {
          font-family: 'Inter', sans-serif;
          background: #ffffff;
          color: #0f0f1a;
          line-height: 1.6;
        }
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sora:wght@600;700;800&display=swap');

        /* NAV */
        .l-nav {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          display: flex; align-items: center; justify-content: space-between;
          padding: 1.1rem 2rem;
          background: rgba(255,255,255,0.92);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(0,0,0,0.06);
        }
        .l-nav-logo {
          font-family: 'Sora', sans-serif; font-size: 1.4rem; font-weight: 800;
          background: linear-gradient(135deg, #7c3aed, #2563eb);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
        .l-nav-links { display: flex; align-items: center; gap: 2rem; list-style: none; }
        .l-nav-links a { text-decoration: none; color: #6b7280; font-size: 0.9rem; font-weight: 500; transition: color 0.2s; }
        .l-nav-links a:hover { color: #7c3aed; }
        .l-nav-cta {
          background: linear-gradient(135deg, #7c3aed, #2563eb);
          color: #ffffff !important; padding: 0.55rem 1.3rem;
          border-radius: 8px; font-weight: 600 !important;
        }

        /* HERO */
        .l-hero {
          min-height: 100vh; display: flex; flex-direction: column;
          align-items: center; justify-content: center; text-align: center;
          padding: 7rem 2rem 4rem;
          background: linear-gradient(160deg, #faf5ff 0%, #eff6ff 50%, #f0fdf4 100%);
          position: relative; overflow: hidden;
        }
        .l-badge {
          display: inline-flex; align-items: center; gap: 0.4rem;
          background: rgba(124,58,237,0.08); border: 1px solid rgba(124,58,237,0.2);
          color: #7c3aed; font-size: 0.8rem; font-weight: 600;
          padding: 0.35rem 0.9rem; border-radius: 999px; margin-bottom: 1.5rem;
        }
        .l-hero h1 {
          font-family: 'Sora', sans-serif;
          font-size: clamp(2.4rem, 6vw, 4rem); font-weight: 800;
          line-height: 1.15; max-width: 720px; margin-bottom: 1.3rem;
        }
        .l-hero h1 span {
          background: linear-gradient(135deg, #7c3aed, #2563eb);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
        .l-hero p { font-size: 1.15rem; color: #6b7280; max-width: 520px; margin-bottom: 2.2rem; }
        .l-actions { display: flex; gap: 1rem; flex-wrap: wrap; justify-content: center; }
        .l-btn-primary {
          background: linear-gradient(135deg, #7c3aed, #2563eb);
          color: #ffffff; padding: 0.85rem 2rem; border-radius: 10px;
          font-size: 1rem; font-weight: 600; text-decoration: none;
          border: none; cursor: pointer; transition: transform 0.2s, box-shadow 0.2s;
          box-shadow: 0 4px 20px rgba(124,58,237,0.3);
        }
        .l-btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(124,58,237,0.35); }
        .l-btn-secondary {
          background: #ffffff; color: #7c3aed; padding: 0.85rem 2rem;
          border-radius: 10px; font-size: 1rem; font-weight: 600;
          text-decoration: none; border: 2px solid rgba(124,58,237,0.2); cursor: pointer;
          transition: border-color 0.2s;
        }
        .l-btn-secondary:hover { border-color: #7c3aed; }

        /* STATS */
        .l-stats {
          display: flex; justify-content: center; gap: 3rem; flex-wrap: wrap;
          margin-top: 3.5rem; padding-top: 3rem;
          border-top: 1px solid rgba(0,0,0,0.07); width: 100%; max-width: 700px;
        }
        .l-stat-value {
          font-family: 'Sora', sans-serif; font-size: 1.8rem; font-weight: 800;
          background: linear-gradient(135deg, #7c3aed, #2563eb);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
        .l-stat-label { font-size: 0.82rem; color: #6b7280; font-weight: 500; margin-top: 0.2rem; }

        /* SECTIONS */
        .l-section { padding: 5rem 2rem; max-width: 1100px; margin: 0 auto; }
        .l-section-wrap { background: #ffffff; padding: 5rem 2rem; }
        .l-label {
          font-size: 0.78rem; font-weight: 700; letter-spacing: 0.12em;
          text-transform: uppercase; color: #7c3aed; margin-bottom: 0.75rem;
        }
        .l-title {
          font-family: 'Sora', sans-serif;
          font-size: clamp(1.8rem, 4vw, 2.6rem); font-weight: 800;
          line-height: 1.2; margin-bottom: 1rem;
        }
        .l-sub { color: #6b7280; font-size: 1.05rem; max-width: 520px; margin-bottom: 3rem; }

        /* STEPS */
        .l-steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.5rem; }
        .l-step {
          background: #f9fafb; border-radius: 16px; padding: 2rem;
          border: 1px solid rgba(0,0,0,0.06); transition: transform 0.2s, box-shadow 0.2s;
        }
        .l-step:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,0,0,0.08); }
        .l-step-icon {
          width: 48px; height: 48px; border-radius: 12px;
          background: linear-gradient(135deg, #7c3aed, #2563eb);
          display: flex; align-items: center; justify-content: center;
          font-size: 1.3rem; margin-bottom: 1.2rem;
        }
        .l-step h3 { font-family: 'Sora', sans-serif; font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; }
        .l-step p { color: #6b7280; font-size: 0.92rem; line-height: 1.6; }

        /* COINS */
        .l-coins-wrap {
          background: linear-gradient(160deg, #0f0f1a 0%, #1e1145 100%);
          padding: 5rem 2rem; text-align: center;
        }
        .l-coins-inner { max-width: 900px; margin: 0 auto; }
        .l-coins-wrap .l-label { color: #a78bfa; }
        .l-coins-wrap .l-title { color: #ffffff; }
        .l-coins-wrap .l-sub { color: rgba(255,255,255,0.55); margin: 0 auto 3rem; }
        .l-coin-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; }
        .l-coin {
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 16px; padding: 1.8rem 1.5rem; transition: background 0.2s, transform 0.2s;
        }
        .l-coin:hover { background: rgba(255,255,255,0.09); transform: translateY(-3px); }
        .l-coin-sym { font-size: 2rem; margin-bottom: 0.5rem; }
        .l-coin-name { font-family: 'Sora', sans-serif; font-size: 1.1rem; font-weight: 700; color: #ffffff; margin-bottom: 0.2rem; }
        .l-coin-ticker { font-size: 0.82rem; color: rgba(255,255,255,0.4); font-weight: 500; }

        /* WHY */
        .l-why-wrap { background: #f9fafb; padding: 5rem 2rem; }
        .l-why-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem; margin-top: 3rem; }
        .l-why-card {
          background: #ffffff; border-radius: 16px; padding: 2rem;
          border: 1px solid rgba(0,0,0,0.06);
        }
        .l-why-card .icon { font-size: 1.8rem; margin-bottom: 1rem; }
        .l-why-card h3 { font-family: 'Sora', sans-serif; font-size: 1rem; font-weight: 700; margin-bottom: 0.5rem; }
        .l-why-card p { color: #6b7280; font-size: 0.9rem; line-height: 1.6; }

        /* CTA */
        .l-cta {
          padding: 5rem 2rem; text-align: center;
          background: linear-gradient(135deg, #7c3aed, #2563eb);
        }
        .l-cta h2 {
          font-family: 'Sora', sans-serif;
          font-size: clamp(1.8rem, 4vw, 2.6rem); font-weight: 800;
          color: #ffffff; margin-bottom: 1rem;
        }
        .l-cta p { color: rgba(255,255,255,0.75); font-size: 1.05rem; margin-bottom: 2rem; }
        .l-btn-white {
          background: #ffffff; color: #7c3aed; padding: 0.85rem 2.2rem;
          border-radius: 10px; font-size: 1rem; font-weight: 700;
          text-decoration: none; display: inline-block;
          transition: transform 0.2s, box-shadow 0.2s;
          box-shadow: 0 4px 20px rgba(0,0,0,0.15);
        }
        .l-btn-white:hover { transform: translateY(-2px); }

        /* FOOTER */
        .l-footer {
          background: #0f0f1a; color: rgba(255,255,255,0.4);
          text-align: center; padding: 2rem; font-size: 0.85rem;
        }
        .l-footer span {
          background: linear-gradient(135deg, #7c3aed, #2563eb);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
          font-weight: 700;
        }

        @media (max-width: 640px) {
          .l-nav-links { display: none; }
          .l-stats { gap: 1.5rem; }
        }
      `}</style>

      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sora:wght@600;700;800&display=swap" rel="stylesheet" />

      <div className="landing">
        {/* NAV */}
        <nav className="l-nav">
          <div className="l-nav-logo">Karat</div>
          <ul className="l-nav-links">
            <li><a href="#how">How it Works</a></li>
            <li><a href="#coins">Crypto</a></li>
            <li><a href="#why">Why Karat</a></li>
            <li><a href="/app">Sign In</a></li>
            <li><a href="/app" className="l-nav-cta">Get Started</a></li>
          </ul>
        </nav>

        {/* HERO */}
        <section className="l-hero">
          <div className="l-badge">₿ Crypto rewards on every receipt</div>
          <h1>Turn your everyday spending into <span>crypto wealth</span></h1>
          <p>Upload receipts, earn points, get crypto. Karat turns every dollar you spend into an investment — automatically converting your points into real fractional cryptocurrency.</p>
          <div className="l-actions">
            <a href="/app" className="l-btn-primary">Start Earning Free Crypto</a>
            <a href="#how" className="l-btn-secondary">See How It Works</a>
          </div>
          <div className="l-stats">
            <div>
              <div className="l-stat-value">Points</div>
              <div className="l-stat-label">Earned on every receipt</div>
            </div>
            <div>
              <div className="l-stat-value">4</div>
              <div className="l-stat-label">Supported cryptocurrencies</div>
            </div>
            <div>
              <div className="l-stat-value">100%</div>
              <div className="l-stat-label">Free to use</div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <div id="how" className="l-section-wrap">
          <div className="l-section" style={{padding: 0}}>
            <div className="l-label">How It Works</div>
            <h2 className="l-title">Three steps to your first crypto</h2>
            <p className="l-sub">No trading experience needed. No minimum balance. Just shop, upload, and earn.</p>
            <div className="l-steps">
              <div className="l-step">
                <div className="l-step-icon">📸</div>
                <h3>Upload Your Receipt</h3>
                <p>Shop anywhere — grocery stores, restaurants, retail. Snap a photo of your receipt and upload it to Karat in seconds.</p>
              </div>
              <div className="l-step">
                <div className="l-step-icon">⚡</div>
                <h3>Earn Points Instantly</h3>
                <p>Every receipt earns you points. Shop at featured brands and earn massive bonus points on top of your base rewards.</p>
              </div>
              <div className="l-step">
                <div className="l-step-icon">₿</div>
                <h3>Get Fractional Crypto</h3>
                <p>Your points automatically convert to real fractional cryptocurrency. Watch your portfolio grow with every purchase you make.</p>
              </div>
            </div>
          </div>
        </div>

        {/* COINS */}
        <div id="coins" className="l-coins-wrap">
          <div className="l-coins-inner">
            <div className="l-label">Supported Assets</div>
            <h2 className="l-title">Your choice of crypto</h2>
            <p className="l-sub">Pick the cryptocurrency you want to earn. Switch anytime from your profile settings.</p>
            <div className="l-coin-grid">
              {[['₿','Bitcoin','BTC'],['Ξ','Ethereum','ETH'],['◎','Solana','SOL'],['Ð','Dogecoin','DOGE']].map(([sym,name,ticker]) => (
                <div key={ticker} className="l-coin">
                  <div className="l-coin-sym">{sym}</div>
                  <div className="l-coin-name">{name}</div>
                  <div className="l-coin-ticker">{ticker}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* WHY KARAT */}
        <div id="why" className="l-why-wrap">
          <div className="l-section" style={{padding: 0}}>
            <div className="l-label">Why Karat</div>
            <h2 className="l-title">Built different</h2>
            <p className="l-sub">Other apps give you cashback. We give you ownership.</p>
            <div className="l-why-grid">
              {[
                ['🆓','Completely Free','No subscription fees, no hidden charges. Karat is free to use — we earn when our brand partners earn.'],
                ['📈','Real Crypto Ownership','Unlike cashback or gift cards, your earnings are real fractional crypto that can grow in value over time.'],
                ['🔒','Secure & Private','Your data is encrypted and never sold. We only use your receipts to calculate your rewards — nothing else.'],
                ['⚡','Instant Rewards','No waiting 30 days for cashback to clear. Your crypto rewards are credited the moment your receipt is approved.'],
                ['🏪','Shop Anywhere','Any store, any receipt. Plus earn bonus points at featured brand partners for even bigger crypto rewards.'],
              ].map(([icon, title, desc]) => (
                <div key={title} className="l-why-card">
                  <div className="icon">{icon}</div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="l-cta">
          <h2>Start earning crypto today</h2>
          <p>Join Karat and turn your everyday spending into long-term wealth. Free forever.</p>
          <a href="/app" className="l-btn-white">Create Free Account →</a>
        </div>

        {/* FOOTER */}
        <footer className="l-footer">
          <p><span>Karat</span> — Beta. Not financial advice. Always do your own research.</p>
        </footer>
      </div>
    </>
  );
}
