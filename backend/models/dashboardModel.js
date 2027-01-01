const db = require('../config/db');

async function getAdminSummary() {
    const [[staff]] = await db.execute(`SELECT COUNT(*) AS active FROM users WHERE role = 'staff' AND status = 'active'`);
    const [[course]] = await db.execute(`SELECT COUNT(*) AS totalCourses,SUM(status = 'ongoing') AS ongoingCourses,SUM(status = 'upcoming') AS upcomingCourses FROM courses`)
    const [[schedule]] = await db.execute(`SELECT COUNT(*) AS totalSchedules, SUM(status = 'completed') AS completedSchedules FROM schedules`);

    const [[log]] = await db.execute(`SELECT COUNT(*) AS totalLogs,SUM(status = 'pending') AS pendingLogs,
            SUM(status = 'approved') AS approvedLogs,
            SUM(status = 'rejected') AS rejectedLogs,
            SUM(CASE WHEN status = 'approved' THEN hours_completed ELSE 0 END) AS totalApprovedHours
         FROM teaching_logs`
    )

    return {
        activeStaff: Number(staff.active),
        totalCourses: Number(course.totalCourses),
        ongoingCourses: Number(course.ongoingCourses),
        upcomingCourses: Number(course.upcomingCourses),
        totalSchedules: Number(schedule.totalSchedules),
        completedSchedules: Number(schedule.completedSchedules),
        totalLogs: Number(log.totalLogs),
        pendingLogs: Number(log.pendingLogs),
        approvedLogs: Number(log.approvedLogs),
        rejectedLogs: Number(log.rejectedLogs),
        totalApprovedHours: Number(log.totalApprovedHours)
    };
}
async function getStaffSummary(staffId) {
    const [[schedule]] = await db.execute(
        `SELECT
            COUNT(*) AS totalSchedules,
            SUM(s.status = 'scheduled') AS upcomingSchedules,
            SUM(s.status = 'completed') AS completedSchedules,
            SUM(s.status = 'missed') AS missedSchedules
         FROM schedule_staff ss
         JOIN schedules s ON s.schedule_id = ss.schedule_id
         WHERE ss.staff_id = ?`,
        [staffId]
    );
    const [[log]] = await db.execute(
        `SELECT COUNT(*) AS totalLogs,SUM(status = 'pending') AS pendingLogs,SUM(status = 'approved') AS approvedLogs,
            SUM(status = 'rejected') AS rejectedLogs,
            SUM(CASE WHEN status = 'approved' THEN hours_completed ELSE 0 END) AS approvedHours
         FROM teaching_logs
         WHERE staff_id = ?`,
        [staffId]
    )

    return {
        totalSchedules: Number(schedule.totalSchedules),
        upcomingSchedules: Number(schedule.upcomingSchedules),
        completedSchedules: Number(schedule.completedSchedules),
        missedSchedules: Number(schedule.missedSchedules),
        totalLogs: Number(log.totalLogs),
        pendingLogs: Number(log.pendingLogs),
        approvedLogs: Number(log.approvedLogs),
        rejectedLogs: Number(log.rejectedLogs),
        approvedHours: Number(log.approvedHours)
    }
}
module.exports = {
    getAdminSummary,
    getStaffSummary
};