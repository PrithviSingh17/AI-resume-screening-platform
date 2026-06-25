const fs = require("fs");
const pdfParse = require("pdf-parse");

const extractText = async (filePath) => {
    const buffer = fs.readFileSync(filePath);

    console.log("Buffer Size:", buffer.length);

    const data = await pdfParse(buffer);

    console.log(data);

    return data.text;
};

module.exports = {
    extractText,
};