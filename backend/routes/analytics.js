const express = require('express');
const db = require('../config/database');
const { authenticateToken, adminOnly } = require('../middlewares/auth');
const moment = require('moment');

const router = express.Router();

// Get dashboard statistics
router.get('/dashboard', authenticateToken, adminOnly, async (req, res) => {
  try {
    // Get current month and previous month
    const currentMonth = moment().format('YYYY-MM');
    const prevMonth = moment().subtract(1, 'month').format('YYYY-MM');

    // Get total users
    const [usersResult] = await db.execute('SELECT COUNT(*) as total FROM pengguna');
    const totalUsers = usersResult[0].total;

    // Get users from previous month for growth calculation
    const [prevMonthUsers] = await db.execute(
      'SELECT COUNT(*) as total FROM pengguna WHERE DATE_FORMAT(dibuat_pada, "%Y-%m") = ?',
      [prevMonth]
    );
    const prevMonthUsersCount = prevMonthUsers[0].total;
    
    // Get current month users
    const [currentMonthUsers] = await db.execute(
      'SELECT COUNT(*) as total FROM pengguna WHERE DATE_FORMAT(dibuat_pada, "%Y-%m") = ?',
      [currentMonth]
    );
    const currentMonthUsersCount = currentMonthUsers[0].total;
    
    // Calculate user growth percentage
    const userGrowth = prevMonthUsersCount > 0 
      ? ((currentMonthUsersCount - prevMonthUsersCount) / prevMonthUsersCount) * 100 
      : 0;

    // Get total orders
    const [ordersResult] = await db.execute('SELECT COUNT(*) as total FROM pemesanan');
    const totalOrders = ordersResult[0].total;

    // Get orders from previous month for growth calculation
    const [prevMonthOrders] = await db.execute(
      'SELECT COUNT(*) as total FROM pemesanan WHERE DATE_FORMAT(dibuat_pada, "%Y-%m") = ?',
      [prevMonth]
    );
    const prevMonthOrdersCount = prevMonthOrders[0].total;
    
    // Get current month orders
    const [currentMonthOrders] = await db.execute(
      'SELECT COUNT(*) as total FROM pemesanan WHERE DATE_FORMAT(dibuat_pada, "%Y-%m") = ?',
      [currentMonth]
    );
    const currentMonthOrdersCount = currentMonthOrders[0].total;
    
    // Calculate order growth percentage
    const orderGrowth = prevMonthOrdersCount > 0 
      ? ((currentMonthOrdersCount - prevMonthOrdersCount) / prevMonthOrdersCount) * 100 
      : 0;

    // Get total revenue
    const [revenueResult] = await db.execute(
      'SELECT SUM(total_biaya) as total FROM pembayaran WHERE status = "lunas"'
    );
    const totalRevenue = revenueResult[0].total || 0;

    // Get revenue from previous month for growth calculation
    const [prevMonthRevenue] = await db.execute(
      'SELECT SUM(total_biaya) as total FROM pembayaran WHERE status = "lunas" AND DATE_FORMAT(dibuat_pada, "%Y-%m") = ?',
      [prevMonth]
    );
    const prevMonthRevenueAmount = prevMonthRevenue[0].total || 0;
    
    // Get current month revenue
    const [currentMonthRevenue] = await db.execute(
      'SELECT SUM(total_biaya) as total FROM pembayaran WHERE status = "lunas" AND DATE_FORMAT(dibuat_pada, "%Y-%m") = ?',
      [currentMonth]
    );
    const currentMonthRevenueAmount = currentMonthRevenue[0].total || 0;
    
    // Calculate revenue growth percentage
    const revenueGrowth = prevMonthRevenueAmount > 0 
      ? ((currentMonthRevenueAmount - prevMonthRevenueAmount) / prevMonthRevenueAmount) * 100 
      : 0;

    // Get completed meetings
    const [meetingsResult] = await db.execute(
      'SELECT COUNT(*) as total FROM meeting WHERE status = "selesai"'
    );
    const completedMeetings = meetingsResult[0].total;

    // Get meetings from previous month for growth calculation
    const [prevMonthMeetings] = await db.execute(
      'SELECT COUNT(*) as total FROM meeting WHERE status = "selesai" AND DATE_FORMAT(dibuat_pada, "%Y-%m") = ?',
      [prevMonth]
    );
    const prevMonthMeetingsCount = prevMonthMeetings[0].total;
    
    // Get current month meetings
    const [currentMonthMeetings] = await db.execute(
      'SELECT COUNT(*) as total FROM meeting WHERE status = "selesai" AND DATE_FORMAT(dibuat_pada, "%Y-%m") = ?',
      [currentMonth]
    );
    const currentMonthMeetingsCount = currentMonthMeetings[0].total;
    
    // Calculate meeting growth percentage
    const meetingGrowth = prevMonthMeetingsCount > 0 
      ? ((currentMonthMeetingsCount - prevMonthMeetingsCount) / prevMonthMeetingsCount) * 100 
      : 0;

    // Get top customers
    const [topCustomers] = await db.execute(`
      SELECT 
        p.pengguna_id,
        u.nama_lengkap as name,
        COUNT(p.id) as orders,
        SUM(p.total_tagihan) as totalSpent
      FROM pemesanan p
      JOIN pengguna u ON p.pengguna_id = u.id
      WHERE p.status = 'tervalidasi'
      GROUP BY p.pengguna_id
      ORDER BY totalSpent DESC
      LIMIT 5
    `);

    // Get recent activities
    const [recentActivities] = await db.execute(`
      (SELECT 
        'order' as type,
        CONCAT('Pemesanan baru: ', p.nama_acara) as title,
        CONCAT(u.nama_lengkap, ' memesan layanan ', l.nama_layanan) as description,
        p.dibuat_pada as time
      FROM pemesanan p
      JOIN pengguna u ON p.pengguna_id = u.id
      JOIN layanan l ON p.layanan_id = l.id
      ORDER BY p.dibuat_pada DESC
      LIMIT 3)
      UNION ALL
      (SELECT 
        'payment' as type,
        CONCAT('Pembayaran ', pb.jenis_pembayaran) as title,
        CONCAT(u.nama_lengkap, ' melakukan pembayaran ', pb.jenis_pembayaran, ' sebesar ', pb.total_biaya) as description,
        pb.dibuat_pada as time
      FROM pembayaran pb
      JOIN pengguna u ON pb.pengguna_id = u.id
      ORDER BY pb.dibuat_pada DESC
      LIMIT 3)
      UNION ALL
      (SELECT 
        'meeting' as type,
        CONCAT('Meeting ', m.status) as title,
        CONCAT(u.nama_lengkap, ' ', 
          CASE 
            WHEN m.status = 'dijadwalkan' THEN 'menjadwalkan meeting'
            WHEN m.status = 'selesai' THEN 'menyelesaikan meeting'
            ELSE 'membatalkan meeting'
          END
        ) as description,
        m.dibuat_pada as time
      FROM meeting m
      JOIN pengguna u ON m.pengguna_id = u.id
      ORDER BY m.dibuat_pada DESC
      LIMIT 3)
      ORDER BY time DESC
      LIMIT 10
    `);

    // Format recent activities time
    const formattedActivities = recentActivities.map(activity => ({
      ...activity,
      time: moment(activity.time).fromNow()
    }));

    res.json({
      success: true,
      data: {
        totalUsers,
        userGrowth: parseFloat(userGrowth.toFixed(2)),
        totalOrders,
        orderGrowth: parseFloat(orderGrowth.toFixed(2)),
        totalRevenue,
        revenueGrowth: parseFloat(revenueGrowth.toFixed(2)),
        completedMeetings,
        meetingGrowth: parseFloat(meetingGrowth.toFixed(2)),
        topCustomers,
        recentActivities: formattedActivities
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard statistics'
    });
  }
});

// Get order statistics
router.get('/orders', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { start, end } = req.query;
    
    // Validate date range
    if (!start || !end) {
      return res.status(400).json({
        success: false,
        message: 'Start and end dates are required'
      });
    }

    // Get order trends by date
    const [orderTrends] = await db.execute(`
      SELECT 
        DATE(dibuat_pada) as date,
        COUNT(*) as orders
      FROM pemesanan
      WHERE DATE(dibuat_pada) BETWEEN ? AND ?
      GROUP BY DATE(dibuat_pada)
      ORDER BY date
    `, [start, end]);

    // Get service popularity
    const [servicePopularity] = await db.execute(`
      SELECT 
        l.nama_layanan as service,
        COUNT(p.id) as count
      FROM pemesanan p
      JOIN layanan l ON p.layanan_id = l.id
      WHERE DATE(p.dibuat_pada) BETWEEN ? AND ?
      GROUP BY l.id
      ORDER BY count DESC
      LIMIT 10
    `, [start, end]);

    res.json({
      success: true,
      data: {
        trends: orderTrends,
        servicePopularity
      }
    });
  } catch (error) {
    console.error('Get order stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get order statistics'
    });
  }
});

