const dashboardModel = require("../models/dashboardModel");
const { success, error } = require("../utils/apiResponse");
async function getAdminDashboard(req, res) {
    try {
        const sum = await dashboardModel.getAdminSummary();
        return res.status(200).json(success(sum));
    } catch (err) {
        console.error("admin dashboard error", err);
        return res.status(500).json(error('error fetching admin dashboard'))
    }
}
async function getStaffDashboard(req, res) {
    try {
        const sum = await dashboardModel.getStaffSummary(req.user.user_id);
        return res.status(200).json(success(sum));
    } catch (err) {
        console.error("staff dashboard error", err);
        return res.status(500).json(error('error fetching staff dashboard'))
    }
};
module.exports = { getAdminDashboard, getStaffDashboard };