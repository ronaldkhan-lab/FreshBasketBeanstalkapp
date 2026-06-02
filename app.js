const express = require("express");
const mysql = require("mysql2/promise");

const app = express();
const port = process.env.PORT || 8080;

app.set("view engine", "ejs");

async function getConnection() {
    return mysql.createConnection({
        host: process.env.RDS_HOSTNAME,
        user: process.env.RDS_USERNAME,
        password: process.env.RDS_PASSWORD,
        database: process.env.RDS_DB_NAME,
        port: process.env.RDS_PORT});}

app.get("/", async (req, res) => {

    let dbStatus = "Connected";
    let serverTime = "Unavailable";

    try {
        const connection = await getConnection();

        await connection.execute(`
            CREATE TABLE IF NOT EXISTS visits (
                id INT AUTO_INCREMENT PRIMARY KEY,
                visit_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )`);

        await connection.execute(
            "INSERT INTO visits () VALUES ()");

        const [rows] = await connection.execute(
            "SELECT COUNT(*) AS totalVisits FROM visits");

        const [timeRows] = await connection.execute(
            "SELECT NOW() AS currentTime");

        serverTime = timeRows[0].currentTime;
        const visitCount = rows[0].totalVisits;

        await connection.end();

        res.render("index", {
            visitCount,
            serverTime,
            dbStatus});

    } catch (err) {

        dbStatus = "Database Connection Failed";

        res.render("index", {
            visitCount: 0,
            serverTime: "Unavailable",
            dbStatus});}});

app.listen(port, () => {
    console.log(`FreshBasket running on port ${port}`);});
