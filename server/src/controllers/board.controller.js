const { fetchBoard } = require('../services/board.service');

async function getBoard(req, res) {
  const board = await fetchBoard(req.ctx.orgId);

  return res.status(200).json(board);
}

module.exports = { getBoard };