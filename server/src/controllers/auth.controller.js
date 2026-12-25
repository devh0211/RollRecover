const authService = require('../services/auth.service');

async function postRegister(req, res) {
  const result = await authService.registerUser(req.body || {});

  return res.status(201).json(result);
}

module.exports = { postRegister };