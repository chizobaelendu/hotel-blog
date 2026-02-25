const { hotelSchema } = require("../joiSchemas/hotelSchema.js");
const ExpressError = require("../utilities/ExpressError.js");

const validateHotelWithJoi = function(req, res, next) {
    const c = req.body;
    const { error } = hotelSchema.validate(c);
    if(error) {
        const message = error.details[0].message;
        throw new ExpressError(message, 400)
    }
    else {
        next();
    }
}

module.exports = validateHotelWithJoi;