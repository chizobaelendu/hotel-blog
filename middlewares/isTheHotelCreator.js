const Hotel = require("../models/hotel.js");

module.exports.isTheHotelCreator = async (req, res, next)=> {
    const { hotelId } = req.params;
    const hotel = await Hotel.findById(hotelId);
    if(hotel.creator.equals( req.user._id )) {
        return next();
    }
    req.flash("error", "You must be the creator to carryout this operation !!!");
    res.redirect(`/hotels/${hotelId}`);
};
