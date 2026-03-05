const express = require('express');
const auth = require('../middleware/auth');
const { getActivityLogs } = require('../controllers/activityLogController');

const router = express.Router();

router.use(auth);

router.get('/:noteId', getActivityLogs);

module.exports = router;
