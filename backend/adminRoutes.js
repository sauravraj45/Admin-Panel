const express = require("express");
const router = express.Router();
const db = require("./db");
const util = require("util");

// Promisified query helper
const query = util.promisify(db.query).bind(db);

// Must match the ENUM defined on the `orders` table
const ORDER_STATUSES = [
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

/* =========================================================
   GET /api/admin/dashboard
   Store-wide stats for the admin dashboard cards.
========================================================= */
router.get("/dashboard", async (req, res) => {
  try {
    const [userRow] = await query(
      "SELECT COUNT(*) AS totalUsers FROM users"
    );

    const [orderRow] = await query(`
      SELECT
        COUNT(*) AS totalOrders,
        SUM(status = 'Processing')       AS processingOrders,
        SUM(status = 'Shipped')          AS shippedOrders,
        SUM(status = 'Out for Delivery') AS outForDeliveryOrders,
        SUM(status = 'Delivered')        AS deliveredOrders,
        SUM(status = 'Cancelled')        AS cancelledOrders,
        SUM(
          CASE
            WHEN status != 'Cancelled'
            THEN total_amount
            ELSE 0
          END
        ) AS totalRevenue
      FROM orders
    `);

    res.json({
      totalUsers: userRow.totalUsers || 0,
      totalOrders: orderRow.totalOrders || 0,
      processingOrders: Number(orderRow.processingOrders) || 0,
      shippedOrders: Number(orderRow.shippedOrders) || 0,
      outForDeliveryOrders:
        Number(orderRow.outForDeliveryOrders) || 0,
      deliveredOrders:
        Number(orderRow.deliveredOrders) || 0,
      cancelledOrders:
        Number(orderRow.cancelledOrders) || 0,
      totalRevenue:
        Number(orderRow.totalRevenue) || 0,
    });
  } catch (err) {
    console.log("ADMIN DASHBOARD ERROR:", err);

    res.status(500).json({
      error: "Failed to load dashboard stats",
    });
  }
});

/* =========================================================
   GET /api/admin/users
   GET /api/admin/users?search=xyz

   List all users with their total order count.
========================================================= */
router.get("/users", async (req, res) => {
  try {
    const { search } = req.query;

    let sql = `
      SELECT
        u.id,
        u.fullName,
        u.email,

        (
          SELECT COUNT(*)
          FROM orders o
          WHERE o.user_id = u.id
        ) AS orderCount

      FROM users u
    `;

    const params = [];

    if (search) {
      sql += `
        WHERE u.fullName LIKE ?
        OR u.email LIKE ?
      `;

      params.push(
        `%${search}%`,
        `%${search}%`
      );
    }

    sql += " ORDER BY u.id DESC";

    const users = await query(sql, params);

    // Make sure orderCount is returned as a number.
    const formattedUsers = users.map((user) => ({
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      orderCount: Number(user.orderCount) || 0,
    }));

    res.json(formattedUsers);
  } catch (err) {
    console.log("ADMIN USERS LIST ERROR:", err);

    res.status(500).json({
      error: "Failed to fetch users",
    });
  }
});

/* =========================================================
   GET /api/admin/users/:id
   Single user + all of their orders
   (with items + address).
========================================================= */
router.get("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const users = await query(
      "SELECT id, fullName, email FROM users WHERE id = ?",
      [id]
    );

    if (!users.length) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    const orders = await query(
      "SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC",
      [id]
    );

    let ordersWithDetails = [];

    if (orders.length) {
      const orderIds = orders.map((o) => o.id);

      const items = await query(
        "SELECT * FROM order_items WHERE order_id IN (?)",
        [orderIds]
      );

      const addresses = await query(
        "SELECT * FROM order_address WHERE order_id IN (?)",
        [orderIds]
      );

      ordersWithDetails = orders.map((order) => ({
        ...order,

        items: items.filter(
          (i) => i.order_id === order.id
        ),

        address:
          addresses.find(
            (a) => a.order_id === order.id
          ) || null,
      }));
    }

    res.json({
      user: users[0],
      orders: ordersWithDetails,
    });
  } catch (err) {
    console.log("ADMIN USER DETAILS ERROR:", err);

    res.status(500).json({
      error: "Failed to fetch user",
    });
  }
});

