const adminId = process.env.ADMINID;

function isTheAdmin (req, res, next) {
    if (req.user.username === adminId ) {
        next();
    } else {
        req.flash("error", "You are not authorized to carryout this operation !!!");
        res.redirect("/hotels");
    }
};

module.exports = isTheAdmin;