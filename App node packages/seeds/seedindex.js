const express = require("express");
const mongoose = require("mongoose");
const Hotel = require("../models/hotel.js");
const hotelCities = require("./hotelcities.js");
const {descriptors, places} = require("./hotelnames.js");
const app = express();
const port = 8080;

mongoose.connect("mongodb://localhost:27017/hotelapp" , {
    useNewUrlParser: true,
    //Deprecated
    //useCreateIndex: true,
    useUnifiedTopology: true
});

mongoose.connection.on('error', ()=> {
    console;e.log("error occurred while trying to connect to the database");
});
mongoose.connection.once("open", () => {
    console.log("Database connected successfully");
});

const genRandElement = array => array[Math.floor(Math.random() * array.length)]; 

const clearDatabase = async ()=> {
    await Hotel.deleteMany({});
}

const seedDatabase = async function() {
    for (let i = 1; i<=300; i++) {
        const price = Math.floor( Math.random() * 50) + 20;
        const randomNumber = Math.floor(Math.random() * hotelCities.length);
        const hotels = new Hotel({
            location: `${hotelCities[randomNumber].city}, ${hotelCities[randomNumber].state}`,
            name: `${genRandElement(descriptors)} ${genRandElement(places)} Hotel`,
            description: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Optio similique",
            price: price,
            creator: '67f661be2f7e946c170375df', //Remember to update the creator user id whenever there is a change.
            images:  [
                {
                  url: 'https://res.cloudinary.com/dzzdijdt5/image/upload/v1708957315/hotel/myi35kekbvmtzuwfvae4.jpg',
                  filename: 'hotel/myi35kekbvmtzuwfvae4',
                  //_id: new ObjectId("65dc9e9c31a5dde021561aae")
                },
                {
                  url: 'https://res.cloudinary.com/dzzdijdt5/image/upload/v1708957322/hotel/ebcikalvbdiry9gj4rfw.jpg',
                  filename: 'hotel/ebcikalvbdiry9gj4rfw',
                  //_id: new ObjectId("65dc9e9c31a5dde021561aaf")
                },
                {
                  url: 'https://res.cloudinary.com/dzzdijdt5/image/upload/v1708957333/hotel/h94y3vrk1obaog2a1pn8.jpg',
                  filename: 'hotel/h94y3vrk1obaog2a1pn8',
                  //_id: new ObjectId("65dc9e9c31a5dde021561ab0")
                },
                {
                  url: 'https://res.cloudinary.com/dzzdijdt5/image/upload/v1708957335/hotel/v8eq1ysncjr4p0bltnw3.jpg',
                  filename: 'hotel/v8eq1ysncjr4p0bltnw3',
                  //_id: new ObjectId("65dc9e9c31a5dde021561ab1")
                }
            ],
            geometry: {
                type: "Point",
                coordinates: [ hotelCities[randomNumber].longitude, hotelCities[randomNumber].latitude ]
            }
        });

        await hotels.save();
    }
};

clearDatabase();
seedDatabase()
.then( ()=> {
    mongoose.connection.close();
})
.catch( ()=> {
    console.log("Unable to close the database!!!");
});

app.listen(port, ()=> {
    console.log(`Serving on port ${port}`);
})