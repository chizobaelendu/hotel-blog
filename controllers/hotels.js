const Hotel = require("../models/hotel.js");
const { cloudinary } = require("../cloudinary/cloudinaryindex.js");
const mapBoxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapBoxToken = process.env.MAPBOX_TOKEN;
const geocoder = mapBoxGeocoding({ accessToken: mapBoxToken });

module.exports.renderHotelIndexPage = async (req, res, next)=> {
    const hotels = await Hotel.find({});
    res.render("hotels/index", {hotels});
};

module.exports.createNewHotel = async (req, res, next)=> {
    const geocodingConfig = await geocoder.forwardGeocode({
        query: req.body.location,
        limit: 1
    }).send();
    const c = req.body;
    const hotel = new Hotel(c);
    hotel.creator = req.user._id;
    hotel.images = req.files.map( file => ({url: file.path, filename: file.filename}));
    hotel.geometry = geocodingConfig.body.features[0].geometry;
    await hotel.save();
    //console.log(hotel);
    req.flash("success", "Successfully made a new hotel!!!");
    res.redirect(`/hotels/${hotel._id}`);
}

module.exports.renderHotelNewForm = (req, res, next)=> {
    res.render("hotels/new");
}

module.exports.renderHotelShowPage = async function (request, response, next) {
    const { hotelId } = request.params;
    const hotel = await Hotel.findById(hotelId).populate({
            path: "reviews",
            populate: {
                path: "creator"
            }
    }).populate("creator");
    if(!hotel) {
        request.flash("error", "Cannot find that hotel!!!");
        return response.redirect("/hotels");
    }
    response.render("hotels/show", {hotel, flashMsg: request.flash("success") });
};

module.exports.renderHotelEditForm = async (req, res, next)=> {
    const { hotelId } = req.params;
    const hotel = await Hotel.findById(hotelId);
    if(!hotel) {
        req.flash("error", "Cannot find that hotel!!!");
        return res.redirect("/hotels");
    } 
    res.render("hotels/edit", {hotel});
}

module.exports.editHotel = async function (req, res, next) {
    const c = req.body;
    const { hotelId } = req.params;
    const hotel = await Hotel.findById(hotelId);
    await hotel.updateOne(c);
    const images = req.files.map( file => ({url: file.path, filename: file.filename}));
    hotel.images.push(...images);
    await hotel.save();
    if (req.body.deleteImages) {
        for (let filename of req.body.deleteImages) {
            await cloudinary.uploader.destroy(filename);
        }
        await hotel.updateOne({$pull: {images: {filename: {$in: req.body.deleteImages}}}});
        console.log(hotel);
    }
    req.flash("success", "Successfully updated hotel!!!");
    res.redirect(`/hotels/${hotel._id}`);
}

module.exports.deleteHotel = async (req, res, next)=> {
    const { hotelId } = req.params;
    await Hotel.findByIdAndDelete(hotelId);
    req.flash("success", "hotel deleted successfully!!!");
    res.redirect("/hotels");
}