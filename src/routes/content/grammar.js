const router = require('express').Router()
const asyncHandler = require('../../utils/async-handler');
const grammarController = require('../../controllers/content/grammar')
const verifyToken = require('../../middlewares/verify_token');
const authorize = require('../../middlewares/authorize');

router.get('/', asyncHandler(grammarController.getAll, "grammarController.getAll"))
router.get('/:id', asyncHandler( grammarController.get,'grammarController.get'))
router.put('/:id', verifyToken, authorize('admin', 'manager'), asyncHandler(grammarController.update, 'grammarController.update'))
router.delete('/:id', verifyToken, authorize('admin', 'manager'), asyncHandler(grammarController.delete, 'grammarController.delete'))
router.post('/', verifyToken, authorize('admin', 'manager'), asyncHandler(grammarController.create, 'grammarController.create'))
router.post('/list', verifyToken, authorize('admin', 'manager'), asyncHandler(grammarController.createMany, 'grammarController.createMany'))

module.exports = router