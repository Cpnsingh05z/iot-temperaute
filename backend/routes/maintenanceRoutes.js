const express = require('express');

const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { requireAdmin } = require('../controllers/authController');

router.use(authMiddleware);

const {
    getMaintenanceVisits,
    getMaintenanceVisitById,
    createMaintenanceVisit,
    updateMaintenanceVisit,
    deleteMaintenanceVisit,
    deleteMaintenanceActivity
} = require('../controllers/maintenanceController');

router.get('/', getMaintenanceVisits);
router.get('/device/:deviceCode', getMaintenanceVisits);
router.get('/:id', getMaintenanceVisitById);
router.post('/', requireAdmin, createMaintenanceVisit);
router.put('/:id', requireAdmin, updateMaintenanceVisit);
router.delete('/:id/activity/:activityId', requireAdmin, deleteMaintenanceActivity);
router.delete('/:id', requireAdmin, deleteMaintenanceVisit);

module.exports = router;
