
import { useState } from "react";
import SearchField from "@/components/shared/SearchField";
import walletBalanceIcon from "@/assets/wallet-balance-icon.svg";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Landmark,
  Plus,
  RotateCcw,
  Smartphone,
  X,
  Zap,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";

type Screen = "wallet" | "addFunds" | "transactions";
type RechargeReview = {
  amount: number;
  cashback: number;
  method: string;
};

type TransactionType =
  | "All transactions"
  | "Recharge"
  | "Charging session"
  | "Refund";

type TransactionStatus =
  | "All statuses"
  | "Completed"
  | "Pending"
  | "Rejected";

type TransactionFilters = {
  type: TransactionType;
  status: TransactionStatus;
};

const transactions = [
  {
    icon: Zap,
    title: "Wallet recharge",
    date: "12 Dec, 10:42 AM",
    amount: "+₹500.00",
    status: "Completed",
  },
  {
    icon: Zap,
    title: "Charging session",
    date: "11 Dec, 9:15 AM",
    amount: "-₹331.20",
    status: "Completed",
  },
  {
    icon: RotateCcw,
    title: "Refund",
    date: "11 Dec, 6:52 PM",
    amount: "+₹120.00",
    status: "Completed",
  },
  {
    icon: Zap,
    title: "Wallet recharge",
    date: "11 Dec, 4:10 PM",
    amount: "+₹1,000.00",
    status: "Pending",
  },
  {
    icon: Zap,
    title: "Charging session",
    date: "10 Dec, 9:25 PM",
    amount: "-₹246.40",
    status: "Rejected",
  },
];

function WalletOverview({
  onAddFunds,
  onTransactions,
}: {
  onAddFunds: () => void;
  onTransactions: () => void;
}) {
  return (
    <>
      <header className="wallet-overview-heading">
        <h1 className="text-[length:var(--ep-text-lg)] font-semibold leading-6 text-[var(--ep-text-primary)]">
          Wallet
        </h1>
        <p className="mt-1 text-[length:var(--ep-text-xs)] leading-4 text-[var(--ep-text-secondary)]">
          Manage your wallet and transactions.
        </p>
      </header>

      <section className="wallet-balance-card">
        <div>
          <p>Available Balance</p>
          <strong>₹600</strong>
          <span className="wallet-balance-card__secure">
            <ShieldCheck size={13} />
            Secure Wallet
          </span>
        </div>

        <span className="wallet-balance-card__icon">
          <img src={walletBalanceIcon} alt="" aria-hidden="true" />
        </span>
      </section>

      <button
        type="button"
        className="wallet-add-funds"
        onClick={onAddFunds}
      >
        <span><Plus size={22} /></span>
        <strong>Add Funds</strong>
        <ChevronRight size={22} />
      </button>

      <section className="wallet-recent">
        <div className="wallet-section-heading">
          <h2>Recent Transactions</h2>
          <button type="button" onClick={onTransactions}>
            View All
          </button>
        </div>

        <div className="wallet-transaction-list">
          {transactions.slice(0, 3).map((transaction) => (
            <TransactionRow
              key={`${transaction.title}-${transaction.date}`}
              transaction={transaction}
            />
          ))}
        </div>
      </section>
    </>
  );
}

function TransactionRow({
  transaction,
}: {
  transaction: (typeof transactions)[number];
}) {
  const Icon = transaction.icon;
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={`wallet-transaction-row-wrapper${
        expanded ? " is-expanded" : ""
      }`}
    >
      <button
        type="button"
        className="wallet-transaction-row"
        aria-expanded={expanded}
        onClick={() => setExpanded((open) => !open)}
      >
        <span className="wallet-transaction-row__icon">
          <Icon size={18} />
        </span>

        <span className="wallet-transaction-row__details">
          <strong>{transaction.title}</strong>
          <small>{transaction.date}</small>
        </span>

        <span className="wallet-transaction-row__amount">
          <strong>{transaction.amount}</strong>
          <small
            className={
              transaction.status === "Rejected" ? "is-rejected" : ""
            }
          >
            {transaction.status}
          </small>
        </span>

        <ChevronDown
          className="wallet-transaction-row__chevron"
          size={17}
        />
      </button>

      {expanded && (
        <div
          className="wallet-transaction-summary"
          aria-label={`${transaction.title} summary`}
        >
          <div>
            <span>Transaction status</span>
            <strong>{transaction.status}</strong>
          </div>
          <div>
            <span>Transaction amount</span>
            <strong>{transaction.amount}</strong>
          </div>
          <div>
            <span>Date and time</span>
            <strong>{transaction.date}</strong>
          </div>
        </div>
      )}
    </div>
  );
}

