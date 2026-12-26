const express = require('express');

const boardRoutes = require('./routes/board.route');
const demoRoutes = require('./routes/demo.route');
const authRoutes = require('./routes/auth.route');
const { contextMiddleware, blockIfAuthError } = require('./middlewares/auth.middleware');
const errorMiddleware = require('./middlewares/error.middleware');

const app = express();

app.use(express.json());

app.use(contextMiddleware);
app.use('/api', blockIfAuthError);

app.use('/api/board', boardRoutes);
app.use('/api/demo', demoRoutes);
app.use('/api/auth', authRoutes);

app.use(errorMiddleware);

module.exports = app;
