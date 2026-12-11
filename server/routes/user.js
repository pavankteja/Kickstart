const express = require('express');
const { asyncHandler } = require('../middleware/errors');
const userController = require('../controller/user');

const router = express.Router();

// User authentication
router.post('/login', asyncHandler(userController.login));
router.post('/signup', asyncHandler(userController.signup));
router.post('/logout', userController.logout);

module.exports = router;
