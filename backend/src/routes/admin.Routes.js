const express =require('express');
const authMiddleware =require( '../middleware/auth.middleware.js');
const { getDashboardStats }=require ('../controllers/adminController.js');

const router = express.Router();

router.get('/stats', authMiddleware, getDashboardStats);

module.exports = router;

