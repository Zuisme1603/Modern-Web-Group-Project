const express = require('express');
const bcrypt = require('bcrypt');
const User = require('../models/User');

const router = express.Router();

router.get('/register', (req, res) => {
    function getSafeRedirect(target){
        if(typeof target === "string" && target.startsWith('/') && !target.startsWith('//')){
            return target; 
        }
        return null; 
    }
    
    if (req.session.userId) {
        return res.redirect('/movies');
    }

    const nextUrl = getSafeRedirect(req.query.next); 
    if (nextUrl){
        req.session.returnTo = nextUrl; 
    }

    res.render('auth/register', {
        errors: [],
        values: { username: '', email: '' }
    });
});

router.post('/register', async (req, res, next) => {
    const values = {
        username: typeof req.body.username === 'string' ? req.body.username.trim() : '',
        email: typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    };
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const passwordConfirm = typeof req.body.passwordConfirm === 'string' ? req.body.passwordConfirm : '';
    const errors = [];

    if (password.length < 8) {
        errors.push('Password must be at least 8 characters long.');
    }
    if (Buffer.byteLength(password, 'utf8') > 72) {
        errors.push('Password cannot exceed 72 bytes.');
    }
    if (password !== passwordConfirm) {
        errors.push('Passwords do not match.');
    }

    if (errors.length) {
        return res.status(400).render('auth/register', { errors, values });
    }

    try {
        const passwordHash = await bcrypt.hash(password, 12);
        const user = await User.create({ ...values, passwordHash });

        req.session.userId = user._id.toString();
        req.session.username = user.username;
        req.session.save((err) => {
            if (err) {
                return next(err);
            }
            res.redirect('/movies');
        });
    } catch (err) {
        if (err.name === 'ValidationError') {
            const validationErrors = Object.values(err.errors).map((error) => error.message);
            return res.status(400).render('auth/register', { errors: validationErrors, values });
        }
        if (err.code === 11000) {
            return res.status(400).render('auth/register', {
                errors: ['An account with that email already exists.'],
                values
            });
        }
        next(err);
    }
});

router.get('/login', (req, res) => {
    if (req.session.userId) {
        return res.redirect('/movies');
    }

    res.render('auth/login', { errors: [] });
});

router.post('/login', async (req, res, next) => {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !password) {
        return res.status(400).render('auth/login', {
            errors: ['Enter your email and password.']
        });
    }

    try {
        const user = await User.findOne({ email });
        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return res.status(401).render('auth/login', {
                errors: ['Invalid email or password.']
            });
        }

        req.session.userId = user._id.toString();
        req.session.username = user.username;
        req.session.save((err) => {
            if (err) {
                return next(err);
            }
            res.redirect('/movies');
        });
    } catch (err) {
        next(err);
    }
});

router.post('/logout', (req, res, next) => {
    req.session.destroy((err) => {
        if (err) {
            return next(err);
        }
        res.clearCookie('connect.sid');
        res.redirect('/movies');
    });
});

module.exports = router;