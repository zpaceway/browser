import express from "express";
import { manager } from "./tasks";

const server = express();

server.use(express.json());

server.post("/api/browser/tasks/", (req, res) => {
  const { action, args } = req.body;

  if (!action || !args)
    return res.send({
      status: "error",
      message: "'action' and 'args' are required",
      payload: req.body,
    });

  const taskId = crypto.randomUUID();

  manager.enqueue({
    id: taskId,
    action,
    args,
    onComplete: (result: unknown) => {
      res.send({
        status: "success",
        result,
      });
    },
  });
});

export default server;
