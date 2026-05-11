const db = require("../../Model/dbConnect");

const getMonthlyReport = (req, res) => {
    const { month } = req.params;

    const query = `
        SELECT s.name AS student_name,s.class,f.amount AS fees,DATE_FORMAT(f.created_at, '%b') AS month FROM fees f
        JOIN students s ON f.student_id = s.student_id WHERE DATE_FORMAT(f.created_at, '%b') = ?`;

    db.query(query, [month], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).send(err);
        }

        res.json(result);
    });
};

module.exports = { getMonthlyReport };














        // // 🔥 fallback dummy data
        // if (!result || result.length === 0) {
        //     return res.json([
        //         { student_name: "Riya", class: "10", fees: 5000, month },
        //         { student_name: "Aman", class: "9", fees: 4000, month }
        //     ]);
        
