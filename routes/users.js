const express = require("express");
const router = express.Router({mergeParams: true});
const passport = require("passport");

const catchAsyncFunc = require("../utilities/catchAsyncFunc.js");  
const users = require("../controllers/users.js")

router.route("/register")
    .get( users.renderUserRegForm )
    .post( catchAsyncFunc( users.createNewUser ));

router.route("/login")
    .get( users.renderUserLoginForm )
    .post( passport.authenticate("local", {failureFlash: true, failureRedirect: "/login", failureMessage: true}), users.logUserIn );

router.get("/logout", users.logUserOut );

module.exports = router;