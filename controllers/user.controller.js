// controllers/user.controller.js
const bcrypt = require("bcryptjs");
const User = require("../models/User");

// Show signup form
exports.getSignup = (req, res) => {
  res.render("signup", { error: null });
};

// Handle signup
exports.postSignup = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.render("signup", { error: "Email already registered" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
    });

    await newUser.save();

    req.session.user = newUser; // Auto-login after signup
    res.redirect("/urls");
  } catch (err) {
    console.error(err);
    res.render("signup", { error: "Something went wrong, try again." });
  }
};

// Show login form
exports.getLogin = (req, res) => {
  res.render("login", { error: null });
};

// Handle login
exports.postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.render("login", { error: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.render("login", { error: "Invalid email or password" });
    }

    req.session.user = user;
    res.redirect("/urls");
  } catch (err) {
    console.error(err);
    res.render("login", { error: "Something went wrong, try again." });
  }
};

// Handle logout
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) console.error(err);
    res.redirect("/login");
  });
};
