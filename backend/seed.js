import mongoose from "mongoose";
import Stock from "./models/Stock.js";
import axios from "axios";

mongoose.connect("mongodb://localhost:27017/scammersDB")
  .then(async () => {
    console.log("?? Seeding data...");
    await Stock.deleteMany({});
    await Stock.insertMany([
      { name: "Apple", symbol: "AAPL", price: 189.22, description: "Tech giant known for iPhones and Macs" },
      { name: "Tesla", symbol: "TSLA", price: 255.88, description: "Electric car and clean energy innovator" },
      { name: "Google", symbol: "GOOGL", price: 138.30, description: "Search engine and AI powerhouse" },
      { name: "Amazon", symbol: "AMZN", price: 134.55, description: "E-commerce and cloud leader" },
      { name: "Microsoft", symbol: "MSFT", price: 330.12, description: "Software, cloud, and AI leader" },
      { name: "Meta", symbol: "META", price: 320.45, description: "Social media and metaverse company" },
      { name: "Nvidia", symbol: "NVDA", price: 450.67, description: "Graphics and AI hardware innovator" },
      { name: "Netflix", symbol: "NFLX", price: 410.23, description: "Streaming entertainment giant" },
      { name: "Visa", symbol: "V", price: 230.11, description: "Global payments technology company" },
      { name: "Coca-Cola", symbol: "KO", price: 60.15, description: "Beverage industry leader" },
      { name: "GameStop", symbol: "GME", price: 12.50, description: "Volatile retail stock, meme favorite" },
      { name: "Peloton", symbol: "PTON", price: 5.80, description: "Fitness tech, recent losses" },
      { name: "Zoom Video", symbol: "ZM", price: 65.20, description: "Remote work winner, recent decline" },
      { name: "Exxon Mobil", symbol: "XOM", price: 110.30, description: "Oil giant, recent profits" },
      { name: "Moderna", symbol: "MRNA", price: 75.10, description: "Biotech, post-pandemic loss" },
      { name: "AMD", symbol: "AMD", price: 120.50, description: "Chipmaker, strong growth" },
      { name: "Intel", symbol: "INTC", price: 34.80, description: "Chipmaker, recent struggles" },
      { name: "Rivian", symbol: "RIVN", price: 16.40, description: "EV startup, high volatility" },
      { name: "Pfizer", symbol: "PFE", price: 29.60, description: "Pharma, post-pandemic loss" },
      { name: "Chevron", symbol: "CVX", price: 145.20, description: "Oil, recent profits" }
    ]);
    console.log("? Stocks seeded successfully");
    process.exit();
  })
  .catch(err => console.log(err));
