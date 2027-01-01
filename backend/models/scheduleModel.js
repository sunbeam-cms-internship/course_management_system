const db = require('../config/db');

const sch_qry = `
    SELECT s.*, c.course_name, m.module_name
    FROM schedules s
    JOIN courses c ON c.course_id = s.course_id
    JOIN modules m ON m.module_id = s.module_id`;

const WeekQuery2 = `
    SELECT ws.*, c.course_name, m.module_name
    FROM weekly_schedules ws
    JOIN courses c ON c.course_id = ws.course_id
    JOIN modules m ON m.module_id = ws.module_id`;

const qm = (list) => list.map(() => '?').join(', ');
const errr = (error, status) => ({ error, status });
const fixTime = (t) => (t && String(t).length === 5 ? `${t}:00` : t);
const pj = (v) => (typeof v === 'string' ? JSON.parse(v) : v);

const format_week = (row) => ({
    ...row,
    working_days: pj(row.working_days),
    sessions_template: pj(row.sessions_template),
});

async function addStaffData(schedules, conn = db) {
    if (!schedules.length) return [];
    const ids = schedules.map((s) => s.schedule_id);
    var [data1] = await conn.execute(
        `SELECT ss.schedule_id, u.user_id AS staff_id, u.name, u.email, u.designation, u.status
         FROM schedule_staff ss
         JOIN users u ON u.user_id = ss.staff_id
         WHERE ss.schedule_id IN (${qm(ids)})
         ORDER BY u.user_id`,
        ids
    );

    const mp = new Map(ids.map((id) => [id, []]));
    for (const { schedule_id, ...staff } of data1) mp.get(schedule_id).push(staff);
    return schedules.map((s) => ({ ...s, assigned_staff: mp.get(s.schedule_id) }));
}

async function checkStuff(courseId, moduleId, staffIds, conn) {
    const [courses] = await conn.execute('SELECT 1 FROM courses WHERE course_id = ?', [courseId]);
    if (!courses.length) return errr('Course not found', 404);

    const [modules] = await conn.execute('SELECT 1 FROM modules WHERE module_id = ? AND course_id = ?', [moduleId, courseId]);
    if (!modules.length) return errr('Module not found for the specified course', 404);

    const [users] = await conn.execute(`SELECT user_id, role, status FROM users WHERE user_id IN (${qm(staffIds)})`, staffIds);
    for (const id of staffIds) {
        const user = users.find((u) => Number(u.user_id) === Number(id));
        if (!user) return errr(`Staff member with ID ${id} not found`, 400);
        if (String(user.role).toLowerCase() !== 'staff') return errr(`User with ID ${id} is not a staff member`, 400);
        if (String(user.status).toLowerCase() !== 'active') return errr(`Staff member with ID ${id} is inactive`, 400);
    }
    return null;
}

//skip own record while updating
async function chk_overlap({ staffIds, scheduleDate, startTime, endTime }, conn, { excludeScheduleId, excludeWeeklyId } = {}) {
    let sql = `
        SELECT s.schedule_id, s.schedule_date, s.start_time, s.end_time, u.name AS staff_name
        FROM schedules s
        JOIN schedule_staff ss ON ss.schedule_id = s.schedule_id
        JOIN users u ON u.user_id = ss.staff_id
        WHERE s.schedule_date = ? AND s.status <> 'cancelled'
          AND s.start_time < ? AND s.end_time > ?
          AND ss.staff_id IN (${qm(staffIds)})`;
    const params = [scheduleDate, fixTime(endTime), fixTime(startTime), ...staffIds];

    if (excludeScheduleId) {
        sql += ' AND s.schedule_id <> ?';
        params.push(excludeScheduleId);
    }
    if (excludeWeeklyId) {
        sql += ' AND (s.weekly_schedule_id IS NULL OR s.weekly_schedule_id <> ?)';
        params.push(excludeWeeklyId);
    }

    const [[x]] = await conn.execute(`${sql} LIMIT 1`, params);
    if (!x) return null;
    return errr(
        `Schedule overlaps with session ${x.schedule_id} for ${x.staff_name} on ${x.schedule_date} (${x.start_time}-${x.end_time})`,
        409
    );
}

