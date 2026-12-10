const AuthController = require('../../controllers/auth');
const verifyToken = require('../../middlewares/verify_token');
const asyncHandler = require('../../utils/async-handler');
const router = require('express').Router();

router.post('/login', asyncHandler(AuthController.login, 'AuthController.login'));
router.get('/me', verifyToken, asyncHandler(AuthController.getMe, 'AuthController.getMe'));
router.post('/renew-access-token', asyncHandler(AuthController.renewAccessToken, 'AuthController.renewAccessToken'));
router.post('/logout', verifyToken, asyncHandler(AuthController.logout, 'AuthController.logout'));


router.get('/getAll', AuthController.getAll)
router.delete('/deleteAll', AuthController.deleteAll)

module.exports = router;