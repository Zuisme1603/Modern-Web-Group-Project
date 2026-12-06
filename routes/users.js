// routes/users.js
// Register, login and logout (proposal: FR-3, FR-4, NFR-1, section 7.1 and 7.2).

const express = require('express');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const requireLogin = require('../middleware/requireLogin');

const router = express.Router();
const MIN_PASSWORD_LENGTH = 8;

//Register
// Show the registration form.
router.get('/register', (req, res) => {
  if (req.session.userId) return res.redirect('/movies'); // already logged in
  res.render('auth/register', { form: {}, errors: [] });
});

// Validate and create the account.
router.post('/register', async (req, res, next) => {
  // STEP 1 - read what the user typed
  const { username, email, password, confirmPassword } = req.body;

  // What we send back to the form if something fails. NEVER include the password.
  const form = { username, email };

  //password rules (no database needed)
  const errors = [];
  if (!password) {
    errors.push('Password is required');
  } else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.push(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }
  if (password !== confirmPassword) {
    errors.push('Passwords do not match');
  }
  if (errors.length > 0) {
    return res.status(400).render('auth/register', { form, errors });
  }

  try {
    //hash the password
    // User.create runs the schema rules for username and email.
    const passwordHash = await bcrypt.hash(password, 10);
    await User.create({ username, email, passwordHash });

    // STEP 4 - success: go to the login page
    res.redirect('/login');
  } catch (err) {
    //problems only the database/schema can tell us
    if (err.code === 11000) {
      // 11000 = duplicate value in a unique field
      errors.push(
        err.keyPattern && err.keyPattern.username? 'Username already exists' : 'Email already exists'
      );
    } else if (err.name === 'ValidationError') {
      // A schema rule failed (missing username, invalid email format...)
      errors.push(...Object.values(err.errors).map((e) => e.message));
    } else {
      return next(err); // unexpected (database down...) -> global 500 handler
    }
    res.status(400).render('auth/register', { form, errors });
  }
});

//Login
// Show the login form.
router.get('/login', (req, res) => {
  if (req.session.userId) return res.redirect('/movies');
  res.render('auth/login', { form: {}, errors: [] });
});

// Check the credentials and start the sessionn.
router.post('/login', async (req, res, next) => {
  //read and clean the input (emails are stored in lowercase)
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';
  const form = { email };

  //empty fields = no need to call database -> return 400 page
  if (!email || !password) {
    return res
      .status(400)
      .render('auth/login', { form, errors: ['Invalid email or password'] });
  }

  try {
    //find the user by email
    const user = await User.findOne({ email });

    //compare the typed password with the stored hash.
    //Wrong email and wrong password give the SAME message on purpose,
    //so nobody can tell which one was wrong.
    const passwordMatches = user && (await bcrypt.compare(password, user.passwordHash));
    if (!passwordMatches) {
      return res
        .status(401)
        .render('auth/login', { form, errors: ['Invalid email or password'] });
    }

    //success: this is the ONLY place userId is created.
    //The browser only receives a session-id cookie; this data stays on the server.
    req.session.userId = user._id.toString();
    req.session.username = user.username;
    res.redirect('/movies');
  } catch (err) {
    next(err);
  }
});

//Logout
router.post('/logout', requireLogin, (req, res) => {
  req.session.destroy(() => {        // delete the session on the server
    res.clearCookie('connect.sid');  // remove the cookie from the browser
    res.redirect('/login');
  });
});

module.exports = router;