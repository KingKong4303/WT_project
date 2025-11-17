import express from "express";
import Stock from "../models/Stock.js";
import axios from "axios";
const router = express.Router();

router.get("/", async (req, res) => {
  const stocks = await Stock.find();
  res.json(stocks);
});

// Live price endpoint using Finnhub (replace YOUR_API_KEY with your actual key)
router.get("/live/:symbol", async (req, res) => {
  const symbol = req.params.symbol;
  try {
    const response = await axios.get(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=d4benchr01qnomk4hkh0d4benchr01qnomk4hkhg`);
    res.json({ price: response.data.c });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch live price" });
  }
});

export default router;
