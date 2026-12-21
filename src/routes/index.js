const express = require('express');
const topicRoutes = require('./content/topic');
const vocabularyRoutes = require('./content/vocabulary');
const sentenceRoutes = require('./content/sentence')
const listeningRoutes = require('./content/listening');
const speakingRoutes = require('./content/speaking');
const authRoutes = require('./auth');
const progressRoutes = require('./progress/');

const grammarRouters = require('./content/grammar')
const aiRouters = require('./ai')
const { successResponse } = require('../utils/api-response');
const AppError = require('../utils/app-error');
const errorCodes = require('../constants/error-codes');
const router = express.Router({ mergeParams: true });
//  /API/
router.get('/', (req, res) => {
  successResponse(res, 200, undefined, 'English Daily API');
});
// /API/
router.use('/topic', topicRoutes);
router.use('/vocabulary', vocabularyRoutes);
router.use('/sentence', sentenceRoutes);
router.use('/listening', listeningRoutes);
router.use('/speaking', speakingRoutes);
router.use('/grammar', grammarRouters);
router.use('/auth', authRoutes);
router.use('/ai', aiRouters)
router.use('/progress', progressRoutes)
router.use((req, res) => {
  throw new AppError(404, errorCodes.ROUTE_NOT_FOUND, 'Route not found', 'routes/index');
});

module.exports = router;