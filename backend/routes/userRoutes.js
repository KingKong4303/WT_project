import express from "express";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
const router = express.Router();

// Register
router.post("/register", async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: "Missing fields" });
    const hash = await bcrypt.hash(password, 10);
    try {
        const user = await User.create({ username, password: hash });
        res.json({ success: true });
    } catch (err) {
        res.status(400).json({ error: "Username already exists" });
    }
});

// Login
router.post("/login", async (req, res) => {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ error: "User not found" });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: "Incorrect password" });
    const token = jwt.sign({ id: user._id }, "secret", { expiresIn: "7d" });
    res.json({ token, username });
});

// Get user portfolio
router.get("/portfolio", async (req, res) => {
    const { username } = req.query;
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ error: "User not found" });
    res.json({ portfolio: user.portfolio, transactions: user.transactions, watchlist: user.watchlist });
});

// Add to watchlist
router.post("/watchlist", async (req, res) => {
    const { username, symbol } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ error: "User not found" });
    if (!user.watchlist.includes(symbol)) user.watchlist.push(symbol);
    await user.save();
    res.json({ watchlist: user.watchlist });
});

// Remove from watchlist
router.delete("/watchlist", async (req, res) => {
    const { username, symbol } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ error: "User not found" });
    user.watchlist = user.watchlist.filter(s => s !== symbol);
    await user.save();
    res.json({ watchlist: user.watchlist });
});

// Buy/Sell stock
router.post("/transaction", async (req, res) => {
    const { username, type, symbol, amount, price, name } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ error: "User not found" });
    if (type === "buy") {
        const existing = user.portfolio.find(s => s.symbol === symbol);
        if (existing) {
            existing.amount += amount;
            existing.invested += price * amount;
        } else {
            user.portfolio.push({ name, symbol, amount, buyPrice: price, invested: price * amount });
        }
    } else if (type === "sell") {
        const existing = user.portfolio.find(s => s.symbol === symbol);
        if (existing) {
            existing.amount -= amount;
            if (existing.amount < 0) existing.amount = 0;
        }
    }
    user.transactions.push({ type, symbol, amount, price });
    await user.save();
    res.json({ portfolio: user.portfolio, transactions: user.transactions });
});

export default router;
