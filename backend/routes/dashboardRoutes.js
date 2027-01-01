const express = require('express');
const { auth, allow } = require('../middlewares/authMiddleware');
const { getAdminDashboard, getStaffDashboard } = require('../controller/dashboardContoller');
const router = express.Router();
router.use(auth);
router.get('/admin', allow('admin'), getAdminDashboard);
router.get('/staff', allow('staff'), getStaffDashboard);
module.exports = router;