function AddFunds({
  onBack,
  onContinue,
}: {
  onBack: () => void;
  onContinue: (review: RechargeReview) => void;
}) {
  const [amount, setAmount] = useState("1000");
  const [method, setMethod] = useState("UPI");
  const [summaryOpen, setSummaryOpen] = useState(true);

  const rechargeAmount = Number(amount) || 0;
  const cashback = rechargeAmount === 1000 ? 100 : 0;

  const methods = [
    { label: "UPI", icon: Smartphone },
    { label: "Credit/Debit Card", icon: CreditCard },
    { label: "Net Banking", icon: Landmark },
  ];

  return (
    <div className="wallet-add-funds-screen">
      <button
        type="button"
        className="wallet-back"
        onClick={onBack}
      >
        <ArrowLeft aria-hidden="true" size={18} strokeWidth={1.8} />
        Back to Wallet
      </button>

      <div className="wallet-page-title">
        <div>
          <h1>Add Funds to Wallet</h1>
          <p>Recharge your wallet and enjoy EV charging.</p>
        </div>
        <span>Balance: ₹600</span>
      </div>

      <label className="wallet-field">
        <span>Enter Recharge Amount</span>
        <div className="wallet-amount-input">
          <b>₹</b>
          <input
            value={amount}
            onChange={(event) =>
              setAmount(event.target.value.replace(/\D/g, ""))
            }
            inputMode="numeric"
          />
        </div>
      </label>

      <div className="wallet-presets" aria-label="Recharge presets">
        {[500, 1000, 2000, 5000].map((preset) => (
          <button
            type="button"
            key={preset}
            className={
              Number(amount) === preset ? "is-selected" : ""
            }
            onClick={() => setAmount(String(preset))}
          >
            ₹{preset.toLocaleString("en-IN")}
          </button>
        ))}
      </div>

      {rechargeAmount === 1000 && (
        <div className="wallet-cashback">
          <strong>₹100 cashback</strong>
          <p>Recharge ₹1,000 and get ₹100 cashback.</p>
        </div>
      )}

      <h2 className="wallet-subheading">Payment Method</h2>

      <div className="wallet-payment-methods">
        {methods.map(({ label, icon: Icon }) => (
          <button
            type="button"
            key={label}
            className={method === label ? "is-selected" : ""}
            onClick={() => setMethod(label)}
          >
            <Icon size={21} />
            <strong>{label}</strong>
          </button>
        ))}
      </div>

      <section
        className={`wallet-payment-summary${
          summaryOpen ? " is-open" : ""
        }`}
      >
        <button
          type="button"
          className="wallet-payment-summary__toggle"
          aria-expanded={summaryOpen}
          onClick={() => setSummaryOpen((open) => !open)}
        >
          <span>Payment summary</span>
          <ChevronDown size={18} />
        </button>

        {summaryOpen && (
          <div className="wallet-payment-summary__details">
            <div>
              <span>Recharge Amount</span>
              <strong>₹{rechargeAmount.toLocaleString("en-IN")}</strong>
            </div>
            <div>
              <span>Cashback</span>
              <strong>₹{cashback}</strong>
            </div>
            <div className="is-total">
              <span>Total Wallet Credit</span>
              <strong>
                ₹{(rechargeAmount + cashback).toLocaleString("en-IN")}
              </strong>
            </div>
            <div>
              <span>Payment Method</span>
              <strong>{method}</strong>
            </div>
          </div>
        )}
      </section>

      <button
        type="button"
        className="wallet-primary-button"
        onClick={() =>
          onContinue({ amount: rechargeAmount, cashback, method })
        }
      >
        Continue to Payment
      </button>
    </div>
  );
}