// Get payment statistics
router.get('/payments', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { start, end } = req.query;
    
    // Validate date range
    if (!start || !end) {
      return res.status(400).json({
        success: false,
        message: 'Start and end dates are required'
      });
    }

    // Get payment status distribution
    const [statusDistribution] = await db.execute(`
      SELECT 
        status as name,
        COUNT(*) as value
      FROM pembayaran
      WHERE DATE(dibuat_pada) BETWEEN ? AND ?
      GROUP BY status
    `, [start, end]);

    res.json({
      success: true,
      data: {
        statusDistribution
      }
    });
  } catch (error) {
    console.error('Get payment stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get payment statistics'
    });
  }
});

// Get revenue statistics
router.get('/revenue', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { start, end } = req.query;
    
    // Validate date range
    if (!start || !end) {
      return res.status(400).json({
        success: false,
        message: 'Start and end dates are required'
      });
    }

    // Get monthly revenue
    const [monthlyRevenue] = await db.execute(`
      SELECT 
        DATE_FORMAT(dibuat_pada, '%Y-%m') as yearMonth,
        DATE_FORMAT(dibuat_pada, '%b %Y') as month,
        SUM(total_biaya) as revenue
      FROM pembayaran
      WHERE status = 'lunas' AND DATE(dibuat_pada) BETWEEN ? AND ?
      GROUP BY yearMonth, month
      ORDER BY yearMonth
    `, [start, end]);

    res.json({
      success: true,
      data: {
        monthly: monthlyRevenue
      }
    });
  } catch (error) {
    console.error('Get revenue stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get revenue statistics'
    });
  }
});

