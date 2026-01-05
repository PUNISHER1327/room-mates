const express = require('express');
const router = express.Router();
const groupController = require('../controllers/groupController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/create', authMiddleware, groupController.createGroup);
router.post('/join', authMiddleware, groupController.joinGroup);
router.get('/mygroup', authMiddleware, groupController.getGroup);
router.get('/:id', authMiddleware, groupController.getGroupById);

module.exports = router;