function RechargeReview({
  review,
  onClose,
  onEdit,
}: {
  review: RechargeReview;
  onClose: () => void;
  onEdit: () => void;
}) {
  return (
    <div
      className="wallet-review-backdrop"
      role="presentation"
      onMouseDown={onClose}
    >
      <section
        className="wallet-review-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="recharge-review-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="wallet-review-sheet__header">
          <h1 id="recharge-review-title">Review your recharge</h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review"
          >
            <X size={21} />
          </button>
        </div>

        <span className="wallet-review-demo">Payment demo</span>

        <p className="wallet-review-description">
          This is a demo. No real payment will be processed.
          Your demo balance will update.
        </p>

        <section className="wallet-review-card">
          <div>
            <span>Recharge Amount</span>
            <strong>₹{review.amount.toLocaleString("en-IN")}</strong>
          </div>
          <div>
            <span>Cashback</span>
            <strong>₹{review.cashback}</strong>
          </div>
          <div className="is-total">
            <span>Total Wallet Credit</span>
            <strong>
              ₹{(review.amount + review.cashback).toLocaleString("en-IN")}
            </strong>
          </div>
          <div>
            <span>Payment Method</span>
            <strong>{review.method}</strong>
          </div>
        </section>

        <button
          type="button"
          className="wallet-review-edit"
          onClick={onEdit}
        >
          Edit recharge
        </button>

        <button
          type="button"
          className="wallet-primary-button"
          onClick={onClose}
        >
          Continue to Payment
        </button>
      </section>
    </div>
  );
}

// TRANSACTION HISTORY

function Transactions({ onBack }: { onBack: () => void }) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [query, setQuery] = useState("");

  // Applied filters are separate from temporary popup selections.
  const [appliedFilters, setAppliedFilters] =
    useState<TransactionFilters>({
      type: "All transactions",
      status: "All statuses",
    });

  // Apply transaction type, status and search together.
  const visibleTransactions = transactions.filter((transaction) => {
    const searchText = [
      transaction.title,
      transaction.status,
      transaction.amount,
      transaction.date,
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchText.includes(
      query.trim().toLowerCase()
    );

    const title = transaction.title.toLowerCase();

    let matchesType = true;

    if (appliedFilters.type === "Recharge") {
      matchesType = title.includes("recharge");
    } else if (appliedFilters.type === "Charging session") {
      matchesType = title.includes("charging session");
    } else if (appliedFilters.type === "Refund") {
      matchesType = title.includes("refund");
    }

    const matchesStatus =
      appliedFilters.status === "All statuses" ||
      transaction.status === appliedFilters.status;

    return matchesSearch && matchesType && matchesStatus;
  });

  const openFilters = () => setFiltersOpen(true);

  return (
    <div className="wallet-transactions-screen">
      <button
        type="button"
        className="wallet-transactions-back"
        onClick={onBack}
      >
        <ChevronLeft size={18} />
        Wallet
      </button>

      <div className="wallet-transactions-heading">
        <h1>Transaction history</h1>
        <p>
          See every wallet recharge, charging session and refund.
        </p>
      </div>

      <div className="wallet-transactions-tools">
        <SearchField
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search transactions or stations"
          showFilterButton={false}
          containerClassName="wallet-transaction-search !h-[44px] !rounded-[8px] !border !border-border !bg-card !py-0 !shadow-none"
          className="wallet-transaction-search__input"
        />

        <button
          type="button"
          className="wallet-transactions-select"
          aria-label="Filter by transaction type"
          onClick={openFilters}
        >
          {appliedFilters.type}
          <ChevronDown size={16} />
        </button>

        <button
          type="button"
          className="wallet-transactions-select"
          aria-label="Filter by status"
          onClick={openFilters}
        >
          {appliedFilters.status}
          <ChevronDown size={16} />
        </button>

        <button
          type="button"
          className="wallet-transactions-filter"
          onClick={openFilters}
          aria-label="Filter transactions"
        >
          <SlidersHorizontal size={16} />
        </button>
      </div>

      <p className="wallet-transactions-count">
        {visibleTransactions.length} transactions
      </p>

      <div className="wallet-transaction-list wallet-transaction-list--full">
        {visibleTransactions.length > 0 ? (
          <>
            {visibleTransactions.slice(0, 2).map((transaction) => (
              <TransactionRow
                key={`${transaction.title}-${transaction.date}`}
                transaction={transaction}
              />
            ))}

            {visibleTransactions.length > 2 && (
              <>
                <p className="wallet-transaction-date">
                  YESTERDAY · 11 DEC 2026
                </p>

                {visibleTransactions.slice(2).map((transaction) => (
                  <TransactionRow
                    key={`${transaction.title}-${transaction.date}`}
                    transaction={transaction}
                  />
                ))}
              </>
            )}
          </>
        ) : (
          <p
            style={{
              textAlign: "center",
              padding: "24px 12px",
              color: "var(--ep-text-muted)",
              fontSize: "13px",
            }}
          >
            No transactions found. Try changing your filters.
          </p>
        )}
      </div>

      {filtersOpen && (
        <FilterSheet
          onClose={() => setFiltersOpen(false)}
          initialType={appliedFilters.type}
          initialStatus={appliedFilters.status}
          onApply={(type, status) => {
            setAppliedFilters({ type, status });
            setFiltersOpen(false);
          }}
        />
      )}
    </div>
  );
}

