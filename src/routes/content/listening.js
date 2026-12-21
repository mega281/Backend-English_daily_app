const router = require('express').Router();
const asyncHandler = require('../../utils/async-handler');
const controller = require('../../controllers/content/listening.controller');
const verifyToken = require('../../middlewares/verify_token');

router.get('/', asyncHandler(controller.getAll, 'ListeningController.getAll'));
router.get('/attempts', verifyToken, asyncHandler(controller.getAttempts, 'ListeningController.getAttempts'));
router.post('/:listeningId/attempt', verifyToken, asyncHandler(controller.submitAttempt, 'ListeningController.submitAttempt'));
router.get('/:listeningId', asyncHandler(controller.get, 'ListeningController.get'));

module.exports = router;
