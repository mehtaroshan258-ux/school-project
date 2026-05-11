const db = require("../../Model/dbConnect");

exports.addTopic = (req, res) => {
  const { syllabus_id, title } = req.body;

  db.query(
    "INSERT INTO topics (syllabus_id, title, status) VALUES (?, ?, 'pending')",
    [syllabus_id, title],
    (err, result) => {
      if (err) return res.status(500).send(err);

      res.send({
        topic_id: result.insertId,
        title,
        status: "pending"
      });
    }
  );
};

exports.getTopics = (req, res) => {
  const { syllabus_id } = req.params;

  db.query(
    "SELECT * FROM topics WHERE syllabus_id=?",
    [syllabus_id],
    (err, result) => {
      if (err) return res.status(500).send(err);
      res.send(result);
    }
  );
};

exports.updateStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  db.query(
    "UPDATE topics SET status=? WHERE topic_id=?",
    [status, id],
    (err) => {
      if (err) return res.status(500).send(err);
      res.send({ message: "Updated" });
    }
  );
};