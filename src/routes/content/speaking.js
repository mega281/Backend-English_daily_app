const router = require('express').Router();
const asyncHandler = require('../../utils/async-handler');
const controller = require('../../controllers/content/speaking.controller');
const upload = require('../../middlewares/upload');
const verifyToken = require('../../middlewares/verify_token');

router.get('/', asyncHandler(controller.getAll, 'SpeakingController.getAll'));
router.get('/attempts', verifyToken, asyncHandler(controller.getAttempts, 'SpeakingController.getAttempts'));
router.post('/:speakingId/attempt', verifyToken, upload.single('audio'), asyncHandler(controller.submitAttempt, 'SpeakingController.submitAttempt'));

module.exports = router;
