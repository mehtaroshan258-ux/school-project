const db = require("../../Model/dbConnect");

exports.addTopic = (req, res) => {
    const { subject_id, topic, description } = req.body;
    db.query("INSERT INTO syllabus (subject_id,topic,description) VALUES (?,?,?)",[subject_id, topic, description],
        (err, result) => {
            if (err) return res.status(500).send(err);
            res.send({ message: "Topic added" });
        }
    );
};

exports.getSyllabus = (req, res) => {
    const { subject_id } = req.params;
    db.query("SELECT * FROM syllabus WHERE subject_id=?",[subject_id],
        (err, result) => {
            if (err) return res.status(500).send(err);
            res.send(result);
        }
    );
};

exports.getSyllabusBySubject = (req, res) => {
  const { subject_id } = req.params;

  db.query(
    "SELECT * FROM syllabus WHERE subject_id = ?",
    [subject_id],
    (err, result) => {
      if (err) return res.status(500).send(err);
      res.send(result);
    }
  );
};

// GET TOPICS
exports.getTopics = (req, res) => {
  const { syllabus_id } = req.params;

  db.query(
    "SELECT * FROM topics WHERE syllabus_id = ?",
    [syllabus_id],
    (err, result) => {
      if (err) return res.status(500).send(err);
      res.send(result);
    }
  );
};

// ADD TOPIC
exports.addTopic = (req, res) => {
  const { syllabus_id, title } = req.body;

  db.query(
    "INSERT INTO topics (syllabus_id, title) VALUES (?, ?)",
    [syllabus_id, title],
    (err, result) => {
      if (err) return res.status(500).send(err);

      res.send({
        topic_id: result.insertId,
        syllabus_id,
        title,
        status: "pending"
      });
    }
  );
};

// UPDATE STATUS
exports.updateStatus = (req, res) => {
  const { topic_id } = req.params;
  const { status } = req.body;

  db.query(
    "UPDATE topics SET status=? WHERE topic_id=?",
    [status, topic_id],
    (err) => {
      if (err) return res.status(500).send(err);
      res.send({ message: "Updated" });
    }
  );
};