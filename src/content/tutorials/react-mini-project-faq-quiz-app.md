---
title: "Mini-Project 1: Build an Interactive FAQ & Quiz Card App in React"
slug: "react-mini-project-faq-quiz-app"
date: "2026-12-22"
updatedDate: "2026-12-22"
category: "React"
tags: ["react", "typescript", "project", "usestate", "tailwind"]
summary: "Put your React and TypeScript fundamentals to work by building a complete FAQ accordion and interactive quiz card app featuring category filtering, instant answer explanations, and live score tracking."
readingTime: "12 min read"
author: "Hannah Lindstrom"
featured: false
coverImage: "/src/assets/images/tutorial_react_faq_quiz_1798008885073.jpg"
---

Reading about JSX rules, props, `useState`, immutability, and lifted state only clicks completely once you connect them inside a real working interface. In this first mini-project, we will build a clean **Interactive FAQ & Quiz Card App** using React, TypeScript, and Vite.

By the end of this walkthrough, you will have a runnable app with:

- Filterable categories shared cleanly between the FAQ section and the quiz cards.
- An accessible FAQ accordion where opening one answer collapses the previous one.
- Interactive quiz cards that lock in your choice, display an explanation, and update a live score bar.
- Zero duplicated state—every total and percentage is derived directly during render.

## Project Structure

Start from a fresh Vite `react-ts` app (with Tailwind CSS configured, or swap the utility classes for your own CSS). Create four small modules alongside `src/App.tsx`:

```plaintext
src/
├── data/
│   └── studyContent.ts       # Typed FAQ items & quiz questions
├── components/
│   ├── CategoryFilter.tsx    # Shared category filter control
│   ├── FaqAccordion.tsx      # Controlled single-open FAQ list
│   └── QuizCard.tsx          # Multiple-choice card with feedback
└── App.tsx                   # Lifted state, score calculation & layout
```

Every component has one clear responsibility, uses strict TypeScript interfaces or union types, and avoids raw `setState` prop coupling.

## Step 1: Define Types and Seed Data

Create `src/data/studyContent.ts` with typed arrays for categories, FAQ entries, and multiple-choice questions. Notice how `as const` lets us derive a union type directly from the category list so a typo in any category name fails at compile time.

```ts
// src/data/studyContent.ts
export const CATEGORIES = ['All', 'React', 'TypeScript', 'CSS'] as const;
export type Category = (typeof CATEGORIES)[number];
export type TopicCategory = Exclude<Category, 'All'>;

export interface FaqItem {
  id: string;
  category: TopicCategory;
  question: string;
  answer: string;
}

export interface QuizQuestion {
  id: string;
  category: TopicCategory;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-keys',
    category: 'React',
    question: 'Why should I avoid array index as a React key?',
    answer:
      'When items are inserted, deleted, or reordered, array indices shift. React reuses DOM nodes and local state based on key, which can cause inputs or highlights to attach to the wrong row.',
  },
  {
    id: 'faq-state',
    category: 'React',
    question: 'When should I lift state up to a parent component?',
    answer:
      'Lift state to the closest common parent whenever two sibling components need to stay synchronized—such as a category filter bar and the list it controls.',
  },
  {
    id: 'faq-types',
    category: 'TypeScript',
    question: 'When should I prefer type over interface for props?',
    answer:
      'Use interface for standard object shapes and extending native HTML attributes. Reach for type when defining unions, variant literals, or discriminated union props.',
  },
  {
    id: 'faq-cls',
    category: 'CSS',
    question: 'How do I prevent layout shift when images load?',
    answer:
      'Always reserve intrinsic space using width and height attributes or Tailwind aspect-ratio classes such as aspect-[16/9] or aspect-[4/3] on the image container.',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-zero-trap',
    category: 'React',
    prompt: 'What does {items.length && <List />} render when items is empty?',
    options: ['Nothing', 'The digit 0', 'An empty string', 'A runtime error'],
    correctIndex: 1,
    explanation:
      'JavaScript evaluates 0 && <List /> to 0, and React renders numeric 0 directly in the DOM. Write items.length > 0 && <List /> instead.',
  },
  {
    id: 'q-immutability',
    category: 'React',
    prompt: 'Which array method returns a new array without mutating state?',
    options: ['arr.push()', 'arr.splice()', 'arr.filter()', 'arr.sort()'],
    correctIndex: 2,
    explanation:
      'filter() always returns a brand-new array reference. Use spread syntax or toSorted() instead of push(), splice(), or sort() on state arrays.',
  },
  {
    id: 'q-node-vs-element',
    category: 'TypeScript',
    prompt: 'Which type should you normally use for a component children prop?',
    options: ['ReactElement', 'ReactNode', 'JSX.IntrinsicElements', 'HTMLElement'],
    correctIndex: 1,
    explanation:
      'ReactNode covers JSX elements, strings, numbers, fragments, arrays, booleans, and null—making it ideal for flexible children slots.',
  },
  {
    id: 'q-aspect',
    category: 'CSS',
    prompt: 'Which CSS property keeps a card image from shifting text downward as it loads?',
    options: ['overflow: hidden', 'aspect-ratio', 'z-index', 'display: inline'],
    correctIndex: 1,
    explanation:
      'aspect-ratio tells the browser the box height before the image file finishes downloading, eliminating Cumulative Layout Shift (CLS).',
  },
];
```

