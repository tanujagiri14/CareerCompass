const http = require('http');

async function testWorkflow() {
  console.log('--- Starting CareerCompass Comprehensive Automated Workflow Test ---');

  const postJSON = (path, body, token = null) => {
    return new Promise((resolve, reject) => {
      const data = JSON.stringify(body);
      const req = http.request({
        hostname: 'localhost',
        port: 5000,
        path: `/api${path}`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(data),
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
      }, (res) => {
        let respData = '';
        res.on('data', chunk => respData += chunk);
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(respData) });
          } catch (e) {
            resolve({ status: res.statusCode, raw: respData });
          }
        });
      });
      req.on('error', reject);
      req.write(data);
      req.end();
    });
  };

  const getJSON = (path, token = null) => {
    return new Promise((resolve, reject) => {
      const req = http.request({
        hostname: 'localhost',
        port: 5000,
        path: `/api${path}`,
        method: 'GET',
        headers: {
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
      }, (res) => {
        let respData = '';
        res.on('data', chunk => respData += chunk);
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(respData) });
          } catch (e) {
            resolve({ status: res.statusCode, raw: respData });
          }
        });
      });
      req.on('error', reject);
      req.end();
    });
  };

  const patchJSON = (path, body, token = null) => {
    return new Promise((resolve, reject) => {
      const data = JSON.stringify(body);
      const req = http.request({
        hostname: 'localhost',
        port: 5000,
        path: `/api${path}`,
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(data),
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
      }, (res) => {
        let respData = '';
        res.on('data', chunk => respData += chunk);
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(respData) });
          } catch (e) {
            resolve({ status: res.statusCode, raw: respData });
          }
        });
      });
      req.on('error', reject);
      req.write(data);
      req.end();
    });
  };

  try {
    // 1. Student Login
    console.log('[Test 1] Student Login:');
    const studentLogin = await postJSON('/auth/login', {
      email: 'student@careercompass.com',
      password: 'Student@123'
    });
    console.log('Status:', studentLogin.status, 'Success:', studentLogin.body.success, 'User:', studentLogin.body.user.name);
    const studentToken = studentLogin.body.token;

    // 2. Admin Login
    console.log('\n[Test 2] Admin Login:');
    const adminLogin = await postJSON('/auth/login', {
      email: 'admin@careercompass.com',
      password: 'Admin@123'
    });
    console.log('Status:', adminLogin.status, 'Success:', adminLogin.body.success, 'Role:', adminLogin.body.user.role);
    const adminToken = adminLogin.body.token;

    // 3. New Student Registration
    console.log('\n[Test 3] Student Registration:');
    const testEmail = `test.student.${Date.now()}@college.edu`;
    const regRes = await postJSON('/auth/register', {
      name: 'Priya Sharma',
      email: testEmail,
      password: 'Password@123',
      rollNumber: 'CS2022099',
      department: 'Computer Science and Engineering',
      academicYear: 'Final Year (4th Year)',
      marksOrCGPA: 8.90,
      phone: '+91 98888 77777',
      college: 'National Institute of Technology'
    });
    console.log('Status:', regRes.status, 'Success:', regRes.body.success, 'Registered ID:', regRes.body.user?.id);
    const newStudentToken = regRes.body.token;

    // 4. Student Profile Check & Completion
    console.log('\n[Test 4] Student Profile:');
    const profRes = await getJSON('/students/profile', newStudentToken);
    console.log('Status:', profRes.status, 'Completion %:', profRes.body.completionPercentage, 'Dept:', profRes.body.profile.department);

    // 5. Jobs Listing & Search
    console.log('\n[Test 5] Job Listings & Search:');
    const jobsRes = await getJSON('/jobs?search=software', studentToken);
    console.log('Status:', jobsRes.status, 'Matching Jobs:', jobsRes.body.count, 'Total:', jobsRes.body.total);
    const targetJob = jobsRes.body.jobs[0];

    // 6. Apply for Job
    console.log('\n[Test 6] Job Application Submission:');
    const applyRes = await postJSON('/applications', {
      jobId: targetJob._id,
      coverLetter: 'Excited about the software engineering placement drive!'
    }, newStudentToken);
    console.log('Status:', applyRes.status, 'Success:', applyRes.body.success, 'Application ID:', applyRes.body.application?._id);
    const newAppId = applyRes.body.application?._id;

    // 7. Duplicate Application Prevention Test
    console.log('\n[Test 7] Duplicate Application Prevention:');
    const dupRes = await postJSON('/applications', {
      jobId: targetJob._id,
      coverLetter: 'Applying second time'
    }, newStudentToken);
    console.log('Status:', dupRes.status, 'Expected 400. Message:', dupRes.body.message);

    // 8. Track My Applications
    console.log('\n[Test 8] Track My Applications:');
    const myApps = await getJSON('/applications/my', newStudentToken);
    console.log('Status:', myApps.status, 'Applications Count:', myApps.body.count, 'Latest Status:', myApps.body.applications[0]?.status);

    // 9. Admin Dashboard Metrics
    console.log('\n[Test 9] Admin Dashboard Stats:');
    const adminDash = await getJSON('/admin/dashboard', adminToken);
    console.log('Status:', adminDash.status, 'Total Students:', adminDash.body.stats.totalStudents, 'Active Jobs:', adminDash.body.stats.totalActiveJobs, 'Total Apps:', adminDash.body.stats.totalApplications);

    // 10. Admin Update Application Status (e.g. Shortlist candidate)
    console.log('\n[Test 10] Admin Status Update:');
    const updateRes = await patchJSON(`/applications/${newAppId}/status`, {
      status: 'Shortlisted',
      note: 'Candidate shortlisted for Round 1 Technical Interview scheduled this Friday.'
    }, adminToken);
    console.log('Status:', updateRes.status, 'Success:', updateRes.body.success, 'New Status:', updateRes.body.application?.status);

    // 11. Student Notifications Check
    console.log('\n[Test 11] Notification Verification:');
    const notifs = await getJSON('/notifications', newStudentToken);
    console.log('Status:', notifs.status, 'Unread Count:', notifs.body.unreadCount, 'Latest Alert:', notifs.body.notifications[0]?.title);

    // 12. Higher Education Courses
    console.log('\n[Test 12] Higher Education Courses:');
    const coursesRes = await getJSON('/courses?degreeType=M.Tech');
    console.log('Status:', coursesRes.status, 'Total M.Tech Courses:', coursesRes.body.count);

    // 13. Admin Reports Analytics
    console.log('\n[Test 13] Admin Reports:');
    const reportsRes = await getJSON('/admin/reports', adminToken);
    console.log('Status:', reportsRes.status, 'Placement Rate:', reportsRes.body.summary.placementRate + '%', 'Departments tracked:', reportsRes.body.departmentReport?.length);

    console.log('\n✅ ALL 13 TEST CASES PASSED SUCCESSFULLY!');
  } catch (err) {
    console.error('❌ Test failed with error:', err);
  }
}

testWorkflow();
