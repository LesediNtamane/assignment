const { corsPolicy } = require("./cors");
const { db } = require("./db");
const { env } = require("./env");

module.exports = {
  corsPolicy, //changed cors to corsPolicy
  db,
  env,
};
