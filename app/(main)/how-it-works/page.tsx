import Link from "next/link";
import PageHeader from "@/Components/PageHeader";
import { solidButton } from "@/Components/box-builder/styles";
import { BOX_TEXT_MAX, CARD_MESSAGE_MAX, FONT_NAMES } from "@/lib/gift-box";

export const metadata = {
  title: "How it works — Box & tale",
  description: "How to build a gift box, and answers to common questions.",
};

const steps = [
  {
    title: "Choose the box",
    text: "Pick a size and colour. Add a name or a few words to the lid and choose the lettering.",
  },
  {
    title: "Choose the gifts",
    text: "Every gift shows how much space it takes, and the bar at the bottom shows how full your box is.",
  },
  {
    title: "Choose the card",
    text: "Pick a card, add your names and write your message. We'll tuck it inside the box.",
  },
  {
    title: "Review and order",
    text: "Check everything, add the box to your cart and pay at checkout.",
  },
];

const questions = [
  {
    question: "How long can the name on the box be?",
    answer: `Up to ${BOX_TEXT_MAX} characters, in one of ${FONT_NAMES.length} lettering styles. You see a preview as you type. You can also leave the lid blank.`,
  },
  {
    question: "What if my gifts don't fit?",
    answer:
      "Go back and switch to a larger box. Your gifts and card stay as you left them.",
  },
  {
    question: "How long can my card message be?",
    answer: `Up to ${CARD_MESSAGE_MAX} characters. Leave it empty if you'd like a blank card to write yourself.`,
  },
  {
    question: "Can I order more than one gift box?",
    answer:
      "Yes. Add the first box to your cart, then build the next one. Each box stays separate in your cart.",
  },
  {
    question: "Can I buy a gift without a box?",
    answer: "Yes. Everything on the Gifts page can be added to your cart on its own.",
  },
  {
    question: "Do I need an account to build a box?",
    answer:
      "No. If you do sign in, you can see your past orders. There's no password: we email you a code.",
  },
  {
    question: "How much is delivery?",
    answer: "Delivery and taxes are worked out at checkout, before you pay.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto w-11/12 max-w-7xl py-14 lg:py-20">
      <PageHeader title="How it works">
        Four steps, and you can go back and change anything before you order.
      </PageHeader>

      <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ title, text }, index) => (
          <li key={title} className="border-t border-[#2c2420] pt-5">
            <span className="font-serif text-4xl text-[#6b5847]">{index + 1}</span>
            <h2 className="mt-3 text-2xl text-[#2c2420]">{title}</h2>
            <p className="mt-2 leading-relaxed text-[#6b5847]">{text}</p>
          </li>
        ))}
      </ol>
      <Link href="/custom-box" className={`${solidButton} mt-12 inline-block`}>
        Build a box
      </Link>

      <section
        id="questions"
        className="mt-20 grid scroll-mt-8 gap-8 lg:mt-28 lg:grid-cols-[1fr_2fr]"
      >
        <h2 className="text-4xl leading-tight text-[#2c2420]">Common questions</h2>
        <div className="border-t border-[#d8cfc5]">
          {questions.map(({ question, answer }) => (
            <details key={question} className="group border-b border-[#d8cfc5]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg text-[#2c2420] [&::-webkit-details-marker]:hidden">
                {question}
                <span aria-hidden className="text-2xl leading-none group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="max-w-2xl pb-6 leading-relaxed text-[#6b5847]">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
