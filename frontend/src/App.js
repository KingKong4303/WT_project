import React, { useEffect, useState } from "react";
import API_URL from "./api";
import Login from "./Login";
import Portfolio from "./Portfolio";
import { Line } from "react-chartjs-2";

function App() {
  const [stocks, setStocks] = useState([]);
  const [selected, setSelected] = useState(null);
  const [amount, setAmount] = useState("");
  const [user, setUser] = useState(null);
  const [portfolio, setPortfolio] = useState([]);
  const [showPortfolio, setShowPortfolio] = useState(false);
  const [buyMode, setBuyMode] = useState("amount"); // 'amount' or 'money'
  const [showTerminal, setShowTerminal] = useState(false);
  const [terminalSymbol, setTerminalSymbol] = useState("");
  const [terminalData, setTerminalData] = useState(null);
  const [sellAmount, setSellAmount] = useState("");
  const [terminalHistory, setTerminalHistory] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    if (user) {
      fetch(API_URL)
        .then(res => res.json())
        .then(data => setStocks(data))
        .catch(err => console.error("Error:", err));
    }
  }, [user]);

  const handleInvest = () => {
    if (!selected || !amount) {
      alert("Please select a stock and enter amount!");
      return;
    }
    let buyAmount = 0;
    let buyMoney = 0;
    if (buyMode === "amount") {
      buyAmount = Number(amount);
      buyMoney = (buyAmount * selected.price).toFixed(2);
    } else {
      buyMoney = Number(amount);
      buyAmount = (buyMoney / selected.price).toFixed(2);
    }
    setPortfolio(prev => [
      ...prev,
      {
        name: selected.name,
        symbol: selected.symbol,
        amount: buyAmount,
        buyPrice: selected.price,
        invested: buyMoney
      }
    ]);
    setAmount("");
    setShowPortfolio(true);
  };

  const openTerminal = (symbol) => {
    setTerminalSymbol(symbol);
    setShowTerminal(true);
    fetch(`http://localhost:5001/api/stocks/live/${symbol}`)
      .then(res => res.json())
      .then(data => setTerminalData(data))
      .catch(() => setTerminalData(null));
    // Fetch intraday prices (using Finnhub API)
    fetch(`https://finnhub.io/api/v1/stock/candle?symbol=${symbol}&resolution=5&count=24&token=d4benchr01qnomk4hkh0d4benchr01qnomk4hkhg`)
      .then(res => res.json())
      .then(data => {
        if (data && data.c && Array.isArray(data.c)) {
          setTerminalHistory(data.c);
        } else {
          setTerminalHistory([]);
        }
      })
      .catch(() => setTerminalHistory([]));
  };

  const handleSell = () => {
    if (!sellAmount || !terminalSymbol) return;
    setPortfolio(prev => prev.map(item => {
      if (item.symbol === terminalSymbol) {
        const newAmount = Number(item.amount) - Number(sellAmount);
        return { ...item, amount: newAmount > 0 ? newAmount : 0 };
      }
      return item;
    }));
    setSellAmount("");
    setShowTerminal(false);
  };

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  if (showPortfolio) {
    return <Portfolio user={user} portfolio={portfolio} stocks={stocks} onBack={() => setShowPortfolio(false)} />;
  }

  return (
    <div className="container">
      <h1>scammers_invest</h1>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <span>Welcome, {user}!</span>
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <button
            style={{ background: '#28a745', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: '1rem', cursor: 'pointer' }}
            onClick={() => setShowDropdown((prev) => !prev)}
          >
            &#x25BC;
          </button>
          {showDropdown && (
            <div style={{ position: 'absolute', right: 0, top: '100%', background: '#fff', boxShadow: '0 2px 8px #0002', borderRadius: 8, minWidth: 120, zIndex: 10 }}>
              <button
                style={{ width: '100%', background: 'none', color: '#e53935', border: 'none', borderRadius: 8, padding: '10px 0', fontSize: '1rem', cursor: 'pointer' }}
                onClick={() => { setUser(null); setShowDropdown(false); }}
              >Logout</button>
            </div>
          )}
        </div>
      </div>
      <select style={{ display: 'block', margin: '30px auto', width: '90%' }} value={selected && selected._id ? selected._id : ""} onChange={(e) => {
        const value = e.target.value;
        if (!value) {
          setSelected(null);
        } else {
          const stock = stocks.find(s => String(s._id) === String(value));
          setSelected(stock || null);
        }
      }}>
        <option value="">-- Select Stock --</option>
        {stocks.map(stock => (
          <option key={stock._id} value={stock._id}>
            {stock.name} ({stock.symbol})
          </option>
        ))}
      </select>

      {selected && (
        <div className="stock-info">
          <h2>{selected.name}</h2>
          <p>{selected.description}</p>
          <p>Price: ${selected.price}</p>
          <div className="buy-mode">
            <label>
              <input
                type="radio"
                name="buyMode"
                value="amount"
                checked={buyMode === "amount"}
                onChange={() => setBuyMode("amount")}
              />
              Buy by amount of stocks
            </label>
            <label>
              <input
                type="radio"
                name="buyMode"
                value="money"
                checked={buyMode === "money"}
                onChange={() => setBuyMode("money")}
              />
              Buy by money ($)
            </label>
          </div>
          <input
            type="number"
            placeholder={buyMode === "amount" ? "Enter amount of stocks" : "Enter money ($)"}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <button onClick={handleInvest}>Invest</button>
        </div>
      )}
      {portfolio.length > 0 && !showPortfolio && (
        <button style={{ marginTop: 30 }} onClick={() => setShowPortfolio(true)}>
          View Portfolio
        </button>
      )}
      {portfolio.length > 0 && !showPortfolio && (
        <div style={{ marginTop: 20 }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: 10 }}>Stock Terminal</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'center' }}>
            {portfolio.map(item => (
              <button key={item.symbol} style={{ background: '#2196f3', color: '#fff', borderRadius: 8, padding: '10px 24px', fontSize: '1rem', boxShadow: '0 2px 8px #0001', border: 'none', cursor: 'pointer' }} onClick={() => openTerminal(item.symbol)}>
                {item.name} ({item.symbol}) Terminal
              </button>
            ))}
          </div>
        </div>
      )}
      {showTerminal && (
        <div style={{ margin: '40px auto', maxWidth: 400, background: '#fff', borderRadius: 16, boxShadow: '0 4px 16px #0002', padding: '2rem', textAlign: 'center', position: 'relative' }}>
          <button style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#2196f3' }} onClick={() => setShowTerminal(false)}>&times;</button>
          <h2 style={{ color: '#0077cc', marginBottom: 10 }}>{terminalSymbol} Terminal</h2>
          {terminalData ? (
            <>
              <p style={{ fontSize: '1.1rem', marginBottom: 8 }}><b>Current Price:</b> ${terminalData.price}</p>
              {terminalHistory.length > 0 ? (
                <div style={{ marginBottom: 16 }}>
                  <Line
                    data={{
                      labels: terminalHistory.map((_, i) => `${i * 5}m`),
                      datasets: [{
                        label: 'Price Today',
                        data: terminalHistory,
                        borderColor: terminalHistory[0] < terminalHistory[terminalHistory.length - 1] ? '#28a745' : '#e53935',
                        backgroundColor: 'rgba(33,150,243,0.1)',
                        tension: 0.3
                      }]
                    }}
                    options={{
                      plugins: { legend: { display: false } },
                      scales: { x: { display: false }, y: { display: true } },
                      responsive: true,
                      maintainAspectRatio: false
                    }}
                    height={180}
                  />
                  <div style={{ fontWeight: 'bold', color: terminalHistory[0] < terminalHistory[terminalHistory.length - 1] ? '#28a745' : '#e53935', marginTop: 8 }}>
                    {terminalHistory[0] < terminalHistory[terminalHistory.length - 1] ? 'Rising Today' : 'Falling Today'}
                  </div>
                </div>
              ) : (
                <p>Graph not available.</p>
              )}
              <input
                type="number"
                min="1"
                placeholder="Amount to sell"
                value={sellAmount}
                onChange={e => setSellAmount(e.target.value)}
                style={{ width: '100%', padding: '12px', borderRadius: 8, border: '1px solid #aaa', marginBottom: 16, fontSize: '1.1rem', background: '#f7fbff' }}
              />
              <button style={{ width: '100%', background: '#e53935', color: '#fff', borderRadius: 8, padding: '14px 0', fontSize: '1.2rem', boxShadow: '0 2px 8px #0001', marginTop: 10 }} onClick={handleSell}>Sell</button>
            </>
          ) : (
            <p>Loading data...</p>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