// FILTER POPUP

function FilterSheet({
  onClose,
  onApply,
  initialType,
  initialStatus,
}: {
  onClose: () => void;
  onApply: (
    type: TransactionType,
    status: TransactionStatus
  ) => void;
  initialType: TransactionType;
  initialStatus: TransactionStatus;
}) {
  // Draft selections do not affect the list until Apply is clicked.
  const [type, setType] = useState<TransactionType>(initialType);
  const [status, setStatus] =
    useState<TransactionStatus>(initialStatus);

  const types: TransactionType[] = [
    "All transactions",
    "Recharge",
    "Charging session",
    "Refund",
  ];

  const statuses: TransactionStatus[] = [
    "All statuses",
    "Completed",
    "Pending",
    "Rejected",
  ];

  const handleReset = () => {
    setType("All transactions");
    setStatus("All statuses");
  };

  return (
    <div
      className="wallet-filter-backdrop"
      role="presentation"
      onMouseDown={onClose}
    >
      <section
        className="wallet-filter-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Filter transactions"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="wallet-filter-sheet__header">
          <div>
            <h2>Filter transactions</h2>
            <p>
              Tailor your history by type, status, date, or amount.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
          >
            <X size={21} />
          </button>
        </div>

        <fieldset>
          <legend>Transaction type</legend>

          <div className="wallet-filter-options wallet-filter-options--type">
            {types.map((option) => (
              <button
                type="button"
                key={option}
                className={type === option ? "is-selected" : ""}
                aria-pressed={type === option}
                onClick={() => setType(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Status</legend>

          <div className="wallet-filter-options">
            {statuses.map((option) => (
              <button
                type="button"
                key={option}
                className={status === option ? "is-selected" : ""}
                aria-pressed={status === option}
                onClick={() => setStatus(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="wallet-filter-actions">
          <button type="button" onClick={handleReset}>
            Reset
          </button>

          <button
            type="button"
            onClick={() => onApply(type, status)}
          >
            <Check size={18} />
            Apply filters
          </button>
        </div>
      </section>
    </div>
  );
}

// MAIN WALLET

export default function Wallet() {
  const [screen, setScreen] = useState<Screen>("wallet");
  const [reviewOpen, setReviewOpen] = useState(false);

  const [review, setReview] = useState<RechargeReview>({
    amount: 1000,
    cashback: 100,
    method: "UPI",
  });

  return (
    <main className="wallet-page">
      <div
        className={`wallet-page__content${
          screen === "wallet" ? " wallet-page__content--overview" : ""
        }`}
      >
        {screen === "wallet" && (
          <WalletOverview
            onAddFunds={() => setScreen("addFunds")}
            onTransactions={() => setScreen("transactions")}
          />
        )}

        {screen === "addFunds" && (
          <AddFunds
            onBack={() => setScreen("wallet")}
            onContinue={(nextReview) => {
              setReview(nextReview);
              setReviewOpen(true);
            }}
          />
        )}

        {screen === "transactions" && (
          <Transactions onBack={() => setScreen("wallet")} />
        )}
      </div>

      {reviewOpen && (
        <RechargeReview
          review={review}
          onClose={() => setReviewOpen(false)}
          onEdit={() => setReviewOpen(false)}
        />
      )}
    </main>
  );
}
