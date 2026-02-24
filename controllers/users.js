const User = require("../models/user.js");

const users = {
    renderUserRegForm: (req, res, next)=> {
        try {
            res.render("users/register");
        }
        catch(error) {
            next(error);
        }
    },
    createNewUser: async (req, res, next)=> {
        try {
            const {username, email, password} = req.body;
            const user = new User({username: username, email: email});
            const registeredUser = await User.register(user, password);
            req.login(registeredUser, error => {
                if (error) return next(error);
                req.flash("success", "Your registration was successful!!!");
    
                res.redirect("/hotels");
            });
        }
        catch(e) {
            req.flash("error", e.message);
            res.redirect("/register");
        }
    },
    renderUserLoginForm: (req, res, next)=> {
        try {
            res.render("users/login");
        } catch(error) {
            next(error);
        }
    },
    logUserIn: (req, res, next)=> {
        req.flash("success", "Welcome back!!!");
        const redirectUrl = req.session.originalUrl || "/hotels";
        delete req.session.originalUrl;
        res.redirect(redirectUrl);
    },
    logUserOut: (req, res, next)=> {
        req.logout( ()=> {
            req.flash("success", "Logged out successfully !!!");
            res.redirect("/hotels");
        });
    }
}

module.exports = users;
