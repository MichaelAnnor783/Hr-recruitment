const prisma = require('../config/database');
const { sendEmail } = require('../config/email');

const scheduleInterview = async (req, res, next) => {
  try {
    const { applicationId, scheduledDate, scheduledTime, mode, locationOrLink, interviewerId, notes } = req.body;

    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        applicant: { select: { name: true, email: true } },
        job: true,
      },
    });

    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    if (application.status !== 'SHORTLISTED') {
      return res.status(400).json({ error: 'Applicant must be shortlisted first' });
    }

    const interview = await prisma.interview.create({
      data: {
        applicationId,
        scheduledDate: new Date(scheduledDate),
        scheduledTime,
        mode,
        locationOrLink,
        interviewerId,
        notes,
      },
      include: {
        application: {
          include: {
            applicant: { select: { name: true, email: true } },
            job: { select: { title: true } },
          },
        },
        interviewer: { select: { name: true, email: true } },
      },
    });

    // Update application status
    await prisma.application.update({
      where: { id: applicationId },
      data: { status: 'INTERVIEW_SCHEDULED' },
    });

    // Send email to applicant
    await sendEmail({
      to: application.applicant.email,
      subject: `Interview Scheduled: ${application.job.title}`,
      html: `<h1>Interview Scheduled</h1>
        <p>You have been scheduled for an interview for <strong>${application.job.title}</strong>.</p>
        <p><strong>Date:</strong> ${scheduledDate}</p>
        <p><strong>Time:</strong> ${scheduledTime}</p>
        <p><strong>Mode:</strong> ${mode}</p>
        <p><strong>Location/Link:</strong> ${locationOrLink}</p>
        ${notes ? `<p><strong>Notes:</strong> ${notes}</p>` : ''}`,
    });

    // Send email to interviewer
    await sendEmail({
      to: interview.interviewer.email,
      subject: `Interview Assignment: ${application.job.title}`,
      html: `<h1>Interview Assignment</h1>
        <p>You are assigned to interview <strong>${application.applicant.name}</strong> for <strong>${application.job.title}</strong>.</p>
        <p><strong>Date:</strong> ${scheduledDate}</p>
        <p><strong>Time:</strong> ${scheduledTime}</p>
        <p><strong>Mode:</strong> ${mode}</p>
        <p><strong>Location/Link:</strong> ${locationOrLink}</p>`,
    });

    // Create in-app notification
    await prisma.notification.create({
      data: {
        userId: application.applicantId,
        message: `Interview scheduled for ${application.job.title} on ${scheduledDate} at ${scheduledTime}`,
        type: 'INTERVIEW_SCHEDULED',
      },
    });

    res.status(201).json({ message: 'Interview scheduled successfully', interview });
  } catch (error) {
    next(error);
  }
};

const updateInterviewOutcome = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { outcome, notes } = req.body;

    const interview = await prisma.interview.update({
      where: { id },
      data: { outcome, notes },
      include: {
        application: {
          include: {
            applicant: { select: { name: true, email: true } },
            job: { select: { title: true } },
          },
        },
      },
    });

    const newStatus = outcome === 'HIRED' ? 'HIRED' : outcome === 'PASSED' ? 'SHORTLISTED' : 'REJECTED';

    await prisma.application.update({
      where: { id: interview.applicationId },
      data: { status: newStatus },
    });

    await sendEmail({
      to: interview.application.applicant.email,
      subject: `Interview Result: ${interview.application.job.title}`,
      html: `<h1>Interview Result</h1>
        <p>Your interview for <strong>${interview.application.job.title}</strong> has been updated.</p>
        <p><strong>Outcome:</strong> ${outcome}</p>
        ${notes ? `<p><strong>Notes:</strong> ${notes}</p>` : ''}`,
    });

    await prisma.notification.create({
      data: {
        userId: interview.application.applicantId,
        message: `Interview outcome for ${interview.application.job.title}: ${outcome}`,
        type: 'APPLICATION_STATUS',
      },
    });

    res.json({ message: 'Interview outcome updated', interview });
  } catch (error) {
    next(error);
  }
};

const getInterviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, interviewerId, applicantId } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (interviewerId) where.interviewerId = interviewerId;
    if (applicantId) where.application = { applicantId };

    const [interviews, total] = await Promise.all([
      prisma.interview.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { scheduledDate: 'asc' },
        include: {
          application: {
            include: {
              applicant: { select: { name: true, email: true } },
              job: { select: { title: true } },
            },
          },
          interviewer: { select: { name: true } },
        },
      }),
      prisma.interview.count({ where }),
    ]);

    res.json({
      data: interviews,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { scheduleInterview, updateInterviewOutcome, getInterviews };
