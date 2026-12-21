const sentenceProgressController = require('../../controllers/progress/sentenceProgress.controller');
const verifyToken = require('../../middlewares/verify_token');
const asyncHandler = require('../../utils/async-handler');

const router = require('express').Router({ mergeParams: true });

// GET /api/sentence 
// Lấy danh sách tất cả các sentence
router.get('/', verifyToken, asyncHandler(sentenceProgressController.getAll, 'sentenceProgressController.getAll'));
// router.get('/:sentenceId', asyncHandler(sentenceController.get, 'sentenceController.get'));
router.put('/', verifyToken, asyncHandler(sentenceProgressController.add, 'sentenceController.update'));
// router.delete('/:sentenceId', verifyToken, asyncHandler(sentenceController.delete, 'sentenceController.delete'));
// router.post('/', verifyToken, asyncHandler(sentenceController.create, 'sentenceController.create'));
// router.post('/list', verifyToken, asyncHandler(sentenceController.createMany, 'sentenceController.createMany'));
router.delete('/', verifyToken, asyncHandler(sentenceProgressController.deleteAll, 'sentenceController.deleteAll'));
module.exports = router; 