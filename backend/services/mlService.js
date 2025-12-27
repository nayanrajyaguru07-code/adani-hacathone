const { spawn } = require("child_process");
const path = require("path");

const runPrediction = async (inputData) => {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(__dirname, "../../ml/predict.py");

    // Pass input data as a JSON string argument or stdin
    // For simplicity, we'll assume the script runs on saved CSV or returns a static demo prediction if no input
    const pythonProcess = spawn("python", [scriptPath]);

    let result = "";
    let error = "";

    pythonProcess.stdout.on("data", (data) => {
      result += data.toString();
    });

    pythonProcess.stderr.on("data", (data) => {
      error += data.toString();
    });

    pythonProcess.on("close", (code) => {
      if (code !== 0) {
        reject(`ML Script exited with code ${code}. Error: ${error}`);
      } else {
        try {
          // Parse JSON output from Python
          const jsonResult = JSON.parse(result);
          resolve(jsonResult);
        } catch (e) {
          reject("Failed to parse ML output");
        }
      }
    });
  });
};

module.exports = { runPrediction };
