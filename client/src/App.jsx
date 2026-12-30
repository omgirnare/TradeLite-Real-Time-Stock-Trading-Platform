import { useCallback, useEffect, useState } from 'react';

async function request(path, options) {
  const response = await fetch(`/api${path}`, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (!response.ok) { const body = await response.json().catch(() => ({})); throw new Error(body.error || 'Request failed.'); }
  return response.status === 204 ? null : response.json();
}

export default function App() {
  const [watchlist, setWatchlist] = useState([]), [orders, setOrders] = useState([]), [portfolio, setPortfolio] = useState([]);
  const [watchSymbol, setWatchSymbol] = useState(''), [tradeSymbol, setTradeSymbol] = useState(''), [side, setSide] = useState('buy'), [quantity, setQuantity] = useState(''), [price, setPrice] = useState('');
  const [busy, setBusy] = useState(false), [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const refresh = useCallback(async () => {
    const [w, o, p] = await Promise.all([request('/watchlist'), request('/orders'), request('/portfolio')]);
    setWatchlist(w); setOrders(o); setPortfolio(p);
  }, []);
  useEffect(() => { refresh().catch(e => { setMessage(e.message); setMessageType('error'); }); }, [refresh]);
  async function addSymbol(e) {
    e.preventDefault(); setBusy(true); setMessage(''); setMessageType('success');
    try { await request('/watchlist', { method: 'POST', body: JSON.stringify({ symbol: watchSymbol }) }); setWatchSymbol(''); await refresh(); setMessage('Symbol added.'); setMessageType('success'); }
    catch (e) { setMessage(e.message); setMessageType('error'); } finally { setBusy(false); }
  }
  async function removeSymbol(id) {
    try { await request(`/watchlist/${id}`, { method: 'DELETE' }); await refresh(); setMessageType('success'); }
    catch (e) { setMessage(e.message); setMessageType('error'); }
  }
  async function placeOrder(e) {
    e.preventDefault(); setBusy(true); setMessage(''); setMessageType('success');
    try {
      await request('/orders', { method: 'POST', body: JSON.stringify({ symbol: tradeSymbol, side, quantity: Number(quantity), price: Number(price) }) });
      setQuantity(''); setPrice(''); await refresh(); setMessage('Simulated order recorded.'); setMessageType('success');
    } catch (e) { setMessage(e.message); setMessageType('error'); } finally { setBusy(false); }
  }
  const totalValue = portfolio.reduce((sum, p) => sum + p.costBasis, 0);
  return <main className="shell">
    <header className="top"><a className="brand" href="#top"><span className="mark">T</span> TradeLite</a><span className="badge">PAPER PORTFOLIO</span></header>
    <section className="hero" id="top"><div><p className="eyebrow">YOUR PRACTICE PORTFOLIO</p><h1>Learn by keeping<br/>an eye on the market.</h1><p className="sub">Track a watchlist and record simulated trades. No real money, no brokerage connection.</p></div><aside className="summary"><span>Portfolio cost basis</span><strong>${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong><small>{portfolio.length} open positions</small></aside></section>
    {message && <div className={messageType === 'error' ? 'notice error' : 'notice'} role="status">{message}<button onClick={() => setMessage('')} aria-label="Dismiss">×</button></div>}
    <section className="grid">
      <article className="panel"><div className="panel-head"><div><p className="eyebrow">KEEP TRACK</p><h2>Watchlist</h2></div><span className="count">{watchlist.length} symbols</span></div>
        <form className="inline-form" onSubmit={addSymbol}><input aria-label="Ticker symbol" placeholder="e.g. NVDA" value={watchSymbol} onChange={e => setWatchSymbol(e.target.value)} maxLength="10" required/><button disabled={busy}>Add symbol</button></form>
        <div className="rows">{watchlist.length ? watchlist.map(item => <div className="row" key={item._id}><span className="ticker">{item.symbol}</span><span className="muted">Watching</span><button className="remove" onClick={() => removeSymbol(item._id)} aria-label={`Remove ${item.symbol}`}>Remove</button></div>) : <p className="empty">Add a ticker to start your watchlist.</p>}</div>
      </article>
      <article className="panel"><div className="panel-head"><div><p className="eyebrow">PAPER TRADING</p><h2>Record a trade</h2></div></div>
        <form className="trade-form" onSubmit={placeOrder}><label>Symbol<input value={tradeSymbol} onChange={e => setTradeSymbol(e.target.value)} placeholder="e.g. AAPL" required maxLength="10"/></label><label>Action<select value={side} onChange={e => setSide(e.target.value)}><option value="buy">Buy</option><option value="sell">Sell</option></select></label><label>Quantity<input type="number" min="0.000001" step="any" value={quantity} onChange={e => setQuantity(e.target.value)} required/></label><label>Price per share ($)<input type="number" min="0.000001" step="any" value={price} onChange={e => setPrice(e.target.value)} required/></label><button className="submit" disabled={busy}>Record simulated {side}</button></form>
      </article>
    </section>
    <section className="grid lower"><article className="panel"><div className="panel-head"><div><p className="eyebrow">OWNERSHIP</p><h2>Positions</h2></div></div><div className="table-wrap"><table><thead><tr><th>Symbol</th><th>Shares</th><th>Avg. cost</th><th>Cost basis</th></tr></thead><tbody>{portfolio.map(p => <tr key={p.symbol}><td className="ticker">{p.symbol}</td><td>{p.quantity.toLocaleString()}</td><td>${p.averageCost.toFixed(2)}</td><td>${p.costBasis.toFixed(2)}</td></tr>)}</tbody></table>{!portfolio.length && <p className="empty">Your open positions will show up here.</p>}</div></article>
      <article className="panel"><div className="panel-head"><div><p className="eyebrow">ACTIVITY</p><h2>Recent trades</h2></div></div><div className="rows">{orders.slice(0, 6).map(o => <div className="row" key={o._id}><span className={`pill ${o.side}`}>{o.side}</span><span className="ticker">{o.symbol}</span><span className="muted">{o.quantity} @ ${o.price}</span></div>)}{!orders.length && <p className="empty">No trades recorded yet.</p>}</div></article></section>
    <footer>TradeLite is an educational simulation. Orders are not sent to a broker.</footer>
  </main>;
}

