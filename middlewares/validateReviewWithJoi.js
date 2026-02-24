const { reviewSchema } = require("../joiSchemas/reviewSchema.js");
const ExpressError = require("../utilities/ExpressError.js");

const validateReviewWithJoi = function(req, res, next) {
    const c = req.body;
    const { error } = reviewSchema.validate(c);
    if(error) {
        const message = error.details[0].message;
        throw new ExpressError(message, 400)
    }
    else {
        next();
    }
}

module.exports = validateReviewWithJoi;