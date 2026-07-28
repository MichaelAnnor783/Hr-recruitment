const prisma = require('../config/database');

const createJob = async (req, res, next) => {
  try {
    const {
      title, description, requirements, department,
      location, salaryMin, salaryMax, employmentType, deadline, status = 'DRAFT'
    } = req.body;

    const job = await prisma.job.create({
      data: {
        title,
        description,
        requirements,
        department,
        location,
        salaryMin: salaryMin ? parseInt(salaryMin) : null,
        salaryMax: salaryMax ? parseInt(salaryMax) : null,
        employmentType,
        deadline: deadline ? new Date(deadline) : null,
        status,
        postedById: req.user.id,
      },
    });

    res.status(201).json({ message: 'Job created successfully', job });
  } catch (error) {
    next(error);
  }
};

const getJobs = async (req, res, next) => {
  try {
    const {
      page = 1, limit = 10, search, category, location,
      employmentType, minSalary, maxSalary, status = 'PUBLISHED'
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const where = { status };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (category) where.department = category;
    if (location) where.location = { contains: location, mode: 'insensitive' };
    if (employmentType) where.employmentType = employmentType;
    if (minSalary) where.salaryMin = { gte: parseInt(minSalary) };
    if (maxSalary) where.salaryMax = { lte: parseInt(maxSalary) };

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          postedBy: { select: { name: true } },
          _count: { select: { applications: true } },
        },
      }),
      prisma.job.count({ where }),
    ]);

    res.json({
      data: jobs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getJobById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const job = await prisma.job.findUnique({
      where: { id },
      include: {
        postedBy: { select: { name: true, email: true } },
        _count: { select: { applications: true } },
      },
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json(job);
  } catch (error) {
    next(error);
  }
};

const updateJob = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    if (updateData.salaryMin) updateData.salaryMin = parseInt(updateData.salaryMin);
    if (updateData.salaryMax) updateData.salaryMax = parseInt(updateData.salaryMax);
    if (updateData.deadline) updateData.deadline = new Date(updateData.deadline);

    const job = await prisma.job.update({
      where: { id },
      data: updateData,
    });

    res.json({ message: 'Job updated successfully', job });
  } catch (error) {
    next(error);
  }
};

const deleteJob = async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.job.delete({ where: { id } });
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createJob, getJobs, getJobById, updateJob, deleteJob };
