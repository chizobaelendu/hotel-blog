if( process.env.NODE_ENV !== "production" ) {
    const dotenv = require("dotenv");
    dotenv.config();
}

require("node:dns/promises").setServers(["8.8.8.8"]);
const express = require("express");
const mongoose = require("mongoose");
const methodOverride = require('method-override');
const ejsMate = require("ejs-mate");
const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const passportLocalStrategy = require("passport-local");
const mongoSanitize = require('express-mongo-sanitize');
const helmet = require("helmet");
const MongoStore = require('connect-mongo');
//const path = require('path');

const ExpressError = require("./utilities/ExpressError.js");
const hotelRoutes =  require("./routes/hotels.js");
const reviewRoutes = require("./routes/reviews.js");
const userRoutes = require("./routes/users.js");
const User = require("./models/user.js");

const app = express();
const port = process.env.PORT || 3030;

const mongodbUrl = process.env.MONGODB_CONNECTION_STRING;

//const mongodbUrl = "mongodb://localhost:27017/hotelapp";
mongoose.connect(mongodbUrl , {
    useNewUrlParser: true,
    //Deprecated
    //useCreateIndex: true,
    useUnifiedTopology: true
});

mongoose.connection.on('error', ()=> {
    console.log("error occurred while trying to connect to the database");
});
mongoose.connection.once("open", () => {
    console.log("Database connected successfully");
});

app.engine("ejs", ejsMate);
app.set('view engine', 'ejs');
//app.set('views', path.join(__dirname, 'views'));

app.use( express.urlencoded({extended: true}) );
app.use( methodOverride('_method') );
app.use( express.static('public') );
app.use( mongoSanitize({replaceWith: "_"}) );
app.use( helmet() );

const scriptSrcUrls = [
    "https://stackpath.bootstrapcdn.com/",
    "https://api.tiles.mapbox.com/",
    "https://api.mapbox.com/",
    "https://kit.fontawesome.com/",
    "https://cdnjs.cloudflare.com/",
    "https://cdn.jsdelivr.net",
];

const styleSrcUrls = [
    "https://kit-free.fontawesome.com/",
    "https://bootstrapcdn.com/",
    "https://api.mapbox.com/",
    "https://api.tiles.mapbox.com/",
    "https://fonts.googleapis.com/",
    "https://use.fontawesome.com/",
];
const connectSrcUrls = [
    "https://api.mapbox.com/",
    "https://a.tiles.mapbox.com/",
    "https://b.tiles.mapbox.com/",
    "https://events.mapbox.com/",
];

const fontSrcUrls = [];

app.use(helmet.contentSecurityPolicy({
    directives: {
        "script-src": ["'unsafe-inline'", "'self'", ...scriptSrcUrls],
        "style-src": ["'self'", "https: 'unsafe-inline'", ...styleSrcUrls],
        "connect-src": ["'self'", ...connectSrcUrls],
        "font-src": ["'self'", ...fontSrcUrls],
        "img-src": [
            "'self'",
            "blob:",
            "data:",
            "https://res.cloudinary.com/dzzdijdt5/", //THIS SHOULD MATCH YOUR CLOUDINARY ACCOUNT! 
            "https://images.unsplash.com/",
        ],
        "object-src": [],
        "worker-src": ["'self'", "blob:"],
        "default-src": [],
    }
}));

/*
Alternative approach to helmet configuration
app.use( helmet({
    contentSecurityPolicy: {
        directives: {
            "script-src": ["'unsafe-inline'", "'self'", ...scriptSrcUrls],
            "style-src": ["'self'", "https: 'unsafe-inline'", ...styleSrcUrls],
            "connect-src": ["'self'", ...connectSrcUrls],
            "font-src": ["'self'", ...fontSrcUrls],
            "img-src": [
                "'self'",
                "blob:",
                "data:",
                "https://res.cloudinary.com/dzzdijdt5/", //THIS SHOULD MATCH YOUR CLOUDINARY ACCOUNT! 
                "https://images.unsplash.com/",
            ],
            "object-src": [],
            "worker-src": ["'self'", "blob:"],
            "default-src": [],
        }
    }
}));
*/

/*
Alternative approach to mongoDB session store configuration
const store = new MongoStore({
    mongoUrl: mongodbUrl, //mongoUrl property must be specified
    secret: "thisshouldbeabettersecret!",
    touchAfter: 24 * 60 * 60
});
*/

const store =  MongoStore.create({
    mongoUrl: mongodbUrl, //mongoUrl property must be specified
    secret: "thisshouldbeabettersecret!",
    touchAfter: 24 * 60 * 60
});

store.on("error", function(error) {
    console.log("SESSION STORE ERROR", error);
});

const sessionConfig =  {
    store: store,
    name: "session", //name property is used for changing default name of a session i.e connect.sid
    secret: "thisshouldbeabettersecret!",
    resave: false,
    saveUninitialized: true,
    cookie: {
        httpOnly: true, //setting httpOnly to true implies that cookie information can only be accessed through http connection, instead of through javascript code.
        //secure: true, //setting secure to true implies that cookie can only be configured on a secured connection i.e https connection.
        //expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
        maxAge: 1000 * 60 * 60 * 24 * 7
    }
}

app.use( session(sessionConfig) );
app.use( flash() );

app.use( passport.initialize() );
app.use( passport.session() );
passport.use( new passportLocalStrategy( User.authenticate() ) );

passport.serializeUser( User.serializeUser() );
passport.deserializeUser( User.deserializeUser() );

app.use( (req, res, next)=> {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.loggedInUser = req.user;
    res.locals.admin = process.env.ADMINUSERNAME;
    next();
});

app.use("/hotels", hotelRoutes);
app.use("/hotels/:hotelId/reviews", reviewRoutes);
app.use("/", userRoutes);


app.get("/", (req, res, next)=> {
    try {
        res.render("homepage");
    } 
    catch(error) {
        next(error);
    }
});

//app.get("/createhotel", (req, res)=> {
//    const topRank = Hotel.insertMany({name: "Top Rank", price: 25, description: "very tall and large", location: "Enugu"});
//    res.send(topRank);
//});

app.all("*", (req, res, next)=> {
    next( new ExpressError("Page Not Found!!!!", 404) );
})

app.use( (error, req, res, next)=> {
    const { statusCode = 500 } = error;
    if(!error.message) {
        error.message = "Something Went Wrong!!!!";
    }
    res.status(statusCode).render("hotels/error", {error: error});
    //res.status(statusCode);
    //res.send(message);
    //console.log(error.messtrage, error.statusCode);
    //next(error);
});

app.listen(port, ()=> 
    console.log(`Serving on port ${port}`)
);