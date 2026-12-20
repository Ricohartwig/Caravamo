export function PaymentIcons() {
  return (
    <ul
      className="flex flex-wrap items-center gap-3"
      aria-label="Zahlungsarten"
    >
      <li>
        <svg
          viewBox="0 0 64 24"
          className="h-6 w-16"
          role="img"
          aria-label="SEPA"
        >
          <rect width="64" height="24" rx="4" fill="#eef3f0" />
          <text x="32" y="16" textAnchor="middle" fontSize="10" fill="#1b4332">
            SEPA
          </text>
        </svg>
      </li>
      <li>
        <svg
          viewBox="0 0 64 24"
          className="h-6 w-16"
          role="img"
          aria-label="Visa"
        >
          <rect width="64" height="24" rx="4" fill="#eef3f0" />
          <text x="32" y="16" textAnchor="middle" fontSize="10" fill="#1b4332">
            Visa
          </text>
        </svg>
      </li>
      <li>
        <svg
          viewBox="0 0 80 24"
          className="h-6 w-20"
          role="img"
          aria-label="Mastercard"
        >
          <rect width="80" height="24" rx="4" fill="#eef3f0" />
          <text x="40" y="16" textAnchor="middle" fontSize="9" fill="#1b4332">
            Mastercard
          </text>
        </svg>
      </li>
      <li>
        <svg
          viewBox="0 0 64 24"
          className="h-6 w-16"
          role="img"
          aria-label="Klarna"
        >
          <rect width="64" height="24" rx="4" fill="#eef3f0" />
          <text x="32" y="16" textAnchor="middle" fontSize="10" fill="#1b4332">
            Klarna
          </text>
        </svg>
      </li>
      <li>
        <svg
          viewBox="0 0 64 24"
          className="h-6 w-16"
          role="img"
          aria-label="PayPal"
        >
          <rect width="64" height="24" rx="4" fill="#eef3f0" />
          <text x="32" y="16" textAnchor="middle" fontSize="10" fill="#1b4332">
            PayPal
          </text>
        </svg>
      </li>
    </ul>
  );
}
