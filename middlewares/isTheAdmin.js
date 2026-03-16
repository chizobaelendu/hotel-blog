const admin = process.env.ADMINUSERNAME;

function isTheAdmin (req, res, next) {
    if (req.user.username === admin ) {
        next();
    } else {
        req.flash("error", "You are not authorized to carryout this operation !!!");
        res.redirect("/hotels");
    }
};

module.exports = isTheAdmin;