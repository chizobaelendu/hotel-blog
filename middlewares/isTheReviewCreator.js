const Review = require("../models/review.js");

const isTheReviewCreator = async (req, res, next)=> {
    const { hotelId, reviewId } = req.params;
    const review = await Review.findById(reviewId);
    if( review.creator.equals( req.user._id )) {
        return next();
    }
    req.flash("error", "You must be the creator to carryout this operation !!!");
    res.redirect(`/hotels/${hotelId}`);
};

module.exports = isTheReviewCreator;