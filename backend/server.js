require('dotenv').config();
const app = require('./app');
const { getPool, closePool } = require('./config/db');
const PORT = parseInt(process.env.PORT || '4444', 10);
async function startServer() {
    try {
        await getPool();
        const server = app.listen(PORT, () => {
            console.log(`server running on http://localhost:${PORT}`);
        });
        let shuttingDown = false;
        const shutdown = async (signal) => {
            if (shuttingDown) return;
            shuttingDown = true;
            console.log(`Shutting down gracefully...`);
            server.close(async () => {
                try {
                    await closePool();
                    console.log('database pool closed');
                    process.exit(0);
                } catch (err) {
                    console.error('error closing database pool:', err.message);
                    process.exit(1);
                }
            });
        };
        process.on('SIGINT', () => shutdown('SIGINT'));
        process.on('SIGTERM', () => shutdown('SIGTERM'));
    } catch (error) {
        console.error('failed to start server:', error.message);
        process.exit(1);
    }
}
startServer();
