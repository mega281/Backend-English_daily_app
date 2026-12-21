const router = require('express').Router({ mergeParams: true });
const asyncHandler = require('../../utils/async-handler');
const sentenceController = require('../../controllers/content/sentence');
const verifyToken = require('../../middlewares/verify_token');
const authorize = require('../../middlewares/authorize');

router.get('/', asyncHandler(sentenceController.getAll, 'SentenceController.getAll'));
router.get('/:sentenceId', asyncHandler(sentenceController.get, 'SentenceController.get'));
router.put('/:sentenceId', verifyToken, authorize('admin', 'manager'), asyncHandler(sentenceController.update, 'SentenceController.update'));
router.delete('/:sentenceId', verifyToken, authorize('admin', 'manager'), asyncHandler(sentenceController.delete, 'SentenceController.delete'));
router.post('/', verifyToken, authorize('admin', 'manager'), asyncHandler(sentenceController.create, 'SentenceController.create'));
router.post('/list', verifyToken, authorize('admin', 'manager'), asyncHandler(sentenceController.createMany, 'SentenceController.createMany'));

module.exports = router;
