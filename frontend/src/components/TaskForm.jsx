/**
 * TaskForm.jsx
 * What: Reusable form for creating and editing tasks.
 * Why: Keeps validation and form design consistent.
 * The styled dropdowns and calendar come from FormControls.jsx (shared with the Tasks filters).
 * Used by: CreateTask.jsx and EditTask.jsx
 */

import { useState } from "react";
import FormField from "./FormField.jsx";
import { Select, DatePicker, STATUS_DOTS, PRIORITY_DOTS } from "./FormControls.jsx";
import { Spinner } from "./Feedback.jsx";
import { getErrorMessage, getFieldErrors } from "../services/api.js";
import { STATUSES, PRIORITIES, toDateInputValue } from "../utils/format.js";

const EMPTY = {
  title: "",
  description: "",
  status: "Pending",
  priority: "Medium",
  dueDate: "",
};

/* ------------------------------------------------------------------ */
/* The task form itself                                                */
/* ------------------------------------------------------------------ */
export default function TaskForm({ initialTask, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState(
    initialTask
      ? {
          ...EMPTY,
          ...initialTask,
          dueDate: toDateInputValue(initialTask.dueDate),
        }
      : EMPTY
  );

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Sets one field by name and clears that field's error.
  // Used directly by Select and DatePicker (they give us a value, not an event).
  const setField = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  // For normal text inputs: read name/value from the event, then use setField.
  const handleChange = (e) => setField(e.target.name, e.target.value);

  // Basic frontend validation (the backend validates again).
  const validate = () => {
    const found = {};

    if (!values.title.trim()) {
      found.title = "Title is required";
    } else if (values.title.trim().length > 100) {
      found.title = "Title cannot exceed 100 characters";
    }

    if (values.description.length > 1000) {
      found.description = "Description cannot exceed 1000 characters";
    }

    return found;
  };

  // Submit form data to the backend.
  const handleSubmit = async (e) => {
    e.preventDefault();

    const found = validate();

    if (Object.keys(found).length) {
      return setErrors(found);
    }

    setSubmitting(true);
    setFormError("");

    try {
      await onSubmit({
        title: values.title.trim(),
        description: values.description.trim(),
        status: values.status,
        priority: values.priority,
        dueDate: values.dueDate || null, // empty date -> null (no due date)
      });
    } catch (err) {
      setErrors(getFieldErrors(err));
      setFormError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  // Default input styling with validation error support.
  const cls = (name) => `input ${errors[name] ? "input-error" : ""}`;

  return (
    <form onSubmit={handleSubmit} noValidate className="card space-y-5 p-5 sm:p-6">
      {/* General form error */}
      {formError && (
        <p role="alert" className="tint-pink rounded-lg px-3 py-2 text-sm">
          {formError}
        </p>
      )}

      {/* Task title */}
      <FormField label="Title *" htmlFor="title" error={errors.title}>
        <input
          id="title"
          name="title"
          className={cls("title")}
          value={values.title}
          onChange={handleChange}
          placeholder="e.g. Prepare weekly report"
          maxLength={120}
        />
      </FormField>

      {/* Task description */}
      <FormField
        label="Description"
        htmlFor="description"
        error={errors.description}
        hint="Optional, up to 1000 characters"
      >
        <textarea
          id="description"
          name="description"
          rows={4}
          className={`${cls("description")} !h-auto py-2`}
          value={values.description}
          onChange={handleChange}
          placeholder="Add more details..."
        />
      </FormField>

      {/* Status, Priority and Due Date */}
      <div className="grid gap-5 sm:grid-cols-3">
        <FormField label="Status" htmlFor="status" error={errors.status}>
          <Select
            id="status"
            value={values.status}
            options={STATUSES}
            dotClasses={STATUS_DOTS}
            error={errors.status}
            onChange={(v) => setField("status", v)}
          />
        </FormField>

        <FormField label="Priority" htmlFor="priority" error={errors.priority}>
          <Select
            id="priority"
            value={values.priority}
            options={PRIORITIES}
            dotClasses={PRIORITY_DOTS}
            error={errors.priority}
            onChange={(v) => setField("priority", v)}
          />
        </FormField>

        <FormField label="Due date" htmlFor="dueDate" error={errors.dueDate}>
          <DatePicker
            id="dueDate"
            value={values.dueDate}
            error={errors.dueDate}
            onChange={(v) => setField("dueDate", v)}
          />
        </FormField>
      </div>

      {/* Form actions */}
      <div className="flex justify-end gap-3 border-t border-line pt-5">
        <button type="button" className="btn btn-outline" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting && <Spinner size={16} />}
          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
