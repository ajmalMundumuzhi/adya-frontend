
import { useEffect, useState } from "react";
import { Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import {
  getSetting,
  saveSetting,
} from "../../../../services/admin/settings.service";

const DEFAULT_VALUE = {
  eyebrow: "Need help?",
  title: "Frequently Asked Questions",
  items: [
    {
      question: "What sizes do you offer?",
      answer:
        "We offer a range of sizes to suit different fits. Please check the size chart on each product page for exact measurements.",
      isActive: true,
      order: 0,
    },
    {
      question: "How do I know what my size is while shopping online?",
      answer:
        "Measure yourself and compare with the size chart on the product page. If you are between two sizes, we recommend choosing the larger size for a relaxed fit.",
      isActive: true,
      order: 1,
    },
    {
      question: "Is Cash on Delivery (COD) available?",
      answer:
        "Yes, Cash on Delivery is available on eligible orders. You can select it at checkout.",
      isActive: true,
      order: 2,
    },
    {
      question: "What if I need my order urgently or on a specific date?",
      answer:
        "Please contact our customer service team with your order details and the date you need it by, and we will do our best to help.",
      isActive: true,
      order: 3,
    },
    {
      question: "What material are your products made from?",
      answer:
        "Each product page lists the fabric and care instructions. We choose soft, quality materials that feel gentle on the skin.",
      isActive: true,
      order: 4,
    },
    {
      question: "Do you offer international shipping?",
      answer:
        "Shipping options and availability depend on your location. You can see the options for your country at checkout.",
      isActive: true,
      order: 5,
    },
    {
      question: "Can I exchange an item?",
      answer:
        "Yes, eligible items can be exchanged. Please contact us with your order number and we will guide you through the process.",
      isActive: true,
      order: 6,
    },
    {
      question: "How can I track my order?",
      answer:
        "Once your order ships, you will receive a tracking link by email or message. You can also check the status from your account page.",
      isActive: true,
      order: 7,
    },
    {
      question: "How can I contact customer service?",
      answer:
        "You can reach us by email or phone using the details in the footer of this page. We will get back to you as soon as possible.",
      isActive: true,
      order: 8,
    },
    {
      question: "What if items are damaged or missing upon delivery?",
      answer:
        "Please contact us as soon as possible with your order number and photos of the issue, and we will make it right.",
      isActive: true,
      order: 9,
    },
  ],
};

function normalizeValue(value) {
  if (!value || typeof value !== "object") {
    return DEFAULT_VALUE;
  }

  return {
    eyebrow: value.eyebrow ?? DEFAULT_VALUE.eyebrow,
    title: value.title ?? DEFAULT_VALUE.title,
    items: Array.isArray(value.items)
      ? value.items
          .map((item, index) => ({
            question: item.question ?? item.q ?? "",
            answer: item.answer ?? item.a ?? "",
            isActive: item.isActive !== false,
            order: Number.isFinite(item.order) ? item.order : index,
          }))
          .sort((a, b) => a.order - b.order)
      : DEFAULT_VALUE.items,
  };
}

export default function FaqSettings() {
  const [value, setValue] = useState(DEFAULT_VALUE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const setting = await getSetting("page.faq");

        if (mounted && setting?.value) {
          setValue(normalizeValue(setting.value));
        }
      } catch (err) {
        if (mounted) {
          setError("Unable to load FAQ settings.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();

    return () => {
      mounted = false;
    };
  }, []);

  function updateField(field, fieldValue) {
    setValue((current) => ({
      ...current,
      [field]: fieldValue,
    }));
  }

  function updateItem(index, field, fieldValue) {
    setValue((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: fieldValue }
          : item
      ),
    }));
  }

  function addItem() {
    setValue((current) => ({
      ...current,
      items: [
        ...current.items,
        {
          question: "",
          answer: "",
          isActive: true,
          order: current.items.length,
        },
      ],
    }));
  }

  function removeItem(index) {
    setValue((current) => ({
      ...current,
      items: current.items
        .filter((_, itemIndex) => itemIndex !== index)
        .map((item, order) => ({ ...item, order })),
    }));
  }

  function moveItem(index, direction) {
    setValue((current) => {
      const items = [...current.items];
      const target = index + direction;

      if (target < 0 || target >= items.length) return current;

      [items[index], items[target]] = [items[target], items[index]];

      return {
        ...current,
        items: items.map((item, order) => ({ ...item, order })),
      };
    });
  }

  async function handleSave() {
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const cleanedValue = {
        ...value,
        items: value.items.map((item, order) => ({
          question: item.question.trim(),
          answer: item.answer.trim(),
          isActive: item.isActive,
          order,
        })),
      };

      if (!cleanedValue.title.trim()) {
        throw new Error("FAQ page title is required.");
      }

      if (
        cleanedValue.items.some(
          (item) => !item.question || !item.answer
        )
      ) {
        throw new Error("Every FAQ needs a question and an answer.");
      }

      await saveSetting("page.faq", cleanedValue);
      setValue(cleanedValue);
      setMessage("FAQ settings saved successfully.");
    } catch (err) {
      setError(
        err.message || "Unable to save FAQ settings."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-500">
        Loading FAQ settings...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-stone-200 bg-white p-6">
        <div className="mb-5">
          <h3 className="text-base font-semibold text-stone-900">
            Page information
          </h3>
          <p className="mt-1 text-sm text-stone-500">
            Manage the heading and introduction displayed on your FAQ page.
          </p>
        </div>

        <div className="grid gap-5">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-stone-700">
              Eyebrow label
            </span>
            <input
              value={value.eyebrow}
              onChange={(event) =>
                updateField("eyebrow", event.target.value)
              }
              className="w-full rounded-lg border border-stone-200 px-4 py-3 outline-none focus:border-stone-500"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-stone-700">
              Page title
            </span>
            <input
              value={value.title}
              onChange={(event) =>
                updateField("title", event.target.value)
              }
              className="w-full rounded-lg border border-stone-200 px-4 py-3 outline-none focus:border-stone-500"
            />
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-stone-900">
              Questions and answers
            </h3>
            <p className="mt-1 text-sm text-stone-500">
              Add, edit, reorder or hide FAQ entries.
            </p>
          </div>

          <button
            type="button"
            onClick={addItem}
            className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-stone-700"
          >
            <Plus size={16} />
            Add question
          </button>
        </div>

        <div className="space-y-5">
          {value.items.map((item, index) => (
            <article
              key={index}
              className="rounded-xl border border-stone-200 p-5"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-semibold text-stone-500">
                  FAQ {index + 1}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveItem(index, -1)}
                    aria-label="Move question up"
                    className="rounded-md border border-stone-200 p-2 disabled:opacity-30"
                  >
                    <ArrowUp size={15} />
                  </button>

                  <button
                    type="button"
                    disabled={index === value.items.length - 1}
                    onClick={() => moveItem(index, 1)}
                    aria-label="Move question down"
                    className="rounded-md border border-stone-200 p-2 disabled:opacity-30"
                  >
                    <ArrowDown size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    aria-label="Delete question"
                    className="rounded-md border border-red-200 p-2 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-stone-700">
                    Question
                  </span>
                  <input
                    value={item.question}
                    onChange={(event) =>
                      updateItem(index, "question", event.target.value)
                    }
                    className="w-full rounded-lg border border-stone-200 px-4 py-3 outline-none focus:border-stone-500"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-stone-700">
                    Answer
                  </span>
                  <textarea
                    rows={4}
                    value={item.answer}
                    onChange={(event) =>
                      updateItem(index, "answer", event.target.value)
                    }
                    className="w-full resize-y rounded-lg border border-stone-200 px-4 py-3 outline-none focus:border-stone-500"
                  />
                </label>

                <label className="inline-flex items-center gap-2 text-sm text-stone-600">
                  <input
                    type="checkbox"
                    checked={item.isActive}
                    onChange={(event) =>
                      updateItem(index, "isActive", event.target.checked)
                    }
                    className="h-4 w-4 accent-stone-900"
                  />
                  Show this question on the website
                </label>
              </div>
            </article>
          ))}
        </div>
      </section>

      {(message || error) && (
        <p
          role="status"
          className={`rounded-lg px-4 py-3 text-sm ${
            error
              ? "bg-red-50 text-red-700"
              : "bg-green-50 text-green-700"
          }`}
        >
          {error || message}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="rounded-lg bg-stone-900 px-6 py-3 text-sm font-semibold text-white hover:bg-stone-700 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save FAQ Settings"}
        </button>
      </div>
    </div>
  );
}
