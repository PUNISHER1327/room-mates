const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, expenseController.createExpense);
router.get('/:groupId', authMiddleware, expenseController.getExpensesByGroup);
router.get('/:groupId/balances', authMiddleware, expenseController.getGroupBalances);
router.put('/:expenseId/settle', authMiddleware, expenseController.toggleExpenseSettlement);

module.exports = router;
