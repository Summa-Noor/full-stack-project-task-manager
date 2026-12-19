/**
 * Signup.jsx
 * What: Registration form. The backend creates the account AND logs the user in.
 */
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout.jsx";
import FormField from "../components/FormField.jsx";
import { PasswordInput } from "../components/FormControls.jsx";
import { Spinner } from "../components/Feedback.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { useToast } from "../hooks/useToast.js";
import { getErrorMessage, getFieldErrors } from "../services/api.js";

export default function Signup() {
  const { signup } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: undefined }));
  };

  // Same rules as the backend (the backend still re-checks everything)
  const validate = () => {
    const found = {};
    if (form.name.trim().length < 2) found.name = "Name must be at least 2 characters";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) found.email = "Please enter a valid email";
    if (form.password.length < 8) found.password = "Password must be at least 8 characters";
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) found.password = "Password needs a letter and a number";
    if (form.confirmPassword !== form.password) found.confirmPassword = "Passwords do not match";
    return found;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return; // ignore a second click while the first request is running
    const found = validate();
    if (Object.keys(found).length) return setErrors(found);

    setSubmitting(true);
    setFormError("");
    try {
      await signup({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      toast.success("Account created! Please log in.");
      navigate("/login", { replace: true });
    } catch (err) {
      setFormError(getErrorMessage(err));
      setErrors(getFieldErrors(err));
      setSubmitting(false);
    }
  };

  const cls = (n) => `input ${errors[n] ? "input-error" : ""}`;

  return (
    <AuthLayout title="Create your account" subtitle="Start organizing your work in minutes"
      footer={<>Already have an account? <Link to="/login" className="font-medium text-accent hover:underline">Log in</Link></>}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && <p role="alert" className="tint-pink rounded-lg px-3 py-2 text-sm">{formError}</p>}
        <FormField label="Full name" htmlFor="name" error={errors.name}>
          <input id="name" name="name" autoComplete="name" value={form.name} onChange={handleChange} className={cls("name")} placeholder="Your name" />
        </FormField>
        <FormField label="Email" htmlFor="email" error={errors.email}>
          <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} className={cls("email")} placeholder="you@example.com" />
        </FormField>
        <FormField label="Password" htmlFor="password" error={errors.password} hint="At least 8 characters, with a letter and a number">
          <PasswordInput id="password" name="password" autoComplete="new-password" value={form.password} onChange={handleChange} error={errors.password} />
        </FormField>
        <FormField label="Confirm password" htmlFor="confirmPassword" error={errors.confirmPassword}>
          <PasswordInput id="confirmPassword" name="confirmPassword" autoComplete="new-password" value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} />
        </FormField>
        <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
          {submitting && <Spinner size={16} />} {submitting ? "Creating account..." : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}
