require('dotenv').config();
const { Client } = require('pg');
const bcrypt = require('bcryptjs');

async function seed() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL
      .replace('?pgbouncer=true&sslmode=require', '')
      .replace('?pgbouncer=true', ''),
    ssl: { rejectUnauthorized: false }
  });
  await client.connect();
  console.log('✅ Connected to database.');

  try {
    const passwordHash = await bcrypt.hash('admin123', 12);
    const applicantHash = await bcrypt.hash('applicant123', 12);

    // Upsert Super Admin
    let res = await client.query(`
      INSERT INTO users (id, name, email, password_hash, role, status, updated_at)
      VALUES (gen_random_uuid(), 'Super Admin', 'admin@hr.com', $1, 'ADMIN', 'ACTIVE', NOW())
      ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
      RETURNING id
    `, [passwordHash]);
    const superAdminId = res.rows[0].id;

    await client.query(`
      INSERT INTO admin_profiles (id, user_id, "permissionLevel", department)
      VALUES (gen_random_uuid(), $1, 'SUPER_ADMIN', 'Human Resources')
      ON CONFLICT (user_id) DO NOTHING
    `, [superAdminId]);
    console.log('  ✅ Super Admin seeded');

    // Upsert HR Staff
    res = await client.query(`
      INSERT INTO users (id, name, email, password_hash, role, status, updated_at)
      VALUES (gen_random_uuid(), 'HR Staff', 'hr@hr.com', $1, 'ADMIN', 'ACTIVE', NOW())
      ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
      RETURNING id
    `, [passwordHash]);
    const hrStaffId = res.rows[0].id;

    await client.query(`
      INSERT INTO admin_profiles (id, user_id, "permissionLevel", department)
      VALUES (gen_random_uuid(), $1, 'HR_STAFF', 'Recruitment')
      ON CONFLICT (user_id) DO NOTHING
    `, [hrStaffId]);
    console.log('  ✅ HR Staff seeded');

    // Upsert Applicant
    res = await client.query(`
      INSERT INTO users (id, name, email, password_hash, role, status, phone, updated_at)
      VALUES (gen_random_uuid(), 'John Doe', 'applicant@example.com', $1, 'APPLICANT', 'ACTIVE', '+1234567890', NOW())
      ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
      RETURNING id
    `, [applicantHash]);
    const applicantId = res.rows[0].id;

    await client.query(`
      INSERT INTO applicant_profiles (id, user_id, bio, skills, education, experience)
      VALUES (gen_random_uuid(), $1, $2, $3::text[], $4::jsonb, $5::jsonb)
      ON CONFLICT (user_id) DO NOTHING
    `, [
      applicantId,
      'Experienced software developer with 5 years of experience.',
      '{JavaScript,React,"Node.js",Python}',
      JSON.stringify([{ degree: 'BSc Computer Science', institution: 'MIT', year: 2020 }]),
      JSON.stringify([{ title: 'Senior Developer', company: 'Tech Corp', years: '2021-2024' }]),
    ]);
    console.log('  ✅ Applicant seeded');

    // Seed sample jobs
    const jobs = [
      {
        title: 'Senior Frontend Developer',
        description: 'We are looking for an experienced frontend developer to join our team and build amazing user interfaces.',
        requirements: '5+ years React experience, TypeScript, CSS3',
        department: 'Engineering',
        location: 'Remote',
        salary_min: 80000,
        salary_max: 120000,
        employment_type: 'FULL_TIME',
        status: 'PUBLISHED',
        posted_by: superAdminId,
      },
      {
        title: 'Backend Engineer',
        description: 'Build scalable APIs and microservices for our growing platform.',
        requirements: 'Node.js, PostgreSQL, Docker, AWS',
        department: 'Engineering',
        location: 'New York, NY',
        salary_min: 90000,
        salary_max: 130000,
        employment_type: 'FULL_TIME',
        status: 'PUBLISHED',
        posted_by: hrStaffId,
      },
      {
        title: 'UX Designer',
        description: 'Design user-centered experiences and interfaces for our growing product line.',
        requirements: 'Figma, Adobe XD, User Research, 3+ years experience',
        department: 'Design',
        location: 'San Francisco, CA',
        salary_min: 75000,
        salary_max: 110000,
        employment_type: 'FULL_TIME',
        status: 'PUBLISHED',
        posted_by: superAdminId,
      },
      {
        title: 'Product Manager',
        description: 'Lead product strategy and roadmap for our core platform.',
        requirements: '3+ years PM experience, Agile, data-driven mindset',
        department: 'Product',
        location: 'Remote',
        salary_min: 100000,
        salary_max: 140000,
        employment_type: 'FULL_TIME',
        status: 'PUBLISHED',
        posted_by: superAdminId,
      },
      {
        title: 'DevOps Engineer',
        description: 'Build and maintain CI/CD pipelines and cloud infrastructure at scale.',
        requirements: 'Kubernetes, Terraform, AWS, CI/CD, 4+ years experience',
        department: 'Engineering',
        location: 'Austin, TX',
        salary_min: 95000,
        salary_max: 135000,
        employment_type: 'FULL_TIME',
        status: 'PUBLISHED',
        posted_by: hrStaffId,
      },
    ];

    for (const job of jobs) {
      const exists = await client.query('SELECT id FROM jobs WHERE title = $1', [job.title]);
      if (exists.rows.length === 0) {
        await client.query(`
          INSERT INTO jobs
            (id, title, description, requirements, department, location,
             salary_min, salary_max, employment_type, status, posted_by, updated_at)
          VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
        `, [
          job.title, job.description, job.requirements, job.department,
          job.location, job.salary_min, job.salary_max,
          job.employment_type, job.status, job.posted_by
        ]);
        console.log('  ✅ Job created: ' + job.title);
      } else {
        console.log('  ⏭️  Job already exists: ' + job.title);
      }
    }

    console.log('\n✅ Database seeded successfully!');
    console.log('🔑 Super Admin:  admin@hr.com / admin123');
    console.log('👤 HR Staff:     hr@hr.com / admin123');
    console.log('👤 Applicant:    applicant@example.com / applicant123');

  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    throw err;
  } finally {
    await client.end();
  }
}

seed();
