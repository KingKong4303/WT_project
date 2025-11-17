import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
    type: String, // 'buy' or 'sell'
    symbol: String,
    amount: Number,
    price: Number,
    date: { type: Date, default: Date.now }
});

const userSchema = new mongoose.Schema({
    username: { type: String, unique: true },
    password: String,
    portfolio: [
        {
            name: String,
            symbol: String,
            amount: Number,
            buyPrice: Number,
            invested: Number
        }
    ],
    watchlist: [String], // array of stock symbols
    transactions: [transactionSchema],
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model("User", userSchema);
export default User;
