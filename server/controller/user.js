const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Joi = require('joi');
const User = require('../models/user');

const TOKEN_TTL = '7d';

const passwordRule = Joi.string().min(8).max(64).required().messages({
  'string.empty': 'Password should not be empty.',
  'string.base': "Password should be a type of 'text'",
  'string.max': 'Password should have a maximum of 64 letters',
  'string.min': 'Password should have a minimum of 8 letters',
  'any.required': 'Password is required!',
});

const emailRule = Joi.string().email().required().messages({
  'string.empty': 'Email should not be empty.',
  'string.base': "Email should be a type of 'text'",
  'any.required': 'Email is required!',
  'string.email': 'Email must be valid!',
});

// Login Schema Validation
const loginSchema = Joi.object({
  email: emailRule,
  password: passwordRule,
});

// Sign up Schema Validation
const signupSchema = Joi.object({
  name: Joi.string().min(3).max(40).required().messages({
    'string.empty': 'Full Name should not be empty.',
    'string.base': "Full Name should be a type of 'text'",
    'string.max': 'Full Name should have a maximum of 40 letters',
    'string.min': 'Full Name should have a minimum of 3 letters',
    'any.required': 'Full Name is required!',
  }),
  email: emailRule,
  password: passwordRule,
  phoneNumber: Joi.string().length(10).pattern(/^[0-9]+$/).allow('').optional().messages({
    'string.base': "Phone Number should be a type of 'text'",
    'string.length': 'Phone Number must be 10 characters long!',
    'string.pattern.base': 'Phone Number is not valid!',
  }),
});

function signToken(user) {
  return jwt.sign({ _id: user._id, email: user.email }, process.env.TOKEN_SECRET, { expiresIn: TOKEN_TTL });
}

// Login Controller
exports.login = async (req, res) => {
  const { error, value } = loginSchema.validate(req.body);
  if (error) return res.status(400).send({ message: error.details[0].message });

  const user = await User.findOne({ email: value.email });
  const validPass = user && (await bcrypt.compare(value.password, user.password));
  if (!validPass) return res.status(401).send({ message: 'Invalid email or password' });

  res.status(201).send({ token: signToken(user) });
};

// Signup Controller
exports.signup = async (req, res) => {
  const { error, value } = signupSchema.validate(req.body);
  if (error) return res.status(400).send({ message: error.details[0].message });

  const emailExist = await User.exists({ email: value.email });
  if (emailExist) return res.status(409).send({ message: 'Email already exists' });

  const password = await bcrypt.hash(value.password, 10);
  const user = await User.create({ name: value.name, email: value.email, password, phoneNumber: value.phoneNumber });
  res.status(201).send({ token: signToken(user) });
};

// Logout Controller
exports.logout = (req, res) => {
  res.status(200).send({ message: 'Logged out' });
};
