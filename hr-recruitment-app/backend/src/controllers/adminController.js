const prisma = require('../config/database');

const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalJobs,
      totalApplicants,
      totalApplications,
      totalInterviews,
      jobsByStatus,
      applicationsByStatus,
      recentApplications,
      hiresByMonth,
    ] = await Promise.all([
      prisma.job.count(),
      prisma.user.count({ where: { role: 'APPLICANT' } }),
      prisma.application.count(),
      prisma.interview.count(),
      prisma.job.groupBy({ by: ['status'], _count: { status: true } }),
      prisma.application.groupBy({ by: ['status'], _count: { status: true } }),
      prisma.application.findMany({
        take: 10,
        orderBy: { appliedAt: 'desc' },
        include: {
          applicant: { select: { name: true, email: true } },
          job: { select: { title: true } },
        },
      }),
      prisma.$queryRaw`
        SELECT DATE_TRUNC('month', "applied_at") as month, COUNT(*) as count
        FROM applications
        WHERE status = 'HIRED'
        GROUP BY DATE_TRUNC('month', "applied_at")
        ORDER BY month DESC
        LIMIT 12
      `,
    ]);

    const shortlistedCount = await prisma.application.count({ where: { status: 'SHORTLISTED' } });
    const shortlistingRate = totalApplications > 0 ? ((shortlistedCount / totalApplications) * 100).toFixed(2) : 0;

    res.json({
      totalJobs,
      totalApplicants,
      totalApplications,
      totalInterviews,
      shortlistingRate: `${shortlistingRate}%`,
      jobsByStatus: jobsByStatus.reduce((acc, item) => ({ ...acc, [item.status]: item._count.status }), {}),
      applicationsByStatus: applicationsByStatus.reduce((acc, item) => ({ ...acc, [item.status]: item._count.status }), {}),
      recentApplications,
      hiresByMonth,
    });
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, role, status, search } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (role) where.role = role;
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          applicantProfile: true,
          adminProfile: true,
          _count: { select: { applications: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      data: users.map(u => ({
        ...u,
        passwordHash: undefined,
      })),
      pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

const updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const user = await prisma.user.update({
      where: { id },
      data: { status },
      select: { id: true, name: true, email: true, status: true, role: true },
    });

    res.json({ message: 'User status updated', user });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.user.delete({ where: { id } });
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats, getAllUsers, updateUserStatus, deleteUser };
