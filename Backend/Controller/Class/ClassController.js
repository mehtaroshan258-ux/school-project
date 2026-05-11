const db = require("../../Model/dbConnect");

exports.createClass = (req, res) => {
    const { class_id, class_name } = req.body;

    db.query(
        "INSERT INTO classes (class_id, class_name) VALUES (?,?)",
        [class_id, class_name],
        (err) => {
            if (err) return res.status(500).send(err);

            // safe notification
            if (req.user && req.user.id) {
                db.query(
                    "INSERT INTO notifications (user_id,message) VALUES (?,?)",
                    [req.user.id, `New class ${class_name} added`]
                );
            }

            res.send({ message: "Class created" });
        }
    );
};

// GET ALL CLASSES
exports.getClasses = (req, res) => {

  const sql = `SELECT * FROM classes`;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).send(err);
    res.send(result);
  });
};