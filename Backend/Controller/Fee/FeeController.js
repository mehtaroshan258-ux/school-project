const db = require("../../Model/dbConnect");

// Get All Fees
const getAllFees = (req, res) => {
    db.query(
        "SELECT * FROM fees ORDER BY created_at DESC",
        (err, result) => {
            if (err) {
                console.error("Error fetching fees:", err);
                return res.status(500).send(err);
            }
            res.json(result || []);
        }
    );
};

// Create Fee
const createFee = (req, res) => {
    const { student_id, fee_type, amount, due_date, academic_year } = req.body;
    
    if (!student_id || !amount || !due_date) {
        return res.status(400).json({ message: "Missing required fields" });
    }
    
    const fee_id = 'FEE' + Date.now();
    
    const sql = `
        INSERT INTO fees (fee_id, student_id, fee_type, amount, due_date, academic_year, status) 
        VALUES (?, ?, ?, ?, ?, ?, 'Pending')
    `;
    
    db.query(sql, [fee_id, student_id, fee_type, amount, due_date, academic_year || '2025-26'], (err) => {
        if (err) {
            console.error("Error creating fee:", err);
            return res.status(500).send(err);
        }
        res.json({ message: "Fee created successfully", fee_id });
    });
};

// Mark Fee as Paid
const markFeeAsPaid = (req, res) => {
    const { fee_id } = req.params;
    const { payment_method, transaction_id } = req.body;
    
    const sql = `
        UPDATE fees 
        SET status = 'Paid', payment_method = ?, transaction_id = ?
        WHERE fee_id = ?
    `;
    
    db.query(sql, [payment_method || 'Cash', transaction_id || ('TXN' + Date.now()), fee_id], (err) => {
        if (err) {
            console.error("Error updating fee:", err);
            return res.status(500).send(err);
        }
        res.json({ message: "Payment recorded successfully" });
    });
};

module.exports = {
    getAllFees,
    createFee,
    markFeeAsPaid
};