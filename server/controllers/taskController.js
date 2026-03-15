const Task = require("../models/Task");
const User = require("../models/User");


////fetch all users////
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("name email");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

//create Task (only by admin)
const createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, priority, dueDate } = req.body;
    if (!title || !description || !assignedTo) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }
    const task = await Task.create({
      title,
      description,
      assignedTo,
      priority,
      dueDate,
      createdBy: req.user.id,
    });
    res.status(201).json(task);
  } catch (error) {
    console.log("CREATE TASK ERROR:", error);
    res.status(500).json({
      message: "Server Error",
    });
  }
};

//Get all tasks
const getTasks = async (req, res) => {
  try {
    let tasks;
    if(req.user.role === "admin"){
      tasks = await Task.find()
      .populate("assignedTo","name email")
      .populate("createdBy","name email");
    }else{
      tasks = await Task.find({ assignedTo: req.user.id })
        .populate("assignedTo", "name email")
        .populate("createdBy", "name email");
    }
      res.json(tasks);
  } catch (error) {
    console.log("GET TASK ERROR:", error);
    res.status(500).json({
      message: "Server error",
    });
  }
};

/// Update Task Status
const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const updateData = { status };
    if (status === "completed") {
      updateData.completedAt = new Date();
    }

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
    });
  }
};

//// delete task ////
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//// change role ////
const updateUserRole = async(req,res) => {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true}
    )
    res.josn(user)
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
}

module.exports = { getUsers, createTask, getTasks, updateTaskStatus, deleteTask,updateUserRole };
