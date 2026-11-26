const Company = require('../models/Company');
const Job = require('../models/Job');

// @desc Get all companies
// @route GET /api/companies
exports.getCompanies = async (req, res, next) => {
  try {
    const { search, industry } = req.query;
    const query = {};

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [{ companyName: searchRegex }, { location: searchRegex }, { industry: searchRegex }];
    }

    if (industry && industry !== 'all') {
      query.industry = industry;
    }

    const companies = await Company.find(query).sort({ companyName: 1 });

    // Attach active jobs count for each company
    const compIds = companies.map(c => c._id);
    const jobCounts = await Job.aggregate([
      { $match: { companyId: { $in: compIds }, status: 'Active' } },
      { $group: { _id: '$companyId', count: { $sum: 1 } } }
    ]);

    const countMap = {};
    jobCounts.forEach(j => {
      countMap[j._id.toString()] = j.count;
    });

    const companiesWithCount = companies.map(c => {
      const obj = c.toObject();
      obj.activeJobsCount = countMap[c._id.toString()] || 0;
      return obj;
    });

    res.status(200).json({
      success: true,
      count: companiesWithCount.length,
      companies: companiesWithCount
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get company by ID
// @route GET /api/companies/:id
exports.getCompanyById = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found.'
      });
    }

    const jobs = await Job.find({ companyId: company._id, status: 'Active' });

    res.status(200).json({
      success: true,
      company,
      activeJobs: jobs
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create company (Admin only)
// @route POST /api/companies
exports.createCompany = async (req, res, next) => {
  try {
    const { companyName, description, industry, location, website, contactEmail, logo } = req.body;

    if (!companyName || !location) {
      return res.status(400).json({
        success: false,
        message: 'Company name and location are required.'
      });
    }

    const existing = await Company.findOne({ companyName: companyName.trim() });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'A company with this name already exists.'
      });
    }

    const company = await Company.create({
      companyName: companyName.trim(),
      description: description || '',
      industry: industry || 'Information Technology',
      location: location.trim(),
      website: website || '',
      contactEmail: contactEmail || '',
      logo: logo || ''
    });

    res.status(201).json({
      success: true,
      message: 'Company registered successfully!',
      company
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update company (Admin only)
// @route PUT /api/companies/:id
exports.updateCompany = async (req, res, next) => {
  try {
    const company = await Company.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Company updated successfully!',
      company
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete company (Admin only)
// @route DELETE /api/companies/:id
exports.deleteCompany = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found.'
      });
    }

    // Check if jobs exist for this company
    const jobCount = await Job.countDocuments({ companyId: company._id });
    if (jobCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete company. It still has ${jobCount} associated job listing(s). Delete or reassign jobs first.`
      });
    }

    await Company.findByIdAndDelete(company._id);

    res.status(200).json({
      success: true,
      message: 'Company deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};