## Step 2: Build the Reusable Category Filter

Create `src/components/CategoryFilter.tsx`. It stays completely stateless and reports user clicks upward through a semantic `onSelect` callback:

```tsx
// src/components/CategoryFilter.tsx
import type { Category } from '../data/studyContent';

interface CategoryFilterProps {
  categories: readonly Category[];
  selected: Category;
  onSelect: (category: Category) => void;
}

export function CategoryFilter({
  categories,
  selected,
  onSelect,
}: CategoryFilterProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter by topic"
      className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
    >
      {categories.map((category) => {
        const isActive = category === selected;
        return (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(category)}
            className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              isActive
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}
```

## Step 3: Build the Controlled FAQ Accordion

Because `openId` lives in the parent (`App.tsx`), clicking any question cleanly toggles it open or collapses whichever sibling was previously open:

```tsx
// src/components/FaqAccordion.tsx
import type { FaqItem } from '../data/studyContent';

interface FaqAccordionProps {
  items: FaqItem[];
  openId: string | null;
  onToggle: (id: string) => void;
}

export function FaqAccordion({ items, openId, onToggle }: FaqAccordionProps) {
  if (items.length === 0) {
    return (
      <p className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
        No FAQ entries match this category yet.
      </p>
    );
  }

  return (
    <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
      {items.map((item) => {
        const isOpen = item.id === openId;
        const panelId = `${item.id}-panel`;

        return (
          <div key={item.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => onToggle(item.id)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50"
            >
              <div>
                <span className="text-xs font-medium text-blue-700">
                  {item.category}
                </span>
                <p className="mt-0.5 text-sm font-semibold text-slate-900">
                  {item.question}
                </p>
              </div>
              <span
                aria-hidden="true"
                className="font-mono text-lg leading-none text-slate-400"
              >
                {isOpen ? '−' : '+'}
              </span>
            </button>

            {isOpen ? (
              <div
                id={panelId}
                className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600"
              >
                {item.answer}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
```

## Step 4: Build the Interactive Quiz Card

Each `QuizCard` receives the user's selected option index (or `undefined` if unanswered) and calls `onAnswer(question.id, optionIndex)`. Once answered, buttons lock so the user can inspect the explanation without accidentally changing the score.

```tsx
// src/components/QuizCard.tsx
import type { QuizQuestion } from '../data/studyContent';

interface QuizCardProps {
  question: QuizQuestion;
  selectedIndex: number | undefined;
  onAnswer: (questionId: string, optionIndex: number) => void;
}

export function QuizCard({
  question,
  selectedIndex,
  onAnswer,
}: QuizCardProps) {
  const isAnswered = selectedIndex !== undefined;
  const isCorrect = selectedIndex === question.correctIndex;

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-6">
      <p className="text-xs font-medium text-blue-700">{question.category}</p>
      <h3 className="mt-1.5 text-base font-semibold leading-snug text-slate-900">
        {question.prompt}
      </h3>

      <ul className="mt-4 space-y-2">
        {question.options.map((option, optionIndex) => {
          const isPicked = selectedIndex === optionIndex;
          const isRightOption = optionIndex === question.correctIndex;

          let styleClass =
            'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50';
          if (isAnswered) {
            if (isRightOption) {
              styleClass = 'border-emerald-300 bg-emerald-50 text-emerald-950';
            } else if (isPicked) {
              styleClass = 'border-red-300 bg-red-50 text-red-950';
            } else {
              styleClass = 'border-slate-200 bg-slate-50 text-slate-400';
            }
          }

          return (
            <li key={option}>
              <button
                type="button"
                disabled={isAnswered}
                onClick={() => onAnswer(question.id, optionIndex)}
                className={`flex w-full items-center justify-between rounded-lg border px-4 py-2.5 text-left text-sm transition-colors disabled:cursor-default ${styleClass}`}
              >
                <span>{option}</span>
                {isAnswered && isRightOption ? (
                  <span className="text-xs font-semibold text-emerald-700">
                    Correct
                  </span>
                ) : null}
                {isAnswered && isPicked && !isRightOption ? (
                  <span className="text-xs font-semibold text-red-700">
                    Your choice
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>

      {isAnswered ? (
        <div
          role="status"
          className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-700"
        >
          <strong className="font-semibold text-slate-900">
            {isCorrect ? 'Correct. ' : 'Not quite. '}
          </strong>
          {question.explanation}
        </div>
      ) : null}
    </article>
  );
}
```

## Step 5: Assemble State and Score Tracking in `App.tsx`

