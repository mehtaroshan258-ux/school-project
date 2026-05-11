const db = require("../../Model/dbConnect");

const getDashboardStats = (req, res) => {
  const stats = {};

  db.query("SELECT COUNT(*) AS total FROM students", (err, result) => {
    if (err) return res.send(err);
    stats.students = result[0].total;

    db.query("SELECT COUNT(*) AS total FROM teachers", (err, result) => {
      if (err) return res.send(err);
      stats.teachers = result[0].total;
      stats.employees = 0;

      db.query("SELECT SUM(amount) AS total FROM fees", (err, result) => {
        if (err) return res.send(err);
        stats.revenue = result[0].total || 0;
        res.send(stats);
      });

    });
  });
};



const getGraphData = (req, res) => {
  const data = {};

  db.query(
    `SELECT DATE_FORMAT(created_at, '%b') AS month,COUNT(*) AS total FROM students GROUP BY DATE_FORMAT(created_at, '%b') ORDER BY MIN(created_at)`,
    (err, result) => {
      if (err) return res.send(err);
      if (!result || result.length === 0) {
        data.students = [
          { month: "Jan", total: 10 },
          { month: "Feb", total: 20 },
          { month: "Mar", total: 35 },
          { month: "Apr", total: 50 },
        ];
      } else {
        data.students = result;
      }

      db.query(
        `SELECT DATE_FORMAT(created_at, '%b') AS month, SUM(amount) AS total FROM fees GROUP BY DATE_FORMAT(created_at, '%b') ORDER BY MIN(created_at)`,
        (err, result) => {
          if (err) return res.send(err);
          if (!result || result.length === 0) {
            data.revenue = [
              { month: "Jan", total: 5000 },
              { month: "Feb", total: 8000 },
              { month: "Mar", total: 12000 },
              { month: "Apr", total: 20000 },
            ];
          } else {
            data.revenue = result;
          }

          res.send(data);
        }
      );
    }
  );
};

module.exports = { getDashboardStats, getGraphData };