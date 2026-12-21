const vocabularyProgressController = require('../../controllers/progress/vocabularyProgress.controller');
const verifyToken = require('../../middlewares/verify_token');
const asyncHandler = require('../../utils/async-handler');

const router = require('express').Router({ mergeParams: true });

// GET /api/vocabulary 
// Lấy danh sách tất cả các vocabulary
router.get('/summary', verifyToken, asyncHandler(vocabularyProgressController.getLevelStats, 'VocabularyProgressController.getLevelStats'));
router.get('/',verifyToken, asyncHandler(vocabularyProgressController.getAll, 'VocabularyProgressController.getAll'));
// router.get('/:vocabularyId', asyncHandler(vocabularyController.get, 'VocabularyController.get'));
router.put('/', verifyToken, asyncHandler(vocabularyProgressController.add, 'VocabularyController.update'));
// router.delete('/:vocabularyId', verifyToken, asyncHandler(vocabularyController.delete, 'VocabularyController.delete'));
// router.post('/', verifyToken, asyncHandler(vocabularyController.create, 'VocabularyController.create'));
// router.post('/list', verifyToken, asyncHandler(vocabularyController.createMany, 'VocabularyController.createMany'));
router.delete('/', verifyToken, asyncHandler(vocabularyProgressController.deleteAll, 'VocabularyController.deleteAll'));
module.exports = router; 