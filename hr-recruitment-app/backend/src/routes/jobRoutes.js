const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { createJob, getJobs, getJobById, updateJob, deleteJob } = require('../controllers/jobController');
const { authenticate, authorize } = require('../middleware/auth');

const validateJob = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('requirements').trim().notEmpty().withMessage('Requirements are required'),
  body('department').trim().notEmpty().withMessage('Department is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('employmentType').isIn(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'REMOTE']).withMessage('Invalid employment type'),
];

router.get('/', getJobs);
router.get('/:id', getJobById);
router.post('/', authenticate, authorize('ADMIN'), validateJob, createJob);
router.patch('/:id', authenticate, authorize('ADMIN'), updateJob);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteJob);

module.exports = router;
