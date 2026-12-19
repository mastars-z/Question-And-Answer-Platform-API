import "dotenv/config";
import app from "./app.js";

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`KnowledgeHub API running on port ${PORT}`);
});

// Handle unexpected server errors
server.on("error", (error) => {
  console.error("Server error:", error.message);
  process.exit(1);
});

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("Shutting down KnowledgeHub API...");

  server.close(() => {
    console.log("Server closed.");
    process.exit(0);
  });
});
