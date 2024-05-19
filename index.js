const express = require("express");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const router = require("./routes");
const logger = require("./config/logger");
const mainRoutes = require("./routes");

const port = process.env.PORT || 4000;

dotenv.config();
const app = express();

// Logging middleware to log request and response data
app.use((req, res, next) => {
  logger.Logger.info(req.body);
  let oldSend = res.send;
  res.send = function (data) {
    // Check if data is a JSON string before parsing it
    try {
      const jsonData = JSON.parse(data);
      logger.Logger.info(jsonData);
    } catch (error) {
      // If parsing fails, log the data as is
      logger.Logger.info(data);
    }
    oldSend.apply(res, arguments);
  };
  next();
});

app.use(cors());
app.use(cookieParser());
app.use(express.json());

// Router middleware
app.use("/bawscript", mainRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  logger.Logger.error(err.stack);
  res.status(500).send("Something went wrong!");
});

app.listen(port, () => console.log(`Server running at port ${port}`));
