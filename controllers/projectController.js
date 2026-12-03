const Project = require("../models/projectModel");
const mongoose = require("mongoose");

async function createProject(req, res) {
    try {
        const {
            title,
            description,
            startDate,
            endDate,
            members
        } = req.body;

        if (!title || !description || !startDate || !endDate) {
            return res.status(400).send({
                msg: "All required fields must be provided",
                success: false
            });
        }

        if (new Date(startDate) > new Date(endDate)) {
            return res.status(400).send({
                msg: "End date must be after start date",
                success: false
            });
        }

        const projectMembers = members || [];

        if (!Array.isArray(projectMembers)) {
            return res.status(400).send({
                msg: "Members must be an array",
                success: false
            });
        }

        const invalidMember = projectMembers.some(
            (id) => !mongoose.Types.ObjectId.isValid(id)
        );

        if (invalidMember) {
            return res.status(400).send({
                msg: "Invalid member ID",
                success: false
            });
        }

        const project = await Project.create({
            title,
            description,
            startDate,
            endDate,
            members: projectMembers,
            createdBy: req.user.id,
            updatedBy: req.user.id
        });

        res.status(201).send({
            msg: "Project created successfully",
            success: true,
            project
        });

    } catch (error) {
        res.status(500).send({
            msg: "Server Error",
            success: false
        });
    }
}

async function getAllProjects(req, res) {
    try {
        const projects = await Project.find()
            .populate("members", "name email role")
            .populate("createdBy", "name email")
            .populate("updatedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).send({
            projects,
            success: true
        });

    } catch (error) {
        res.status(500).send({
            msg: "Server Error",
            success: false
        });
    }
}

async function getProjectsByManager(req, res) {
    try {
        const projects = await Project.find({
            createdBy: req.user.id
        })
            .populate("members", "name email role")
            .sort({ createdAt: -1 });

        res.status(200).send({
            projects,
            success: true
        });

    } catch (error) {
        res.status(500).send({
            msg: "Server Error",
            success: false
        });
    }
}

async function getMyProjects(req, res) {
    try {
        const projects = await Project.find({
            members: req.user.id
        })
            .populate("members", "name email role")
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).send({
            projects,
            success: true
        });

    } catch (error) {
        res.status(500).send({
            msg: "Server Error",
            success: false
        });
    }
}
async function myProject(req, res) {
    try {
        const projectId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            return res.status(400).send({
                msg: "Invalid project ID",
                success: false
            });
        }

        const project = await Project.findById(projectId)
            .populate("members", "name email role")
            .populate("createdBy", "name email")
            .populate("updatedBy", "name email");

        if (!project) {
            return res.status(404).send({
                msg: "Project not found",
                success: false
            });
        }

        // Admin can view any project
        // Manager can view projects they created
        // User can view projects assigned to them
        const isAdmin = req.user.role === "admin";

        const isManager = String(project.createdBy._id) === req.user.id;

        const isMember = project.members.some(
            (member) => String(member._id) === req.user.id
        );

        if (!isAdmin && !isManager && !isMember) {
            return res.status(403).send({
                msg: "You are not authorized to view this project",
                success: false
            });
        }

        res.status(200).send({
            project,
            success: true
        });

    } catch (error) {
        res.status(500).send({
            msg: "Server Error",
            success: false
        });
    }
}


async function totalProjectsCount(req, res) {
    try {
        const totalProjects = await Project.countDocuments();

        res.status(200).send({
            totalProjects,
            success: true
        });

    } catch (error) {
        res.status(500).send({
            msg: "Server Error",
            success: false
        });
    }
}
async function editProject(req, res) {
    try {
        const projectId = req.params.id;

        const {
            title,
            description,
            startDate,
            endDate,
            members
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            return res.status(400).send({
                msg: "Invalid project ID",
                success: false
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).send({
                msg: "Project not found",
                success: false
            });
        }

        const isAdmin = req.user.role === "admin";
        const isManager = String(project.createdBy) === req.user.id;

        if (!isAdmin && !isManager) {
            return res.status(403).send({
                msg: "You are not authorized to edit this project",
                success: false
            });
        }

        const updatedStartDate = startDate || project.startDate;
        const updatedEndDate = endDate || project.endDate;

        if (new Date(updatedStartDate) > new Date(updatedEndDate)) {
            return res.status(400).send({
                msg: "End date must be after start date",
                success: false
            });
        }

        if (title !== undefined) project.title = title;
        if (description !== undefined) project.description = description;
        if (startDate !== undefined) project.startDate = startDate;
        if (endDate !== undefined) project.endDate = endDate;

        if (members !== undefined) {
            if (!Array.isArray(members)) {
                return res.status(400).send({
                    msg: "Members must be an array",
                    success: false
                });
            }

            const invalidMember = members.some(
                (id) => !mongoose.Types.ObjectId.isValid(id)
            );

            if (invalidMember) {
                return res.status(400).send({
                    msg: "Invalid member ID",
                    success: false
                });
            }

            project.members = members;
        }

        project.updatedBy = req.user.id;

        await project.save();

        res.status(200).send({
            msg: "Project updated successfully",
            success: true,
            project
        });

    } catch (error) {
        res.status(500).send({
            msg: "Server Error",
            success: false
        });
    }
}
async function projectStatusUpdate(req, res) {
    try {
        const projectId = req.params.id;
        const { status } = req.body;

        const allowedStatus = [
            "pending",
            "in-progress",
            "completed"
        ];

        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            return res.status(400).send({
                msg: "Invalid project ID",
                success: false
            });
        }

        if (!allowedStatus.includes(status)) {
            return res.status(400).send({
                msg: "Invalid project status",
                success: false
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).send({
                msg: "Project not found",
                success: false
            });
        }

        const isAdmin = req.user.role === "admin";
        const isManager = String(project.createdBy) === req.user.id;

        const isMember = project.members.some(
            (member) => String(member) === req.user.id
        );

        if (!isAdmin && !isManager && !isMember) {
            return res.status(403).send({
                msg: "You are not authorized to update this project",
                success: false
            });
        }

        project.status = status;
        project.updatedBy = req.user.id;

        await project.save();

        res.status(200).send({
            msg: "Project status updated successfully",
            success: true,
            project
        });

    } catch (error) {
        res.status(500).send({
            msg: "Server Error",
            success: false
        });
    }
}
async function deleteProject(req, res) {
    try {
        const projectId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            return res.status(400).send({
                msg: "Invalid project ID",
                success: false
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).send({
                msg: "Project not found",
                success: false
            });
        }

        const isAdmin = req.user.role === "admin";
        const isManager = String(project.createdBy) === req.user.id;

        if (!isAdmin && !isManager) {
            return res.status(403).send({
                msg: "You are not authorized to delete this project",
                success: false
            });
        }

        await Project.findByIdAndDelete(projectId);

        res.status(200).send({
            msg: "Project deleted successfully",
            success: true
        });

    } catch (error) {
        res.status(500).send({
            msg: "Server Error",
            success: false
        });
    }
}
module.exports = {
    createProject,
    getAllProjects,
    getProjectsByManager,
    getMyProjects,
    myProject,
    totalProjectsCount,
    editProject,
    projectStatusUpdate,
    deleteProject

}