const mongoose = require('mongoose');

// User collection schema for authentication and movie ownership
const userSchema = new mongoose.Schema({
    //Ask you for your Username
    username: {
        type: String,
        required: [true, 'Username is required'],
        trim: true,
        minlength: [3, 'Username must be at least 3 Characters'],
        maxlength: [30, 'Username cannot exceed 30 characters']
    },
    //Ask you for your email Address
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address']
    },
    //Ask you for your Password and will deny you if you don't put your password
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