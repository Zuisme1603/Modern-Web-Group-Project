const mongoose = require('mongoose');

//Added Genres
const GENRES = [
    'Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 
    'Romance', 'Thriller', 'Animation', 'Documentary'
];

// Movie collection schema linked to User via 1-to-many ownership
const movieSchema = new mongoose.Schema({
    //Shows the name of every movie
    name:{
        type: String,
        required: [true, 'Movie name is required'],
        trim: true,
        minlength: [1, 'Movie name cannot be empty'],
        maxlength: [150, 'Movie name cannot exceed 150 characters']
    },
    //Shows the description of every movie
    description:{
        type: String,
        required: [true, 'Description is required'],
        trim: true,
        minlength: [10, 'Description must be at least 10 characters'],
        maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    //Shows the release dates of every movie
    year:{
        type: Number,
        required: [true, 'Release year is required'],
        min: [1888, 'Year must be 1888 or later'],
        max: [2027, 'Year cannot be in the far future'],
        cast: 'Enter a valid year' //Vu fixed || 
    },
    genres:{
        type: [{type: String, enum: {values: GENRES, message: 'Invalid genre'}}], //let genre has an allowed list to read
    validate: {
      validator: function (arr) {
        if (Array.isArray(arr) && arr.length > 0) {
          return true;
        } else {
          return false;
        }
      },
      message: 'Please select at least one genre'
    }
    },
    //Shows the rating of every movie
    rating:{
        type: Number,
        required: [true, 'Rating is required'],
        min: [0, 'Rating cannot be less than 0'],
        max: [10, 'Rating cannot exceed 10'],
    },
    //Shows the movie you own
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
})

module.exports = mongoose.model('Movie', movieSchema);