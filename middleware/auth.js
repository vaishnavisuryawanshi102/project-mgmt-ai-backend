const jwt = require('jsonwebtoken');
require('dotenv').config();

function auth(req, res, next) {
    try {
        const tokenReq = req.headers.authorization;

        console.log(tokenReq, "token in middleware");

        if (!tokenReq || !tokenReq.startsWith("Bearer ")) {
            return res.status(401).send({
                msg: "Not authorized",
                success: false
            });
        }

        const token = tokenReq.split(" ")[1];

        const decoderUser = jwt.verify(
            token,
            process.env.SECRET_KEY
        );

        console.log(decoderUser);

        req.user = decoderUser;

        next();

    } catch (error) {
        console.log("Auth Error:", error.message);

        return res.status(401).send({
            msg: "Invalid Token",
            success: false
        });
    }
}

function admin(req, res, next) {
    console.log("USER ROLE:", req.user?.role);

    if (req.user && req.user.role === 'admin') {
        return next();
    }

    return res.status(403).send({
        msg: "You are not admin",
        success: false
    });
}

function manager(req, res, next) {
    console.log("USER ROLE:", req.user?.role);

    if (req.user && req.user.role === 'manager') {
        return next();
    }

    return res.status(403).send({
        msg: "You are not manager",
        success: false
    });
}

module.exports = {
    auth,
    admin,
    manager
};