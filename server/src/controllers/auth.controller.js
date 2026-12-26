const authService = require('../services/auth.service');

async function postRegister(req, res) {
  const result = await authService.registerUser(req.body || {});

  return res.status(201).json(result);
}

async function postLogin(req, res) {
  const result = await authService.loginUser(req.body || {});

  return res.status(200).json(result);
}

async function postRefresh(req, res) {
  const result = await authService.refreshSession(req.body || {});

  return res.status(200).json(result);
}

async function postLogout(req, res) {
  const result = await authService.logoutUser(req.body || {});

  return res.status(200).json(result);
}

async function getMe(req, res) {
  const result = await authService.getMe(req.ctx);

  return res.status(200).json(result);
}

module.exports = {
  postRegister,
  postLogin,
  postRefresh,
  postLogout,
  getMe,
};