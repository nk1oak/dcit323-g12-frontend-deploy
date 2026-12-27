import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

// ADJUST 1: backend address. Put VITE_API_URL=http://localhost:5000 in the frontend .env
const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:5000';
// ADJUST 2: use 'PATCH' if the backend update route is PATCH
const EDIT_METHOD = 'PATCH';
// ADJUST 3: match the backend validation rules (ask whoever wrote input validation)
const TITLE_MIN = 3;
const TITLE_MAX = 100;
const CONTENT_MIN = 10;
const CONTENT_MAX = 2000;

interface Option {
  _id: string;
  name: string;
}
type Ref = string | { _id: string };
interface NoticeResponse {
  _id: string;
  title: string;
  content: string;
  category: Ref;
  department: Ref;
}
interface FormValues {
  title: string;
  content: string;
  category: string;
  department: string;
}
type FormErrors = Partial<Record<keyof FormValues, string>>;

function refId(ref: Ref): string {
  return typeof ref === 'string' ? ref : ref._id;
}

// ADJUST 4: change 'token' if Em's login saves the JWT under another key
function authHeaders(): HeadersInit {
  const token = localStorage.getItem('TOKEN_KEY');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { headers: authHeaders() });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return (await res.json()) as T;
}

// Backend errors use { message } or { error }
function readMessage(body: unknown): string | undefined {
  if (typeof body !== 'object' || body === null) return undefined;
  if ('message' in body && typeof body.message === 'string') return body.message;
  if ('error' in body && typeof body.error === 'string') return body.error;
  return undefined;
}

function validate(v: FormValues): FormErrors {
  const errors: FormErrors = {};
  const title = v.title.trim();
  const content = v.content.trim();
  if (title.length < TITLE_MIN || title.length > TITLE_MAX) {
    errors.title = `Title must be ${TITLE_MIN} to ${TITLE_MAX} characters`;
  }
  if (content.length < CONTENT_MIN || content.length > CONTENT_MAX) {
    errors.content = `Details must be ${CONTENT_MIN} to ${CONTENT_MAX} characters`;
  }
  if (!v.category) errors.category = 'Choose a category';
  if (!v.department) errors.department = 'Choose a department';
  return errors;
}

const inputClass =
  'w-full rounded-lg border bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 ' +
  'focus:outline-none focus:ring-2 focus:ring-teal-700 dark:bg-slate-900 dark:text-slate-50 ' +
  'dark:focus:ring-teal-500';

function Field(props: {
  id: string;
  label: string;
  error?: string;
  counter?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between">
        <label htmlFor={props.id} className="text-sm font-medium">
          {props.label}
        </label>
        {props.counter && (
          <span className="text-xs text-slate-500 dark:text-slate-400">{props.counter}</span>
        )}
      </div>
      {props.children}
      {props.error && (
        <p id={`${props.id}-error`} className="mt-1 text-sm text-red-500" role="alert">
          {props.error}
        </p>
      )}
    </div>
  );
}

export default function NoticeForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [values, setValues] = useState<FormValues>({
    title: '',
    content: '',
    category: '',
    department: '',
  });
  const [categories, setCategories] = useState<Option[]>([]);
  const [departments, setDepartments] = useState<Option[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Load categories, departments and (in edit mode) the notice
  useEffect(() => {
    if (!localStorage.getItem('TOKEN_KEY')) {
      navigate('/login');
      return;
    }
    let cancelled = false;

    async function load() {
      try {
        const [cats, depts] = await Promise.all([
          fetchJson<Option[]>('/api/categories'),
          fetchJson<Option[]>('/api/departments'),
        ]);
        if (cancelled) return;
        setCategories(cats);
        setDepartments(depts);

        if (id) {
          const notice = await fetchJson<NoticeResponse>(`/api/notices/${id}`);
          if (cancelled) return;
          setValues({
            title: notice.title,
            content: notice.content,
            category: refId(notice.category),
            department: refId(notice.department),
          });
        }
      } catch {
        if (!cancelled) setServerError('Could not load the form. Is the backend running?');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  function update(field: keyof FormValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setServerError('');
    try {
      const res = await fetch(isEdit ? `${API_URL}/api/notices/${id}` : `${API_URL}/api/notices`, {
        method: isEdit ? EDIT_METHOD : 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          title: values.title.trim(),
          content: values.content.trim(),
          category: values.category,
          department: values.department,
        }),
      });
      const body: unknown = await res.json().catch(() => null);
      if (!res.ok) {
        setServerError(readMessage(body) ?? 'Could not save the notice');
        return;
      }
      const savedId =
        typeof body === 'object' && body !== null && '_id' in body && typeof body._id === 'string'
          ? body._id
          : id;
      navigate(savedId ? `/notices/${savedId}` : '/notices');
    } catch {
      setServerError('Network error. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="p-6 text-slate-500 dark:text-slate-400">Loading…</p>;
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-8 text-slate-900 dark:text-slate-50">
      <h1 className="mb-6 font-['Space_Grotesk'] text-2xl font-bold sm:text-3xl">
        {isEdit ? 'Edit notice' : 'Post a notice'}
      </h1>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-6"
      >
        {serverError && (
          <p
            role="alert"
            className="rounded-lg border border-red-500 bg-red-500/10 px-3 py-2 text-sm text-red-500"
          >
            {serverError}
          </p>
        )}

        <Field
          id="title"
          label="Title"
          error={errors.title}
          counter={`${values.title.length}/${TITLE_MAX}`}
        >
          <input
            id="title"
            type="text"
            value={values.title}
            onChange={(e) => update('title', e.target.value)}
            placeholder="e.g. Exam timetable is out"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'title-error' : undefined}
            className={`${inputClass} ${errors.title ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'}`}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="category" label="Category" error={errors.category}>
            <select
              id="category"
              value={values.category}
              onChange={(e) => update('category', e.target.value)}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? 'category-error' : undefined}
              className={`${inputClass} ${errors.category ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'}`}
            >
              <option value="">Choose a category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>

          <Field id="department" label="Department" error={errors.department}>
            <select
              id="department"
              value={values.department}
              onChange={(e) => update('department', e.target.value)}
              aria-invalid={Boolean(errors.department)}
              aria-describedby={errors.department ? 'department-error' : undefined}
              className={`${inputClass} ${errors.department ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'}`}
            >
              <option value="">Choose a department</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field
          id="content"
          label="Details"
          error={errors.content}
          counter={`${values.content.length}/${CONTENT_MAX}`}
        >
          <textarea
            id="content"
            rows={7}
            value={values.content}
            onChange={(e) => update('content', e.target.value)}
            placeholder="Write the full notice here"
            aria-invalid={Boolean(errors.content)}
            aria-describedby={errors.content ? 'content-error' : undefined}
            className={`${inputClass} ${errors.content ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'}`}
          />
        </Field>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-lg border border-slate-300 px-4 py-2 font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white hover:bg-teal-800 disabled:opacity-60 dark:bg-teal-500 dark:text-slate-900 dark:hover:bg-teal-400"
          >
            {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Post notice'}
          </button>
        </div>
      </form>
    </main>
  );
}