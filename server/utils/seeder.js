require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');

// Models
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Institution = require('../models/Institution');
const Course = require('../models/Course');
const Notification = require('../models/Notification');
const Announcement = require('../models/Announcement');

const seedData = async () => {
  try {
    await connectDB();
    console.log('[Seeder] Connected to database. Preparing to seed...');

    // Clear existing collections
    await Promise.all([
      User.deleteMany({}),
      StudentProfile.deleteMany({}),
      Company.deleteMany({}),
      Job.deleteMany({}),
      Application.deleteMany({}),
      Institution.deleteMany({}),
      Course.deleteMany({}),
      Notification.deleteMany({}),
      Announcement.deleteMany({})
    ]);

    console.log('[Seeder] Cleared existing data.');

    // 1. Create Admin User
    const adminPassword = await User.hashPassword('Admin@123');
    const admin = await User.create({
      name: 'Dr. Rajesh Deshmukh (Placement Director)',
      email: 'admin@careercompass.com',
      passwordHash: adminPassword,
      role: 'admin'
    });

    // 2. Create Students
    const studentPassword = await User.hashPassword('Student@123');
    
    const student1 = await User.create({
      name: 'Aarav Patel',
      email: 'student@careercompass.com',
      passwordHash: studentPassword,
      role: 'student'
    });

    const student2 = await User.create({
      name: 'Ananya Verma',
      email: 'ananya.verma@example.com',
      passwordHash: studentPassword,
      role: 'student'
    });

    const student3 = await User.create({
      name: 'Rohan Kulkarni',
      email: 'rohan.kulkarni@example.com',
      passwordHash: studentPassword,
      role: 'student'
    });

    const student4 = await User.create({
      name: 'Sneha Roy',
      email: 'sneha.roy@example.com',
      passwordHash: studentPassword,
      role: 'student'
    });

    // 3. Create Student Profiles
    await StudentProfile.create({
      userId: student1._id,
      rollNumber: 'CS2022045',
      college: 'National Institute of Technology',
      department: 'Computer Science and Engineering',
      academicYear: 'Final Year (4th Year)',
      marksOrCGPA: 8.75,
      phone: '+91 98765 43210',
      bio: 'Aspiring Full Stack Software Engineer passionate about cloud computing, scalable web architectures, and machine learning.',
      skills: ['JavaScript', 'React.js', 'Node.js', 'Express', 'MongoDB', 'Python', 'Docker', 'Git'],
      certifications: [
        { name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', year: '2024' },
        { name: 'Meta Full-Stack Developer Specialization', issuer: 'Coursera / Meta', year: '2023' }
      ],
      projects: [
        {
          title: 'CampusRecruit AI - Resume Parser',
          description: 'Automated NLP pipeline parsing PDF resumes and calculating job compatibility scores.',
          technologies: ['Python', 'Spacy', 'FastAPI', 'React'],
          link: 'https://github.com/example/campus-recruit'
        },
        {
          title: 'Distributed File Sync Engine',
          description: 'High-throughput peer-to-peer file synchronization engine with chunk deduplication.',
          technologies: ['Go', 'gRPC', 'Docker'],
          link: 'https://github.com/example/sync-engine'
        }
      ],
      resumeUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
    });

    await StudentProfile.create({
      userId: student2._id,
      rollNumber: 'IT2022019',
      college: 'National Institute of Technology',
      department: 'Information Technology',
      academicYear: 'Final Year (4th Year)',
      marksOrCGPA: 9.15,
      phone: '+91 98111 22334',
      bio: 'Data Science and Machine Learning enthusiast with strong mathematical foundations and experience in predictive modeling.',
      skills: ['Python', 'TensorFlow', 'PyTorch', 'SQL', 'Tableau', 'Scikit-Learn', 'Pandas'],
      certifications: [
        { name: 'Deep Learning Specialization', issuer: 'DeepLearning.AI', year: '2024' }
      ],
      projects: [
        {
          title: 'Healthcare Diabetic Retinopathy Detector',
          description: 'Convolutional neural network diagnostic tool trained on Kaggle dataset achieving 93% accuracy.',
          technologies: ['Python', 'PyTorch', 'Flask'],
          link: 'https://github.com/example/health-ai'
        }
      ],
      resumeUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
    });

    await StudentProfile.create({
      userId: student3._id,
      rollNumber: 'EC2022088',
      college: 'National Institute of Technology',
      department: 'Electronics and Communication',
      academicYear: 'Final Year (4th Year)',
      marksOrCGPA: 7.8,
      phone: '+91 99222 33445',
      bio: 'Embedded Systems & IoT developer with keen interest in firmware design and edge computing.',
      skills: ['Embedded C', 'C++', 'Python', 'FreeRTOS', 'IoT Protocols', 'Raspberry Pi'],
      certifications: [],
      projects: [],
      resumeUrl: ''
    });

    await StudentProfile.create({
      userId: student4._id,
      rollNumber: 'ME2022012',
      college: 'National Institute of Technology',
      department: 'Mechanical Engineering',
      academicYear: 'Final Year (4th Year)',
      marksOrCGPA: 8.2,
      phone: '+91 97333 44556',
      bio: 'CAD & Robotics designer transitioning towards Product Management and Operations.',
      skills: ['AutoCAD', 'SolidWorks', 'MATLAB', 'Python', 'Project Management'],
      certifications: [],
      projects: [],
      resumeUrl: ''
    });

    // 4. Create Companies
    const companies = await Company.insertMany([
      {
        companyName: 'Google',
        description: 'Global technology leader specializing in search, cloud computing, software, and hardware.',
        industry: 'Technology & Cloud',
        location: 'Bengaluru, Hyderabad',
        website: 'https://careers.google.com',
        contactEmail: 'campus-in@google.com',
        logo: 'https://www.google.com/favicon.ico'
      },
      {
        companyName: 'Microsoft',
        description: 'Global provider of computer software, consumer electronics, personal computers, and cloud services.',
        industry: 'Software & Cloud',
        location: 'Hyderabad, Bengaluru, Noida',
        website: 'https://careers.microsoft.com',
        contactEmail: 'university-india@microsoft.com',
        logo: 'https://c.s-microsoft.com/favicon.ico'
      },
      {
        companyName: 'Amazon',
        description: 'Multinational technology company focusing on e-commerce, cloud computing (AWS), and digital streaming.',
        industry: 'E-commerce & Cloud Services',
        location: 'Bengaluru, Hyderabad, Chennai',
        website: 'https://amazon.jobs',
        contactEmail: 'campus-recruitment@amazon.com',
        logo: 'https://www.amazon.com/favicon.ico'
      },
      {
        companyName: 'Deloitte',
        description: 'Leading global provider of audit and assurance, consulting, financial advisory, and risk advisory services.',
        industry: 'Consulting & Advisory',
        location: 'Mumbai, Bengaluru, Gurugram',
        website: 'https://www2.deloitte.com',
        contactEmail: 'campus@deloitte.com',
        logo: 'https://www.deloitte.com/favicon.ico'
      },
      {
        companyName: 'Tata Consultancy Services',
        description: 'Global leader in IT services, consulting, and business solutions with a massive international presence.',
        industry: 'IT Services & Consulting',
        location: 'Pune, Mumbai, Bengaluru, Chennai',
        website: 'https://www.tcs.com/careers',
        contactEmail: 'campus.talent@tcs.com',
        logo: 'https://www.tcs.com/favicon.ico'
      },
      {
        companyName: 'Infosys',
        description: 'Global leader in next-generation digital services and consulting helping clients navigate digital transformation.',
        industry: 'IT Consulting & Services',
        location: 'Bengaluru, Pune, Hyderabad, Mysore',
        website: 'https://www.infosys.com/careers',
        contactEmail: 'campusconnect@infosys.com',
        logo: 'https://www.infosys.com/favicon.ico'
      },
      {
        companyName: 'Cognizant',
        description: 'Top-tier IT engineering and digital business transformation company.',
        industry: 'IT & Digital Engineering',
        location: 'Chennai, Coimbatore, Bengaluru',
        website: 'https://careers.cognizant.com',
        contactEmail: 'campus.india@cognizant.com',
        logo: 'https://www.cognizant.com/favicon.ico'
      }
    ]);

    const compMap = {};
    companies.forEach(c => {
      compMap[c.companyName] = c._id;
    });

    // 5. Create Jobs
    const futureDate = (days) => {
      const d = new Date();
      d.setDate(d.getDate() + days);
      return d;
    };

    const jobs = await Job.insertMany([
      {
        title: 'Associate Software Engineer (Frontend & Full-Stack)',
        companyId: compMap['Google'],
        location: 'Bengaluru, Karnataka (Hybrid)',
        employmentType: 'Full-time',
        salaryRange: '₹22 - ₹28 LPA + Stock Grants',
        description: 'We are seeking forward-thinking Graduate Software Engineers to join our core product teams. You will write high-quality, testable, and robust code across web applications, scalable APIs, and distributed systems.',
        requiredSkills: ['JavaScript', 'TypeScript', 'React.js', 'Data Structures', 'Algorithms', 'Web Security'],
        eligibilityCriteria: {
          minCGPA: 8.0,
          allowedDepartments: ['Computer Science and Engineering', 'Information Technology'],
          minQualification: 'B.Tech / B.E. in CSE / IT',
          experience: 'Fresher (2025/2026 Batch)'
        },
        vacancies: 15,
        applicationDeadline: futureDate(25),
        status: 'Active'
      },
      {
        title: 'Cloud & Systems Engineer',
        companyId: compMap['Microsoft'],
        location: 'Hyderabad, Telangana',
        employmentType: 'Full-time',
        salaryRange: '₹20 - ₹26 LPA + Azure Perks',
        description: 'Join Azure Core Infrastructure engineering. Build resilient distributed cloud architectures and solve complex scale challenges affecting millions of enterprise users worldwide.',
        requiredSkills: ['C#', 'C++', 'Python', 'Cloud Computing', 'Operating Systems', 'Networking'],
        eligibilityCriteria: {
          minCGPA: 7.5,
          allowedDepartments: ['Computer Science and Engineering', 'Information Technology', 'Electronics and Communication'],
          minQualification: 'B.Tech / B.E. / MCA',
          experience: 'Fresher (0 - 1 Year)'
        },
        vacancies: 20,
        applicationDeadline: futureDate(18),
        status: 'Active'
      },
      {
        title: 'Software Development Engineer - I (SDE-1)',
        companyId: compMap['Amazon'],
        location: 'Bengaluru / Hyderabad',
        employmentType: 'Full-time',
        salaryRange: '₹24 - ₹30 LPA',
        description: 'Innovate on behalf of customers. Build large-scale distributed architectures, e-commerce backend pipelines, and microservices powering Amazon worldwide.',
        requiredSkills: ['Java', 'Object Oriented Design', 'Data Structures', 'Algorithms', 'AWS', 'DynamoDB'],
        eligibilityCriteria: {
          minCGPA: 7.5,
          allowedDepartments: ['Computer Science and Engineering', 'Information Technology'],
          minQualification: 'B.Tech / M.Tech',
          experience: 'Graduating Batch'
        },
        vacancies: 30,
        applicationDeadline: futureDate(12),
        status: 'Active'
      },
      {
        title: 'Technology & Risk Advisory Analyst',
        companyId: compMap['Deloitte'],
        location: 'Mumbai, Maharashtra',
        employmentType: 'Full-time',
        salaryRange: '₹12 - ₹16 LPA',
        description: 'Work directly with Fortune 500 clients evaluating enterprise cybersecurity frameworks, IT compliance, AI risk governance, and digital enterprise architecture.',
        requiredSkills: ['Cybersecurity', 'IT Auditing', 'Python', 'SQL', 'Communication', 'Risk Management'],
        eligibilityCriteria: {
          minCGPA: 7.0,
          allowedDepartments: ['Computer Science and Engineering', 'Information Technology', 'Electronics and Communication', 'Mechanical Engineering'],
          minQualification: 'B.Tech / B.E. / MBA Tech',
          experience: 'Fresher'
        },
        vacancies: 25,
        applicationDeadline: futureDate(30),
        status: 'Active'
      },
      {
        title: 'Systems Engineer - Digital & Prime',
        companyId: compMap['Tata Consultancy Services'],
        location: 'Pune / Bengaluru / Pan-India',
        employmentType: 'Full-time',
        salaryRange: '₹7.5 - ₹11 LPA',
        description: 'The TCS Digital track is tailored for premier tech graduates passionate about NextGen technologies including AI, Cloud native, IoT, and Full Stack development.',
        requiredSkills: ['Java', 'Python', 'DBMS', 'Problem Solving', 'Data Analytics'],
        eligibilityCriteria: {
          minCGPA: 6.5,
          allowedDepartments: ['Computer Science and Engineering', 'Information Technology', 'Electronics and Communication', 'Mechanical Engineering'],
          minQualification: 'B.Tech / B.E. / MCA / M.Tech',
          experience: 'Fresher (No active backlogs)'
        },
        vacancies: 100,
        applicationDeadline: futureDate(15),
        status: 'Active'
      },
      {
        title: 'Specialist Programmer (Power Programmer)',
        companyId: compMap['Infosys'],
        location: 'Bengaluru / Hyderabad',
        employmentType: 'Full-time',
        salaryRange: '₹9.5 - ₹13 LPA',
        description: 'Specialist Programmers are elite software engineers responsible for deep coding, modern algorithms, architectural design, and open-source contributions.',
        requiredSkills: ['Competitive Programming', 'Full Stack', 'Cloud Native', 'Microservices', 'Spring Boot'],
        eligibilityCriteria: {
          minCGPA: 7.0,
          allowedDepartments: ['Computer Science and Engineering', 'Information Technology'],
          minQualification: 'B.Tech / M.Tech / MCA',
          experience: 'Fresher'
        },
        vacancies: 40,
        applicationDeadline: futureDate(20),
        status: 'Active'
      },
      {
        title: 'GenAI & Machine Learning Research Intern',
        companyId: compMap['Google'],
        location: 'Bengaluru (In-Office)',
        employmentType: 'Internship',
        salaryRange: '₹75,000 / month stipend',
        description: '6-month intensive internship on Google Research teams working on LLM fine-tuning, retrieval-augmented generation (RAG), and multimodal evaluation.',
        requiredSkills: ['Python', 'PyTorch', 'Transformers', 'NLP', 'Vector Databases'],
        eligibilityCriteria: {
          minCGPA: 8.5,
          allowedDepartments: ['Computer Science and Engineering', 'Information Technology'],
          minQualification: 'B.Tech 3rd/4th Year or M.Tech',
          experience: 'Prior ML project / paper preferred'
        },
        vacancies: 5,
        applicationDeadline: futureDate(8),
        status: 'Active'
      },
      {
        title: 'Cybersecurity Associate Analyst',
        companyId: compMap['Cognizant'],
        location: 'Chennai, Tamil Nadu',
        employmentType: 'Full-time',
        salaryRange: '₹8 - ₹10 LPA',
        description: 'Assist our SOC (Security Operations Center) with threat hunting, incident investigation, vulnerability management, and automated security scanning.',
        requiredSkills: ['Network Security', 'Linux', 'Ethical Hacking', 'SIEM Tools', 'Python'],
        eligibilityCriteria: {
          minCGPA: 6.8,
          allowedDepartments: ['Computer Science and Engineering', 'Information Technology', 'Electronics and Communication'],
          minQualification: 'B.Tech / B.E.',
          experience: 'Fresher'
        },
        vacancies: 12,
        applicationDeadline: futureDate(22),
        status: 'Active'
      }
    ]);

    // 6. Create Higher Education Institutions
    const institutions = await Institution.insertMany([
      {
        name: 'Indian Institute of Technology Bombay (IIT Bombay)',
        location: 'Mumbai, Maharashtra',
        country: 'India',
        website: 'https://www.iitb.ac.in',
        description: 'One of the premier engineering and technological research universities in India, renowned for world-class faculty, cutting-edge labs, and vibrant innovation culture.',
        ranking: 'NIRF Rank 3 in India | QS Top 150 Global',
        logo: 'https://www.iitb.ac.in/sites/default/files/logo.png',
        accreditation: 'Institute of Eminence (IoE)'
      },
      {
        name: 'Indian Institute of Science (IISc Bangalore)',
        location: 'Bengaluru, Karnataka',
        country: 'India',
        website: 'https://iisc.ac.in',
        description: "India's premier university for scientific research and higher education, providing unrivaled postgraduate and doctoral fellowships.",
        ranking: 'NIRF Rank 1 University in India',
        logo: 'https://iisc.ac.in/wp-content/themes/iisc/images/logo.png',
        accreditation: 'Institute of Eminence (IoE)'
      },
      {
        name: 'BITS Pilani',
        location: 'Pilani, Rajasthan & Hyderabad',
        country: 'India',
        website: 'https://www.bits-pilani.ac.in',
        description: 'India’s top private technological institute recognized for flexibility, strong industry tie-ups, Practice School program, and startup ecosystem.',
        ranking: 'NIRF Top 20',
        logo: '',
        accreditation: 'NAAC A++'
      },
      {
        name: 'Stanford University',
        location: 'Stanford, California',
        country: 'United States',
        website: 'https://www.stanford.edu',
        description: 'Located in the heart of Silicon Valley, Stanford is one of the world’s leading research institutions recognized for entrepreneurial prowess and technological breakthroughs.',
        ranking: 'QS World Rank #3',
        logo: 'https://www.stanford.edu/favicon.ico',
        accreditation: 'WASC Senior College and University Commission'
      },
      {
        name: 'Carnegie Mellon University (CMU)',
        location: 'Pittsburgh, Pennsylvania',
        country: 'United States',
        website: 'https://www.cmu.edu',
        description: 'A global leader in Computer Science, Artificial Intelligence, Robotics, and Software Engineering, known for intense technical curricula and industry partnerships.',
        ranking: '#1 Computer Science in US News',
        logo: 'https://www.cmu.edu/favicon.ico',
        accreditation: 'Middle States Commission on Higher Education'
      },
      {
        name: 'National University of Singapore (NUS)',
        location: 'Singapore',
        country: 'Singapore',
        website: 'https://nus.edu.sg',
        description: 'Asia’s top-ranked comprehensive research university, offering globally recognized master’s degrees and stellar post-study employment prospects.',
        ranking: 'QS World Rank #8 | #1 in Asia',
        logo: '',
        accreditation: 'Ministry of Education Singapore'
      }
    ]);

    const instMap = {};
    institutions.forEach(i => {
      instMap[i.name] = i._id;
    });

    // 7. Create Higher Education Courses
    await Course.insertMany([
      {
        institutionId: instMap['Indian Institute of Technology Bombay (IIT Bombay)'],
        courseName: 'M.Tech in Computer Science and Engineering',
        specialization: 'Artificial Intelligence & Machine Learning',
        degreeType: 'M.Tech',
        duration: '2 Years (4 Semesters)',
        eligibility: {
          minCGPA: 7.5,
          qualification: 'B.Tech / B.E. in CSE, IT, or allied branch',
          details: 'Valid GATE score in Computer Science (CS/IT) required. Shortlisted candidates may undergo an interview.'
        },
        fees: 'Approx. ₹1.25 Lakh per year (Hostel included)',
        entranceExam: 'GATE (CS/IT Paper)',
        admissionDeadline: futureDate(45),
        websiteUrl: 'https://www.cse.iitb.ac.in/academics/pg',
        status: 'Open'
      },
      {
        institutionId: instMap['Indian Institute of Science (IISc Bangalore)'],
        courseName: 'M.Tech in Artificial Intelligence',
        specialization: 'Generative AI & Data Systems',
        degreeType: 'M.Tech',
        duration: '2 Years',
        eligibility: {
          minCGPA: 8.0,
          qualification: 'First-class degree in B.Tech / B.E. / M.Sc Mathematics',
          details: 'Direct admission based on GATE Score + Online Written Test in linear algebra, calculus, and programming.'
        },
        fees: 'Approx. ₹95,000 per year + Generous Monthly Fellowship',
        entranceExam: 'GATE (CS/EC/EE/MA)',
        admissionDeadline: futureDate(40),
        websiteUrl: 'https://eecs.iisc.ac.in/mtech-ai/',
        status: 'Open'
      },
      {
        institutionId: instMap['BITS Pilani'],
        courseName: 'M.E. in Software Systems',
        specialization: 'Cloud Infrastructure & Distributed Computing',
        degreeType: 'M.Tech',
        duration: '2 Years (Includes 1 Semester Practice School)',
        eligibility: {
          minCGPA: 7.0,
          qualification: 'Integrated First Degree of BITS in CSE/ECE or equivalent',
          details: 'Admission via BITS HD Online Test or GATE score merit ranking.'
        },
        fees: 'Approx. ₹4.8 Lakhs per year',
        entranceExam: 'BITS HD / GATE',
        admissionDeadline: futureDate(35),
        websiteUrl: 'https://www.bitsadmission.com/hd',
        status: 'Open'
      },
      {
        institutionId: instMap['Stanford University'],
        courseName: 'Master of Science in Computer Science (MS CS)',
        specialization: 'Human-Computer Interaction / AI Track',
        degreeType: 'Master of Science',
        duration: '1.5 - 2 Years',
        eligibility: {
          minCGPA: 8.8,
          qualification: 'Bachelor’s degree with strong quantitative background',
          details: 'GRE scores optional for current cycle, TOEFL/IELTS required for international students, 3 strong LORs, and Statement of Purpose.'
        },
        fees: 'Approx. $58,000 USD / year (Scholarships & TA/RA available)',
        entranceExam: 'GRE (Optional) + TOEFL / IELTS',
        admissionDeadline: futureDate(60),
        websiteUrl: 'https://cs.stanford.edu/admissions/masters',
        status: 'Open'
      },
      {
        institutionId: instMap['Carnegie Mellon University (CMU)'],
        courseName: 'Master of Science in Software Engineering (MS-SE)',
        specialization: 'Scalable Systems & DevOps',
        degreeType: 'Master of Science',
        duration: '16 Months',
        eligibility: {
          minCGPA: 8.2,
          qualification: 'B.S. in Computer Science or related STEM field',
          details: 'Strong programming portfolio, GitHub links, 3 Letters of Recommendation, and Statement of Purpose.'
        },
        fees: 'Approx. $62,000 USD / year',
        entranceExam: 'GRE + TOEFL / IELTS',
        admissionDeadline: futureDate(55),
        websiteUrl: 'https://msit.isri.cmu.edu',
        status: 'Open'
      },
      {
        institutionId: instMap['National University of Singapore (NUS)'],
        courseName: 'Master of Computing in Infocomm Security',
        specialization: 'Cybersecurity, Cryptography & Cloud Governance',
        degreeType: 'Master of Science',
        duration: '1.5 Years',
        eligibility: {
          minCGPA: 7.8,
          qualification: 'Recognized Bachelor’s degree in Computing or engineering',
          details: 'Minimum TOEFL 90 or IELTS 6.5. Good command in software development and networking fundamentals.'
        },
        fees: 'Approx. S$ 48,000 SGD total',
        entranceExam: 'GRE (for non-Singapore grads) + TOEFL',
        admissionDeadline: futureDate(50),
        websiteUrl: 'https://www.comp.nus.edu.sg/programmes/pg/mcomp-is/',
        status: 'Open'
      }
    ]);

    // 8. Create Sample Applications for student1
    await Application.create({
      studentId: student1._id,
      jobId: jobs[0]._id, // Google Associate Software Engineer
      status: 'Shortlisted',
      coverLetter: 'I am excited to apply for the Associate Software Engineer role at Google. My experience building campus-scale cloud systems and winning hackathons aligns with your team culture.',
      notes: 'Passed initial coding assessment. Technical interview scheduled for upcoming week.',
      timeline: [
        {
          status: 'Pending',
          note: 'Application submitted by student.',
          updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          updatedBy: student1._id
        },
        {
          status: 'Under Review',
          note: 'Profile evaluated by University Hiring Team. CGPA criteria satisfied (8.75 >= 8.0).',
          updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
          updatedBy: admin._id
        },
        {
          status: 'Shortlisted',
          note: 'Shortlisted for Round 1 Technical Screening.',
          updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          updatedBy: admin._id
        }
      ]
    });

    await Application.create({
      studentId: student1._id,
      jobId: jobs[1]._id, // Microsoft Cloud & Systems Engineer
      status: 'Under Review',
      coverLetter: 'Passionate about Azure distributed cloud infrastructure and asynchronous programming.',
      notes: 'Resume under review by campus technical panel.',
      timeline: [
        {
          status: 'Pending',
          note: 'Application submitted by student.',
          updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          updatedBy: student1._id
        },
        {
          status: 'Under Review',
          note: 'Screening under progress.',
          updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          updatedBy: admin._id
        }
      ]
    });

    await Application.create({
      studentId: student2._id,
      jobId: jobs[6]._id, // Google GenAI Intern
      status: 'Selected',
      coverLetter: 'Excited to apply my deep learning and PyTorch experience to real-world GenAI products.',
      notes: 'Offer letter extended. Congratulations!',
      timeline: [
        {
          status: 'Pending',
          note: 'Submitted',
          updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          updatedBy: student2._id
        },
        {
          status: 'Shortlisted',
          note: 'Cleared coding round with 100% score.',
          updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          updatedBy: admin._id
        },
        {
          status: 'Selected',
          note: 'Offer released. Stipend: ₹75,000/mo.',
          updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          updatedBy: admin._id
        }
      ]
    });

    // 9. Create Notifications
    await Notification.insertMany([
      {
        userId: student1._id,
        title: 'Interview Shortlist: Google 🚀',
        message: 'Congratulations! Your application for Associate Software Engineer at Google has been Shortlisted. Check email for interview time slots.',
        type: 'success',
        link: '/applications.html',
        isRead: false
      },
      {
        userId: student1._id,
        title: 'Upcoming Deadline Alert ⏰',
        message: 'Application deadline for Amazon SDE-1 closes in 12 days. Don’t miss out on applying.',
        type: 'warning',
        link: '/jobs.html',
        isRead: false
      },
      {
        userId: student1._id,
        title: 'New Higher Ed Opportunities Added 🎓',
        message: 'IIT Bombay & Stanford University master’s admission notices for Fall 2026 are now live in the Higher Education portal.',
        type: 'info',
        link: '/higher-ed.html',
        isRead: true
      }
    ]);

    // 10. Announcements
    await Announcement.insertMany([
      {
        title: 'Campus Recruitment Season 2026 Officially Inaugurated',
        content: 'All final year and pre-final year students are advised to keep their resumes up-to-date and maintain complete profiles. Companies will filter candidates based on verified CGPA and department criteria.',
        targetAudience: 'all',
        priority: 'high',
        postedBy: admin._id
      },
      {
        title: 'Higher Education Guidance Seminar: Preparing for GATE & GRE',
        content: 'Placement & Higher Ed Cell is organizing an interactive session with alumni currently pursuing MS & M.Tech at IIT Bombay, CMU, and Stanford this Saturday at 4 PM in the Main Auditorium.',
        targetAudience: 'students',
        priority: 'medium',
        postedBy: admin._id
      },
      {
        title: 'Deloitte Pre-Placement Talk & Registration Mandatory',
        content: 'Deloitte campus coordinators will hold their virtual pre-placement talk this Thursday. Attendance is required for all applicants.',
        targetAudience: 'students',
        priority: 'urgent',
        postedBy: admin._id
      }
    ]);

    console.log('[Seeder] Data seeded successfully!');
    console.log('[Seeder] ==============================================');
    console.log('[Seeder] Admin Login:   admin@careercompass.com / Admin@123');
    console.log('[Seeder] Student Login: student@careercompass.com / Student@123');
    console.log('[Seeder] ==============================================');

    if (require.main === module) {
      process.exit(0);
    }
  } catch (error) {
    console.error('[Seeder] Seeding error:', error);
    if (require.main === module) {
      process.exit(1);
    }
  }
};

module.exports = seedData;

if (require.main === module) {
  seedData();
}
