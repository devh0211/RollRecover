require('dotenv').config();
const app = require("./src/app");
const { connectDB, disconnectDB }= require("./db/db");

const PORT = process.env.PORT;

async function start() {
    await connectDB();
    app.listen(PORT, () => {
        console.log("Server is running at ", PORT);
    });
}

start().catch(error => {
    console.error("Server startup failed:", error.message);
    process.exitCode = 1;
});
