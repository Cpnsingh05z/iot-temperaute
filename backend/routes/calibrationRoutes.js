const express = require('express');

const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { requireAdmin } = require('../controllers/authController');

router.use(authMiddleware);

const {
    getCalibrationReports,
    uploadCalibrationReport,
    downloadCalibrationReport,
    deleteCalibrationReport
} = require('../controllers/calibrationController');

router.get('/', getCalibrationReports);
router.post('/', requireAdmin, uploadCalibrationReport);
router.get('/:id/download', downloadCalibrationReport);
router.delete('/:id', requireAdmin, deleteCalibrationReport);

module.exports = router;
