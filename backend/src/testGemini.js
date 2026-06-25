require("dotenv").config();

const { analyzeResume } = require("./services/geminiService");

(async () => {
  const resume = `
React Developer

Node.js

AWS

PostgreSQL

1 year experience
`;

  const jd = `
Looking for React Developer.

Skills:

React

Node.js

AWS

Docker

PostgreSQL
`;

  const result = await analyzeResume(
    resume,
    jd
  );

  console.log(result);
})();