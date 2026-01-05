const express = require('express');
const router = express.Router();
const choreController = require('../controllers/choreController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/', authMiddleware, choreController.createChore);
router.get('/:groupId', authMiddleware, choreController.getChoresByGroup);
router.put('/:id/complete', authMiddleware, upload.single('image'), choreController.completeChore);

module.exports = router;
