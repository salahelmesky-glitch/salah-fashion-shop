const { protect, authorize, optionalAuth } = require('./auth');
const { validate } = require('./validate');
const { upload, handleUploadError } = require('./upload');

module.exports = {
    protect,
    authorize,
    optionalAuth,
    validate,
    upload,
    handleUploadError,
};
