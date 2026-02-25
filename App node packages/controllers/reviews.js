const Hotel = require("../models/hotel.js");
const Review = require("../models/review.js");

module.exports.createNewReview = async (req, res, next)=> {
    const { hotelId } = req.params;
    const c = req.body.review;
    const review = new Review(c);
    review.creator = req.user._id;
    const hotel = await Hotel.findById(hotelId);
    hotel.reviews.push(review);
    await review.save();
    await hotel.save();
    req.flash("success", "Created new review!!!");
    res.redirect(`/hotels/${hotel._id}`);
}

module.exports.renderReviewEditForm = async (request, response, next)=> {
    const { hotelId, reviewId } = request.params;
    const hotel = await Hotel.findById(hotelId).populate({
        path: "reviews",
        populate: {
            path: "creator"
        }
    }).populate("creator");
    const review = await Review.findById(reviewId);
    response.render("reviews/edit", { hotel: hotel, review: review });
};

module.exports.editReview = async (req, res, next)=> {
    const { hotelId, reviewId } = req.params;
    const c = req.body.review;
    await Review.findByIdAndUpdate(reviewId, c);
    req.flash("success", "Review updated!!!");
    res.redirect(`/hotels/${hotelId}`);
};

module.exports.deleteReview = async function (req, res, next) {
    const { hotelId, reviewId } = req.params;
    //const hotel = await Hotel.findById(hotelId);
    await Review.findByIdAndDelete(reviewId);
    await Hotel.findByIdAndUpdate(hotelId, { $pull: {reviews: reviewId} })
    req.flash("success", "Review deleted!!!");
    res.redirect(`/hotels/${hotelId}`);
}