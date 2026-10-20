import { useEffect, useRef, useState } from 'react';
import { useForm } from '@formspree/react';
import SEO from '../components/SEO';
import SectionHeading from '../components/SectionHeading';
import { site } from '../data/site';
import { trackContactFormSubmission, trackEmailClick, trackPhoneClick } from '../utils/analytics';
import ContentLink from '../components/ContentLink';

const initialFormState = {
  fullName: '',
  email: '',
  phone: '',
  projectType: '',
  servicesRequired: [],
  location: '',
  budget: '',
  timeline: '',
  message: ''
};

const projectTypes = ['Residential', 'Hospitality', 'Commercial', 'Mixed-use', 'Other'];
const serviceOptions = [
  'Architectural Design',
  'Interior Design',
  '3D Visualization',
  'Construction Documentation',
  'Not Sure Yet'
];
const allowedExtensions = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png', '.webp', '.dwg', '.dxf'];
const maxFileSize = 10 * 1024 * 1024;
const FORMSPREE_FORM_ID = import.meta.env.VITE_FORMSPREE_FORM_ID || 'xjgzbjll';

function Contact() {
  const [state, handleFormspreeSubmit] = useForm(FORMSPREE_FORM_ID);
  const [formData, setFormData] = useState(initialFormState);
  const [attachmentNames, setAttachmentNames] = useState([]);
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState('');
  const formRef = useRef(null);
  const attachmentInputRef = useRef(null);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const socialLinks = [
    ['Instagram', site.socialLinks.instagram],
    ['Behance', site.socialLinks.behance],
    ['LinkedIn', site.socialLinks.linkedin]
  ].filter(([, href]) => href);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const handleServiceChange = (event) => {
    const { checked, value } = event.target;
    setFormData((current) => ({
      ...current,
      servicesRequired: checked
        ? [...current.servicesRequired, value]
        : current.servicesRequired.filter((service) => service !== value)
    }));
  };

  const handleFilesChange = (event) => {
    const files = Array.from(event.target.files || []);
    setAttachmentNames(files.map((file) => file.name));
    setErrors((current) => ({ ...current, attachments: '' }));
  };

  const setAttachmentFiles = (files) => {
    const transfer = new DataTransfer();
    files.forEach((file) => transfer.items.add(file));
    if (attachmentInputRef.current) attachmentInputRef.current.files = transfer.files;
    setAttachmentNames(Array.from(transfer.files).map((file) => file.name));
    setErrors((current) => ({ ...current, attachments: '' }));
  };

  const handleFileDrop = (event) => {
    event.preventDefault();
    setIsDraggingFiles(false);
    const currentFiles = Array.from(attachmentInputRef.current?.files || []);
    const droppedFiles = Array.from(event.dataTransfer.files || []);
    if (droppedFiles.length) setAttachmentFiles([...currentFiles, ...droppedFiles]);
  };

  const validateForm = (files) => {
    const nextErrors = {};
    if (!formData.fullName.trim()) nextErrors.fullName = 'Please enter your full name.';
    if (!formData.email.trim()) nextErrors.email = 'Please enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) nextErrors.email = 'Enter a valid email address.';
    if (!formData.location.trim()) nextErrors.location = 'Please share the project location.';
    if (!formData.message.trim()) nextErrors.message = 'Tell us a little about the project.';

    if (files.length > 3) nextErrors.attachments = 'Attach up to 3 files.';
    else if (files.some((file) => file.size > maxFileSize)) nextErrors.attachments = 'Each file must be 10 MB or smaller.';
    else if (files.some((file) => !allowedExtensions.some((extension) => file.name.toLowerCase().endsWith(extension)))) {
      nextErrors.attachments = 'Attach PDF, Word, image, or CAD files only.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  useEffect(() => {
    if (state.succeeded) {
      trackContactFormSubmission();
      setStatusType('success');
      setStatusMessage("Thank you for contacting Studio 39+. Your project enquiry has been received. We'll review the information and get in touch to discuss your requirements and the next steps towards a tailored proposal.");
      setFormData(initialFormState);
      setAttachmentNames([]);
      if (attachmentInputRef.current) attachmentInputRef.current.value = '';
      setErrors({});
      formRef.current?.reset();
    } else if (state.errors) {
      setStatusType('error');
      setStatusMessage('We could not send your enquiry. Please try again, or contact the studio by email or WhatsApp. If you attached files, remove them and retry; file uploads may not be enabled for this form.');
    }
  }, [state]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (state.submitting) return;
    setStatusMessage('');
    setStatusType('');

    const files = Array.from(event.currentTarget.elements.namedItem('attachments')?.files || []);
    if (!validateForm(files)) return;
    handleFormspreeSubmit(event);
  };

  return (
    <div className="pt-24 pb-16 sm:pt-28 md:pt-32">
      <SEO
        page="contact"
        title="Request a Project Quote | Studio 39+"
        description="Tell Studio 39+ about your residential, hospitality, commercial, or interior design project and request a tailored proposal."
      />

      <section className="content-container py-14 sm:py-16 md:py-20">
        <SectionHeading
          as="h1"
          eyebrow="Start a Project"
          title="Let's discuss what you're planning."
          copy="Whether you're planning a new residence, a hospitality project, a commercial space, or an interior transformation, tell us a little about your project. We'll review your brief and help define the right next step."
        />
      </section>

      <section className="content-container grid gap-10 pb-16 lg:grid-cols-[1.1fr_.9fr] xl:gap-14">
        <div className="border border-mist bg-sand/70 p-6 shadow-soft dark:border-neutral-700 dark:bg-charcoal sm:p-8 md:p-10">
          <form ref={formRef} className="space-y-10" onSubmit={handleSubmit} encType="multipart/form-data" noValidate>
            <input type="hidden" name="_subject" value="New Studio 39+ project quote request" readOnly />
            <div hidden aria-hidden="true">
              <label htmlFor="website">Leave this field empty</label>
              <input id="website" name="_gotcha" type="text" tabIndex="-1" autoComplete="off" />
            </div>

            <fieldset className="space-y-6">
              <legend className="eyebrow">Contact Details</legend>
              <p className="text-sm text-charcoal/75 dark:text-ivory/80">Fields marked <span aria-hidden="true">*</span> are required.</p>
              <div className="grid gap-6 md:grid-cols-2">
                <Field id="fullName" label="Full Name *" error={errors.fullName}>
                  <input id="fullName" name="fullName" value={formData.fullName} onChange={handleChange} type="text" autoComplete="name" placeholder="Your full name" required className="form-field" aria-invalid={Boolean(errors.fullName)} aria-describedby={errors.fullName ? 'fullName-error' : undefined} />
                </Field>
                <Field id="email" label="Email Address *" error={errors.email}>
                  <input id="email" name="email" value={formData.email} onChange={handleChange} type="email" autoComplete="email" placeholder="you@example.com" required className="form-field" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} />
                </Field>
              </div>
              <Field id="phone" label="Phone or WhatsApp (optional)">
                <input id="phone" name="phone" value={formData.phone} onChange={handleChange} type="tel" autoComplete="tel" placeholder="+254 700 000 000" className="form-field" />
              </Field>
            </fieldset>

            <fieldset className="space-y-6 border-t border-charcoal/10 pt-8 dark:border-ivory/12">
              <legend className="eyebrow">Project Details</legend>
              <div className="grid gap-6 md:grid-cols-2">
                <Field id="projectType" label="Project Type">
                  <select id="projectType" name="projectType" value={formData.projectType} onChange={handleChange} className="form-field">
                    <option value="">Select project type</option>
                    {projectTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                  </select>
                </Field>
                <Field id="location" label="Project Location *" error={errors.location}>
                  <input id="location" name="location" value={formData.location} onChange={handleChange} type="text" autoComplete="address-level2" placeholder="Town, city, or country" required className="form-field" aria-invalid={Boolean(errors.location)} aria-describedby={errors.location ? 'location-error' : undefined} />
                </Field>
              </div>

              <fieldset>
                <legend className="eyebrow">Services Required</legend>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {serviceOptions.map((service) => (
                    <label key={service} className="contact-check flex items-start gap-3 border border-mist/70 p-4 text-sm text-charcoal/80 dark:border-neutral-700 dark:text-sand">
                      <input type="checkbox" name="servicesRequired" value={service} checked={formData.servicesRequired.includes(service)} onChange={handleServiceChange} className="mt-1 accent-charcoal dark:accent-sand" />
                      <span>{service}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-6 md:grid-cols-2">
                <Field id="budget" label="Estimated Budget (optional)">
                  <select id="budget" name="budget" value={formData.budget} onChange={handleChange} className="form-field">
                    <option value="">Select if known</option>
                    <option value="Under KSh 5 million">Under KSh 5 million</option>
                    <option value="KSh 5 million - 15 million">KSh 5 million - 15 million</option>
                    <option value="KSh 15 million - 30 million">KSh 15 million - 30 million</option>
                    <option value="KSh 30 million - 50 million">KSh 30 million - 50 million</option>
                    <option value="Above KSh 50 million">Above KSh 50 million</option>
                    <option value="International project - other currency">International project - other currency</option>
                    <option value="Not sure yet">Not sure yet</option>
                  </select>
                </Field>
                <Field id="timeline" label="Expected Project Start (optional)">
                  <select id="timeline" name="timeline" value={formData.timeline} onChange={handleChange} className="form-field">
                    <option value="">Select if known</option>
                    <option value="Immediately">Immediately</option>
                    <option value="Within 1-3 Months">Within 1-3 Months</option>
                    <option value="Within 3-6 Months">Within 3-6 Months</option>
                    <option value="More Than 6 Months">More Than 6 Months</option>
                    <option value="Undecided">Undecided</option>
                  </select>
                </Field>
              </div>

              <Field id="message" label="Project Description *" error={errors.message}>
                <textarea id="message" name="message" value={formData.message} onChange={handleChange} rows="6" placeholder="Share what you are planning, where you are in the process, and anything else that would help us understand your brief." required className="form-field" aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'message-error' : undefined} />
              </Field>

              <Field id="attachments" label="Attach Drawings, Photos, or a Project Brief (optional)" error={errors.attachments}>
                <div
                  className={`upload-dropzone ${isDraggingFiles ? 'is-dragging' : ''} ${errors.attachments ? 'has-error' : ''}`}
                  onDragOver={(event) => { event.preventDefault(); setIsDraggingFiles(true); }}
                  onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setIsDraggingFiles(false); }}
                  onDrop={handleFileDrop}
                >
                  <input ref={attachmentInputRef} id="attachments" name="attachments" type="file" multiple accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,.dwg,.dxf" onChange={handleFilesChange} className="sr-only" aria-invalid={Boolean(errors.attachments)} aria-describedby={errors.attachments ? 'attachments-error' : 'attachments-help'} />
                  <label htmlFor="attachments" className="upload-dropzone-label">
                    <span className="upload-icon" aria-hidden="true">↑</span>
                    <span className="font-semibold">Choose files <span className="font-normal">or drag them here</span></span>
                  </label>
                </div>
                <p id="attachments-help" className="mt-3 text-sm leading-6 text-[#625d55] dark:text-[#ded6ca]">Up to 3 files, 10 MB each. PDF, Word, images, or CAD drawings.</p>
                {attachmentNames.length > 0 ? <div className="mt-3 space-y-2" aria-live="polite">{attachmentNames.map((name, index) => <div key={`${name}-${index}`} className="flex items-center justify-between gap-3 text-sm text-charcoal dark:text-ivory"><span className="min-w-0 truncate">{name}</span><button type="button" className="rounded-sm underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" onClick={() => setAttachmentFiles(Array.from(attachmentInputRef.current?.files || []).filter((_, fileIndex) => fileIndex !== index))} aria-label={`Remove ${name}`}>Remove</button></div>)}</div> : null}
              </Field>
            </fieldset>

            {statusMessage ? (
              <div role={statusType === 'success' ? 'status' : 'alert'} className={statusType === 'success' ? 'border border-sage/30 bg-sage/10 px-6 py-5 text-sm text-charcoal dark:bg-sage/20 dark:text-ivory' : 'border border-rose-200/70 bg-rose-100 px-6 py-5 text-sm text-rose-800 dark:border-rose-300/40 dark:bg-rose-900/10 dark:text-rose-200'}>
                <p className="max-w-2xl leading-7">{statusMessage}</p>
              </div>
            ) : null}

            <button type="submit" disabled={state.submitting} className="btn-primary min-w-56 disabled:cursor-not-allowed disabled:opacity-60">
              {state.submitting ? 'Sending Enquiry...' : 'Request a Quote'}
            </button>
          </form>
        </div>

        <aside className="space-y-10 border border-mist bg-sand/70 p-6 shadow-soft dark:border-neutral-700 dark:bg-charcoal sm:p-8 md:p-10">
          <ContactItem label="Email" href={'mailto:' + site.email} value={site.email} onClick={() => trackEmailClick('contact_sidebar')} />
          <ContactItem label="Phone" href={'tel:' + site.phone} value={site.displayPhone} onClick={() => trackPhoneClick('contact_sidebar')} />
          <ContactItem label="WhatsApp" href={site.whatsapp} value="Message the studio" />
          {socialLinks.length > 0 ? <div>
            <p className="eyebrow">Follow</p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm uppercase tracking-[0.24em] text-charcoal/70 dark:text-sand">
              {socialLinks.map(([label, href]) => (
                <ContentLink key={label} href={href} target="_blank" rel="noreferrer">{label}</ContentLink>
              ))}
            </div>
          </div> : null}
          <div className="border border-mist bg-ivory p-6 text-charcoal/70 dark:border-neutral-800 dark:bg-charcoal dark:text-sand sm:p-8">
            <p className="eyebrow">Location</p>
            <div className="mt-4 space-y-3">
              <p className="text-base font-semibold text-charcoal dark:text-ivory">{site.address.streetAddress}</p>
              <p className="text-sm text-charcoal/70 dark:text-sand">{site.location}</p>
            </div>
            <div className="mt-6 overflow-hidden border border-mist bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-950">
              <iframe title={site.address.streetAddress + ', ' + site.location} src={'https://maps.google.com/maps?q=' + encodeURIComponent(site.address.streetAddress + ' ' + site.location) + '&t=&z=15&ie=UTF8&iwloc=&output=embed'} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-[260px] w-full min-h-[260px]" />
            </div>
          </div>
          <p className="text-sm leading-7 text-charcoal/65 dark:text-sand/75">Prefer email? Write to <a className="underline underline-offset-4" href={'mailto:' + site.email} onClick={() => trackEmailClick('contact_sidebar_note')}>{site.email}</a>.</p>
        </aside>
      </section>
    </div>
  );
}

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="form-label">{label}</label>
      <div className="mt-4">{children}</div>
      {error ? <p id={id + '-error'} role="alert" className="mt-3 text-sm text-rose-600 dark:text-rose-300">{error}</p> : null}
    </div>
  );
}

function ContactItem({ label, href, value, onClick }) {
  return (
    <div>
      <p className="eyebrow">{label}</p>
      <a href={href} onClick={onClick} className="mt-3 block text-lg font-semibold text-charcoal dark:text-ivory">{value}</a>
    </div>
  );
}

export default Contact;
