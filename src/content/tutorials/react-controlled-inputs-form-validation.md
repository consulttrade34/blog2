---
title: "Controlled Inputs, Checkboxes, Select Dropdowns, and Form Validation in React"
slug: "react-controlled-inputs-form-validation"
date: "2026-12-22"
updatedDate: "2026-12-22"
category: "React"
tags: ["react", "typescript", "forms", "validation", "accessibility"]
summary: "Master React form fundamentals with TypeScript—wiring controlled text inputs, single and multi-select checkboxes, typed select dropdowns, and clean client-side validation with accessible error messages."
readingTime: "10 min read"
author: "Hannah Lindstrom"
featured: false
coverImage: "/src/assets/images/tutorial_react_controlled_forms_1798008998134.jpg"
---

Forms appear in nearly every web application, from newsletter signups and search filters to checkout flows and account settings. In React, the cleanest way to keep inputs predictable, easy to reset, and straightforward to validate is the **controlled component pattern**.

In this tutorial, you will learn how controlled text inputs, checkboxes (both single toggles and multi-select groups), and `<select>` dropdowns work in React + TypeScript, and how to pair them with a pure validation function and accessible inline errors—without pulling in a heavy form library.

## What Makes an Input "Controlled"?

Normally, the browser DOM stores an `<input>` element's current value internally. In a **controlled input**, React state becomes the single source of truth by binding two props together:

- `value` (or `checked` for checkboxes and radios) reads the current React state.
- `onChange` updates that state whenever the user interacts with the control.

| Element | Bound Value Prop | Event Value Property |
| --- | --- | --- |
| `<input type="text">` / `email` | `value={string}` | `event.target.value` |
| `<textarea>` | `value={string}` | `event.target.value` |
| `<select>` | `value={string}` | `event.target.value` |
| `<input type="checkbox">` | `checked={boolean}` | `event.target.checked` |
| `<input type="radio">` | `checked={selected === option}` | `event.target.value` |

