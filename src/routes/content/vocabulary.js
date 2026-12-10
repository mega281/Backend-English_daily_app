const vocabularyController = require('../../controllers/content/vocabulary');
const verifyToken = require('../../middlewares/verify_token');
const asyncHandler = require('../../utils/async-handler');

const router = require('express').Router({ mergeParams: true });

// GET /api/vocabulary 
// Lấy danh sách tất cả các vocabulary
router.get('/', asyncHandler(vocabularyController.getAll, 'VocabularyController.getAll'));
router.get('/:vocabularyId', asyncHandler(vocabularyController.get, 'VocabularyController.get'));
router.put('/:vocabularyId', verifyToken, asyncHandler(vocabularyController.update, 'VocabularyController.update'));
router.delete('/:vocabularyId', verifyToken, asyncHandler(vocabularyController.delete, 'VocabularyController.delete'));
router.post('/', verifyToken, asyncHandler(vocabularyController.create, 'VocabularyController.create'));
router.post('/list', verifyToken, asyncHandler(vocabularyController.createMany, 'VocabularyController.createMany'));

module.exports = router; 