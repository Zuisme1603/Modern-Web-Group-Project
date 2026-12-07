require('dotenv').config(); //Reads MONGODB_URI and SESSION_SECRET
const path = require('path'); 
const express = require('express'); 
const mongoose = require('mongoose'); 
const session = require('express-session'); 
const userRouter = require('./routes/users');
const movieRouter = require('./routes/movies'); 

const app = express(); 

mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log("Connected to MongoDB"))
.catch((err) => {
    console.error("Cannot connect MongoDB: ", err.message); 
    process.exit(1); ///When database doesn't work it => app can't run => exit
}); 

//View engine
app.set("view engine", "pug"); 
app.set('views', path.join(__dirname, 'views')); 

//middleware runs on every request
app.use(express.urlencoded({extended: true})); 
app.use(express.static(path.join(__dirname, 'public'))); 

app.use(
  session({
    secret: process.env.SESSION_SECRET, // signs the session cookie (kept out of the code)
    resave: false,                      // don't re-save a session that did not change
    saveUninitialized: false,           // don'tScript in the page cannot read the cookie
    cookie: {httpOnly: true}
  })
);

//Makes logged-in user available in ervery pug views
// Means when switching between pages, user don't have to re-login everytime 
app.use((req, res, next) => {
  res.locals.currentUserId = req.session.userId;
  res.locals.currentUsername = req.session.username;
  res.locals.currentUser = req.session.userId
    ? { _id: req.session.userId, username: req.session.username }
    : null;
  next();
});

//Routes

app.use('/', require('./routes/users'));
app.use('/', require('./routes/movies'));
app.use('/', movieRouter);
app.use('/', userRouter); 


//When no routes match the URL
app.use((req, res) => {
  res.status(404).render('error', {message: "Page not found"}); 
}); 


//Global error handler
app.use((err, req, res, next) => {
  console.log(err); 
  res.status(500).render('error', {message: 'Something went wrong, please try again later'}); 
}); 

//Server port
const PORT = process.env.PORT || 3000; 
app.listen(PORT, () => console.log(`Server is running at port ${PORT}`)); 
