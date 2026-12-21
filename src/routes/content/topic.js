const TopicController = require('../../controllers/content/topic');
const verifyToken = require('../../middlewares/verify_token');
const authorize = require('../../middlewares/authorize')
const asyncHandler = require('../../utils/async-handler');

const router = require('express').Router();

// GET /api/topic
// danh sách tất cả các topic
// authorize('admin', 'manager', 'user')
router.get('/', verifyToken, asyncHandler(TopicController.getAll, 'TopicController.getAll'));
router.post('/', verifyToken, authorize('admin', 'manager'), asyncHandler(TopicController.create, 'TopicController.create'));
router.delete('/:title_slug', verifyToken, authorize('admin', 'manager'), asyncHandler(TopicController.delete, 'TopicController.delete'));
router.put('/:title_slug', verifyToken, authorize('admin', 'manager'), asyncHandler(TopicController.update, 'TopicController.update'));

// GET /api/topic/:title_slug
// Tim kiếm topic theo title_slug và lấy danh sách vocabulary của topic đó
router.get('/:title_slug', asyncHandler(TopicController.getAllVocabularyTopicBySlug, 'TopicController.getAllVocabularyTopicBySlug'));
// Tìm kiếm vocabulary theo title_slug và vocabularyId
router.get('/:title_slug/:vocabularyId', asyncHandler(TopicController.getVocabularyByTopicSlug, 'TopicController.getVocabularyByTopicSlug'));


 
module.exports = router;  