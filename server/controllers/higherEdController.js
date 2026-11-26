const Institution = require('../models/Institution');
const Course = require('../models/Course');

// === INSTITUTION CONTROLLERS ===

// @desc Get all institutions
// @route GET /api/institutions
exports.getInstitutions = async (req, res, next) => {
  try {
    const { search, country } = req.query;
    const query = {};

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [{ name: searchRegex }, { location: searchRegex }, { description: searchRegex }];
    }

    if (country) {
      query.country = new RegExp(country, 'i');
    }

    const institutions = await Institution.find(query).sort({ name: 1 });
    res.status(200).json({
      success: true,
      count: institutions.length,
      institutions
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create institution (Admin only)
// @route POST /api/institutions
exports.createInstitution = async (req, res, next) => {
  try {
    const { name, location, country, website, description, ranking, logo, accreditation } = req.body;

    if (!name || !location) {
      return res.status(400).json({
        success: false,
        message: 'Institution name and location are required.'
      });
    }

    const institution = await Institution.create({
      name,
      location,
      country: country || 'India',
      website: website || '',
      description: description || '',
      ranking: ranking || 'Top Rated',
      logo: logo || '',
      accreditation: accreditation || ''
    });

    res.status(201).json({
      success: true,
      message: 'Institution added successfully!',
      institution
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update institution (Admin only)
// @route PUT /api/institutions/:id
exports.updateInstitution = async (req, res, next) => {
  try {
    const institution = await Institution.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!institution) {
      return res.status(404).json({
        success: false,
        message: 'Institution not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Institution updated successfully!',
      institution
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete institution (Admin only)
// @route DELETE /api/institutions/:id
exports.deleteInstitution = async (req, res, next) => {
  try {
    const institution = await Institution.findById(req.params.id);
    if (!institution) {
      return res.status(404).json({
        success: false,
        message: 'Institution not found.'
      });
    }

    // Delete associated courses
    await Course.deleteMany({ institutionId: institution._id });
    await Institution.findByIdAndDelete(institution._id);

    res.status(200).json({
      success: true,
      message: 'Institution and associated courses deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// === COURSE CONTROLLERS ===

// @desc Get all courses with search and filters
// @route GET /api/courses
exports.getCourses = async (req, res, next) => {
  try {
    const {
      search,
      institutionId,
      specialization,
      degreeType,
      entranceExam,
      location,
      page = 1,
      limit = 12
    } = req.query;

    const query = {};

    if (institutionId) {
      query.institutionId = institutionId;
    }

    if (degreeType && degreeType !== 'all') {
      query.degreeType = degreeType;
    }

    if (specialization) {
      query.specialization = new RegExp(specialization, 'i');
    }

    if (entranceExam) {
      query.entranceExam = new RegExp(entranceExam, 'i');
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { courseName: searchRegex },
        { specialization: searchRegex },
        { entranceExam: searchRegex },
        { 'eligibility.qualification': searchRegex }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    let courses = await Course.find(query)
      .populate('institutionId')
      .sort({ createdAt: -1 });

    // Filter by location if specified (through populated institutionId)
    if (location) {
      const locRegex = new RegExp(location, 'i');
      courses = courses.filter(c => c.institutionId && locRegex.test(c.institutionId.location));
    }

    const total = courses.length;
    const paginatedCourses = courses.slice(skip, skip + parseInt(limit));

    res.status(200).json({
      success: true,
      count: paginatedCourses.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      courses: paginatedCourses
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get single course by ID
// @route GET /api/courses/:id
exports.getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).populate('institutionId');

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.'
      });
    }

    res.status(200).json({
      success: true,
      course
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create course (Admin only)
// @route POST /api/courses
exports.createCourse = async (req, res, next) => {
  try {
    const {
      institutionId,
      courseName,
      specialization,
      degreeType,
      duration,
      minCGPA,
      qualification,
      details,
      fees,
      entranceExam,
      admissionDeadline,
      websiteUrl,
      status
    } = req.body;

    if (!institutionId || !courseName) {
      return res.status(400).json({
        success: false,
        message: 'Institution and course name are required fields.'
      });
    }

    const course = await Course.create({
      institutionId,
      courseName,
      specialization: specialization || 'General',
      degreeType: degreeType || 'Master of Science',
      duration: duration || '2 Years',
      eligibility: {
        minCGPA: minCGPA ? parseFloat(minCGPA) : 6.0,
        qualification: qualification || 'B.Tech / B.E. / Equivalent',
        details: details || ''
      },
      fees: fees || 'Competitive',
      entranceExam: entranceExam || 'GATE / Direct',
      admissionDeadline: admissionDeadline ? new Date(admissionDeadline) : null,
      websiteUrl: websiteUrl || '',
      status: status || 'Open'
    });

    const populatedCourse = await Course.findById(course._id).populate('institutionId');

    res.status(201).json({
      success: true,
      message: 'Higher education course created successfully!',
      course: populatedCourse
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update course (Admin only)
// @route PUT /api/courses/:id
exports.updateCourse = async (req, res, next) => {
  try {
    const {
      institutionId,
      courseName,
      specialization,
      degreeType,
      duration,
      minCGPA,
      qualification,
      details,
      fees,
      entranceExam,
      admissionDeadline,
      websiteUrl,
      status
    } = req.body;

    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.'
      });
    }

    if (institutionId) course.institutionId = institutionId;
    if (courseName) course.courseName = courseName;
    if (specialization !== undefined) course.specialization = specialization;
    if (degreeType) course.degreeType = degreeType;
    if (duration) course.duration = duration;
    if (fees) course.fees = fees;
    if (entranceExam) course.entranceExam = entranceExam;
    if (admissionDeadline !== undefined) course.admissionDeadline = admissionDeadline ? new Date(admissionDeadline) : null;
    if (websiteUrl !== undefined) course.websiteUrl = websiteUrl;
    if (status) course.status = status;

    if (minCGPA !== undefined || qualification !== undefined || details !== undefined) {
      if (!course.eligibility) course.eligibility = {};
      if (minCGPA !== undefined) course.eligibility.minCGPA = parseFloat(minCGPA);
      if (qualification !== undefined) course.eligibility.qualification = qualification;
      if (details !== undefined) course.eligibility.details = details;
    }

    await course.save();
    const updated = await Course.findById(course._id).populate('institutionId');

    res.status(200).json({
      success: true,
      message: 'Course updated successfully!',
      course: updated
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete course (Admin only)
// @route DELETE /api/courses/:id
exports.deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Course deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};
