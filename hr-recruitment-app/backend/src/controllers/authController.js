const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const prisma = require('../config/database');
const { generateTokens, verifyRefreshToken } = require('../config/jwt');
const { sendEmail } = require('../config/email');

const SALT_ROUNDS = 12;

const register = async (req, res, next) => {
  try {
    const { name, email, phone, password, role = 'APPLICANT' } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        role,
        ...(role === 'APPLICANT' && {
          applicantProfile: { create: {} },
        }),
        ...(role === 'ADMIN' && {
          adminProfile: { create: { permissionLevel: 'HR_STAFF' } },
        }),
      },
      include: {
        applicantProfile: true,
        adminProfile: true,
      },
    });

    // Send welcome email
    await sendEmail({
      to: email,
      subject: 'Welcome to HR Recruitment System',
      html: `<h1>Welcome, ${name}!</h1><p>Your account has been created successfully.</p>`,
      text: `Welcome, ${name}! Your account has been created successfully.`,
    });

    const tokens = generateTokens({ userId: user.id, role: user.role });

    res.status(201).json({
      message: 'Registration successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      ...tokens,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        applicantProfile: true,
        adminProfile: true,
      },
    });

    if (!user || user.status === 'INACTIVE') {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const tokens = generateTokens({ userId: user.id, role: user.role });

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        ...(user.role === 'APPLICANT' && { profile: user.applicantProfile }),
        ...(user.role === 'ADMIN' && { profile: user.adminProfile }),
      },
      ...tokens,
    });
  } catch (error) {
    next(error);
  }
};

const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(401).json({ error: 'Refresh token required' });
    }

    const decoded = verifyRefreshToken(refreshToken);
    if (decoded.type !== 'refresh') {
      return res.status(401).json({ error: 'Invalid token type' });
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, role: true, status: true },
    });

    if (!user || user.status === 'INACTIVE') {
      return res.status(401).json({ error: 'User not found or inactive' });
    }

    const tokens = generateTokens({ userId: user.id, role: user.role });
    res.json(tokens);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Refresh token expired' });
    }
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        applicantProfile: true,
        adminProfile: true,
        notifications: {
          where: { readStatus: false },
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.status,
      emailVerified: user.emailVerified,
      profile: user.role === 'APPLICANT' ? user.applicantProfile : user.adminProfile,
      unreadNotifications: user.notifications.length,
    });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, bio, skills, education, experience } = req.body;
    const updateData = { name, phone };

    if (req.user.role === 'APPLICANT') {
      updateData.applicantProfile = {
        update: {
          bio,
          skills: skills ? JSON.parse(skills) : undefined,
          education: education ? JSON.parse(education) : undefined,
          experience: experience ? JSON.parse(experience) : undefined,
          ...(req.file && { resumeUrl: `/uploads/resumes/${req.file.filename}` }),
        },
      };
    }

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
      include: {
        applicantProfile: true,
        adminProfile: true,
      },
    });

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        profile: user.role === 'APPLICANT' ? user.applicantProfile : user.adminProfile,
      },
    });
  } catch (error) {
    next(error);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const token = uuidv4();
    const expiresAt = new Date(Date.now() + 3600000); // 1 hour

    await prisma.passwordResetToken.create({
      data: { userId: user.id, token, expiresAt },
    });

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    await sendEmail({
      to: email,
      subject: 'Password Reset Request',
      html: `<h1>Password Reset</h1><p>Click <a href="${resetUrl}">here</a> to reset your password. Link expires in 1 hour.</p>`,
      text: `Reset your password: ${resetUrl}`,
    });

    res.json({ message: 'Password reset email sent' });
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;

    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!resetToken || resetToken.expiresAt < new Date()) {
      return res.status(400).json({ error: 'Invalid or expired token' });
    }

    const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

    await prisma.user.update({
      where: { id: resetToken.userId },
      data: { passwordHash },
    });

    await prisma.passwordResetToken.delete({ where: { id: resetToken.id } });

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  refresh,
  getMe,
  updateProfile,
  forgotPassword,
  resetPassword,
};
