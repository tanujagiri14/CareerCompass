const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const Job = require('../models/Job');
const Company = require('../models/Company');
const Application = require('../models/Application');
const Course = require('../models/Course');
const Institution = require('../models/Institution');

// @desc Get admin dashboard summary statistics
// @route GET /api/admin/dashboard
exports.getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalStudents,
      totalActiveJobs,
      totalCompanies,
      totalApplications,
      shortlistedCount,
      selectedCount,
      totalCourses,
      totalInstitutions,
      recentApplications
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Job.countDocuments({ status: 'Active' }),
      Company.countDocuments(),
      Application.countDocuments(),
      Application.countDocuments({ status: 'Shortlisted' }),
      Application.countDocuments({ status: 'Selected' }),
      Course.countDocuments(),
      Institution.countDocuments(),
      Application.find()
        .populate('studentId', 'name email')
        .populate({
          path: 'jobId',
          select: 'title companyId location',
          populate: { path: 'companyId', select: 'companyName' }
        })
        .sort({ appliedAt: -1 })
        .limit(6)
    ]);

    // Status distribution
    const statusCounts = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const statusMap = {
      Pending: 0,
      'Under Review': 0,
      Shortlisted: 0,
      Rejected: 0,
      Selected: 0
    };
    statusCounts.forEach(item => {
      if (item._id) statusMap[item._id] = item.count;
    });

    // Department distribution of students
    const deptDistribution = await StudentProfile.aggregate([
      { $match: { department: { $ne: '' } } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        totalActiveJobs,
        totalCompanies,
        totalApplications,
        shortlistedCount,
        selectedCount,
        totalCourses,
        totalInstitutions
      },
      statusDistribution: statusMap,
      deptDistribution,
      recentApplications
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get all students with profiles
// @route GET /api/admin/students
exports.getStudents = async (req, res, next) => {
  try {
    const { search, department, page = 1, limit = 15 } = req.query;

    const userQuery = { role: 'student' };
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      userQuery.$or = [{ name: searchRegex }, { email: searchRegex }];
    }

    const students = await User.find(userQuery).select('-passwordHash').sort({ createdAt: -1 });
    const studentIds = students.map(s => s._id);

    const profileQuery = { userId: { $in: studentIds } };
    if (department && department !== 'all') {
      profileQuery.department = department;
    }

    const profiles = await StudentProfile.find(profileQuery);
    const profileMap = {};
    profiles.forEach(p => {
      profileMap[p.userId.toString()] = p;
    });

    // Application counts per student
    const appCounts = await Application.aggregate([
      { $match: { studentId: { $in: studentIds } } },
      { $group: { _id: '$studentId', total: { $sum: 1 }, selected: { $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] } } } }
    ]);
    const appMap = {};
    appCounts.forEach(a => {
      appMap[a._id.toString()] = a;
    });

    let combined = students.map(st => {
      const p = profileMap[st._id.toString()] || null;
      const app = appMap[st._id.toString()] || { total: 0, selected: 0 };
      return {
        _id: st._id,
        name: st.name,
        email: st.email,
        isActive: st.isActive,
        createdAt: st.createdAt,
        profile: p,
        totalApplications: app.total,
        selectedCount: app.selected
      };
    });

    if (department && department !== 'all') {
      combined = combined.filter(st => st.profile && st.profile.department === department);
    }

    const total = combined.length;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const paginated = combined.slice(skip, skip + parseInt(limit));

    res.status(200).json({
      success: true,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      students: paginated
    });
  } catch (error) {
    next(error);
  }
};

// @desc Toggle student active status
// @route PATCH /api/admin/students/:id/status
exports.toggleStudentStatus = async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student account not found.'
      });
    }

    student.isActive = !student.isActive;
    await student.save();

    res.status(200).json({
      success: true,
      message: `Student account ${student.isActive ? 'activated' : 'deactivated'} successfully.`,
      isActive: student.isActive
    });
  } catch (error) {
    next(error);
  }
};

// @desc Generate Placement and Application Reports
// @route GET /api/admin/reports
exports.getReports = async (req, res, next) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalApplications = await Application.countDocuments();
    const placedStudentsAgg = await Application.aggregate([
      { $match: { status: 'Selected' } },
      { $group: { _id: '$studentId' } }
    ]);
    const totalPlaced = placedStudentsAgg.length;
    const placementRate = totalStudents > 0 ? Math.round((totalPlaced / totalStudents) * 100) : 0;

    // Applications by Status
    const statusCounts = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Top Recruiting Companies
    const topCompanies = await Application.aggregate([
      {
        $lookup: {
          from: 'jobs',
          localField: 'jobId',
          foreignField: '_id',
          as: 'job'
        }
      },
      { $unwind: '$job' },
      {
        $lookup: {
          from: 'companies',
          localField: 'job.companyId',
          foreignField: '_id',
          as: 'company'
        }
      },
      { $unwind: '$company' },
      {
        $group: {
          _id: '$company.companyName',
          applicationCount: { $sum: 1 },
          selectedCount: { $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] } }
        }
      },
      { $sort: { applicationCount: -1 } },
      { $limit: 8 }
    ]);

    // Department-wise applications and selections
    const deptProfiles = await StudentProfile.find({ department: { $ne: '' } }).select('userId department');
    const userToDept = {};
    deptProfiles.forEach(p => {
      userToDept[p.userId.toString()] = p.department;
    });

    const allApps = await Application.find().select('studentId status');
    const deptStats = {};

    allApps.forEach(app => {
      const dept = userToDept[app.studentId.toString()] || 'Other Departments';
      if (!deptStats[dept]) {
        deptStats[dept] = { department: dept, totalApplications: 0, shortlisted: 0, selected: 0 };
      }
      deptStats[dept].totalApplications += 1;
      if (app.status === 'Shortlisted') deptStats[dept].shortlisted += 1;
      if (app.status === 'Selected') deptStats[dept].selected += 1;
    });

    const departmentReport = Object.values(deptStats).sort((a, b) => b.totalApplications - a.totalApplications);

    res.status(200).json({
      success: true,
      summary: {
        totalStudents,
        totalApplications,
        totalPlaced,
        placementRate
      },
      statusBreakdown: statusCounts,
      topCompanies,
      departmentReport
    });
  } catch (error) {
    next(error);
  }
};
