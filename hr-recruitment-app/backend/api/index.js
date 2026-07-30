const app = require('../src/server');

// Disable Vercel's built-in body parser so multer can handle raw
// multipart/form-data (file uploads) itself.
module.exports = app;

module.exports.config = {
  api: {
    bodyParser: false,
    sizeLimit: '10mb',
  },
};

