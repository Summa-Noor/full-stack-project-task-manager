/** EditTask.jsx: loads one task, fills TaskForm, saves with PUT /tasks/:id. */
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import TaskForm from "../components/TaskForm.jsx";
import { PageLoader, ErrorBanner } from "../components/Feedback.jsx";
import * as taskService from "../services/taskService.js";
import { getErrorMessage } from "../services/api.js";
import { useToast } from "../hooks/useToast.js";

export default function EditTask() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [task, setTask] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    taskService.getTask(id)
      .then((t) => !ignore && setTask(t))
      .catch((err) => !ignore && setError(getErrorMessage(err)));
    return () => { ignore = true; };
  }, [id]);

  const handleUpdate = async (data) => {
    await taskService.replaceTask(id, data);
    toast.success("Task updated successfully");
    navigate(`/tasks/${id}`);
  };

  if (error) return (
    <div className="space-y-4">
      <ErrorBanner message={error} />
      <Link to="/tasks" className="btn btn-outline">Back to tasks</Link>
    </div>
  );
  if (!task) return <PageLoader />;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h2 className="text-2xl font-bold">Edit Task</h2>
        <p className="mt-1 text-sm text-muted">Update the details below.</p>
      </div>
      <TaskForm initialTask={task} submitLabel="Save changes" onSubmit={handleUpdate} onCancel={() => navigate(`/tasks/${id}`)} />
    </div>
  );
}
