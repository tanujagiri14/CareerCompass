const StudentProfile = require('../models/StudentProfile');
const User = require('../models/User');
const Application = require('../models/Application');

// @desc Get student profile of logged-in user
// @route GET /api/students/profile
exports.getProfile = async (req, res, next) => {
  try {
    let profile = await StudentProfile.findOne({ userId: req.user._id }).populate('userId', 'name email createdAt');

    if (!profile) {
      // Create empty profile if not existing
      profile = await StudentProfile.create({ userId: req.user._id });
      profile = await profile.populate('userId', 'name email createdAt');
    }

    const completionPercentage = profile.getCompletionPercentage();

    res.status(200).json({
      success: true,
      profile,
      completionPercentage
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update student profile
// @route PUT /api/students/profile
exports.updateProfile = async (req, res, next) => {
  try {
    const {
      name,
      rollNumber,
      college,
      department,
      academicYear,
      marksOrCGPA,
      phone,
      bio,
      skills,
      certifications,
      projects,
      resumeUrl
    } = req.body;

    // Optional update of user's name
    if (name) {
      await User.findByIdAndUpdate(req.user._id, { name: name.trim() });
    }

    let profile = await StudentProfile.findOne({ userId: req.user._id });

    if (!profile) {
      profile = new StudentProfile({ userId: req.user._id });
    }

    if (rollNumber !== undefined) profile.rollNumber = rollNumber;
    if (college !== undefined) profile.college = college;
    if (department !== undefined) profile.department = department;
    if (academicYear !== undefined) profile.academicYear = academicYear;
    if (marksOrCGPA !== undefined) {
      const parsedCGPA = parseFloat(marksOrCGPA);
      if (!isNaN(parsedCGPA)) {
        if (parsedCGPA < 0 || parsedCGPA > 10) {
          return res.status(400).json({
            success: false,
            message: 'CGPA / Marks must be between 0.0 and 10.0'
          });
        }
        profile.marksOrCGPA = parsedCGPA;
      } else {
        profile.marksOrCGPA = null;
      }
    }
    if (phone !== undefined) profile.phone = phone;
    if (bio !== undefined) profile.bio = bio;
    if (skills !== undefined) {
      // Normalize skills if string or array
      profile.skills = Array.isArray(skills)
        ? skills.map(s => s.trim()).filter(Boolean)
        : typeof skills === 'string'
          ? skills.split(',').map(s => s.trim()).filter(Boolean)
          : [];
    }
    if (certifications !== undefined && Array.isArray(certifications)) {
      profile.certifications = certifications;
    }
    if (projects !== undefined && Array.isArray(projects)) {
      profile.projects = projects;
    }
    if (resumeUrl !== undefined) {
      profile.resumeUrl = resumeUrl;
    }

    profile.updatedAt = Date.now();
    await profile.save();

    const populatedProfile = await StudentProfile.findById(profile._id).populate('userId', 'name email');
    const completionPercentage = profile.getCompletionPercentage();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully!',
      profile: populatedProfile,
      completionPercentage
    });
  } catch (error) {
    next(error);
  }
};

// @desc Upload resume file
// @route POST /api/students/resume
exports.uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid resume file (.pdf, .doc, or .docx)'
      });
    }

    let resumePath = req.file.path;
    if (!resumePath || (!resumePath.startsWith('http://') && !resumePath.startsWith('https://'))) {
      resumePath = `/uploads/resumes/${req.file.filename}`;
    }

    const profile = await StudentProfile.findOneAndUpdate(
      { userId: req.user._id },
      { resumeUrl: resumePath, updatedAt: Date.now() },
      { new: true, upsert: true }
    );

    res.status(200).json({
      success: true,
      message: 'Resume uploaded successfully!',
      resumeUrl: resumePath,
      completionPercentage: profile.getCompletionPercentage()
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get student profile by ID (Admin only)
// @route GET /api/students/:id
exports.getStudentById = async (req, res, next) => {
  try {
    const studentUser = await User.findById(req.params.id).select('-passwordHash');
    if (!studentUser) {
      return res.status(404).json({
        success: false,
        message: 'Student account not found.'
      });
    }

    const profile = await StudentProfile.findOne({ userId: studentUser._id });
    const applications = await Application.find({ studentId: studentUser._id })
      .populate('jobId', 'title companyId location salaryRange')
      .populate({
        path: 'jobId',
        populate: { path: 'companyId', select: 'companyName logo' }
      })
      .sort({ appliedAt: -1 });

    res.status(200).json({
      success: true,
      student: studentUser,
      profile: profile || {},
      applications
    });
  } catch (error) {
    next(error);
  }
};
