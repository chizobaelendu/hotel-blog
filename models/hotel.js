const mongoose = require('mongoose');
const Review = require("./review.js");
const User = require("./user.js");
const Schema = mongoose.Schema;

//https://res.cloudinary.com/dzzdijdt5/image/upload/w_300/v1707658267/n2abqnouprf4zy4h5fl0.png

const ImageSchema = new Schema({
    url: String,
    filename: String
});

//Adding "thumbnail" virtual property to the image schema
ImageSchema.virtual("thumbnail").get( function() {
   return this.url.replace("/upload", "/upload/w_200,h_200"); //"this" refers to the schema instance
});

const options = { toJSON: {virtuals: true} };

const hotelSchema = new Schema({
    name: String,
    images: [ ImageSchema ],
    price: Number,
    description: String,
    location: String,
    reviews: [
        {
            //body: String,
            //rating: Number,
            type: Schema.Types.ObjectId,
            ref: "Review"
        }
    ],
    creator: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
    geometry: {
        type: {
            type: String, // Don't do `{ location: { type: String } }`
            enum: ["Point"], // 'location.type' must be 'Point'
            required: true
        },
        coordinates: {
            type: [Number],
            required: true
        }
    }
}, options);

hotelSchema.virtual("properties.popUpMarkup").get( function() { //"this" refers to the schema instance
    return `
    <strong><a href="/hotels/${this._id}">${this.name}</a><strong>
    <p>${this.description.substring(0, 20)}</p>
    `; 
})

//Compile all middlewares before the model, otherwise they would not execute/run.
hotelSchema.post("findOneAndDelete", async function(hotel) {
    await Review.deleteMany( {_id: {$in: hotel.reviews} } );
})

const Hotel = mongoose.model("Hotel", hotelSchema);
module.exports = Hotel;

