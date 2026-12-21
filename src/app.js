const express = require('express');
const cors = require('cors');

const routes = require('./routes');
const errorHandler = require('./middlewares/error-handler');
const { requestContext } = require('./utils/request-context');
// const { successResponse } = require('./utils/api-response');

const app = express();

app.use(requestContext);
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// app.get('/health', (req, res) => {
//   successResponse(res, 200, undefined, 'English Daily API is running');
// });

app.use('/api', routes);
app.use(errorHandler);

module.exports = app;