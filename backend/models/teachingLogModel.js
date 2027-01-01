const db = require("../config/db");
exports.getAllLogs = async () => {
    return db.execute("SELECT * FROM teaching_logs ORDER BY submitted_at DESC");
};
exports.getMyLogs = async (staffId) => {
    return db.execute(
        "SELECT * FROM teaching_logs WHERE staff_id = ? ORDER BY submitted_at DESC",
        [staffId]
    );
};
exports.getLogById = async (id) => {
    return db.execute("SELECT * FROM teaching_logs WHERE log_id = ?", [id]);
};
exports.isAssignedSchedule = async (scheduleId, staffId) => {
    const [rows] = await db.execute(
        "SELECT schedule_id FROM schedule_staff WHERE schedule_id = ? AND staff_id = ?",
        [scheduleId, staffId]
    );
    return rows.length > 0;
};
exports.createLog = async (data) => {
    const sql = `
        INSERT INTO teaching_logs(schedule_id,staff_id,topics_covered,actual_start_time,actual_end_time,hours_completed,remarks,status)VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`;
    return db.execute(sql, [data.schedule_id, data.staff_id, data.topics_covered, data.actual_start_time, data.actual_end_time, data.hours_completed, data.remarks]);
};
exports.updateLog = async (id, data) => {
    const sql = `
        UPDATE teaching_logs SETtopics_covered = ?,actual_start_time=?,actual_end_time = ?,hours_completed = ?,remarks = ?,status = 'pending',rejection_reason = NULL,reviewed_by = NULL,reviewed_at = NULL WHERE log_id = ? AND staff_id = ? AND status IN ('pending', 'rejected')`;
    return db.execute(sql, [
        data.topics_covered,
        data.actual_start_time,
        data.actual_end_time,
        data.hours_completed,
        data.remarks,
        id,
        data.staff_id
    ]);
};
exports.deleteLog = async (id, staff_id) => {
    const sql = `
        DELETE FROM teaching_logs
        WHERE log_id = ?
        AND staff_id = ?
        AND status IN ('pending', 'rejected')
    `;
    return db.execute(sql, [id, staff_id]);
};
exports.reviewLog = async (id, status, reviewedBy, rejectionReason) => {
    return db.withTransaction(async (connection) => {
        const [currentLogs] = await connection.execute(
            "SELECT log_id, schedule_id, status FROM teaching_logs WHERE log_id = ? FOR UPDATE",
            [id]
        );
        const log = currentLogs[0];
        if (!log) {
            return { outcome: "not_found", sessionCompleted: false };
        }
        if (String(log.status).toLowerCase() !== "pending") {
            return { outcome: "not_pending", sessionCompleted: false };
        }
        const [updateResult] = await connection.execute(
            `UPDATE teaching_logs
             SET status = ?, rejection_reason = ?, reviewed_by = ?,
                 reviewed_at = CURRENT_TIMESTAMP
             WHERE log_id = ? AND status = 'pending'`,
            [status, rejectionReason, reviewedBy, id]
        );
        if (updateResult.affectedRows !== 1) {
            throw new Error("Teaching log review could not be saved");
        }
        let sessionCompleted = false;
        if (status === "approved") {
            const [sessionLogs] = await connection.execute(
                `SELECT ss.staff_id, tl.log_id, tl.status AS log_status
                 FROM schedule_staff ss
                 LEFT JOIN teaching_logs tl
                   ON tl.schedule_id = ss.schedule_id
                  AND tl.staff_id = ss.staff_id
                 WHERE ss.schedule_id = ?
                 FOR UPDATE`,
                [log.schedule_id]
            );
            sessionCompleted =
                sessionLogs.length > 0 &&
                sessionLogs.every(
                    (row) => row.log_id !== null && String(row.log_status).toLowerCase() === "approved"
                );
            if (sessionCompleted) {
                await connection.execute(
                    "UPDATE schedules SET status = 'completed' WHERE schedule_id = ?",
                    [log.schedule_id]
                );
            }
        }
        return { outcome: "reviewed", sessionCompleted };
    });
};