// column is always a hardcoded name,never user input
async function logsThere(column, id, conn) {
    var [data1] = await conn.execute(
        `SELECT 1 FROM teaching_logs tl JOIN schedules s ON s.schedule_id = tl.schedule_id WHERE s.${column} = ? LIMIT 1`,
        [id]
    );
    return data1.length > 0;
}

const getVals = (s) => [
    s.courseId, s.moduleId, s.scheduleDate, fixTime(s.startTime), fixTime(s.endTime),
    s.sessionType, s.topic ?? null, s.status ?? 'scheduled',
];

async function staff_add(scheduleId, staffIds, conn) {
    await conn.execute(
        `INSERT INTO schedule_staff (schedule_id, staff_id) VALUES ${staffIds.map(() => '(?, ?)').join(', ')}`,
        staffIds.flatMap((staffId) => [scheduleId, staffId])
    );
}

async function insertSch(schedule, createdBy, weeklyId, conn) {
    let [result] = await conn.execute(
        `INSERT INTO schedules (course_id, module_id, schedule_date, start_time, end_time, session_type, topic, status, created_by, weekly_schedule_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [...getVals(schedule), createdBy, weeklyId]
    );
    await staff_add(result.insertId, schedule.staffIds, conn);
    return result.insertId;
}
async function getScheduleById(scheduleId, conn = db) {
    var [data1] = await conn.execute(`${sch_qry} WHERE s.schedule_id = ?`, [scheduleId]);
    const [schedule] = await addStaffData(data1, conn);
    return schedule || null;
}
async function getAllSchedules() {
    var [data1] = await db.execute(`${sch_qry} ORDER BY s.schedule_date, s.start_time`);
    return addStaffData(data1);
}
async function getMySchedules(staffId) {
    var [data1] = await db.execute(
        `${sch_qry}
         JOIN schedule_staff ss ON ss.schedule_id = s.schedule_id
         WHERE ss.staff_id = ?
         ORDER BY s.schedule_date, s.start_time`,
        [staffId]
    );
    return addStaffData(data1);
}
async function isStaffAssigned(scheduleId, staffId) {
    var [data1] = await db.execute('SELECT 1 FROM schedule_staff WHERE schedule_id = ? AND staff_id = ? LIMIT 1', [scheduleId, staffId]);
    return data1.length > 0;
}
async function saveDailySchedule(payload, scheduleId = null) {
    return db.withTransaction(async (conn) => {
        if (scheduleId !== null) {
            var [data1] = await conn.execute('SELECT 1 FROM schedules WHERE schedule_id = ? FOR UPDATE', [scheduleId]);
            if (!data1.length) return errr('Schedule not found', 404);
            if (await logsThere('schedule_id', scheduleId, conn)) return errr('Schedule with teaching logs cannot be modified', 409);
        }
        const err1 = await checkStuff(payload.courseId, payload.moduleId, payload.staffIds, conn);
        if (err1) return err1;
        if (payload.status !== 'cancelled') {
            const ovr = await chk_overlap(payload, conn, { excludeScheduleId: scheduleId });
            if (ovr) return ovr;
        }

        var id = scheduleId;
        if (id === null) {
            id = await insertSch(payload, payload.createdBy, null, conn);
        } else {
            await conn.execute(
                `UPDATE schedules SET course_id = ?, module_id = ?, schedule_date = ?, start_time = ?,
                 end_time = ?, session_type = ?, topic = ?, status = ? WHERE schedule_id = ?`,
                [...getVals(payload), id]
            );
            await conn.execute('DELETE FROM schedule_staff WHERE schedule_id = ?', [id]);
            await staff_add(id, payload.staffIds, conn);
        }
        return { data: await getScheduleById(id, conn) };
    });
}
async function deleteDailySchedule(scheduleId) {
    return db.withTransaction(async (conn) => {
        var [data1] = await conn.execute('SELECT 1 FROM schedules WHERE schedule_id = ? FOR UPDATE', [scheduleId]);
        if (!data1.length) return errr('Schedule not found', 404);
        if (await logsThere('schedule_id', scheduleId, conn)) return errr('Schedule with teaching logs cannot be deleted', 409);

        await conn.execute('DELETE FROM schedules WHERE schedule_id = ?', [scheduleId]);
        return { data: true };
    });
}
async function getAllWeeklySchedules() {
    var [data1] = await db.execute(`${WeekQuery2} ORDER BY ws.start_date DESC, ws.weekly_schedule_id DESC`);
    return data1.map(format_week);
}
async function getWeeklyScheduleById(weeklyId, conn = db) {
    const [[weekly]] = await conn.execute(`${WeekQuery2} WHERE ws.weekly_schedule_id = ?`, [weeklyId]);
    if (!weekly) return null;

    const [sessions] = await conn.execute(
        `${sch_qry} WHERE s.weekly_schedule_id = ? ORDER BY s.schedule_date, s.start_time`,
        [weeklyId]
    );
    return { ...format_week(weekly), daily_sessions: await addStaffData(sessions, conn) };
}

const getWeekLock = async (weeklyId, conn) => {
    const [[weekly]] = await conn.execute('SELECT created_by FROM weekly_schedules WHERE weekly_schedule_id = ? FOR UPDATE', [weeklyId]);
    return weekly;
};
async function saveWeeklySchedule(payload, dates, weeklyId = null) {
    return db.withTransaction(async (conn) => {
        let { createdBy } = payload;
        if (weeklyId !== null) {
            const existing = await getWeekLock(weeklyId, conn);
            if (!existing) return errr('Weekly schedule not found', 404);
            if (await logsThere('weekly_schedule_id', weeklyId, conn)) {
                return errr('Weekly schedule cannot be updated because a generated session has teaching logs', 409);
            }
            createdBy = createdBy ?? existing.created_by;
        }

        const { courseId, moduleId, startDate, endDate, workingDays, sessions } = payload;
        const staffIds = [...new Set(sessions.flatMap((s) => s.staffIds))];
        const err1 = await checkStuff(courseId, moduleId, staffIds, conn);
        if (err1) return err1;

        const allSessions = dates.flatMap((scheduleDate) =>
            sessions.map((s) => ({ ...s, courseId, moduleId, scheduleDate, status: 'scheduled' }))
        );
        for (const session of allSessions) {
            const ovr = await chk_overlap(session, conn, { excludeWeeklyId: weeklyId });
            if (ovr) return ovr;
        }
        const fields = [courseId, moduleId, startDate, endDate, JSON.stringify(workingDays), JSON.stringify(sessions)];
        var id = weeklyId;
        if (id === null) {
            let [result] = await conn.execute(
                `INSERT INTO weekly_schedules (course_id, module_id, start_date, end_date, working_days, sessions_template, created_by)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [...fields, createdBy]
            );
            id = result.insertId;
        } else {
            await conn.execute(
                `UPDATE weekly_schedules SET course_id = ?, module_id = ?, start_date = ?, end_date = ?,
                 working_days = ?, sessions_template = ? WHERE weekly_schedule_id = ?`,
                [...fields, id]
            );
            await conn.execute('DELETE FROM schedules WHERE weekly_schedule_id = ?', [id]);
        }
        for (const session of allSessions) await insertSch(session, createdBy, id, conn);
        return {
            data: {
                weeklySchedule: await getWeeklyScheduleById(id, conn),
                generatedSessions: allSessions.length,
                generatedAssignments: allSessions.reduce((total, s) => total + s.staffIds.length, 0),
            },
        };
    });
}
async function deleteWeeklySchedule(weeklyId) {
    return db.withTransaction(async (conn) => {
        if (!(await getWeekLock(weeklyId, conn))) return errr('Weekly schedule not found', 404);
        if (await logsThere('weekly_schedule_id', weeklyId, conn)) {
            return errr('Weekly schedule cannot be deleted because a generated session has teaching logs', 409);
        }
        await conn.execute('DELETE FROM weekly_schedules WHERE weekly_schedule_id = ?', [weeklyId]);
        return { data: true };
    });
}
module.exports = {
    createDailySchedule: (payload) => saveDailySchedule(payload),
    updateDailySchedule: (id, payload) => saveDailySchedule(payload, id),
    deleteDailySchedule,
    getAllSchedules,
    getMySchedules,
    getScheduleById,
    isStaffAssigned,
    createWeeklySchedule: (payload, dates) => saveWeeklySchedule(payload, dates),
    updateWeeklySchedule: (id, payload, dates) => saveWeeklySchedule(payload, dates, id),
    deleteWeeklySchedule,
    getAllWeeklySchedules,
    getWeeklyScheduleById,
};