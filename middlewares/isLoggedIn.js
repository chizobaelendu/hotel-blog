const isLoggedIn = (req, res, next)=> {
    if( !req.isAuthenticated() ) {
        //Store the request original url in the session !!!
        req.session.originalUrl = req.originalUrl;
        req.flash("error", "You must be signed in first!!!");
        return res.redirect("/login");
    }
    next();
}

module.exports = isLoggedIn;