const { fetchBoard } = require('../services/board.service');

async function getBoard(req, res) {
  const board = await fetchBoard('demo');

  return res.status(200).json(board);
}

module.exports = { getBoard };