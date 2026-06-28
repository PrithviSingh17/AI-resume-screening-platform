const fs = require("fs");
const pdfParse = require("pdf-parse");

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const readPdfBuffer = async (filePath) => {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const buffer = fs.readFileSync(filePath);

    console.log("Buffer Size:", buffer.length);

    const header = buffer.toString("utf8", 0, 5);

    if (buffer.length > 1000 && header === "%PDF-") {
      return buffer;
    }

    await wait(150);
  }

  throw new Error("Uploaded PDF was not ready or invalid");
};

const extractText = async (filePath) => {
  const buffer = await readPdfBuffer(filePath);

  try {
    const data = await pdfParse(buffer);
    return data.text;
  } catch (error) {
    await wait(200);

    const retryBuffer = fs.readFileSync(filePath);
    const retryData = await pdfParse(retryBuffer);

    return retryData.text;
  }
};

module.exports = {
  extractText,
};