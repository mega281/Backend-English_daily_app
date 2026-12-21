const multer = require('multer');
const os = require('node:os');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const AppError = require('../utils/app-error');
const errorCodes = require('../constants/error-codes');

const storage = multer.diskStorage({
    destination: os.tmpdir(),

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).slice(0, 12);
        const uniqueName = `${randomUUID()}${extension}`;
        cb(null, uniqueName);
    },
});

const upload = multer({
    storage,
    limits: {
        fileSize: 20 * 1024 * 1024, // 20MB
    },
    fileFilter: (req, file, cb) => {
        if (!file.mimetype.startsWith('audio/')) {
            cb(new AppError(400, errorCodes.AI_INVALID_INPUT, 'Only audio files are accepted', 'audioUpload'));
            return;
        }
        cb(null, true);
    },
});

module.exports = upload;