> Never switch an input between `undefined` and a string (which triggers React's controlled-to-uncontrolled warning). Always initialize text inputs with `''`, not `undefined` or `null`.

## Controlling Text Inputs and Textareas

For a single text field, bind `value` and `onChange` directly. When a form holds three or more text fields, group them into one typed state object and update the matching key cleanly:

```tsx
import { useState, type ChangeEvent } from 'react';

interface ContactFields {
  name: string;
  email: string;
  message: string;
}

export function BasicContactFields() {
  const [fields, setFields] = useState<ContactFields>({
    name: '',
    email: '',
    message: '',
  });

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target;
    setFields((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  return (
    <div className="space-y-4">
      <input
        name="name"
        type="text"
        value={fields.name}
        onChange={handleChange}
        placeholder="Full name"
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
      <input
        name="email"
        type="email"
        value={fields.email}
        onChange={handleChange}
        placeholder="you@example.com"
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
      <textarea
        name="message"
        rows={3}
        value={fields.message}
        onChange={handleChange}
        placeholder="How can we help?"
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
    </div>
  );
}
```

## Checkboxes: Single Boolean vs Multi-Select Group

Checkboxes use **`checked`** instead of `value`, and read **`event.target.checked`** (`boolean`).

### 1. Single Toggle Checkbox

Use a simple boolean field—for example, agreeing to terms:

```tsx
<label className="flex items-center gap-2 text-sm text-slate-700">
  <input
    type="checkbox"
    checked={acceptedTerms}
    onChange={(event) => setAcceptedTerms(event.target.checked)}
  />
  <span>I agree to the terms of service</span>
</label>
```

### 2. Multi-Select Checkbox Group

When users can pick several topics at once, store the selected values in a string array and toggle membership immutably:

```tsx
const AVAILABLE_TOPICS = ['React', 'TypeScript', 'Performance', 'Linux'] as const;
type Topic = (typeof AVAILABLE_TOPICS)[number];

const [topics, setTopics] = useState<Topic[]>(['React']);

function handleTopicToggle(topic: Topic) {
  setTopics((prev) =>
    prev.includes(topic)
      ? prev.filter((item) => item !== topic)
      : [...prev, topic]
  );
}
```

Wrapping each group of checkboxes inside `<fieldset>` with a `<legend>` gives screen readers clear context about what the checkboxes belong to.

## Typed Select Dropdowns

In React, you control the selected `<option>` by passing `value` on the `<select>` tag itself—never by putting a `selected` attribute on an `<option>`.

```tsx
const ROLES = ['frontend', 'backend', 'fullstack', 'student'] as const;
type Role = (typeof ROLES)[number];

const [role, setRole] = useState<Role>('frontend');

function handleRoleChange(event: ChangeEvent<HTMLSelectElement>) {
  setRole(event.target.value as Role);
}
```

If the dropdown starts empty with a placeholder (`<option value="">Select a role</option>`), type the state as `Role | ''` and validate against `''` when the form submits.

## Writing Clean, Pure Form Validation

The easiest form validation logic to test and maintain is a **plain TypeScript function** outside your component that takes form values and returns an errors object:

```ts
export interface SignupFormValues {
  fullName: string;
  email: string;
  role: '' | 'frontend' | 'backend' | 'fullstack' | 'student';
  topics: string[];
  acceptedTerms: boolean;
}

export type SignupFormErrors = Partial<Record<keyof SignupFormValues, string>>;

export function validateSignup(values: SignupFormValues): SignupFormErrors {
  const errors: SignupFormErrors = {};

  if (values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your name (at least 2 characters).';
  }

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail) {
    errors.email = 'Email address is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.role) {
    errors.role = 'Please select your primary role.';
  }

  if (values.topics.length === 0) {
    errors.topics = 'Choose at least one topic to follow.';
  }

  if (!values.acceptedTerms) {
    errors.acceptedTerms = 'You must accept the terms before continuing.';
  }

  return errors;
}
```

Notice we do **not** put `errors` inside `useState` when validating live on change—computing them from `values` keeps error feedback strictly synchronized, while a `hasSubmitted` flag prevents shouting red error messages at the user before they finish typing for the first time.

## Complete Example: Accessible Newsletter Signup Form

Here is a full, copy-pasteable React component combining controlled text fields, a typed select dropdown, a multi-select checkbox group, a required agreement checkbox, `noValidate`, `aria-invalid`, and `aria-describedby`:

```tsx
import { useState, type ChangeEvent, type FormEvent } from 'react';

type RoleOption = '' | 'frontend' | 'backend' | 'fullstack' | 'student';

const TOPIC_OPTIONS = ['React', 'TypeScript', 'Web Performance', 'Linux & Cloud'] as const;

interface SignupValues {
  fullName: string;
  email: string;
  role: RoleOption;
  topics: string[];
  acceptedTerms: boolean;
}

type SignupErrors = Partial<Record<keyof SignupValues, string>>;

const INITIAL_VALUES: SignupValues = {
  fullName: '',
  email: '',
  role: '',
  topics: ['React'],
  acceptedTerms: false,
};

function validate(values: SignupValues): SignupErrors {
  const errors: SignupErrors = {};
  if (values.fullName.trim().length < 2) {
    errors.fullName = 'Enter at least 2 characters.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (!values.role) {
    errors.role = 'Select a primary role.';
  }
  if (values.topics.length === 0) {
    errors.topics = 'Pick at least one topic.';
  }
  if (!values.acceptedTerms) {
    errors.acceptedTerms = 'Please confirm you agree to the privacy terms.';
  }
  return errors;
}

export function NewsletterSignupForm() {
  const [values, setValues] = useState<SignupValues>(INITIAL_VALUES);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const errors = hasSubmitted ? validate(values) : {};

  function handleTextChange(
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  function handleTopicToggle(topic: string) {
    setValues((prev) => ({
      ...prev,
      topics: prev.topics.includes(topic)
        ? prev.topics.filter((item) => item !== topic)
        : [...prev.topics, topic],
    }));
  }

  function handleTermsChange(event: ChangeEvent<HTMLInputElement>) {
    const { checked } = event.target;
    setValues((prev) => ({ ...prev, acceptedTerms: checked }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasSubmitted(true);

    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSubmittedEmail(values.email.trim());
    setValues(INITIAL_VALUES);
    setHasSubmitted(false);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mx-auto max-w-lg space-y-5 rounded-xl border border-slate-200 bg-white p-6"
    >
      <div>
        <label htmlFor="fullName" className="block text-sm font-medium text-slate-900">
          Full name
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          value={values.fullName}
          onChange={handleTextChange}
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby={errors.fullName ? 'fullName-error' : undefined}
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        {errors.fullName ? (
          <p id="fullName-error" role="alert" className="mt-1 text-xs text-red-700">
            {errors.fullName}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-slate-900">
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          value={values.email}
          onChange={handleTextChange}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'email-error' : undefined}
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        {errors.email ? (
          <p id="email-error" role="alert" className="mt-1 text-xs text-red-700">
            {errors.email}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="role" className="block text-sm font-medium text-slate-900">
          Primary role
        </label>
        <select
          id="role"
          name="role"
          value={values.role}
          onChange={handleTextChange}
          aria-invalid={Boolean(errors.role)}
          aria-describedby={errors.role ? 'role-error' : undefined}
          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">Select your role...</option>
          <option value="frontend">Frontend Engineer</option>
          <option value="backend">Backend Engineer</option>
          <option value="fullstack">Full-Stack Engineer</option>
          <option value="student">Student / Learner</option>
        </select>
        {errors.role ? (
          <p id="role-error" role="alert" className="mt-1 text-xs text-red-700">
            {errors.role}
          </p>
        ) : null}
      </div>

      <fieldset>
        <legend className="text-sm font-medium text-slate-900">Topics</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {TOPIC_OPTIONS.map((topic) => (
            <label key={topic} className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={values.topics.includes(topic)}
                onChange={() => handleTopicToggle(topic)}
              />
              <span>{topic}</span>
            </label>
          ))}
        </div>
        {errors.topics ? (
          <p role="alert" className="mt-1 text-xs text-red-700">
            {errors.topics}
          </p>
        ) : null}
      </fieldset>

      <div>
        <label className="flex items-start gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={values.acceptedTerms}
            onChange={handleTermsChange}
            className="mt-1"
          />
          <span>I agree to receive tutorial updates and have read the privacy policy.</span>
        </label>
        {errors.acceptedTerms ? (
          <p role="alert" className="mt-1 text-xs text-red-700">
            {errors.acceptedTerms}
          </p>
        ) : null}
      </div>

      {submittedEmail ? (
        <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
          Subscribed {submittedEmail}. Check your inbox to confirm.
        </p>
      ) : null}

      <button
        type="submit"
        className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
      >
        Subscribe
      </button>
    </form>
  );
}
```

## Remember: Client Validation Is UX, Not Security

Client-side validation keeps the form responsive and prevents typos before a request ever leaves the browser. However, any user or script can bypass JavaScript validation entirely—so whenever your form posts to a backend API, always validate and sanitize the exact same fields on the server as well.
