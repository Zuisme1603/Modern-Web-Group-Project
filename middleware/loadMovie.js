//Find the movie by :id and attach it to req.movie
//Handle "not found" cases in  proposal (7.3)
//1. Not valid id in mongodb
//2. NO movie has that id

const mongoose = require('mongoose'); 
const Movie = require('../models/Movie');

async function loadMovie(req, res, next){
    try {
        //MongoDB check if its a valid format or not
        if(!mongoose.isValidObjectId(req.params.id)){
            return res.status(404).render('error', {message: "Movie not found"}); 
        }

        //Data preparation
        //populate replace the owner id with {_id, username} so it can be display the owner username in application
        const movie = await Movie.findById(req.params.id).populate('owner', 'username');

        //Check if there is a id exist inside the database or not
        if(!movie){
            return res.status(404).render('error', {message: 'Movie not found'}); 
        }
        req.movie = movie; 
        next(); 
    } catch (err){
        console.error(err.message); 
        next(err); //unexpected error
    }
}

module.exports = loadMovie; 