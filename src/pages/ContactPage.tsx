import { useState, useEffect, type FormEvent } from 'react';
import { Phone, Mail, MapPin, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { WarehouseMap } from '../components/WarehouseMap.tsx';
import { SocialIconRow, hasVisibleSocialLinks } from '../components/SocialIcons.tsx';
import { submitInquiry } from '../api.ts';
import type { SiteData } from '../types.ts';

interface ContactPageProps {
  site: SiteData;
  prefillProduct?: string;
  quotaExceeded: boolean;
}

export function ContactPage({
  site,
  prefillProduct = '',
  quotaExceeded,
}: ContactPageProps) {
  const { contact, general } = site;

  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [inquiryType, setInquiryType] = useState(
    prefillProduct ? 'Stock & Case Pricing Check' : 'General Wholesale Inquiry',
  );
  const [productRef, setProductRef] = useState(prefillProduct);
  const [message, setMessage] = useState(
    prefillProduct
      ? `Hello, I would like to check availability and in-store wholesale pricing for: ${prefillProduct}`
      : '',
  );
  const [ageConfirmed, setAgeConfirmed] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState('');

  useEffect(() => {
    if (prefillProduct) {
      setProductRef(prefillProduct);
      setInquiryType('Stock & Case Pricing Check');
      setMessage(
        `Hello, I would like to check availability and in-store wholesale pricing for: ${prefillProduct}`,
      );
    }
  }, [prefillProduct]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please enter your name, email address, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please provide a valid email address.');
      return;
    }
    if (!ageConfirmed) {
      setError('Please confirm that you are 21+ and contacting us regarding wholesale purchasing.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitInquiry({
        name: name.trim(),
        businessName: businessName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        inquiryType,
        productRef: productRef.trim(),
        message: message.trim(),
        ageConfirmed,
      });
      setSubmittedId(result.id);
      setName('');
      setBusinessName('');
      setEmail('');
      setPhone('');
      setProductRef('');
      setMessage('');
      setAgeConfirmed(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send your message. Please call us directly.');
    } finally {
      setSubmitting(false);
    }
  };

  const fullAddress = `${contact.streetAddress}, ${contact.city}, ${contact.state} ${contact.zipCode}`;

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="border-b border-slate-200 bg-[#f6f8fa] py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-[#0077e6]">Contact &amp; Location</p>
          <h1 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight text-[#0b2131] sm:text-4xl">
            {contact.heroHeading}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
            {contact.heroSubheading}
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Left column: Contact Details + Map */}
            <div className="space-y-8 lg:col-span-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-[#f6f8fa] p-5">
                  <MapPin className="h-5 w-5 text-[#0077e6]" />
                  <h2 className="mt-3 text-sm font-semibold text-[#0b2131]">Warehouse Address</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {fullAddress}
                  </p>
                  {contact.directionsNote && (
                    <p className="mt-2 text-xs leading-relaxed text-slate-500">
                      {contact.directionsNote}
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-[#f6f8fa] p-5">
                  <Phone className="h-5 w-5 text-[#0077e6]" />
                  <h2 className="mt-3 text-sm font-semibold text-[#0b2131]">Phone Numbers</h2>
                  <div className="mt-1.5 space-y-1 text-sm tabular-nums">
                    <p>
                      <a
                        href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}
                        className="font-medium text-[#0b2131] hover:text-[#0077e6]"
                      >
                        {contact.phone}
                      </a>
                    </p>
                    {contact.secondaryPhone && (
                      <p>
                        <a
                          href={`tel:${contact.secondaryPhone.replace(/[^+\d]/g, '')}`}
                          className="text-slate-600 hover:text-[#0077e6]"
                        >
                          {contact.secondaryPhone}
                        </a>
                      </p>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-[#f6f8fa] p-5">
                  <Mail className="h-5 w-5 text-[#0077e6]" />
                  <h2 className="mt-3 text-sm font-semibold text-[#0b2131]">Email</h2>
                  <div className="mt-1.5 space-y-1 text-sm">
                    <p>
                      <a
                        href={`mailto:${contact.email}`}
                        className="break-all font-medium text-[#0b2131] hover:text-[#0077e6]"
                      >
                        {contact.email}
                      </a>
                    </p>
                    {contact.salesEmail && (
                      <p>
                        <a
                          href={`mailto:${contact.salesEmail}`}
                          className="break-all text-slate-600 hover:text-[#0077e6]"
                        >
                          {contact.salesEmail}
                        </a>
                      </p>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-[#f6f8fa] p-5">
                  <Clock className="h-5 w-5 text-[#0077e6]" />
                  <h2 className="mt-3 text-sm font-semibold text-[#0b2131]">Store Hours</h2>
                  <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
                    {contact.hours.map((row, idx) => (
                      <li key={idx} className="flex justify-between gap-2">
                        <span>{row.days}</span>
                        <span className="font-medium tabular-nums text-slate-800">{row.hours}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <WarehouseMap
                businessName={general.businessName}
                contact={contact}
                quotaExceeded={quotaExceeded}
              />

              {contact.pickupNote && (
                <p className="text-xs leading-relaxed text-slate-500">
                  {contact.pickupNote}
                </p>
              )}

              {hasVisibleSocialLinks(site.social, 'contact') && (
                <div className="rounded-xl border border-slate-200 bg-[#f6f8fa] p-5">
                  <h2 className="text-sm font-semibold text-[#0b2131]">
                    Connect With Us
                  </h2>
                  <SocialIconRow
                    social={site.social}
                    placement="contact"
                    variant="light"
                    className="mt-3"
                  />
                </div>
              )}
            </div>

            {/* Right column: Wholesale Inquiry Form */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
                <h2 className="text-2xl font-bold tracking-tight text-[#0b2131]">
                  Send a Wholesale Inquiry
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Ask about stock availability, case quantities, new account paperwork, or directions before your visit.
                </p>

                {submittedId ? (
                  <div className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50 p-6">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                      <div>
                        <h3 className="text-base font-semibold text-emerald-900">
                          Inquiry Received
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-emerald-800">
                          Thank you for contacting {general.businessName}. Our team has received your message (Ref:{' '}
                          <span className="font-mono text-xs">{submittedId}</span>) and will respond by email or phone shortly.
                        </p>
                        <button
                          type="button"
                          onClick={() => setSubmittedId('')}
                          className="mt-4 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
                        >
                          Send Another Inquiry
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                    {error && (
                      <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="contact-name" className="block text-sm font-medium text-slate-800">
                          Full Name *
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name"
                          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0077e6] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-business" className="block text-sm font-medium text-slate-800">
                          Store / Business Name
                        </label>
                        <input
                          id="contact-business"
                          type="text"
                          value={businessName}
                          onChange={(e) => setBusinessName(e.target.value)}
                          placeholder="e.g. Oak Ridge Market"
                          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0077e6] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="contact-email" className="block text-sm font-medium text-slate-800">
                          Email Address *
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="owner@yourstore.com"
                          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0077e6] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-phone" className="block text-sm font-medium text-slate-800">
                          Phone Number
                        </label>
                        <input
                          id="contact-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="(865) 555-0100"
                          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm tabular-nums text-slate-900 focus:border-[#0077e6] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="contact-type" className="block text-sm font-medium text-slate-800">
                          Inquiry Type
                        </label>
                        <select
                          id="contact-type"
                          value={inquiryType}
                          onChange={(e) => setInquiryType(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0077e6] focus:outline-none"
                        >
                          <option>General Wholesale Inquiry</option>
                          <option>Stock &amp; Case Pricing Check</option>
                          <option>New Store Account Setup</option>
                          <option>Bulk Allocation / Hold Request</option>
                          <option>Product Request</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="contact-sku" className="block text-sm font-medium text-slate-800">
                          SKU / Product (Optional)
                        </label>
                        <input
                          id="contact-sku"
                          type="text"
                          value={productRef}
                          onChange={(e) => setProductRef(e.target.value)}
                          placeholder="e.g. KT-CW-201"
                          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0077e6] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-message" className="block text-sm font-medium text-slate-800">
                        Message *
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Tell us which categories or case counts you are looking for, or when you plan to visit."
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0077e6] focus:outline-none"
                      />
                    </div>

                    <label className="flex items-start gap-2.5 pt-1 text-xs leading-relaxed text-slate-600">
                      <input
                        type="checkbox"
                        checked={ageConfirmed}
                        onChange={(e) => setAgeConfirmed(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0077e6] focus:ring-[#0077e6]"
                      />
                      <span>
                        I confirm I am 21 years of age or older and inquiring for legitimate in-store wholesale business purchasing. (No online tobacco sales.)
                      </span>
                    </label>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="mt-2 inline-flex min-h-[46px] w-full items-center justify-center rounded-lg bg-[#0077e6] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#005fc4] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting ? 'Sending Inquiry...' : 'Submit Wholesale Inquiry'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
