
const User = require("../models/userModel");
const bcryptjs = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

// REGISTER USER
async function register(req, res) {
    try {
        console.log(req.body);

        const { name, email, password, contactNumber } = req.body;

        if (!name || !email || !password || !contactNumber) {
            return res.status(400).send({ msg: "Required" });
        }

        const existingUser = await User.findOne({ email: email });

        if (existingUser) {
            return res.status(400).send({
                msg: "User already exists",
                success: false
            });
        }

        const salt = bcryptjs.genSaltSync(8);
        const bcryptPassword = bcryptjs.hashSync(password, salt);

        const profileImage = req.file
            ? `upload/profile/${req.file.filename}`
            : null;

        const newUser = await User.create({
            name: name,
            email: email,
            password: bcryptPassword,
            contactNumber: contactNumber,
            profileImage: profileImage
        });

        console.log(newUser);

        return res.status(201).send({
            msg: "User Created Successfully",
            success: true
        });

    } catch (error) {
        console.log("Register Error:", error.message);
        return res.status(500).send({
            msg: "Server Error",
            error: error.message
        });
    }
}

// LOGIN USER
async function login(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).send({ msg: "Required" });
        }

        const existingUser = await User.findOne({ email: email });

        if (!existingUser) {
            return res.status(400).send({
                msg: "Please provide correct values",
                success: false
            });
        }

        const checkPassword = bcryptjs.compareSync(
            password,
            existingUser.password
        );

        if (!checkPassword) {
            return res.status(400).send({
                msg: "Please provide correct password",
                success: false
            });
        }

        const payload = {
            id: existingUser._id,
            role: existingUser.role
        };

        const token = jwt.sign(
            payload,
            process.env.SECRET_KEY,
            { expiresIn: "1hr" }
        );

        console.log(token, "TOKEN");

        return res.status(200).send({
            msg: "Login Successful",
            token: token,
            success: true
        });

    } catch (error) {
        console.log("Login Error:", error.message);
        return res.status(500).send({
            msg: "Server Error",
            error: error.message
        });
    }
}

// GET LOGGED USER INFO
async function getUserInfo(req, res) {
    try {
        const ID = req.user.id;

        console.log("Logged User ID:", ID);

        const loggedUser = await User.findById(ID).select("-password");

        if (!loggedUser) {return res.status(404).send({msg: "User not found",success: false});
        }

        const userData = {
            ...loggedUser.toObject(),
            profileImage: loggedUser.profileImage
                ? `http://localhost:7007/${loggedUser.profileImage}`
                : null
        };

        return res.status(200).send({
            msg: "User information fetched successfully",
            success: true,
            user: userData
        });

    } catch (error) {
        console.log("Get User Info Error:", error.message);
        return res.status(500).send({
            msg: "Server Error",
            error: error.message
        });
    }
}

// GET ALL USERS

async function getAllUsers(req, res) {
    try {
        const users = await User.find(
            {},
            { password: 0 }
        ).sort({ createdAt: -1 });

        const updatedUsers = users.map(user => ({
            ...user.toObject(),
            profileImage: user.profileImage
                ? `http://localhost:7007/${user.profileImage}`
                : null
        }));

        return res.status(200).send({
            msg: "All Users fetched successfully",
            users: updatedUsers,
            success: true
        });

    } catch (error) {
        console.log("Get All Users Error:", error.message);

        return res.status(500).send({
            msg: "Server Error",
            success: false
        });
    }
}

// GET ALL MANAGERS
async function getAllManagers(req, res) {
    try {
        const managers = await User.find(
            { role: "manager" },
            { password: 0 }
        ).sort({ createdAt: -1 });

        const updatedManagers = managers.map(user => ({
            ...user.toObject(),
            profileImage: user.profileImage
                ? `http://localhost:7007/${user.profileImage}`
                : null
        }));

        return res.status(200).send({
            managers: updatedManagers,
            success: true
        });

    } catch (error) {
        console.log("Get All Managers Error:", error.message);
        return res.status(500).send({
            msg: "Server Error",
            error: error.message
        });
    }
}

// UPDATE PROFILE
async function updateProfile(req, res) {
    try {

        // Profile update logic will be added here

        return res.status(200).send({
            msg: "Update Profile API",
            success: true
        });

    } catch (error) {
        console.log("Update Profile Error:", error.message);
        return res.status(500).send({
            msg: "Server Error",
            error: error.message
        });
    }
}

// PASSWORD UPDATE
async function passwordUpdate(req, res) {
    try {

        // Password update logic will be added here

        return res.status(200).send({
            msg: "Password Update API",
            success: true
        });

    } catch (error) {
        console.log("Password Update Error:", error.message);
        return res.status(500).send({
            msg: "Server Error",
            error: error.message
        });
    }
}

// EXPORT ALL FUNCTIONS
module.exports = {
    register,
    login,
    getUserInfo,
    getAllUsers,
    getAllManagers,
    updateProfile,
    passwordUpdate
};
