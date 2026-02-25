const express = require("express");
const catchAsyncFunc = require("../utilities/catchAsyncFunc.js");
const isLoggedIn = require("../middlewares/isLoggedIn.js");
const validateReviewWithJoi = require("../middlewares/validateReviewWithJoi.js");
const isTheReviewCreator = require("../middlewares/isTheReviewCreator.js"); 
const reviews = require("../controllers/reviews.js");
const router = express.Router({ mergeParams: true});

router.post("/new", isLoggedIn, validateReviewWithJoi, catchAsyncFunc( reviews.createNewReview ));

router.route("/:reviewId/edit")
    .get(isLoggedIn, isTheReviewCreator, catchAsyncFunc( reviews.renderReviewEditForm ))
    .put(isLoggedIn, isTheReviewCreator, validateReviewWithJoi, catchAsyncFunc( reviews.editReview ));

router.delete("/:reviewId/delete", isLoggedIn, isTheReviewCreator, catchAsyncFunc( reviews.deleteReview ))

module.exports = router;