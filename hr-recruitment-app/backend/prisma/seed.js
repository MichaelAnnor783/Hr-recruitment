const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('admin123', 12);

  // Create Super Admin
  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@hr.com' },
    update: {},
    create: {
      name: 'Super Admin',
      email: 'admin@hr.com',
      passwordHash,
      role: 'ADMIN',
      status: 'ACTIVE',
      adminProfile: {
        create: {
          permissionLevel: 'SUPER_ADMIN',
          department: 'Human Resources',
        },
      },
    },
  });

  // Create HR Staff
  const hrStaff = await prisma.user.upsert({
    where: { email: 'hr@hr.com' },
    update: {},
    create: {
      name: 'HR Staff',
      email: 'hr@hr.com',
      passwordHash,
      role: 'ADMIN',
      status: 'ACTIVE',
      adminProfile: {
        create: {
          permissionLevel: 'HR_STAFF',
          department: 'Recruitment',
        },
      },
    },
  });

  // Create sample applicant
  const applicant = await prisma.user.upsert({
    where: { email: 'applicant@example.com' },
    update: {},
    create: {
      name: 'John Doe',
      email: 'applicant@example.com',
      passwordHash: await bcrypt.hash('applicant123', 12),
      role: 'APPLICANT',
      status: 'ACTIVE',
      phone: '+1234567890',
      applicantProfile: {
        create: {
          bio: 'Experienced software developer with 5 years of experience.',
          skills: ['JavaScript', 'React', 'Node.js', 'Python'],
          education: [{ degree: 'BSc Computer Science', institution: 'MIT', year: 2020 }],
          experience: [
            { title: 'Senior Developer', company: 'Tech Corp', years: '2021-2024' },
          ],
        },
      },
    },
  });

  // Create sample jobs
  const jobs = [
    {
      title: 'Senior Frontend Developer',
      description: 'We are looking for an experienced frontend developer...',
      requirements: '5+ years React experience, TypeScript, CSS3',
      department: 'Engineering',
      location: 'Remote',
      salaryMin: 80000,
      salaryMax: 120000,
      employmentType: 'FULL_TIME',
      status: 'PUBLISHED',
      postedById: superAdmin.id,
    },
    {
      title: 'Backend Engineer',
      description: 'Build scalable APIs and microservices...',
      requirements: 'Node.js, PostgreSQL, Docker, AWS',
      department: 'Engineering',
      location: 'New York, NY',
      salaryMin: 90000,
      salaryMax: 130000,
      employmentType: 'FULL_TIME',
      status: 'PUBLISHED',
      postedById: hrStaff.id,
    },
    {
      title: 'UX Designer',
      description: 'Design user-centered experiences...',
      requirements: 'Figma, Adobe XD, User Research',
      department: 'Design',
      location: 'San Francisco, CA',
      salaryMin: 75000,
      salaryMax: 110000,
      employmentType: 'FULL_TIME',
      status: 'PUBLISHED',
      postedById: superAdmin.id,
    },
  ];

  for (const job of jobs) {
    const existing = await prisma.job.findFirst({ where: { title: job.title } });
    if (!existing) {
      await prisma.job.create({ data: job });
    }
  }

  console.log('✅ Seed data created successfully');
  console.log('🔑 Super Admin: admin@hr.com / admin123');
  console.log('👤 HR Staff: hr@hr.com / admin123');
  console.log('👤 Applicant: applicant@example.com / applicant123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
