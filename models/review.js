const mongoose = require("mongoose");
const User = require("./user.js");
const { Schema } = mongoose;
const reviewSchema = new Schema({
    body: String,
    rating: Number,
    creator: {
        type: Schema.Types.ObjectId,
        ref: "User" 
    }
});

module.exports = mongoose.model("Review", reviewSchema);