const prisma = require('../config/database');
const { sendEmail } = require('../config/email');

const applyToJob = async (req, res, next) => {
  try {
    const { jobId, coverLetter } = req.body;
    const applicantId = req.user.id;

    const existingApplication = await prisma.application.findUnique({
      where: { jobId_applicantId: { jobId, applicantId } },
    });

    if (existingApplication) {
      return res.status(409).json({ error: 'You have already applied to this job' });
    }

    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: { postedBy: true },
    });

    if (!job || job.status !== 'PUBLISHED') {
      return res.status(404).json({ error: 'Job not found or not available' });
    }

    let resumeUrl;
    if (req.file) {
      if (req.file.buffer) {
        // Vercel memoryStorage: encode file as base64 data URI
        const mimeType = req.file.mimetype || 'application/octet-stream';
        resumeUrl = `data:${mimeType};base64,${req.file.buffer.toString('base64')}`;
      } else {
        // Local/Railway diskStorage: use file path
        resumeUrl = `/uploads/resumes/${req.file.filename}`;
      }
    } else {
      resumeUrl = req.user.applicantProfile?.resumeUrl;
    }

    if (!resumeUrl) {
      return res.status(400).json({ error: 'Resume is required' });
    }

    const application = await prisma.application.create({
      data: {
        jobId,
        applicantId,
        coverLetter,
        resumeUrl,
        status: 'APPLIED',
      },
      include: {
        job: true,
        applicant: { select: { name: true, email: true } },
      },
    });

    // Notify applicant
    await sendEmail({
      to: req.user.email,
      subject: `Application Received: ${job.title}`,
      html: `<h1>Application Received</h1><p>Your application for <strong>${job.title}</strong> has been received.</p>`,
    });

    // Notify admin
    if (job.postedBy?.email) {
      await sendEmail({
        to: job.postedBy.email,
        subject: `New Application: ${job.title}`,
        html: `<h1>New Application</h1><p>${req.user.name} has applied for <strong>${job.title}</strong>.</p>`,
      });
    }

    // Create in-app notification
    await prisma.notification.create({
      data: {
        userId: req.user.id,
        message: `Application submitted for ${job.title}`,
        type: 'APPLICATION_STATUS',
      },
    });

    res.status(201).json({ message: 'Application submitted successfully', application });
  } catch (error) {
    next(error);
  }
};

const getMyApplications = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where: { applicantId: req.user.id },
        skip,
        take: parseInt(limit),
        orderBy: { appliedAt: 'desc' },
        include: {
          job: { select: { title: true, department: true, location: true } },
          interview: true,
        },
      }),
      prisma.application.count({ where: { applicantId: req.user.id } }),
    ]);

    res.json({
      data: applications,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

const getJobApplications = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const { page = 1, limit = 10, status } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = jobId && jobId !== 'all' ? { jobId } : {};
    if (status) where.status = status;

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { appliedAt: 'desc' },
        include: {
          applicant: {
            select: { name: true, email: true, phone: true, applicantProfile: true },
          },
          job: { select: { title: true, department: true } },
          interview: true,
        },
      }),
      prisma.application.count({ where }),
    ]);

    res.json({
      data: applications,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

const updateApplicationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, feedback } = req.body;

    const application = await prisma.application.update({
      where: { id },
      data: { status },
      include: {
        applicant: { select: { name: true, email: true } },
        job: true,
      },
    });

    // Send notification
    await sendEmail({
      to: application.applicant.email,
      subject: `Application Update: ${application.job.title}`,
      html: `<h1>Application Status Update</h1><p>Your application for <strong>${application.job.title}</strong> is now: <strong>${status}</strong>.</p>${feedback ? `<p>Feedback: ${feedback}</p>` : ''}`,
    });

    await prisma.notification.create({
      data: {
        userId: application.applicantId,
        message: `Your application for ${application.job.title} is now ${status}`,
        type: 'APPLICATION_STATUS',
      },
    });

    res.json({ message: 'Application status updated', application });
  } catch (error) {
    next(error);
  }
};

const bulkUpdateStatus = async (req, res, next) => {
  try {
    const { ids, status } = req.body;

    const result = await prisma.application.updateMany({
      where: { id: { in: ids } },
      data: { status },
    });

    res.json({ message: `${result.count} applications updated to ${status}` });
  } catch (error) {
    next(error);
  }
};

const getAdminApplications = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (status) where.status = status;

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { appliedAt: 'desc' },
        include: {
          applicant: {
            select: { name: true, email: true, phone: true, applicantProfile: true },
          },
          job: { select: { title: true, department: true } },
          interview: true,
        },
      }),
      prisma.application.count({ where }),
    ]);

    res.json({
      data: applications,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyToJob,
  getMyApplications,
  getJobApplications,
  getAdminApplications,
  updateApplicationStatus,
  bulkUpdateStatus,
};
