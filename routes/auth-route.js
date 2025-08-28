const express = require('express');
const {register, login} = require('../controllers/auth-controller.js');
const router = express.Router();

router.post('/register/user',register('user'));

router.post('/register/admin',register('admin'));

router.post('/login', login)

module.exports = router;
