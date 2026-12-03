require('dotenv').config(); //Reads MONGODB_URI and SESSION_SECRET
const path = require('path'); 
const express = require('express'); 
const mongoose = require('mongoose'); 
const session = require('express-session'); 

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
  })
);

// Make the logged-in user available in every pug views


//Routes
app.use('/', require('./routes/users'));
app.use('/', require('./routes/movies'));

//When no routes match the URL
app.use((req, res) => {
  res.status(404).render('error', {message: "Page not found"}); 
}); 

//Server port
const PORT = process.env.PORT || 3000; 
app.listen(PORT, () => console.log(`Server is running at port ${PORT}`)); 
