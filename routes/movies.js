const express = require('express');
const Movie = require('../models/Movie');
const requiredLogin = require('../middleware/requireLogin'); 
const requiredOwner = require('../middleware/requireOwner'); 
const loadMovie = require('../middleware/loadMovie'); 

const router = express.Router(); 
const GENRES = [
  'Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi',
  'Romance', 'Thriller', 'Animation', 'Documentary',
];

//Routes
//Home page -> movie list
router.get('/', (req, res) => res.redirect('/movies'));

router.get('/movies', async (req, res, next) => {
    try {
        const movies = await Movie.find().populate('owner', 'username').sort({createdAt: -1}); //Sort the list in descending order, which is the latest added film will display first
        res.render('movies/list', {movies});     
    } catch (err){
        console.log(err.message); 
        next(err);
    }
}); 

//Add movie (logged-in user only)
router.get('/movies/add', requiredLogin, (req, res) => {
    res.render('movies/add', { movie: { genres: []}, errors: [], genres: GENRES})
}); 

router.post('/movies/add', requiredLogin, async (req, res, next) => {
    const formValues = {
        name: req.body.name, 
        description: req.body.description,
        year: req.body.year, 
        genres: [].concat(req.body.genres || []), 
        rating: req.body.rating
    };
    
    try {
        //Create movie inside the database
        await Movie.create({...formValues, owner: req.session.userId})
        //after add successfully -> redirect to the movie list with the film added
        res.redirect('/movies'); 
    } catch(err){
        if(err.name !== 'ValidationError'){
            return next(err); //if its not validation error -> stop running -> pass error to error-handling middleware
        }

        //Validation failed => collect the schemas error messages and show it on the interface and re-show the form
        const errors = Object.values(err.errors).map(e => e.message); 
        res.status(400).render('movies/add', {movie: formValues, errors, genres: GENRES}); 
    }
});

//Detail (Anyone can access)
router.get('/movies/:id', loadMovie, (req, res) => {
    res.render('movies/details', {movie: req.movie}); 
}); 

//Edit
router.get('/movies/:id/edit', requiredLogin, loadMovie, requiredOwner, (req, res) => {
  res.render('movies/edit', { movie: req.movie, errors: [], genres: GENRES });
});

router.post('/movies/:id/edit', requiredLogin, loadMovie, requiredOwner, async (req, res, next) => {
    const formValues = {
        name: req.body.name, 
        description: req.body.description,
        year: req.body.year, 
        genres: [].concat(req.body.genres || []), 
        rating: req.body.rating
    };

    try{
        req.movie.set(formValues); //Set the new values into form
        await req.movie.save(); //runs the schemas validation again
        res.redirect(`/movies/${req.movie._id}`); 
    } catch (err){
        if(err.name !== 'ValidationError'){
            return next(err); //if its not validation error -> stop running -> pass error to error-handling middleware
        };
        const errors = Object.values(err.errors).map(e => e.message); 

        res.status(400).render('movies/edit', {
            movie: {_id: req.movie._id, ...formValues},
            errors, 
            genres: GENRES
        });
    }
});


//Delete (logged-in AND owner only)

router.post('/movies/:id/delete', requiredLogin, loadMovie, requiredOwner, async (req, res, next) => {
    try{
        await req.movie.deleteOne(); 
        res.redirect('/movies'); 
    } catch (err){
        next(err); 
    }
}); 

module.exports = router; 