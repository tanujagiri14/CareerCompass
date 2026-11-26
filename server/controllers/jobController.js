const Job = require('../models/Job');
const Company = require('../models/Company');
const Application = require('../models/Application');
const StudentProfile = require('../models/StudentProfile');

// @desc Get all jobs with search and filters
// @route GET /api/jobs
exports.getJobs = async (req, res, next) => {
  try {
    const {
      search,
      location,
      employmentType,
      skill,
      minCGPA,
      companyId,
      status,
      page = 1,
      limit = 12,
      sortBy = 'newest'
    } = req.query;

    const query = {};

    // For non-admin or public users, only show Active jobs by default unless specified
    if (status) {
      query.status = status;
    } else {
      query.status = 'Active';
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { location: searchRegex },
        { requiredSkills: { $in: [searchRegex] } }
      ];
    }

    if (location) {
      query.location = new RegExp(location, 'i');
    }

    if (employmentType && employmentType !== 'all') {
      query.employmentType = employmentType;
    }

    if (skill) {
      query.requiredSkills = new RegExp(skill, 'i');
    }

    if (companyId) {
      query.companyId = companyId;
    }

    if (minCGPA) {
      query['eligibilityCriteria.minCGPA'] = { $lte: parseFloat(minCGPA) };
    }

    // Sorting
    let sort = { createdAt: -1 };
    if (sortBy === 'deadline') {
      sort = { applicationDeadline: 1 };
    } else if (sortBy === 'title') {
      sort = { title: 1 };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Job.countDocuments(query);

    const jobs = await Job.find(query)
      .populate('companyId', 'companyName logo location website industry')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    // If user is authenticated as student, attach their application status for these jobs
    let userApplications = [];
    if (req.user && req.user.role === 'student') {
      const jobIds = jobs.map(j => j._id);
      userApplications = await Application.find({
        studentId: req.user._id,
        jobId: { $in: jobIds }
      }).select('jobId status appliedAt');
    }

    const appMap = {};
    userApplications.forEach(app => {
      appMap[app.jobId.toString()] = {
        hasApplied: true,
        status: app.status,
        appliedAt: app.appliedAt
      };
    });

    const jobsWithStatus = jobs.map(j => {
      const jObj = j.toObject();
      jObj.userApplication = appMap[j._id.toString()] || { hasApplied: false };
      return jObj;
    });

    res.status(200).json({
      success: true,
      count: jobsWithStatus.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      jobs: jobsWithStatus
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get single job by ID
// @route GET /api/jobs/:id
exports.getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate('companyId');

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job listing not found.'
      });
    }

    const jobObj = job.toObject();

    // Check if current user has already applied
    if (req.user && req.user.role === 'student') {
      const application = await Application.findOne({
        studentId: req.user._id,
        jobId: job._id
      });
      jobObj.userApplication = application
        ? { hasApplied: true, status: application.status, appliedAt: application.appliedAt }
        : { hasApplied: false };

      // Check student eligibility guidance
      const profile = await StudentProfile.findOne({ userId: req.user._id });
      if (profile) {
        const studentCGPA = profile.marksOrCGPA || 0;
        const minCGPA = job.eligibilityCriteria?.minCGPA || 0;
        const meetsCGPA = studentCGPA >= minCGPA;
        
        let meetsDept = true;
        if (job.eligibilityCriteria?.allowedDepartments?.length > 0 && profile.department) {
          meetsDept = job.eligibilityCriteria.allowedDepartments.some(
            d => d.toLowerCase() === profile.department.toLowerCase()
          );
        }

        jobObj.studentEligibilityCheck = {
          studentCGPA,
          minCGPA,
          meetsCGPA,
          studentDepartment: profile.department || 'Not specified',
          meetsDept,
          isEligible: meetsCGPA && meetsDept
        };
      }
    }

    // Also get total applicant count for this job
    const applicantCount = await Application.countDocuments({ jobId: job._id });
    jobObj.applicantCount = applicantCount;

    res.status(200).json({
      success: true,
      job: jobObj
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create a new job listing (Admin only)
// @route POST /api/jobs
exports.createJob = async (req, res, next) => {
  try {
    const {
      title,
      companyId,
      location,
      employmentType,
      salaryRange,
      description,
      requiredSkills,
      minCGPA,
      allowedDepartments,
      minQualification,
      experience,
      vacancies,
      applicationDeadline,
      status
    } = req.body;

    if (!title || !companyId || !location || !description || !applicationDeadline) {
      return res.status(400).json({
        success: false,
        message: 'Title, company, location, description, and application deadline are required.'
      });
    }

    // Verify company exists
    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Associated company does not exist.'
      });
    }

    const skillsArray = Array.isArray(requiredSkills)
      ? requiredSkills.map(s => s.trim()).filter(Boolean)
      : typeof requiredSkills === 'string'
        ? requiredSkills.split(',').map(s => s.trim()).filter(Boolean)
        : [];

    const deptsArray = Array.isArray(allowedDepartments)
      ? allowedDepartments.map(d => d.trim()).filter(Boolean)
      : typeof allowedDepartments === 'string'
        ? allowedDepartments.split(',').map(d => d.trim()).filter(Boolean)
        : [];

    const job = await Job.create({
      title,
      companyId,
      location,
      employmentType: employmentType || 'Full-time',
      salaryRange: salaryRange || 'Best in Industry',
      description,
      requiredSkills: skillsArray,
      eligibilityCriteria: {
        minCGPA: minCGPA ? parseFloat(minCGPA) : 0,
        allowedDepartments: deptsArray,
        minQualification: minQualification || 'B.Tech / B.E. / MCA / M.Tech',
        experience: experience || 'Fresher (0 - 1 years)'
      },
      vacancies: vacancies ? parseInt(vacancies) : 1,
      applicationDeadline: new Date(applicationDeadline),
      status: status || 'Active'
    });

    const populatedJob = await Job.findById(job._id).populate('companyId');

    res.status(201).json({
      success: true,
      message: 'Job listing posted successfully!',
      job: populatedJob
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update job listing (Admin only)
// @route PUT /api/jobs/:id
exports.updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job listing not found.'
      });
    }

    const {
      title,
      companyId,
      location,
      employmentType,
      salaryRange,
      description,
      requiredSkills,
      minCGPA,
      allowedDepartments,
      minQualification,
      experience,
      vacancies,
      applicationDeadline,
      status
    } = req.body;

    if (title !== undefined) job.title = title;
    if (companyId !== undefined) job.companyId = companyId;
    if (location !== undefined) job.location = location;
    if (employmentType !== undefined) job.employmentType = employmentType;
    if (salaryRange !== undefined) job.salaryRange = salaryRange;
    if (description !== undefined) job.description = description;
    if (vacancies !== undefined) job.vacancies = parseInt(vacancies);
    if (status !== undefined) job.status = status;
    if (applicationDeadline !== undefined) job.applicationDeadline = new Date(applicationDeadline);

    if (requiredSkills !== undefined) {
      job.requiredSkills = Array.isArray(requiredSkills)
        ? requiredSkills.map(s => s.trim()).filter(Boolean)
        : typeof requiredSkills === 'string'
          ? requiredSkills.split(',').map(s => s.trim()).filter(Boolean)
          : [];
    }

    if (minCGPA !== undefined || allowedDepartments !== undefined || minQualification !== undefined || experience !== undefined) {
      if (!job.eligibilityCriteria) job.eligibilityCriteria = {};
      if (minCGPA !== undefined) job.eligibilityCriteria.minCGPA = parseFloat(minCGPA);
      if (minQualification !== undefined) job.eligibilityCriteria.minQualification = minQualification;
      if (experience !== undefined) job.eligibilityCriteria.experience = experience;
      if (allowedDepartments !== undefined) {
        job.eligibilityCriteria.allowedDepartments = Array.isArray(allowedDepartments)
          ? allowedDepartments.map(d => d.trim()).filter(Boolean)
          : typeof allowedDepartments === 'string'
            ? allowedDepartments.split(',').map(d => d.trim()).filter(Boolean)
            : [];
      }
    }

    await job.save();
    const updatedJob = await Job.findById(job._id).populate('companyId');

    res.status(200).json({
      success: true,
      message: 'Job updated successfully!',
      job: updatedJob
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete job listing (Admin only)
// @route DELETE /api/jobs/:id
exports.deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job listing not found.'
      });
    }

    // Delete associated applications
    await Application.deleteMany({ jobId: job._id });
    await Job.findByIdAndDelete(job._id);

    res.status(200).json({
      success: true,
      message: 'Job and associated applications deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};
