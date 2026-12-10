const asyncHandler = (handler, source = handler.name || 'unknown') => (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch((error) => {
        if (!error.source) {
            error.source = source;
        }
        next(error);
    });
};

module.exports = asyncHandler;