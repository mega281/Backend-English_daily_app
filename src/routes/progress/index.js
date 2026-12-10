const express = require('express');

const vocabularyProgressRoutes = require('./vocabularyProgress.route');
const sentenceProgressRoutes = require('./sentenceProgress.route');
const grammarProgressRoutes = require('./grammarProgress.route');

// const { successResponse } = require('../utils/api-response');
const AppError = require('../../utils/app-error');
const errorCodes = require('../../constants/error-codes');
const router = express.Router({ mergeParams: true });

// /API/
router.use('/vocabulary', vocabularyProgressRoutes);
router.use('/grammar', grammarProgressRoutes);
router.use('/sentence', sentenceProgressRoutes)
// router.use('/sentence', sentenceProgressRoutes);


router.use((req, res) => {
  throw new AppError(404, errorCodes.ROUTE_NOT_FOUND, 'Route not found', 'routes/index');
});

module.exports = router;