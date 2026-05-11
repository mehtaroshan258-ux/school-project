const db = require("../../Model/dbConnect");

const addRole = (req, res) => {
    const { roleid, rolename } = req.body;

    if (!roleid || !rolename) {
        return res.status(400).send({
            message: "Role ID and Role Name required"
        });
    }

    db.query("INSERT INTO role(roleid,rolename) VALUES(?,?)",
        [roleid, rolename],
        (err, result) => {
            if (err) {

                console.log(err);
                return res.status(500).send(err);
            }
            res.send({ message: "Role Added Successfully" });

        });

};

const getRoles = (req, res) => {

    db.query("SELECT * FROM role",
        (err, result) => {

            if (err) {
                console.log(err);
                return res.status(500).send(err);
            }

            res.send(result);

        });

};

module.exports = {addRole,getRoles};