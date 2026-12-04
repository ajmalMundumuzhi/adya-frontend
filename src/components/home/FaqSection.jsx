
import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import api from "../../services/api";

const DEFAULT_FAQS = [
  {
    q: "What sizes do you offer?",
    a: "We offer a range of sizes to suit different fits. Please check the size chart on each product page for exact measurements.",
  },
  {
    q: "How do I know what my size is while shopping online?",
    a: "Measure yourself and compare with the size chart on the product page. If you are between two sizes, we recommend choosing the larger one for a relaxed fit.",
  },
  {
    q: "Is Cash on Delivery (COD) available?",
    a: "Yes, Cash on Delivery is available on eligible orders. You can select it at checkout.",
  },
  {
    q: "What if I need my order urgently or on a specific date?",
    a: "Please contact our customer service team with your order details and the date you need it by, and we will do our best to help.",
  },
  {
    q: "What material are your products made from?",
    a: "Each product page lists the fabric and care instructions. We choose soft, quality materials that feel gentle on the skin.",
  },
  {
    q: "Do you offer international shipping?",
    a: "Shipping options and availability depend on your location. You can see the options for your country at checkout.",
  },
  {
    q: "Can I exchange an item?",
    a: "Yes, eligible items can be exchanged. Please contact us with your order number and we will guide you through the process.",
  },
  {
    q: "How can I track my order?",
    a: "Once your order ships, you will receive a tracking link by email or message. You can also check the status from your account page.",
  },
  {
    q: "How can I contact customer service?",
    a: "You can reach us by email or phone using the details in the footer of this page. We will get back to you as soon as possible.",
  },
  {
    q: "What if items are damaged or missing upon delivery?",
    a: "Please contact us as soon as possible with your order number and photos of the issue, and we will make it right.",
  },
];

export default function FaqSection() {
  const [open, setOpen] = useState(null);
  const [content, setContent] = useState({
    eyebrow: "Need help?",
    title: "Frequently Asked Questions",
    items: DEFAULT_FAQS,
  });

  useEffect(() => {
    let mounted = true;

    async function loadFaq() {
      try {
        const response = await api.get(
          `/settings/${encodeURIComponent("page.faq")}`
        );

        const setting = response.data?.data;
        const value = setting?.value;

        if (!mounted || !value) return;

        const items = Array.isArray(value.items)
          ? value.items
              .filter((item) => item.isActive !== false)
              .map((item) => ({
                q: item.question ?? item.q ?? "",
                a: item.answer ?? item.a ?? "",
                order: item.order ?? 0,
              }))
              .filter((item) => item.q && item.a)
              .sort((a, b) => a.order - b.order)
          : DEFAULT_FAQS;

        setContent({
          eyebrow: value.eyebrow || "Need help?",
          title: value.title || "Frequently Asked Questions",
          items: items.length ? items : DEFAULT_FAQS,
        });
      } catch {
        if (mounted) {
          setContent({
            eyebrow: "Need help?",
            title: "Frequently Asked Questions",
            items: DEFAULT_FAQS,
          });
        }
      }
    }

    loadFaq();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section
      aria-labelledby="faq-heading"
      className="mx-auto w-full max-w-[1920px] px-3 py-12 sm:px-6 sm:py-16 lg:py-24"
    >
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center text-[#59320E] sm:mb-12">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-[#7A5A3C]">
            {content.eyebrow}
          </p>
          <h2
            id="faq-heading"
            className="font-display text-4xl font-semibold sm:text-5xl"
          >
            {content.title}
          </h2>
        </div>

        <div className="space-y-3">
          {content.items.map((item, index) => {
            const isOpen = open === index;
            const buttonId = `faq-button-${index}`;
            const panelId = `faq-panel-${index}`;

            return (
              <div
                key={`${item.q}-${index}`}
                className={`overflow-hidden rounded-xl border transition-colors duration-300 motion-reduce:transition-none ${
                  isOpen
                    ? "border-[#59320E] bg-[#59320E]"
                    : "border-[#59320E]/20 bg-[#F2EFE6] hover:border-[#59320E]/50"
                }`}
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : index)}
                    className={`flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#59320E] sm:px-6 sm:py-5 sm:text-lg ${
                      isOpen
                        ? "text-[#F2EFE6] focus-visible:outline-[#F2EFE6]"
                        : "text-[#59320E]"
                    }`}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={20}
                      aria-hidden="true"
                      className={`shrink-0 transition-transform duration-300 motion-reduce:transition-none ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 text-base leading-7 text-[#F2EFE6]/90 sm:px-6 sm:pb-6">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
