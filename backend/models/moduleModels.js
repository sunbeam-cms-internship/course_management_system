const db = require("../config/db");

//Create Module
const createModule = async (module) => {
    const sql = `INSERT INTO modules (course_id, module_name, description, planned_hours, status)
    VALUES (?, ?, ?, ?, ?)`;
    const [result] = await db.execute(sql, [
        module.course_id,
        module.module_name,
        module.description,
        module.planned_hours,
        module.status
    ]);
    return result;
};
//Get all Module of Course 
const getModulesByCourseId = async (courseId) => {
    const sql = `SELECT * FROM modules WHERE course_id=?`;
    const [rows] = await db.execute(sql, [courseId]);
    return rows;
};
//Get Module by Id
const getModuleById = async (id) => {
    const sql = `SELECT * FROM modules WHERE module_id=?`;
    const [rows] = await db.execute(sql, [id]);
    return rows[0];
};
//Update Module
const updateModule = async (id, module) => {
    const sql = `UPDATE modules SET 
                 module_name = ?,
                 description = ?,
                 planned_hours = ?,
                 status = ?
                 WHERE module_id = ?`;
    const [result] = await db.execute(sql, [
        module.module_name,
        module.description,
        module.planned_hours,
        module.status,
        id]);
    return result;

};
//Delete Module
const deleteModule = async (id) => {
    const sql = `DELETE FROM modules WHERE module_id=?`;
    const [result] = await db.execute(sql, [id]);
    return result;
};
module.exports = {
    createModule,
    getModulesByCourseId,
    getModuleById,
    updateModule,
    deleteModule
};