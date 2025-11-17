import React, { useEffect, useState } from "react";
import { Pie, Line } from "react-chartjs-2";
import { Chart, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement } from "chart.js";
Chart.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement);

function Portfolio({ user, portfolio, stocks, onBack }) {
    const [livePrices, setLivePrices] = useState({});

    useEffect(() => {
        async function fetchPrices() {
            const prices = {};
            for (const item of portfolio) {
                try {
                    const res = await fetch(`http://localhost:5001/api/stocks/live/${item.symbol}`);
                    const data = await res.json();
                    prices[item.symbol] = data.price || item.buyPrice;
                } catch {
                    prices[item.symbol] = item.buyPrice;
                }
            }
            setLivePrices(prices);
        }
        fetchPrices();
    }, [portfolio]);

    const getPL = (item) => {
        const current = Number(livePrices[item.symbol]);
        const buy = Number(item.buyPrice);
        const amount = Number(item.amount);
        if (isNaN(current) || isNaN(buy) || isNaN(amount)) return "-";
        // Profit/Loss should be: (current - buy) * amount
        return ((current - buy) * amount).toFixed(2);
    };

    // Calculate totals
    const totalInvested = portfolio.reduce((sum, item) => sum + Number(item.invested ?? (item.amount * item.buyPrice)), 0);
    const totalPL = portfolio.reduce((sum, item) => {
        const current = Number(livePrices[item.symbol]);
        const buy = Number(item.buyPrice);
        const amount = Number(item.amount);
        if (isNaN(current) || isNaN(buy) || isNaN(amount)) return sum;
        return sum + ((current - buy) * amount);
    }, 0);

    // Pie chart data
    const pieData = {
        labels: ["Total Invested", totalPL >= 0 ? "Total Profit" : "Total Loss"],
        datasets: [
            {
                data: [totalInvested, Math.abs(totalPL)],
                backgroundColor: ["#2196f3", totalPL >= 0 ? "#28a745" : "#e53935"],
                borderWidth: 2
            }
        ]
    };

    // Portfolio growth chart (mock data for now)
    const growthLabels = ["Day 1", "Day 2", "Day 3", "Day 4", "Day 5"];
    // Simulate growth using invested + profit/loss, can be replaced with backend data
    const growthData = [
        totalInvested * 0.98,
        totalInvested * 1.01,
        totalInvested * 1.03,
        totalInvested * 1.02,
        totalInvested + totalPL
    ];
    const lineData = {
        labels: growthLabels,
        datasets: [
            {
                label: "Portfolio Value",
                data: growthData,
                fill: false,
                borderColor: "#0077cc",
                backgroundColor: "#2196f3",
                tension: 0.2
            }
        ]
    };

    return (
        <div className="container">
            <h1 style={{ textAlign: "center", color: "#0077cc", fontSize: "2.5rem", marginBottom: "2rem" }}>{user}'s Portfolio</h1>
            <button style={{ marginBottom: 20, width: "100%", fontSize: "1.2rem" }} onClick={onBack}>Back to Stocks</button>
            <div className="portfolio-analytics" style={{ display: "flex", gap: "40px", marginBottom: "40px", flexWrap: "wrap" }}>
                <div style={{ flex: 1, minWidth: 320 }}>
                    <h3 style={{ textAlign: "center", marginBottom: 10 }}>Portfolio Growth</h3>
                    <Line data={lineData} />
                </div>
            </div>
            <div className="portfolio-summary" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "30px 0" }}>
                <div style={{ flex: 1 }}>
                    <Pie data={pieData} />
                </div>
                <div style={{ flex: 1, paddingLeft: 30 }}>
                    <h2 style={{ marginBottom: 10 }}>Totals</h2>
                    <p><b>Total Invested:</b> ${totalInvested.toFixed(2)}</p>
                    <p><b>Total {totalPL >= 0 ? "Profit" : "Loss"}:</b> <span style={{ color: totalPL >= 0 ? "#28a745" : "#e53935" }}>${totalPL.toFixed(2)}</span></p>
                </div>
            </div>
            {portfolio.length === 0 ? (
                <p>No investments yet.</p>
            ) : (
                <div style={{ overflowX: 'auto', marginTop: 30 }}>
                    <table style={{ borderRadius: '16px', boxShadow: '0 2px 8px #0001', margin: 'auto', minWidth: '700px', background: '#f7fbff' }}>
                        <thead>
                            <tr>
                                <th>Stock</th>
                                <th>Symbol</th>
                                <th>Amount</th>
                                <th>Buy Price</th>
                                <th>Current Price</th>
                                <th>Invested ($)</th>
                                <th>Profit/Loss</th>
                            </tr>
                        </thead>
                        <tbody>
                            {portfolio.map((item, idx) => (
                                <tr key={idx}>
                                    <td>{item.name}</td>
                                    <td>{item.symbol}</td>
                                    <td>{Number(item.amount).toFixed(2)}</td>
                                    <td>${item.buyPrice}</td>
                                    <td>${livePrices[item.symbol] ?? '-'}</td>
                                    <td>${item.invested ?? ((item.amount * item.buyPrice).toFixed(2))}</td>
                                    <td style={{ color: getPL(item) >= 0 ? '#28a745' : '#e53935', fontWeight: 'bold' }}>${getPL(item)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default Portfolio;
