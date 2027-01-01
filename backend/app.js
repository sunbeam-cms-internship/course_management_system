const express = require('express');
const cors = require('cors');
const auth = require('./routes/authRoutes');
const course = require('./routes/courseRoutes');
const log = require('./routes/logRoutes');
const schedule = require('./routes/scheduleRoutes');
const user = require('./routes/userRoutes');
const mod = require("./routes/moduleRoutes")
const db = require('./config/db');
const dashboardRoutes = require('./routes/dashboardRoutes');
const { success, error } = require('./utils/apiResponse');
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.get('/api/health', async (req, res) => {
    try {
        await db.query('SELECT  1');
        res.status(200).json(success({ message: 'api running', database: 'connected' }));
    } catch (err) {
        console.error('health check db error:', err.message);
        res.status(503).json(error('database is unreachable'));
    }
});
app.get('/test', (req, res) => res.json(success('server started successfully')));
app.use('/auth', auth);
app.use('/course', course);
app.use('/module', mod);
app.use('/logs', log);
app.use('/schedule', schedule);
app.use('/staff', user);
app.use('/dashboard', dashboardRoutes);
app.use((req, res) => {
    res.status(404).json(error(`route not found: ${req.method} ${req.originalUrl}`));
});
app.use((err, req, res, next) => {
    console.error(err.stack);
    const sC = err.status || 500;
    res.status(sC).json(error('something went wrong'));
});
module.exports = app;