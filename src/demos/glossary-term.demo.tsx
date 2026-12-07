import { DEFAULT_GLOSSARY, Glossary, GlossaryProvider, GlossaryTerm } from "@/components/ui/glossary-term"

export default function Demo() {
  return (
    <GlossaryProvider terms={DEFAULT_GLOSSARY}>
      <div className="mx-auto flex w-full flex-col gap-10" style={{ maxWidth: 760 }}>
        {/* 1 · A "why this happens" note with its terms marked in the sentence */}
        <article className="flex flex-col gap-3 px-1">
          <p className="m-0 text-[12px] font-medium text-neutral-500 dark:text-neutral-400">Why this happens in general</p>
          <h3 className="m-0 text-[19px] leading-7 font-medium text-neutral-900 dark:text-neutral-100">Why a payment was charged twice</h3>
          <p className="m-0 text-[15px] leading-[25px] text-neutral-700 dark:text-neutral-300">
            A <GlossaryTerm id="webhook">webhook</GlossaryTerm> is delivered <GlossaryTerm id="at-least-once">at least once</GlossaryTerm>: when the
            sender hears nothing back in time, it sends the same event again. The handler wrote the payment each time it ran, so a slow answer turned
            into a second charge. It is now <GlossaryTerm id="idempotency">idempotent</GlossaryTerm>: the event id works as an{" "}
            <GlossaryTerm id="idempotency-key">idempotency key</GlossaryTerm>, saved in the same <GlossaryTerm id="transaction">transaction</GlossaryTerm> as the payment, and slow
            work moved to a <GlossaryTerm id="queue">queue</GlossaryTerm> so the answer goes back in about 180 ms.
          </p>
          <p className="m-0 text-[15px] leading-[25px] text-neutral-700 dark:text-neutral-300">
            The lesson travels: anything that can be retried, a click, a job or a message, needs one id that says “I have done this already”.
          </p>
        </article>

        {/* 2 · Every term of the page, once, alphabetically */}
        <Glossary title="Learn the terms" description="The words this report leans on, with where each one shows up in this change." />
      </div>
    </GlossaryProvider>
  )
}

export const notes = [
  "A term is a real button that inherits the sentence's font, size and colour, so it sits in running text of any style; only a dotted underline at 42% of the text colour marks it, and it firms up on hover or while its dialog is open. It wraps across lines like any other word.",
  "Terms come from one plain object keyed by id: the term, a plain definition, where it appears in this change, why it matters in general, and other names for it. Wrap the page in `GlossaryProvider` and every `GlossaryTerm` and the `Glossary` list read the same object, so a definition is written once. An id that is missing renders as plain text instead of a dead link.",
  "Opening a term shows a real modal dialog portalled to `<body>`: the rest of the page goes inert, focus moves in and returns to the word on close, Tab wraps inside, and Escape or a press outside closes it. Why it matters in general sits under a hairline, as the Learn part of the dialog.",
  "`Glossary` sorts the terms alphabetically with `localeCompare` and renders each as a row: the term on the left, its definition on the right, stacking under 520px of container width. Each row opens the same dialog; `expanded` prints where it appears and why it matters inline instead.",
]
