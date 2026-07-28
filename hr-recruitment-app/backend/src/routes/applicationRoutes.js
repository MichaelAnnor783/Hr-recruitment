const express = require('express');
const router = express.Router();
const {
  applyToJob, getMyApplications, getJobApplications,
  getAdminApplications, updateApplicationStatus, bulkUpdateStatus,
} = require('../controllers/applicationController');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/apply', authenticate, authorize('APPLICANT'), upload.single('resume'), applyToJob);
router.get('/my-applications', authenticate, authorize('APPLICANT'), getMyApplications);
router.get('/admin/all', authenticate, authorize('ADMIN'), getAdminApplications);
router.get('/job/:jobId', authenticate, authorize('ADMIN'), getJobApplications);
router.patch('/:id/status', authenticate, authorize('ADMIN'), updateApplicationStatus);
router.post('/bulk-update', authenticate, authorize('ADMIN'), bulkUpdateStatus);

module.exports = router;
