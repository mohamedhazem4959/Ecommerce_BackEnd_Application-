const express = require('express');
const {getUser} = require('../controllers/user-controller.js')
const {authenticate} = require('../middlewares/auth-middleware.js')
const {authorize} = require('../middlewares/role-middleware.js')
const router = express.Router();

router.get('/user',authenticate,authorize('user'),getUser);

module.exports = router