const express = require("express");
const catchAsyncFunc = require("../utilities/catchAsyncFunc.js");     
const isLoggedIn = require("../middlewares/isLoggedIn.js");
const validateHotelWithJoi = require("../middlewares/validateHotelWithJoi.js");
const { isTheHotelCreator } =  require("../middlewares/isTheHotelCreator.js");
const hotels = require("../controllers/hotels.js");
const { cloudinaryStorage } = require("../cloudinary/cloudinaryIndex.js");
const router = express.Router();
const multer  = require('multer');
const upload = multer({ storage: cloudinaryStorage });
const isTheAdmin = require("../middlewares/isTheAdmin.js"); //Newly introduced Admin feature

router.get("/", catchAsyncFunc( hotels.renderHotelIndexPage ));

router.route("/new")
    .get(isLoggedIn, isTheAdmin, hotels.renderHotelNewForm )
    .post(isLoggedIn, isTheAdmin, upload.array("images"), validateHotelWithJoi, catchAsyncFunc( hotels.createNewHotel ));

router.get("/:hotelId", catchAsyncFunc( hotels.renderHotelShowPage ));

router.route("/:hotelId/edit")
    .get(isLoggedIn, isTheAdmin, isTheHotelCreator, catchAsyncFunc( hotels.renderHotelEditForm ))
    .put(isLoggedIn, isTheAdmin, isTheHotelCreator, upload.array("images"), validateHotelWithJoi, catchAsyncFunc( hotels.editHotel ));

router.delete("/:hotelId/delete", isLoggedIn, isTheAdmin, isTheHotelCreator, catchAsyncFunc( hotels.deleteHotel ));

module.exports = router;