const router = require('express').Router({ mergeParams: true });
const asyncHandler = require('../../utils/async-handler');
const sentenceController = require('../../controllers/content/sentence');

router.get('/', asyncHandler(sentenceController.getAll, 'SentenceController.getAll'));
router.get('/:sentenceId', asyncHandler(sentenceController.get, 'SentenceController.get'));
router.put('/:sentenceId', asyncHandler(sentenceController.update, 'SentenceController.update'));
router.delete('/:sentenceId', asyncHandler(sentenceController.delete, 'SentenceController.delete'));
router.post('/', asyncHandler(sentenceController.create, 'SentenceController.create'));
router.post('/list', asyncHandler(sentenceController.createMany, 'SentenceController.createMany'));

module.exports = router;