Now connect everything inside `src/App.tsx`. Notice the three pieces of **minimal state**:

1. `category`: currently selected filter tab (`'All' | 'React' | 'TypeScript' | 'CSS'`).
2. `openFaqId`: which FAQ item is expanded (`string | null`).
3. `answersById`: an immutable dictionary mapping each answered `question.id` to its selected option index (`Record<string, number>`).

Everything else—`filteredFaqs`, `filteredQuestions`, `answeredCount`, `correctCount`, and `accuracyPercent`—is computed cleanly during render with zero risk of drifting out of sync.

```tsx
// src/App.tsx
import { useMemo, useState } from 'react';
import {
  CATEGORIES,
  FAQ_ITEMS,
  QUIZ_QUESTIONS,
  type Category,
} from './data/studyContent';
import { CategoryFilter } from './components/CategoryFilter';
import { FaqAccordion } from './components/FaqAccordion';
import { QuizCard } from './components/QuizCard';

export default function App() {
  const [category, setCategory] = useState<Category>('All');
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);
  const [answersById, setAnswersById] = useState<Record<string, number>>({});

  const filteredFaqs = useMemo(
    () =>
      category === 'All'
        ? FAQ_ITEMS
        : FAQ_ITEMS.filter((item) => item.category === category),
    [category]
  );

  const filteredQuestions = useMemo(
    () =>
      category === 'All'
        ? QUIZ_QUESTIONS
        : QUIZ_QUESTIONS.filter((question) => question.category === category),
    [category]
  );

  // Derive score metrics strictly from answersById + QUIZ_QUESTIONS
  const answeredCount = Object.keys(answersById).length;
  const correctCount = QUIZ_QUESTIONS.reduce((total, question) => {
    return answersById[question.id] === question.correctIndex ? total + 1 : total;
  }, 0);
  const accuracyPercent =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  function handleCategoryChange(nextCategory: Category) {
    setCategory(nextCategory);
    setOpenFaqId(null);
  }

  function handleToggleFaq(id: string) {
    setOpenFaqId((prev) => (prev === id ? null : id));
  }

  function handleAnswer(questionId: string, optionIndex: number) {
    setAnswersById((prev) => {
      if (prev[questionId] !== undefined) return prev;
      return { ...prev, [questionId]: optionIndex };
    });
  }

  function handleResetQuiz() {
    setAnswersById({});
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-5 border-b border-slate-200 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Frontend FAQ & Quiz
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Filter study questions by topic and test your knowledge with instant explanations.
          </p>
        </div>

        <CategoryFilter
          categories={CATEGORIES}
          selected={category}
          onSelect={handleCategoryChange}
        />
      </header>

      {/* Live Score Summary */}
      <section
        aria-label="Quiz score summary"
        className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-5 py-4"
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm tabular-nums">
          <span className="font-semibold text-slate-900">
            Score: {correctCount} / {QUIZ_QUESTIONS.length}
          </span>
          <span className="text-slate-600">
            Answered: {answeredCount} / {QUIZ_QUESTIONS.length}
          </span>
          <span className="text-slate-600">Accuracy: {accuracyPercent}%</span>
        </div>

        <button
          type="button"
          disabled={answeredCount === 0}
          onClick={handleResetQuiz}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45"
        >
          Reset quiz
        </button>
      </section>

      {/* Quiz Section */}
      <section aria-labelledby="quiz-heading" className="mt-12">
        <h2 id="quiz-heading" className="text-xl font-bold tracking-tight text-slate-900">
          Practice quiz
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredQuestions.map((question) => (
            <QuizCard
              key={question.id}
              question={question}
              selectedIndex={answersById[question.id]}
              onAnswer={handleAnswer}
            />
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section aria-labelledby="faq-heading" className="mt-14">
        <h2 id="faq-heading" className="text-xl font-bold tracking-tight text-slate-900">
          Quick FAQ reference
        </h2>
        <div className="mt-5">
          <FaqAccordion
            items={filteredFaqs}
            openId={openFaqId}
            onToggle={handleToggleFaq}
          />
        </div>
      </section>
    </main>
  );
}
```

## Stretch Challenges to Try Next

Once the app runs cleanly locally, try adding one of these enhancements on your own:

1. **Persist quiz progress in `localStorage`:** initialize `answersById` lazily inside `useState(() => ...)` and sync updates inside `useEffect`.
2. **Add a search bar:** lift a `searchQuery` string into `App.tsx` so both FAQ items and quiz prompts filter live as you type.
3. **Add a "Shuffle quiz" button:** copy the array first with `[...QUIZ_QUESTIONS].sort(...)` so you never mutate the source data.
4. **Filter score by active category:** compute a secondary subtotal showing accuracy specifically for the selected tab.

## What You Practiced

Every core React habit appeared naturally inside fewer than 250 lines of readable code: strict TypeScript prop modeling, controlled sibling components sharing lifted state, immutable `Record` updates, stable keys, explicit `&&` / ternary rendering, and zero redundant state variables.
