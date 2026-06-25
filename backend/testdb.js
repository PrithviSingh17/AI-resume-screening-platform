const { Client } = require("pg");

const client = new Client({
  host: "localhost",
  port: 5433,
  user: "postgres",
  password: "Ronaldo@1807",
  database: "resume_screening_db",
});

client.connect()
  .then(() => {
    console.log("✅ Connected successfully!");
    return client.end();
  })
  .catch((err) => {
    console.error("❌ Connection failed:", err.message);
  });