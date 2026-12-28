import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from '@formspree/react';
import SEO from '../components/SEO';
import { site } from '../data/site';
import { imageSrcSet } from '../utils/images';
import { trackContactFormSubmission, trackEmailClick, trackEvent, trackPhoneClick } from '../utils/analytics';

const initialFormState = {
  fullName: '',
  contact: '',
  projectType: '',
  message: '',
  updatesOptIn: false,
  updatesEmail: ''
};

const projectTypes = ['Home', 'Hospitality', 'Commercial', 'Other'];
const FORMSPREE_FORM_ID = import.meta.env.VITE_FORMSPREE_FORM_ID || 'xjgzbjll';
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Contact() {
  const [state, handleFormspreeSubmit] = useForm(FORMSPREE_FORM_ID);
  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [statusType, setStatusType] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [submittedName, setSubmittedName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const hasTrackedFormStart = useRef(false);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setFormData((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const validateForm = () => {
    const nextErrors = {};
    const contact = formData.contact.trim();

    if (!formData.fullName.trim()) nextErrors.fullName = 'Please enter your name.';
    if (!contact) nextErrors.contact = 'Enter your email address or phone number so we can reply.';
    else if (contact.includes('@') && !emailPattern.test(contact)) nextErrors.contact = 'Enter a valid email address.';
    else if (!contact.includes('@') && contact.replace(/\D/g, '').length < 7) nextErrors.contact = 'Enter a valid phone number, including the country code if you can.';
    if (!formData.projectType) nextErrors.projectType = 'Choose the project type that fits best.';
    if (formData.updatesOptIn && !emailPattern.test(formData.updatesEmail.trim())) {
      nextErrors.updatesEmail = 'Enter an email address for project updates.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  useEffect(() => {
    if (state.succeeded && !submitted) {
      trackContactFormSubmission();
      setSubmitted(true);
      setStatusType('success');
      setStatusMessage(`Thanks${submittedName ? `, ${submittedName}` : ''}. We’ve received your enquiry and will reply within 12 hours using the contact details you shared. Next, we’ll review your note and follow up if we need to learn more about your brief.`);
      setFormData(initialFormState);
      setErrors({});
    } else if (state.errors) {
      setStatusType('error');
      setStatusMessage('We couldn’t send your enquiry. Please try again, or contact the studio by email or WhatsApp.');
    }
  }, [state, submitted, submittedName]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (state.submitting || !validateForm()) return;
    setSubmittedName(formData.fullName.trim());
    setSubmitted(false);
    setStatusType('');
    setStatusMessage('');
    handleFormspreeSubmit(event);
  };

  const whatsappMessage = 'Hello Studio 39+, I’d like to discuss a project. My project type is [optional].';
  const whatsappHref = `${site.whatsapp}?text=${encodeURIComponent(whatsappMessage)}`;
  const dataRequestHref = `mailto:${site.email}?subject=${encodeURIComponent('Privacy and personal data request')}`;
  const proofImage = '/projects/villa-kora/villa-kora-entrance-view-1200.jpg';

  return (
    <main className="contact-page pt-24 pb-20 sm:pt-28 md:pt-32">
      <SEO
        page="contact"
        title="Contact Studio 39+ | Start a Design Project"
        description="Start a conversation with Studio 39+ about your home, hospitality, or commercial design project. Chat on WhatsApp or send a short enquiry."
      />

      <section className="contact-layout contact-primary-layout" aria-label="Contact Studio 39+">
        <header className="contact-intro">
          <p className="eyebrow">Start a Project</p>
          <h1 className="contact-title mt-4 max-w-3xl font-serif font-medium leading-tight text-charcoal dark:text-ivory">
            Let’s talk about what you’re planning.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-charcoal/75 sm:text-lg sm:leading-8 dark:text-sand/80">
            Send a few details or start on WhatsApp. We’ll review your message and reply within 12 hours.
          </p>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackEvent('whatsapp_click', { event_category: 'contact', event_label: 'contact_page_primary' })}
            className="contact-whatsapp mt-8 flex min-h-16 w-full items-center justify-between gap-4 rounded-2xl border border-charcoal bg-charcoal px-6 py-5 text-ivory transition-colors hover:bg-charcoal/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-charcoal dark:border-sand dark:bg-sand dark:text-charcoal dark:hover:bg-sand/90"
          >
            <span>
              <span className="block text-base font-semibold">Chat on WhatsApp</span>
              <span className="contact-helper mt-1 block opacity-80">A message opens with a short prompt.</span>
            </span>
            <span aria-hidden="true" className="text-xl">→</span>
          </a>
          <div className="contact-divider" aria-hidden="true"><span>or send a few details</span></div>
        </header>

        <div id="enquiry-form" className="contact-form-panel scroll-mt-28 border border-mist bg-sand/60 p-5 shadow-soft sm:p-8 md:p-10 dark:border-neutral-700 dark:bg-charcoal">
          <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl dark:text-ivory">A few details to get us started</h2>
          <p className="contact-helper mt-3 leading-6 text-charcoal/70 dark:text-sand/75">Required fields are marked. A short note is enough.</p>

          <form
            className="mt-8 space-y-6"
            onFocusCapture={() => {
              if (hasTrackedFormStart.current) return;
              hasTrackedFormStart.current = true;
              trackEvent('contact_form_start', { event_category: 'contact', event_label: 'short_form' });
            }}
            onSubmit={handleSubmit}
            noValidate
          >
            <input type="hidden" name="_subject" value="New Studio 39+ enquiry" readOnly />
            <div className="absolute -left-[10000px] h-px w-px overflow-hidden" aria-hidden="true">
              <label htmlFor="website">Leave this field empty</label>
              <input id="website" name="_gotcha" type="text" tabIndex="-1" autoComplete="off" />
            </div>

            <Field id="fullName" label="Name *" error={errors.fullName}>
              <input
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                type="text"
                autoComplete="name"
                required
                className="form-field min-h-14"
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? 'fullName-error' : undefined}
              />
            </Field>

            <Field id="contact" label="Phone or email *" hint="We’ll use this to reply." error={errors.contact}>
              <input
                id="contact"
                name="contact"
                value={formData.contact}
                onChange={handleChange}
                type="text"
                autoComplete="on"
                inputMode="text"
                required
                className="form-field min-h-14"
                aria-invalid={Boolean(errors.contact)}
                aria-describedby={errors.contact ? 'contact-error' : 'contact-hint'}
              />
            </Field>

            <fieldset aria-describedby={errors.projectType ? 'projectType-error' : undefined}>
              <legend className="form-label">Project type *</legend>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {projectTypes.map((type) => (
                  <label key={type} className="cursor-pointer">
                    <input
                      className="peer sr-only"
                      type="radio"
                      name="projectType"
                      value={type}
                      required={type === projectTypes[0]}
                      checked={formData.projectType === type}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.projectType)}
                    />
                    <span className="flex min-h-14 items-center justify-center border border-mist bg-ivory px-3 text-center text-base font-medium text-charcoal transition-colors peer-checked:border-charcoal peer-checked:bg-charcoal peer-checked:text-ivory peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-charcoal dark:border-neutral-700 dark:bg-neutral-900 dark:text-ivory dark:peer-checked:border-sand dark:peer-checked:bg-sand dark:peer-checked:text-charcoal dark:peer-focus-visible:outline-sand">
                      {type}
                    </span>
                  </label>
                ))}
              </div>
              {errors.projectType ? <p id="projectType-error" role="alert" className="mt-3 text-sm text-rose-600 dark:text-rose-300">{errors.projectType}</p> : null}
            </fieldset>

            <Field id="message" label="Message (optional)" hint="A sentence or two about your project is plenty.">
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows="4"
                className="form-field min-h-32"
                aria-describedby="message-hint"
              />
            </Field>

            <fieldset className="border-t border-charcoal/10 pt-6 dark:border-ivory/15">
              <legend className="sr-only">Optional project updates</legend>
              <label className="flex min-h-12 items-start gap-3 text-sm leading-6 text-charcoal/80 dark:text-sand">
                <input
                  type="checkbox"
                  name="updatesOptIn"
                  value="yes"
                  checked={formData.updatesOptIn}
                  onChange={handleChange}
                  className="mt-1 size-5 shrink-0 accent-charcoal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal dark:accent-sand dark:focus-visible:outline-sand"
                />
              <span>Email me occasional Studio 39+ project updates and design tips (optional). I can withdraw consent at any time.</span>
              </label>
              {formData.updatesOptIn ? (
                <Field id="updatesEmail" label="Email for updates *" error={errors.updatesEmail}>
                  <input
                    id="updatesEmail"
                    name="updatesEmail"
                    value={formData.updatesEmail}
                    onChange={handleChange}
                    type="email"
                    autoComplete="email"
                    required
                    className="form-field min-h-14"
                    aria-invalid={Boolean(errors.updatesEmail)}
                    aria-describedby={errors.updatesEmail ? 'updatesEmail-error' : undefined}
                  />
                </Field>
              ) : null}
            </fieldset>

            <p className="contact-helper leading-6 text-charcoal/65 dark:text-sand/70">
              Studio 39+ uses the details you enter (name, contact details, project type, and message) to respond to your enquiry. If you separately opt in, we’ll use your email for occasional project updates. Formspree processes the form and says its service is hosted in the United States; it may also process technical details such as your IP address and browser type to run and protect its service. Read the{' '}
              <a href="https://formspree.io/legal/privacy-policy/" className="underline underline-offset-4">Formspree privacy policy</a>. To ask for access to, correction or deletion of your personal data, object to its use, or withdraw your updates consent,{' '}
              <a href={dataRequestHref} onClick={() => trackEmailClick('contact_privacy_request')} className="font-semibold underline underline-offset-4">email Studio 39+ about your data</a>.
            </p>

            {statusMessage ? (
              <div role={statusType === 'success' ? 'status' : 'alert'} aria-live={statusType === 'success' ? 'polite' : undefined} className={statusType === 'success' ? 'border border-sage/30 bg-sage/10 px-5 py-5 text-base text-charcoal dark:bg-sage/20 dark:text-ivory' : 'border border-rose-200/70 bg-rose-100 px-5 py-5 text-base text-rose-800 dark:border-rose-300/40 dark:bg-rose-900/10 dark:text-rose-200'}>
                <p className="leading-6">{statusMessage}</p>
                {statusType === 'success' ? <Link className="mt-3 inline-block min-h-11 font-semibold underline underline-offset-4" to="/projects">Explore our projects</Link> : null}
              </div>
            ) : null}

            <button type="submit" disabled={state.submitting} className="btn-primary min-h-14 w-full disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-56">
              {state.submitting ? 'Sending…' : 'Send my enquiry'}
            </button>
          </form>
        </div>
      </section>

      <section className="contact-layout contact-secondary-section border-t border-mist" aria-labelledby="contact-proof-heading">
        <div className="grid items-center gap-8 md:grid-cols-[1.1fr_.9fr] md:gap-12">
          <img
            src={proofImage}
            srcSet={imageSrcSet(proofImage, [720, 1200])}
            sizes="(min-width: 768px) 52vw, 100vw"
            alt="Villa Kora entrance and side facade with a gabled roof, timber doors, and planted garden"
            loading="lazy"
            decoding="async"
            className="aspect-[16/10] w-full object-cover"
          />
          <div>
            <p className="eyebrow">Selected project</p>
            <h2 id="contact-proof-heading" className="mt-3 font-serif text-3xl font-medium text-charcoal sm:text-4xl dark:text-ivory">Villa Kora</h2>
            <p className="mt-3 text-sm leading-6 text-charcoal/70 dark:text-sand/75">Residential architecture · Design and 3D visualisation</p>
            <Link to="/projects/villa-kora" className="mt-5 inline-flex min-h-12 items-center font-semibold text-charcoal underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 dark:text-ivory">
              View the project
            </Link>
          </div>
        </div>
      </section>

      <section className="contact-layout contact-details-section border-t border-mist" aria-labelledby="contact-details-heading">
        <h2 id="contact-details-heading" className="font-serif text-2xl font-medium text-charcoal dark:text-ivory">Contact the studio</h2>
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <ContactItem label="Email" href={`mailto:${site.email}`} value={site.email} onClick={() => trackEmailClick('contact_details')} />
          <ContactItem label="Phone" href={`tel:${site.phone}`} value={site.displayPhone} onClick={() => trackPhoneClick('contact_details')} />
          <div>
            <p className="eyebrow">Opening hours</p>
            <p className="mt-3 text-base font-semibold text-charcoal dark:text-ivory">Monday–Friday, 9am–5pm</p>
          </div>
        </div>
      </section>
    </main>
  );
}

function Field({ id, label, hint, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="form-label">{label}</label>
      <div className="mt-2">{children}</div>
      {hint && !error ? <p id={`${id}-hint`} className="contact-helper mt-2 leading-6 text-charcoal/65 dark:text-sand/70">{hint}</p> : null}
      {error ? <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-rose-600 dark:text-rose-300">{error}</p> : null}
    </div>
  );
}

function ContactItem({ label, href, value, onClick }) {
  return (
    <div>
      <p className="eyebrow">{label}</p>
      <a href={href} onClick={onClick} className="mt-3 inline-flex min-h-11 items-center text-base font-semibold text-charcoal underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal dark:text-ivory dark:focus-visible:outline-sand">{value}</a>
    </div>
  );
}

export default Contact;
