/** CreateTask.jsx: page with an empty TaskForm. POST /tasks, then back to the list. */
import { useNavigate } from "react-router-dom";
import TaskForm from "../components/TaskForm.jsx";
import * as taskService from "../services/taskService.js";
import { useToast } from "../hooks/useToast.js";

export default function CreateTask() {
  const navigate = useNavigate();
  const toast = useToast();

  // Errors thrown here are caught inside TaskForm and shown under the right fields.
  const handleCreate = async (data) => {
    await taskService.createTask(data);
    toast.success("Task created successfully");
    navigate("/tasks");
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h2 className="text-2xl font-bold">Create Task</h2>
        <p className="mt-1 text-sm text-muted">Add a new task to your list.</p>
      </div>
      <TaskForm submitLabel="Create task" onSubmit={handleCreate} onCancel={() => navigate("/tasks")} />
    </div>
  );
}
