const ApprovalService = require('../services/ApprovalService');

class ApprovalController {
  async processApproval(req, res, next) {
    try {
      const { name } = req.user;
      const approval = await ApprovalService.processApproval(req.body, req.user.id, name);
      res.status(201).json(approval);
    } catch (error) {
      res.status(400);
      next(error);
    }
  }

  async getPendingApprovals(req, res, next) {
    try {
      const approvals = await ApprovalService.getPendingApprovals();
      res.status(200).json(approvals);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ApprovalController();
