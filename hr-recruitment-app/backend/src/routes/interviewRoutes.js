const express = require('express');
const router = express.Router();
const { scheduleInterview, updateInterviewOutcome, getInterviews } = require('../controllers/interviewController');
const { authenticate, authorize } = require('../middleware/auth');

router.post('/schedule', authenticate, authorize('ADMIN'), scheduleInterview);
router.get('/', authenticate, getInterviews);
router.patch('/:id/outcome', authenticate, authorize('ADMIN'), updateInterviewOutcome);

module.exports = router;
