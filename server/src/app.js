const express = require('express');

const boardRoutes = require('./routes/board.route');
const demoRoutes = require('./routes/demo.route');

const app = express();

app.use(express.json());

app.use('/api/board', boardRoutes);
app.use('/api/demo', demoRoutes);

module.exports = app;