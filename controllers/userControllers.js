const User = require("../models/userModel")
const bcryptjs = require('bcryptjs')

async function register(req, res){
    try{
        console.log(req.body)
        const {name, email, password, contactNumber,} = req.body
        if(!name || !email || !password || !contactNumber){
            return res. status(400).send({msg:"Required"})
        }
        const existingUser = await User.findOne({email:email})
        console.log(existingUser)
        if(existingUser){
            return res.status(200).send({msg:"user already exist", success:false})
        }
        const salt = bcryptjs.getsaltSync(8)
        const bcryptPassword = bcryptjs.hashSync(password,salt)
        console.log(bcryptPassword)
        const profileImage = req.file ? `upload/profile/${req.file.filename}`: null

        const newUser = await User.create({
            name:name,
            email:email,
            password:bcryptPassword,
            contactNumber:contactNumber,
            profileImage:profileImage
        })
        console.log(newUser)
        res.status(202).send({msg:"User Created Successfully", success:true})

    }catch(error){
        res.status(500).send({msg:"server Error"})
    }
}
function login(req, res){
    try{

    }catch(error){
        res.status(500).send({msg:"server Error"})
    }
}
function getUserInfo(req, res){
    try{

    }catch(error){
        res.status(500).send({msg:"server Error"})
    }
}
function getAllUsers(req, res){
    try{

    }catch(error){
        res.status(500).send({msg:"server Error"})
    }
}
function getAllManagers(req, res){
    try{


    }catch(error){
        res.status(500).send({msg:"server Error"})
    }
}
function updateprofile(req, res){
    try{

    }catch(error){
        res.status(500).send({msg:"server Error"})
    }
}
function passwordUpdate(req, res){
    try{

    }catch(error){
        res.status(500).send({msg:"server Error"})
    }
}

module.exports = {
    register, login, getUserInfo, getAllUsers, getAllManagers,passwordUpdate,updateprofile
}