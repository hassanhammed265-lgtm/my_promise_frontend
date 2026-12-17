import { useContext, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { HiX } from "react-icons/hi";

import {
  FaCalendarDays,
  FaCheck,
  FaChevronDown,
  FaCircleCheck,
  FaEnvelope,
  FaHandshake,
  FaLocationDot,
  FaPhone,
  FaStar,
  FaTag,
  FaUser,
  FaUserShield,
} from "react-icons/fa6";
import { storeContext } from "../context/storeContext";

const emptyForm = {
  title: "",
  description: "",
  fullName: "",
  gender: "",
  nextOfKin: "",
  phone: "",
  email: "",
  address: "",
  dueDate: "",
  categoryId: "",
};

// yyyy-mm-dd for <input type="date"> (due dates are stored as UTC midnight)
function toDateInput(date) {
  return date ? new Date(date).toISOString().slice(0, 10) : "";
}

function todayInput() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

function toFormValues(promise) {
  if (!promise) return emptyForm;
  return {
    title: promise.title || "",
    description: promise.description || "",
    fullName: promise.fullName || "",
    gender: promise.gender || "",
    nextOfKin: promise.nextOfKin || "",
    phone: promise.phone || "",
    email: promise.email || "",
    address: promise.address || "",
    dueDate: toDateInput(promise.dueDate),
    categoryId: promise.categoryId ? String(promise.categoryId) : "",
  };
}

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-3 text-gray-900 shadow-sm transition-all placeholder:text-gray-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/25";

function Field({ id, label, icon: Icon, required, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-broken-500"> *</span>}
      </label>
      <div className="relative mt-1">
        {Icon && (
          <Icon
            className="pointer-events-none absolute left-3 top-3.5 text-gray-400"
            aria-hidden="true"
          />
        )}
        {children}
      </div>
    </div>
  );
}

/**
 * Modal form for making a new promise, or editing one when `promise` is passed.
 * Calls onSaved(savedPromise) after the backend accepts it.
 */
function PromiseForm({ promise, categories, onClose, onSaved }) {
  const { apiUrl, token } = useContext(storeContext);
  const [form, setForm] = useState(() => toFormValues(promise));
  const [isSaving, setIsSaving] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [savedPromise, setSavedPromise] = useState(null);
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const categoryPickerRef = useRef(null);
  const categoryTriggerRef = useRef(null);
  const isEditing = Boolean(promise);
  const selectedCategory = categories.find(
    (c) => String(c.id) === form.categoryId,
  );

  useEffect(() => {
    if (!isCategoryMenuOpen) return;
    const handlePointerDown = (event) => {
      if (!categoryPickerRef.current?.contains(event.target)) {
        setIsCategoryMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsCategoryMenuOpen(false);
        categoryTriggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCategoryMenuOpen]);

  function handleClose() {
    if (isSuccess) {
      onSaved(savedPromise);
      return;
    }
    onClose();
  }

  // Close on Escape
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key !== "Escape") return;
      if (isSuccess) onSaved(savedPromise);
      else onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isSuccess, onClose, onSaved, savedPromise]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const required = [
      "title",
      "fullName",
      "gender",
      "phone",
      "email",
      "nextOfKin",
      "address",
    ];
    if (required.some((key) => !form[key].trim())) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!form.categoryId) {
      toast.error("Please choose what kind of promise this is");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch(
        isEditing
          ? `${apiUrl}/promise/update/${promise.id}`
          : `${apiUrl}/promise/create`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...form,
            categoryId: Number(form.categoryId),
            dueDate: form.dueDate || null,
          }),
        },
      );
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        // Joi validation errors come back as an array, other errors as { message }
        const message = Array.isArray(data)
          ? data.map((err) => err.message).join(", ")
          : data?.message ||
            data?.error ||
            `Could not save your promise (${response.status})`;
        toast.error(message);
        return;
      }

      if (!data || typeof data !== "object") {
        toast.error(
          "The server returned an invalid response. Please try again.",
        );
        return;
      }

      if (isEditing) {
        toast.success(data.message || "Promise saved successfully");
        onSaved(data.promise || null);
      } else {
        setSavedPromise(data.promise || null);
        setIsSuccess(true);
      }
    } catch (error) {
      console.log(error);
      toast.error("Unable to reach the server. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isSuccess) {
    return (
      <div
        className="fixed inset-0 z-100 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4"
        onMouseDown={(e) => e.target === e.currentTarget && handleClose()}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="promise-success-title"
          className="relative w-full max-w-lg overflow-hidden rounded-t-3xl bg-white px-6 py-10 text-center shadow-2xl shadow-black/25 ring-1 ring-white/20 sm:rounded-3xl sm:px-10"
        >
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-green-400 via-emerald-500 to-lime-400" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-green-100/70 blur-3xl" />
          <button
            type="button"
            onClick={handleClose}
            className="absolute right-4 top-4 rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            aria-label="Close confirmation"
          >
            <HiX className="h-5 w-5" />
          </button>
          <div
            className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-green-100 via-emerald-100 to-lime-100 shadow-lg shadow-green-200/70 ring-4 ring-green-50"
            aria-hidden="true"
          >
            <FaCircleCheck className="h-16 w-16 text-green-600 drop-shadow-sm" />
            <FaStar className="absolute -right-1 top-1 h-6 w-6 text-emerald-500 motion-safe:animate-pulse" />
            <FaStar className="absolute -bottom-1 left-0 h-4 w-4 text-lime-500 motion-safe:animate-pulse" />
          </div>
          <div role="status" aria-live="polite">
            <h2
              id="promise-success-title"
              className="mt-6 bg-gradient-to-r from-green-700 via-emerald-600 to-lime-600 bg-clip-text text-3xl font-bold text-transparent"
            >
              Promise made!
            </h2>
            <p className="mt-3 text-gray-600">
              Your promise
              {savedPromise?.title || form.title
                ? ` to "${savedPromise?.title || form.title}"`
                : ""}{" "}
              has been saved successfully.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="mt-8 w-full rounded-lg bg-gradient-to-r from-green-600 to-emerald-500 px-6 py-3 font-semibold text-white shadow-lg shadow-green-200 transition-all hover:from-green-700 hover:to-emerald-600 hover:shadow-green-300 sm:w-auto"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-100 flex items-end justify-center bg-ink-900/70 backdrop-blur-md sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="promise-form-title"
        className="relative flex max-h-[95vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl shadow-black/30 ring-1 ring-white/20 sm:rounded-3xl"
      >
        {/* Heading */}
        <div className="relative flex items-start justify-between gap-4 border-b border-gray-100 bg-gradient-to-r from-ink-900 via-ink-800 to-brand-900 px-5 py-5 text-white sm:px-6">
          <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-20 h-40 w-40 rounded-full bg-brand-400/20 blur-3xl" />
          <div className="relative flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-300 to-brand-700 shadow-lg shadow-black/20 ring-1 ring-white/25">
              <FaHandshake className="h-5 w-5 text-white" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-200">
                PromiseApp
              </p>
              <h2
                id="promise-form-title"
                className="mt-0.5 text-lg font-bold tracking-tight sm:text-xl"
              >
                {isEditing ? "Edit promise" : "Make a promise"}
              </h2>
              <p className="mt-1 text-sm text-gray-300">
                {isEditing
                  ? "Update the details of this promise."
                  : "Write down what you are promising and to whom."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="relative rounded-xl border border-white/10 bg-white/5 p-2 text-gray-300 transition-colors hover:bg-white/15 hover:text-white focus:outline-none focus:ring-2 focus:ring-brand-300"
            aria-label="Close form"
          >
            <HiX className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
          noValidate
        >
          <div className="space-y-5 overflow-y-auto bg-gradient-to-b from-paper/60 to-white px-5 py-5 sm:px-6">
            {/* The promise */}
            <Field
              id="title"
              label="What are you promising?"
              icon={FaHandshake}
              required
            >
              <input
                id="title"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Pay back the ₦20,000 I borrowed"
                className={inputClass}
                maxLength={120}
                autoFocus
              />
            </Field>

            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-700"
              >
                Details
              </label>
              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={3}
                maxLength={1000}
                placeholder="Any extra details about this promise"
                className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-gray-900 shadow-sm transition-all placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/25"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div ref={categoryPickerRef} className="relative">
                <Field
                  id="categoryId"
                  label="Kind of promise"
                  icon={FaTag}
                  required
                >
                  <button
                    ref={categoryTriggerRef}
                    id="categoryId"
                    type="button"
                    role="combobox"
                    aria-label="Kind of promise"
                    aria-haspopup="listbox"
                    aria-expanded={isCategoryMenuOpen}
                    aria-controls="promise-category-options"
                    onClick={() => setIsCategoryMenuOpen((open) => !open)}
                    className={`${inputClass} flex items-center justify-between gap-2 text-left ${
                      selectedCategory ? "text-gray-900" : "text-gray-400"
                    }`}
                  >
                    <span className="truncate">
                      {selectedCategory?.name ||
                        (categories.length
                          ? "Choose a category"
                          : "Loading categories...")}
                    </span>
                    <FaChevronDown
                      className={`shrink-0 text-brand-600 transition-transform duration-200 ${
                        isCategoryMenuOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </Field>
                {isCategoryMenuOpen && categories.length > 0 && (
                  <div
                    id="promise-category-options"
                    role="listbox"
                    aria-label="Promise categories"
                    className="absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-2xl border border-white/70 bg-white p-1.5 shadow-2xl shadow-ink-900/20 ring-1 ring-gray-200/80"
                  >
                    <p className="px-3 pb-1.5 pt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">
                      Choose a category
                    </p>
                    <div className="max-h-64 space-y-0.5 overflow-y-auto">
                      {categories.map((category) => {
                        const isSelected =
                          String(category.id) === form.categoryId;
                        return (
                          <button
                            key={category.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              setForm((prev) => ({
                                ...prev,
                                categoryId: String(category.id),
                              }));
                              setIsCategoryMenuOpen(false);
                              categoryTriggerRef.current?.focus();
                            }}
                            className={`group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                              isSelected
                                ? "bg-brand-50 text-brand-800"
                                : "text-gray-700 hover:bg-gray-50"
                            }`}
                          >
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                                isSelected
                                  ? "bg-brand-600 text-white shadow-sm shadow-brand-900/20"
                                  : "bg-gray-100 text-gray-500 group-hover:bg-brand-100 group-hover:text-brand-700"
                              }`}
                            >
                              <FaTag className="h-3 w-3" aria-hidden="true" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-bold">
                                {category.name}
                              </span>
                              {category.description && (
                                <span className="mt-0.5 block truncate text-xs text-gray-500">
                                  {category.description}
                                </span>
                              )}
                            </span>
                            {isSelected && (
                              <FaCheck
                                className="mr-1 shrink-0 text-brand-600"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                {selectedCategory?.description && (
                  <p className="mt-2 rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-800 ring-1 ring-brand-100">
                    {selectedCategory.description}
                  </p>
                )}
              </div>

              <Field id="dueDate" label="Due date" icon={FaCalendarDays}>
                <input
                  id="dueDate"
                  name="dueDate"
                  type="date"
                  value={form.dueDate}
                  onChange={handleChange}
                  min={isEditing ? undefined : todayInput()}
                  className={inputClass}
                />
              </Field>
            </div>

            {/* The person */}
            <fieldset className="space-y-5 rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-50/70 to-white p-4 sm:p-5">
              <legend className="rounded-full border border-brand-100 bg-white px-3 py-1 text-sm font-bold text-brand-800 shadow-sm">
                Who is the promise to?
              </legend>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="fullName" label="Full name" icon={FaUser} required>
                  <input
                    id="fullName"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="e.g. Ada Okafor"
                    className={inputClass}
                  />
                </Field>

                <div>
                  <span className="block text-sm font-medium text-gray-700">
                    Gender<span className="text-broken-500"> *</span>
                  </span>
                  <div className="mt-1 grid grid-cols-2 gap-2">
                    {["male", "female"].map((gender) => (
                      <label
                        key={gender}
                        className={`flex cursor-pointer items-center justify-center rounded-lg border py-2.5 text-sm font-medium capitalize transition-colors ${
                          form.gender === gender
                            ? "border-brand-500 bg-brand-50 text-brand-800 shadow-sm ring-2 ring-brand-500/15"
                            : "border-gray-200 bg-white text-gray-600 hover:border-brand-200 hover:bg-brand-50/50"
                        }`}
                      >
                        <input
                          type="radio"
                          name="gender"
                          value={gender}
                          checked={form.gender === gender}
                          onChange={handleChange}
                          className="sr-only"
                        />
                        {gender}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="phone" label="Phone number" icon={FaPhone} required>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    autoComplete="tel"
                    placeholder="e.g. 0803 123 4567"
                    className={inputClass}
                  />
                </Field>

                <Field
                  id="email"
                  label="Email address"
                  icon={FaEnvelope}
                  required
                >
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                    placeholder="e.g. ada@example.com"
                    className={inputClass}
                  />
                </Field>
              </div>

              <Field
                id="nextOfKin"
                label="Next of kin"
                icon={FaUserShield}
                required
              >
                <input
                  id="nextOfKin"
                  name="nextOfKin"
                  value={form.nextOfKin}
                  onChange={handleChange}
                  placeholder="Someone who can vouch for this promise"
                  className={inputClass}
                />
              </Field>

              <Field id="address" label="Address" icon={FaLocationDot} required>
                <input
                  id="address"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  autoComplete="street-address"
                  placeholder="e.g. 12 Ago-Iwoye Road, Ogun State"
                  className={inputClass}
                />
              </Field>
            </fieldset>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-gray-200 px-5 py-2.5 font-semibold text-gray-700 transition-all hover:border-gray-300 hover:bg-paper focus:outline-none focus:ring-2 focus:ring-brand-400 focus:ring-offset-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 px-6 py-2.5 font-bold text-white shadow-lg shadow-brand-900/20 transition-all hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-brand-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Make promise"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PromiseForm;
