const express = require('express');
const boardRoutes = require('./routes/board.route');

const app = express();

app.use(express.json());

app.use('/api/board', boardRoutes);

module.exports = app;