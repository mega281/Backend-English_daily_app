const router = require('express').Router()
const asyncHandler = require('../../utils/async-handler');
const grammarController = require('../../controllers/content/grammar')

router.get('/', asyncHandler(grammarController.getAll, "grammarController.getAll"))
router.get('/:id', asyncHandler( grammarController.get,'grammarController.get'))
router.put('/:id', asyncHandler( grammarController.update, 'grammarController.update'))
router.delete('/:id', asyncHandler( grammarController.delete, 'grammarController.delete'))
router.post('/', asyncHandler( grammarController.create, 'grammarController.create'))
router.post('/list', asyncHandler( grammarController.createMany, 'grammarController.createMany'))

module.exports = router