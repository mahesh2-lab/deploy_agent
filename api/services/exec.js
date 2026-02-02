// services/exec.js
import { exec } from "child_process";

export function run(cmd, cwd = null) {
  return new Promise((resolve, reject) => {
    exec(cmd, { cwd }, (err, stdout, stderr) => {
      if (err) reject(stderr);
      else resolve(stdout);
    });
  });
}

export function runStream(cmd, cwd = null, onData = null) {
  return new Promise((resolve, reject) => {
    const process = exec(cmd, { cwd }, (err) => {
      if (err) reject(err);
      else resolve();
    });

    if (onData) {
      process.stdout.on("data", (data) => onData(data.toString()));
      process.stderr.on("data", (data) => onData(data.toString()));
    }
  });
}
