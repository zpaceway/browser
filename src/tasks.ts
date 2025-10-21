export type Task = {
  id: string;
  action: "navigate" | "reload" | "back" | "forward" | "close" | "tabs";
  args: Record<string, unknown>;
  onComplete: (result: unknown) => void;
};

class Manager {
  private tasks: Task[] = [];
  private pendingTasks: Map<string, Task> = new Map();

  async enqueue(task: Task) {
    console.log("Enqueuing task:", task);
    this.tasks.push(task);
    this.pendingTasks.set(task.id, task);
  }

  getTask() {
    const task = this.tasks.shift();
    if (task) {
      return {
        id: task.id,
        action: task.action,
        args: task.args,
      };
    }
    return null;
  }

  postTaskResult(id: string, result: unknown) {
    const task = this.pendingTasks.get(id);
    if (task) {
      task.onComplete(result);
      this.pendingTasks.delete(id);
    }
  }
}

const manager = new Manager();

export { manager };
