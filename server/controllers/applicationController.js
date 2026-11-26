const Application = require('../models/Application');
const Job = require('../models/Job');
const StudentProfile = require('../models/StudentProfile');
const Notification = require('../models/Notification');

// @desc Student applies for a job
// @route POST /api/applications
exports.applyForJob = async (req, res, next) => {
  try {
    const { jobId, coverLetter } = req.body;

    if (!jobId) {
      return res.status(400).json({
        success: false,
        message: 'Job ID is required to submit an application.'
      });
    }

    // 1. Verify student profile
    const profile = await StudentProfile.findOne({ userId: req.user._id });
    if (!profile || !profile.rollNumber || !profile.department) {
      return res.status(400).json({
        success: false,
        message: 'Please complete your student profile (Roll Number and Department are required) before applying.',
        requiresProfileCompletion: true
      });
    }

    // 2. Verify job status and deadline
    const job = await Job.findById(jobId).populate('companyId', 'companyName');
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job listing not found.'
      });
    }

    if (job.status !== 'Active') {
      return res.status(400).json({
        success: false,
        message: `This job is currently ${job.status.toLowerCase()} and not accepting applications.`
      });
    }

    const now = new Date();
    if (job.applicationDeadline && new Date(job.applicationDeadline) < now) {
      return res.status(400).json({
        success: false,
        message: 'The application deadline for this position has passed.'
      });
    }

    // 3. Prevent duplicate applications
    const existingApplication = await Application.findOne({
      studentId: req.user._id,
      jobId
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted an application for this position.',
        currentStatus: existingApplication.status
      });
    }

    // 4. Create application
    const application = await Application.create({
      studentId: req.user._id,
      jobId,
      coverLetter: coverLetter || '',
      resumeSnapshotUrl: profile.resumeUrl || '',
      status: 'Pending',
      timeline: [{
        status: 'Pending',
        note: 'Application submitted successfully by student.',
        updatedAt: new Date(),
        updatedBy: req.user._id
      }]
    });

    // 5. Send notification to student
    await Notification.create({
      userId: req.user._id,
      title: 'Application Submitted ✅',
      message: `Your application for "${job.title}" at ${job.companyId?.companyName || 'the company'} was received. Track its status in My Applications.`,
      type: 'success',
      link: '/applications.html'
    });

    const populatedApp = await Application.findById(application._id)
      .populate('jobId')
      .populate({
        path: 'jobId',
        populate: { path: 'companyId' }
      });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully! Your application is now Under Review.',
      application: populatedApp
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get student's submitted applications
// @route GET /api/applications/my
exports.getMyApplications = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { studentId: req.user._id };

    if (status && status !== 'all') {
      query.status = status;
    }

    const applications = await Application.find(query)
      .populate({
        path: 'jobId',
        populate: { path: 'companyId', select: 'companyName logo location website industry' }
      })
      .sort({ appliedAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get all applications (Admin only)
// @route GET /api/applications
exports.getAllApplications = async (req, res, next) => {
  try {
    const { jobId, status, studentId, search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (jobId) query.jobId = jobId;
    if (status && status !== 'all') query.status = status;
    if (studentId) query.studentId = studentId;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    let applications = await Application.find(query)
      .populate('studentId', 'name email')
      .populate({
        path: 'jobId',
        select: 'title location salaryRange companyId applicationDeadline status',
        populate: { path: 'companyId', select: 'companyName logo' }
      })
      .sort({ appliedAt: -1 });

    // Also get student profile for each application
    const studentUserIds = applications.map(a => a.studentId?._id).filter(Boolean);
    const profiles = await StudentProfile.find({ userId: { $in: studentUserIds } });
    const profileMap = {};
    profiles.forEach(p => {
      profileMap[p.userId.toString()] = p;
    });

    let results = applications.map(app => {
      const appObj = app.toObject();
      if (app.studentId && profileMap[app.studentId._id.toString()]) {
        appObj.studentProfile = profileMap[app.studentId._id.toString()];
      }
      return appObj;
    });

    if (search) {
      const searchLower = search.toLowerCase();
      results = results.filter(app => {
        const studentName = app.studentId?.name?.toLowerCase() || '';
        const studentEmail = app.studentId?.email?.toLowerCase() || '';
        const jobTitle = app.jobId?.title?.toLowerCase() || '';
        const company = app.jobId?.companyId?.companyName?.toLowerCase() || '';
        const rollNo = app.studentProfile?.rollNumber?.toLowerCase() || '';
        return (
          studentName.includes(searchLower) ||
          studentEmail.includes(searchLower) ||
          jobTitle.includes(searchLower) ||
          company.includes(searchLower) ||
          rollNo.includes(searchLower)
        );
      });
    }

    const total = results.length;
    const paginatedResults = results.slice(skip, skip + parseInt(limit));

    res.status(200).json({
      success: true,
      count: paginatedResults.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      applications: paginatedResults
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get single application details
// @route GET /api/applications/:id
exports.getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('studentId', 'name email')
      .populate({
        path: 'jobId',
        populate: { path: 'companyId' }
      });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.'
      });
    }

    // Authorization check: only admin or the applying student can view
    if (req.user.role !== 'admin' && application.studentId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You cannot view applications submitted by other students.'
      });
    }

    const studentProfile = await StudentProfile.findOne({ userId: application.studentId._id });

    res.status(200).json({
      success: true,
      application,
      studentProfile
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update application status (Admin only)
// @route PATCH /api/applications/:id/status
exports.updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const validStatuses = ['Pending', 'Under Review', 'Shortlisted', 'Rejected', 'Selected'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: [${validStatuses.join(', ')}]`
      });
    }

    const application = await Application.findById(req.params.id)
      .populate('jobId', 'title companyId')
      .populate({
        path: 'jobId',
        populate: { path: 'companyId', select: 'companyName' }
      });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.'
      });
    }

    application.status = status;
    if (note) application.notes = note;
    application.updatedAt = Date.now();

    application.timeline.push({
      status,
      note: note || `Application status changed to ${status}`,
      updatedAt: new Date(),
      updatedBy: req.user._id
    });

    await application.save();

    // Send notification to the student about their status change
    const jobTitle = application.jobId?.title || 'Job Position';
    const companyName = application.jobId?.companyId?.companyName || 'Company';

    let notifType = 'status_change';
    if (status === 'Shortlisted' || status === 'Selected') notifType = 'success';
    else if (status === 'Rejected') notifType = 'warning';

    await Notification.create({
      userId: application.studentId,
      title: `Application Status Updated: ${status}`,
      message: `Your application for "${jobTitle}" at ${companyName} has been updated to "${status}".${note ? ' Note: ' + note : ''}`,
      type: notifType,
      link: '/applications.html'
    });

    res.status(200).json({
      success: true,
      message: `Application status updated to ${status} successfully!`,
      application
    });
  } catch (error) {
    next(error);
  }
};
