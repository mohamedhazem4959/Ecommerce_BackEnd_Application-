const express = require('express');
const router= express.Router();
const {authenticate} = require('../middlewares/auth-middleware');
const {authorize} = require('../middlewares/role-middleware');
const {getAllFaq,addNewFaq,updateFaq,deleteFaq} = require('../controllers/faq-controller');

router.get('/' , getAllFaq);
router.post('/',authenticate,authorize('admin') , addNewFaq);
router.put('/:id',authenticate,authorize('admin') , updateFaq);
router.delete('/:id',authenticate,authorize('admin') , deleteFaq);

module.exports = router;

