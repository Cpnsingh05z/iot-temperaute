const express = require('express');

const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { requireAdmin } = require('../controllers/authController');


const requireImportAccess = (req, res, next) => {
    const remoteAddress = req.socket?.remoteAddress || '';
    const hasBearerToken = /^Bearer\s+\S+$/i.test(req.headers.authorization || '');
    const isLoopback = remoteAddress === '127.0.0.1' ||
        remoteAddress === '::1' ||
        remoteAddress === '::ffff:127.0.0.1';
    const allowLocalImport =
        process.env.NODE_ENV !== 'production' &&
        process.env.ALLOW_LOCAL_HAHW_IMPORT_WITHOUT_AUTH === 'true' &&
        isLoopback &&
        !hasBearerToken;

    if (allowLocalImport) return next();
    return authMiddleware(req, res, () => requireAdmin(req, res, next));
};

const {
    getAllHahwRecords,
    getHahwRecordsByDevice,
    getHahwRecordById,
    createHahwRecord,
    deleteHahwRecord,
    importHahwData,
    fixExistingRecords
} = require('../controllers/hahwController');

// Fix existing records
router.post('/fix-records', authMiddleware, requireAdmin, fixExistingRecords);

// Get all HAHW records
router.get('/', authMiddleware, getAllHahwRecords);

// Get KNT or AMRO records
router.get('/device/:deviceCode', authMiddleware, getHahwRecordsByDevice);

// Import temperature data
router.post('/import', requireImportAccess, importHahwData);

// Get one record
router.get('/:id', authMiddleware, getHahwRecordById);

// Create record
router.post('/', authMiddleware, requireAdmin, createHahwRecord);

// Delete record
router.delete('/:id', authMiddleware, requireAdmin, deleteHahwRecord);

module.exports = router;
