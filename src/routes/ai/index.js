const {AIController} = require('../../controllers/ai');
const asyncHandler = require('../../utils/async-handler');
const upload = require('../../middlewares/upload');

const router = require('express').Router();

router.post('/grammar', asyncHandler(AIController.grammar, 'AIController.grammar'));
router.post('/pronunciation', upload.single('audio'), asyncHandler(AIController.pronunciation, 'AIController.pronunciation'));

module.exports = router;