const grammarProgressController = require('../../controllers/progress/grammarProgress.controller');
const verifyToken = require('../../middlewares/verify_token');
const asyncHandler = require('../../utils/async-handler');

const router = require('express').Router({ mergeParams: true });

// GET /api/grammar 
// Lấy danh sách tất cả các grammar
router.get('/', verifyToken, asyncHandler(grammarProgressController.getAll, 'grammarProgressController.getAll'));
// router.get('/:grammarId', asyncHandler(grammarController.get, 'grammarController.get'));
router.put('/', verifyToken, asyncHandler(grammarProgressController.add, 'grammarController.update'));
// router.delete('/:grammarId', verifyToken, asyncHandler(grammarController.delete, 'grammarController.delete'));
// router.post('/', verifyToken, asyncHandler(grammarController.create, 'grammarController.create'));
// router.post('/list', verifyToken, asyncHandler(grammarController.createMany, 'grammarController.createMany'));
router.delete('/', verifyToken, asyncHandler(grammarProgressController.deleteAll, 'grammarProgressController.deleteAll'));
module.exports = router; 