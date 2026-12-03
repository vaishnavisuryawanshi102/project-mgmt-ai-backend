
const express = require('express');

const {
    register,
    login,
    getUserInfo,
    getAllUsers,
    getAllManagers,
    updateProfile,
    passwordUpdate
} = require('../controllers/userControllers');

const { auth, admin, manager } = require('../middleware/auth');
const upload = require('../middleware/multer');

const router = express.Router();

router.post('/register', upload.single('profileImage'), register);

router.post('/', login);

router.get('/', auth, getUserInfo);

router.put('/updateprofile', auth, updateProfile);

router.patch('/passwordUpdate', auth, passwordUpdate);

router.get('/getAllUsers', auth, admin, getAllUsers);

router.get('/getAllManagers', auth, admin, getAllManagers);

module.exports = router;
