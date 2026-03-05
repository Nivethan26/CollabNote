const express = require('express');
const auth = require('../middleware/auth');
const { getFolders, createFolder, updateFolder, deleteFolder } = require('../controllers/folderController');

const router = express.Router();

router.use(auth);

router.get('/', getFolders);
router.post('/', createFolder);
router.put('/:id', updateFolder);
router.delete('/:id', deleteFolder);

module.exports = router;
