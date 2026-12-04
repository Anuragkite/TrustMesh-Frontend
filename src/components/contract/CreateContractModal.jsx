
import { useState } from "react";
import { createContract } from "../../services/contractService";
import toast from "react-hot-toast";
import { X, Plus, Trash2 } from "lucide-react";

const emptyMilestone = () => ({
  title: "",
  dueDate: "",
  amount: "",
});

const MIN_DATE = "2000-01-01";
const MAX_DATE = "2100-12-31";

const currencies = [
  { code: "INR", label: "INR (₹)" },
  { code: "USD", label: "USD ($)" },
  { code: "EUR", label: "EUR (€)" },
  { code: "GBP", label: "GBP (£)" },
];

export default function CreateContractModal({ onClose, onCreated }) {
  const [currency, setCurrency] = useState("INR");

  const [form, setForm] = useState({
    clientTmCode: "",
    title: "",
    description: "",
    totalAmount: "",
    startDate: "",
    endDate: "",
    milestones: [emptyMilestone()],
  });

  const [loading, setLoading] = useState(false);

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  const update = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "startDate" && prev.endDate && value > prev.endDate
        ? { endDate: "" }
        : {}),
    }));
  };

  const updateMilestone = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      milestones: prev.milestones.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const addMilestone = () => {
    setForm((prev) => ({
      ...prev,
      milestones: [...prev.milestones, emptyMilestone()],
    }));
  };

  const removeMilestone = (index) => {
    setForm((prev) => ({
      ...prev,
      milestones: prev.milestones.filter((_, i) => i !== index),
    }));
  };

  async function handleSubmit(e) {
    e.preventDefault();

    if (
      form.startDate < MIN_DATE ||
      form.startDate > MAX_DATE ||
      form.endDate < MIN_DATE ||
      form.endDate > MAX_DATE
    ) {
      toast.error("Contract dates must be between 2000 and 2100.");
      return;
    }

    if (form.endDate < form.startDate) {
      toast.error("End date cannot be before the start date.");
      return;
    }

    if (
      form.milestones.some(
        (m) =>
          !m.title.trim() ||
          !m.dueDate ||
          m.dueDate < MIN_DATE ||
          m.dueDate > MAX_DATE ||
          m.dueDate < form.startDate ||
          m.dueDate > form.endDate ||
          !Number.isFinite(Number(m.amount)) ||
          Number(m.amount) <= 0
      )
    ) {
      toast.error(
        "Check milestone titles, dates, and amounts. Milestone dates must be within the contract dates."
      );
      return;
    }

    const total = Number(form.totalAmount);

    if (!Number.isFinite(total) || total <= 0) {
      toast.error("Enter a valid contract amount.");
      return;
    }

    const milestoneTotal = form.milestones.reduce(
      (sum, item) => sum + Number(item.amount),
      0
    );

    if (Math.abs(total - milestoneTotal) > 0.01) {
      toast.error("Milestone amounts must equal the total contract amount.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...form,
        totalAmount: total,
        milestones: form.milestones.map((m) => ({
          ...m,
          amount: Number(m.amount),
        })),
      };

      // Currency is selected in the UI, but the current backend DTO
      // must be updated before currency can be stored reliably.
      if (currency !== "INR") {
        toast.error(
          "Only INR is currently supported by the backend. Select INR for now."
        );
        return;
      }

      await createContract(payload);

      toast.success("Contract created successfully!");
      onCreated?.();
      onClose();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Could not create contract. Check your login and backend."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b bg-white px-6 py-4">
          <div>
            <h2 className="text-xl font-bold">Create Contract</h2>
            <p className="mt-1 text-sm text-slate-500">
              Define the agreement and its milestones.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-slate-100"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Client TrustMesh Code
            </label>
            <input
              required
              name="clientTmCode"
              value={form.clientTmCode}
              onChange={update}
              className={inputClass}
              placeholder="Enter client's TM code"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Contract title
            </label>
            <input
              required
              name="title"
              value={form.title}
              onChange={update}
              className={inputClass}
              placeholder="e.g. Website development"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Description
            </label>
            <textarea
              required
              rows={3}
              name="description"
              value={form.description}
              onChange={update}
              className={inputClass}
              placeholder="Describe the scope of work..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className={inputClass}
              >
                {currencies.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Total amount ({currency})
              </label>
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                name="totalAmount"
                value={form.totalAmount}
                onChange={update}
                className={inputClass}
                placeholder="Enter total amount"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Start date
              </label>
              <input
                required
                type="date"
                min={MIN_DATE}
                max={MAX_DATE}
                name="startDate"
                value={form.startDate}
                onChange={update}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">
                End date
              </label>
              <input
                required
                type="date"
                min={form.startDate || MIN_DATE}
                max={MAX_DATE}
                name="endDate"
                value={form.endDate}
                onChange={update}
                className={inputClass}
              />
            </div>
          </div>

          <div className="border-t pt-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Milestones</h3>
                <p className="text-xs text-slate-500">
                  Milestone amounts must equal the contract total.
                </p>
              </div>

              <button
                type="button"
                onClick={addMilestone}
                className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600"
              >
                <Plus size={16} /> Add
              </button>
            </div>

            <div className="space-y-3">
              {form.milestones.map((milestone, index) => (
                <div
                  key={index}
                  className="grid gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-[1fr_150px_120px_auto]"
                >
                  <input
                    required
                    value={milestone.title}
                    onChange={(e) =>
                      updateMilestone(index, "title", e.target.value)
                    }
                    className={inputClass}
                    placeholder={`Milestone ${index + 1}`}
                  />

                  <input
                    required
                    type="date"
                    min={form.startDate || MIN_DATE}
                    max={form.endDate || MAX_DATE}
                    value={milestone.dueDate}
                    onChange={(e) =>
                      updateMilestone(index, "dueDate", e.target.value)
                    }
                    className={inputClass}
                  />

                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={milestone.amount}
                    onChange={(e) =>
                      updateMilestone(index, "amount", e.target.value)
                    }
                    className={inputClass}
                    placeholder={`Amount (${currency})`}
                  />

                  <button
                    type="button"
                    disabled={form.milestones.length === 1}
                    onClick={() => removeMilestone(index)}
                    className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 disabled:opacity-30"
                    aria-label="Remove milestone"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border px-4 py-2.5 text-sm font-semibold hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              disabled={loading}
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create Contract"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
