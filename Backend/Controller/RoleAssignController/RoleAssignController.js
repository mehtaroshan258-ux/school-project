const db = require("../../Model/dbConnect");

const assignRole = (req, res) => {
    const { user_id, roleid } = req.body;

    db.query(
        "SELECT rolename FROM role WHERE roleid=?",
        [roleid],
        (err, roleData) => {

            if (err) return res.send(err);
            if (roleData[0].rolename === "Admin") {

                db.query(
                    `SELECT * FROM role_assign ra JOIN role r ON r.roleid = ra.roleid WHERE r.rolename = 'Admin'`,
                    (err, adminData) => {
                        if (err) return res.send(err);
                        if (adminData.length > 0 && adminData[0].user_id !== user_id) {

                            return res.send({
                                message: "Admin already assigned to another user"
                            });

                        }

                        db.query(
                            "SELECT * FROM role_assign WHERE user_id=?",
                            [user_id],
                            (err, data) => {
                                if (err) return res.send(err);
                                if (data.length > 0) {

                                    db.query(
                                        "UPDATE role_assign SET roleid=? WHERE user_id=?",
                                        [roleid, user_id],
                                        (err) => {
                                            if (err) return res.send(err);

                                            res.send({
                                                message: "Admin role updated"
                                            });

                                        });

                                } else {

                                    db.query(
                                        "INSERT INTO role_assign(user_id,roleid) VALUES(?,?)",
                                        [user_id, roleid],
                                        (err) => {
                                            if (err) return res.send(err);

                                            res.send({
                                                message: "Admin assigned"
                                            });

                                        });

                                }

                            });

                    });

            } else {

                db.query(
                    "SELECT * FROM role_assign WHERE user_id=?",
                    [user_id],
                    (err, data) => {
                        if (err) return res.send(err);
                        if (data.length > 0) {

                            db.query(
                                "UPDATE role_assign SET roleid=? WHERE user_id=?",
                                [roleid, user_id],
                                (err) => {

                                    if (err) return res.send(err);

                                    res.send({
                                        message: "Role Updated"
                                    });

                                });

                        } else {


                            db.query(
                                "INSERT INTO role_assign(user_id,roleid) VALUES(?,?)",
                                [user_id, roleid],
                                (err) => {

                                    if (err) return res.send(err);

                                    res.send({
                                        message: "Role Assigned"
                                    });

                                });

                        }

                    });

            }

        });

};

module.exports = { assignRole };