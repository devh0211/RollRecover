const { resetDemo } = require('../services/board.service');

async function postDemoReset(req, res) {
  const board = await resetDemo(req.ctx.orgId);

  return res.status(200).json(board);
}

module.exports = { postDemoReset };