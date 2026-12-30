function InfoWrapper({ eyebrow, title, children }) {
  return (
    <div className="atelier-container py-16 sm:py-24 max-w-3xl">
      <p className="text-[11px] uppercase tracking-[0.25em] text-taupe mb-2">{eyebrow}</p>
      <h1 className="font-serif text-4xl sm:text-5xl font-normal mb-10 pb-6 border-b border-beige">
        {title}
      </h1>
      <div className="space-y-6 text-sm text-espresso leading-relaxed">{children}</div>
    </div>
  );
}

export function FAQ() {
  const items = [
    {
      q: 'How long does delivery take within Sri Lanka?',
      a: 'Colombo and suburbs are delivered within 1–2 business days. Islandwide deliveries arrive within 2–4 business days.',
    },
    {
      q: 'What payment methods are accepted?',
      a: 'We currently offer Cash on Delivery across Sri Lanka, with secure online card payments coming soon.',
    },
    {
      q: 'Can I exchange a garment for another size?',
      a: 'Yes, unworn garments with original tags may be exchanged within 14 days of delivery.',
    },
  ];
  return (
    <InfoWrapper eyebrow="Client Services" title="Frequently Asked Questions">
      {items.map((item) => (
        <div key={item.q} className="pb-6 border-b border-beige">
          <h2 className="font-serif text-xl text-obsidian mb-2">{item.q}</h2>
          <p className="text-xs text-espresso">{item.a}</p>
        </div>
      ))}
    </InfoWrapper>
  );
}

export function SizeGuide() {
  return (
    <InfoWrapper eyebrow="Fit & Proportion" title="Size Guide">
      <p className="text-xs">
        ATELIER silhouettes are tailored to international women’s sizing. All measurements below
        are in inches.
      </p>
      <table className="w-full text-xs text-left border-collapse bg-cream border border-beige">
        <thead>
          <tr className="border-b border-sand text-taupe uppercase tracking-wider">
            <th className="p-4">Size</th>
            <th className="p-4">UK Equivalent</th>
            <th className="p-4">Bust</th>
            <th className="p-4">Waist</th>
            <th className="p-4">Hip</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-beige">
          <tr><td className="p-4 font-medium">XS</td><td className="p-4">6</td><td className="p-4">32"</td><td className="p-4">25"</td><td className="p-4">35"</td></tr>
          <tr><td className="p-4 font-medium">S</td><td className="p-4">8</td><td className="p-4">34"</td><td className="p-4">27"</td><td className="p-4">37"</td></tr>
          <tr><td className="p-4 font-medium">M</td><td className="p-4">10</td><td className="p-4">36"</td><td className="p-4">29"</td><td className="p-4">39"</td></tr>
          <tr><td className="p-4 font-medium">L</td><td className="p-4">12</td><td className="p-4">38"</td><td className="p-4">31"</td><td className="p-4">41"</td></tr>
          <tr><td className="p-4 font-medium">XL</td><td className="p-4">14</td><td className="p-4">40"</td><td className="p-4">33"</td><td className="p-4">43"</td></tr>
        </tbody>
      </table>
    </InfoWrapper>
  );
}

export function ShippingReturns() {
  return (
    <InfoWrapper eyebrow="Client Care" title="Shipping & Returns">
      <p>
        ATELIER offers complimentary islandwide courier delivery on all orders above LKR 25,000.
        Orders below this threshold incur a standard courier fee of LKR 650.
      </p>
      <p>
        Returns and size exchanges are accepted within 14 days of receipt, provided garments are
        unworn, unwashed, and accompanied by original ATELIER tags and garment packaging.
      </p>
    </InfoWrapper>
  );
}

export function PrivacyPolicy() {
  return (
    <InfoWrapper eyebrow="Legal" title="Privacy Policy">
      <p>
        ATELIER respects your privacy. Personal information collected during registration or
        checkout is used solely to fulfil your orders, manage your account, and—with your
        consent—share seasonal dispatches.
      </p>
      <p>We never sell or lease client data to third parties.</p>
    </InfoWrapper>
  );
}

export function Terms() {
  return (
    <InfoWrapper eyebrow="Legal" title="Terms & Conditions">
      <p>
        All prices are listed in Sri Lankan Rupees (LKR). ATELIER reserves the right to adjust
        pricing, availability, and promotional terms without prior notice.
      </p>
      <p>
        All designs, editorial imagery, and wordmarks on this platform are the intellectual
        property of ATELIER.
      </p>
    </InfoWrapper>
  );
}
