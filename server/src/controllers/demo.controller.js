const { resetDemo } = require('../services/board.service');

async function postDemoReset(req, res) {
  const board = await resetDemo();

  return res.status(200).json(board);
}

module.exports = { postDemoReset };