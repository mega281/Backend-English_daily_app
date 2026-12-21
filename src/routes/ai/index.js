const {AIController} = require('../../controllers/ai');
const asyncHandler = require('../../utils/async-handler');
const upload = require('../../middlewares/upload');
const verifyToken = require('../../middlewares/verify_token');

const router = require('express').Router();

router.post('/grammar', verifyToken, asyncHandler(AIController.grammar, 'AIController.grammar'));
router.post('/pronunciation', verifyToken, upload.single('audio'), asyncHandler(AIController.pronunciation, 'AIController.pronunciation'));

module.exports = router;