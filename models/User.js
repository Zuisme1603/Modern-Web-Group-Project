const mongoose = require('mongoose');

// User collection schema for authentication and movie ownership
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        require: [true, 'Email is required'],
        unique: true,
        trim: true,
        minlength: [3, 'Username must be at least 3 Characters'],
        maxlength: [30, 'Username cannot exceed 30 characters']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address']
    },
    passwordHash: {
        type:String,
        required: [true, 'Password is required']
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('User', userSchema);