/* =========================================================
   DELETE /api/admin/users/:id

   Deletes a user account.

   Requires the database foreign keys to use
   ON DELETE CASCADE for related records.
========================================================= */
router.delete("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const existing = await query(
      "SELECT id FROM users WHERE id = ?",
      [id]
    );

    if (!existing.length) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    await query(
      "DELETE FROM users WHERE id = ?",
      [id]
    );

    res.json({
      success: true,
      message: "User deleted successfully.",
    });
  } catch (err) {
    console.log("ADMIN USER DELETE ERROR:", err);

    res.status(500).json({
      error: "Failed to delete user",
    });
  }
});

/* =========================================================
   GET /api/admin/orders
   GET /api/admin/orders?status=Shipped&search=john

   List all orders with customer info + item count.
========================================================= */
router.get("/orders", async (req, res) => {
  try {
    const { status, search } = req.query;

    let sql = `
      SELECT
        o.id,
        o.user_id,
        o.total_amount,
        o.payment_method,
        o.status,
        o.created_at,
        u.fullName,
        u.email,

        (
          SELECT COUNT(*)
          FROM order_items oi
          WHERE oi.order_id = o.id
        ) AS itemCount

      FROM orders o

      LEFT JOIN users u
        ON u.id = o.user_id

      WHERE 1 = 1
    `;

    const params = [];

    if (
      status &&
      ORDER_STATUSES.includes(status)
    ) {
      sql += " AND o.status = ?";
      params.push(status);
    }

    if (search) {
      sql += `
        AND (
          o.id = ?
          OR u.fullName LIKE ?
          OR u.email LIKE ?
        )
      `;

      params.push(
        Number.isNaN(Number(search))
          ? -1
          : Number(search),

        `%${search}%`,
        `%${search}%`
      );
    }

    sql += " ORDER BY o.id DESC";

    const orders = await query(sql, params);

    res.json(orders);
  } catch (err) {
    console.log("ADMIN ORDERS LIST ERROR:", err);

    res.status(500).json({
      error: "Failed to fetch orders",
    });
  }
});

/* =========================================================
   GET /api/admin/orders/:id
   Full order detail:
   customer + items + address + totals.
========================================================= */
router.get("/orders/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const orders = await query(
      `
      SELECT
        o.*,
        u.fullName,
        u.email

      FROM orders o

      LEFT JOIN users u
        ON u.id = o.user_id

      WHERE o.id = ?
      `,
      [id]
    );

    if (!orders.length) {
      return res.status(404).json({
        error: "Order not found",
      });
    }

    const items = await query(
      "SELECT * FROM order_items WHERE order_id = ?",
      [id]
    );

    const addresses = await query(
      "SELECT * FROM order_address WHERE order_id = ?",
      [id]
    );

    res.json({
      ...orders[0],
      items,
      address: addresses[0] || null,
    });
  } catch (err) {
    console.log("ADMIN ORDER DETAILS ERROR:", err);

    res.status(500).json({
      error: "Failed to fetch order",
    });
  }
});

/* =========================================================
   PUT /api/admin/orders/:id/status

   Update order status.

   Body:
   {
     "status": "Shipped"
   }
========================================================= */
router.put("/orders/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (
      !status ||
      !ORDER_STATUSES.includes(status)
    ) {
      return res.status(400).json({
        error:
          `Invalid status. Must be one of: ` +
          `${ORDER_STATUSES.join(", ")}`,
      });
    }

    const existing = await query(
      "SELECT id FROM orders WHERE id = ?",
      [id]
    );

    if (!existing.length) {
      return res.status(404).json({
        error: "Order not found",
      });
    }

    await query(
      "UPDATE orders SET status = ? WHERE id = ?",
      [status, id]
    );

    const updated = await query(
      `
      SELECT
        o.*,
        u.fullName,
        u.email

      FROM orders o

      LEFT JOIN users u
        ON u.id = o.user_id

      WHERE o.id = ?
      `,
      [id]
    );

    res.json({
      success: true,
      order: updated[0],
    });
  } catch (err) {
    console.log(
      "ADMIN ORDER STATUS UPDATE ERROR:",
      err
    );

    res.status(500).json({
      error: "Failed to update order status",
    });
  }
});

module.exports = router;