import mongoose from "mongoose";

const stockSchema = new mongoose.Schema({
  name: String,
  symbol: String,
  price: Number,
  description: String
});

const Stock = mongoose.model("Stock", stockSchema);
export default Stock;
