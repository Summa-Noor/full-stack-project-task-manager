/**
 * Login.jsx
 * What: Login form. On success the backend sets the session cookie and AuthContext
 *       stores the user; PublicRoute then redirects automatically.
 */
import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout.jsx";
import FormField from "../components/FormField.jsx";
import { PasswordInput } from "../components/FormControls.jsx";
import { Spinner } from "../components/Feedback.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { useToast } from "../hooks/useToast.js";
import { getErrorMessage, getFieldErrors } from "../services/api.js";

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.email.trim()) found.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) found.email = "Please enter a valid email";
    if (!form.password) found.password = "Password is required";
    if (Object.keys(found).length) return setErrors(found);

    setSubmitting(true);
    setFormError("");
    try {
      await login({ email: form.email.trim(), password: form.password });
      toast.success("Welcome back!");
    } catch (err) {
      setFormError(getErrorMessage(err));
      setErrors(getFieldErrors(err));
      setSubmitting(false); // on success this page unmounts, so no reset needed
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to manage your tasks"
      footer={<>Don't have an account? <Link to="/signup" className="font-medium text-accent hover:underline">Sign up</Link></>}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && <p role="alert" className="tint-pink rounded-lg px-3 py-2 text-sm">{formError}</p>}
        <FormField label="Email" htmlFor="email" error={errors.email}>
          <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange}
            className={`input ${errors.email ? "input-error" : ""}`} placeholder="you@example.com" />
        </FormField>
        <FormField label="Password" htmlFor="password" error={errors.password}>
          <PasswordInput id="password" name="password" autoComplete="current-password" value={form.password}
            onChange={handleChange} error={errors.password} placeholder="Your password" />
        </FormField>
        <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
          {submitting && <Spinner size={16} />} {submitting ? "Logging in..." : "Log in"}
        </button>
      </form>
    </AuthLayout>
  );
}