// Get meeting statistics
router.get('/meetings', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { start, end } = req.query;
    
    // Validate date range
    if (!start || !end) {
      return res.status(400).json({
        success: false,
        message: 'Start and end dates are required'
      });
    }

    // Get meeting status distribution
    const [statusDistribution] = await db.execute(`
      SELECT 
        status as name,
        COUNT(*) as value
      FROM meeting
      WHERE DATE(dibuat_pada) BETWEEN ? AND ?
      GROUP BY status
    `, [start, end]);

    res.json({
      success: true,
      data: {
        statusDistribution
      }
    });
  } catch (error) {
    console.error('Get meeting stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get meeting statistics'
    });
  }
});

// Get user statistics
router.get('/users', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { start, end } = req.query;
    
    // Validate date range
    if (!start || !end) {
      return res.status(400).json({
        success: false,
        message: 'Start and end dates are required'
      });
    }

    // Get user registration trends
    const [registrationTrends] = await db.execute(`
      SELECT 
        DATE(dibuat_pada) as date,
        COUNT(*) as users
      FROM pengguna
      WHERE DATE(dibuat_pada) BETWEEN ? AND ?
      GROUP BY DATE(dibuat_pada)
      ORDER BY date
    `, [start, end]);

    res.json({
      success: true,
      data: {
        trends: registrationTrends
      }
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user statistics'
    });
  }
});

module.exports = router;