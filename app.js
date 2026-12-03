const express = require("express");
const path = require("path");
require("dotenv").config();

const cors = require("cors");
const { connectDB } = require("./config/db");

const userRoute = require("./routes/userRoute");
const projectRoute = require("./routes/projectRoute");

const app = express();
const PORT = process.env.PORT || 7007;

app.use(express.json());
app.use(cors());

app.use("/upload", express.static(path.join(__dirname, "upload")));

app.use("/user", userRoute);
app.use("/project", projectRoute);

app.get("/", (req, res) => {
    res.send("Hello World");
});

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server listening on port ${PORT}`);
        });
    } catch (error) {
        console.log("Server Error:", error.message);
    }
};

startServer();