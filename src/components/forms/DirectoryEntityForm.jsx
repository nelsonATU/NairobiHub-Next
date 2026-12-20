"use client";

import { useMemo, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ImagePicker } from "@/components/forms/ImagePicker";
import { agencySchema, escortProfileSchema, escortStepFields } from "@/lib/validation/application-schemas";

const kenyaCounties = [
  "Baringo", "Bomet", "Bungoma", "Busia", "Elgeyo-Marakwet", "Embu", "Garissa", "Homa Bay",
  "Isiolo", "Kajiado", "Kakamega", "Kericho", "Kiambu", "Kilifi", "Kirinyaga", "Kisii",
  "Kisumu", "Kitui", "Kwale", "Laikipia", "Lamu", "Machakos", "Makueni", "Mandera",
  "Marsabit", "Meru", "Migori", "Mombasa", "Murang'a", "Nairobi", "Nakuru", "Nandi",
  "Narok", "Nyamira", "Nyandarua", "Nyeri", "Samburu", "Siaya", "Taita-Taveta",
  "Tana River", "Tharaka-Nithi", "Trans Nzoia", "Turkana", "Uasin Gishu", "Vihiga",
  "Wajir", "West Pokot",
];

const interestedInOptions = ["Everyone", "Women", "Men", "Transgender"];
const bodyTypes = ["Skinny", "Medium build", "Athletic / muscular", "Curvy", "Big"];
const services = ["In-call", "Out-call", "Overnight", "Massage", "Travel companion", "Video call"];
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const plans = [
  { id: "basic", name: "Basic", description: "A standard profile listing." },
  { id: "featured", name: "Featured", description: "Extra visibility in directory listings." },
  { id: "premium", name: "Premium", description: "Priority placement and enhanced profile visibility." },
];
const steps = [
  { title: "Profile details", subtitle: "Add the information displayed on your profile." },
  { title: "Interested in", subtitle: "Select who you are interested in." },
  { title: "Services", subtitle: "Select the services you offer." },
  { title: "Subscription", subtitle: "Choose how the profile will be listed." },
  { title: "Availability", subtitle: "Set your working days and hours." },
  { title: "Review", subtitle: "Check the information before submitting." },
];
const initialEscort = {
  displayName: "", phone: "", age: "", county: "", area: "", gender: "", description: "",
  profileImage: null, interestedIn: [], bodyType: "", services: [], plan: "basic", workingDays: [], workingHours: "", adultConfirmed: false,
};
const initialAgency = { agencyName: "", contactName: "", phone: "", email: "", county: "", area: "", description: "", logo: null };

function FieldError({ children }) {
  return children ? <small className="nh-form-field-error">{children}</small> : null;
}

function TextField({ label, name, value, onChange, error, ...props }) {
  return <label className="nh-shared-field">{label}<input name={name} value={value} onChange={(event) => onChange(name, event.target.value)} {...props} /><FieldError>{error}</FieldError></label>;
}

function CountyField({ value, onChange, error }) {
  return <label className="nh-shared-field">County *
    <input list="nh-kenya-counties" value={value} onChange={(event) => onChange("county", event.target.value)} placeholder="Choose or search a county" autoComplete="off" />
    <datalist id="nh-kenya-counties">{kenyaCounties.map((county) => <option key={county} value={county} />)}</datalist>
    <FieldError>{error}</FieldError>
  </label>;
}

function MultiChoice({ options, value, onChange }) {
  return <div className="model-choice-grid">{options.map((option) => {
    const checked = value.includes(option);
    const id = "shared-" + option.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    return <label className={"model-choice " + (checked ? "selected" : "")} htmlFor={id} key={option}>
      <Checkbox id={id} checked={checked} onCheckedChange={() => onChange(checked ? value.filter((item) => item !== option) : [...value, option])} />
      <span>{option}</span>
    </label>;
  })}</div>;
}

export default function DirectoryEntityForm({ mode = "model" }) {
  const [applicantType, setApplicantType] = useState("independent");
  const isAgency = mode === "agency" || (mode === "model" && applicantType === "agency");
  const isAgencyEscort = mode === "agency-escort";
  const title = isAgency ? "Create an agency" : isAgencyEscort ? "Add an agency escort" : "Apply to join";
  const eyebrow = isAgency ? "AGENCY REGISTRATION" : isAgencyEscort ? "AGENCY MANAGEMENT" : "MODEL PROGRAM";
  const schema = isAgency ? agencySchema : escortProfileSchema;
  const [form, setForm] = useState(mode === "agency" ? initialAgency : initialEscort);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [generalError, setGeneralError] = useState("");
  const update = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  };
  const stepCount = steps.length;
  const currentFields = useMemo(() => escortStepFields[step] || [], [step]);

  function validateFields(fields) {
    const shape = {};
    fields.forEach((field) => { shape[field] = schema.shape[field]; });
    const result = schema.pick(shape).safeParse(form);
    if (result.success) { setErrors({}); return true; }
    const nextErrors = {};
    result.error.issues.forEach((issue) => { nextErrors[issue.path[0]] = issue.message; });
    setErrors(nextErrors);
    return false;
  }

  function continueStep() {
    if (validateFields(currentFields)) setStep((current) => Math.min(current + 1, stepCount - 1));
  }

  function submit() {
    const result = schema.safeParse(form);
    if (!result.success) {
      const nextErrors = {};
      result.error.issues.forEach((issue) => { nextErrors[issue.path[0]] = issue.message; });
      setErrors(nextErrors);
      setGeneralError("Please correct the highlighted fields before submitting.");
      if (!isAgency) setStep(0);
      return;
    }
    setErrors({});
    setGeneralError("");
    setSubmitted(true);
  }

  if (submitted) return <main className="auth-wrap"><section className="auth-card wide model-apply-card nh-shared-form">
    <div className="eyebrow">{eyebrow}</div><h1>{isAgency ? "Agency details ready" : "Application ready"}</h1>
    <p>Your information passed Zod validation in this frontend demo. The API integration and file upload endpoint still need to be connected.</p>
    <button className="button primary" type="button" onClick={() => { setSubmitted(false); setStep(0); }}>Back to form</button>
  </section></main>;

  return <main className="auth-wrap"><form className="auth-card wide model-apply-card nh-shared-form" onSubmit={(event) => event.preventDefault()} noValidate>
    <div className="eyebrow">{eyebrow}</div>
    {mode === "model" && <section className="nh-applicant-type">
      <h2>How would you like to advertise?</h2>
      <p>Choose whether you are registering an advertising agency or an independent profile. The relevant form will appear below.</p>
      <RadioGroup className="nh-applicant-type-options" value={applicantType} onValueChange={(value) => {
        setApplicantType(value);
        setForm(value === "agency" ? initialAgency : initialEscort);
        setErrors({});
        setGeneralError("");
        setStep(0);
        setSubmitted(false);
      }} aria-label="Advertiser type">
        <label className={"nh-applicant-type-option " + (applicantType === "agency" ? "selected" : "")} htmlFor="applicant-agency">
          <RadioGroupItem id="applicant-agency" value="agency" />
          <span><strong>Advert agency</strong><small>Register an agency and manage escort profiles under its account.</small></span>
        </label>
        <label className={"nh-applicant-type-option " + (applicantType === "independent" ? "selected" : "")} htmlFor="applicant-independent">
          <RadioGroupItem id="applicant-independent" value="independent" />
          <span><strong>Independent</strong><small>Register and manage your own individual profile.</small></span>
        </label>
      </RadioGroup>
    </section>}
    <h1>{title}</h1>
    <p className="model-apply-intro">{isAgency ? "Register your agency and its primary administrator." : isAgencyEscort ? "Create an escort profile under your agency account." : "Complete your profile in a few steps."}</p>
    {!isAgency && <div className="model-stepper" aria-label={"Step " + (step + 1) + " of " + stepCount}>
      <div className="model-stepper-track"><span style={{ width: (((step + 1) / stepCount) * 100) + "%" }} /></div>
      <div className="model-stepper-meta"><span>STEP {step + 1} OF {stepCount}</span></div>
      <div className="model-stepper-dots">{steps.map((item, index) => <span key={item.title} className={index <= step ? "active" : ""} />)}</div>
    </div>}

    {isAgency ? <div className="form-grid model-form-grid">
      <TextField label="Agency name *" name="agencyName" value={form.agencyName} onChange={update} error={errors.agencyName} placeholder="Agency or business name" />
      <TextField label="Administrator name *" name="contactName" value={form.contactName} onChange={update} error={errors.contactName} placeholder="Full name" />
      <TextField label="Phone number *" name="phone" value={form.phone} onChange={update} error={errors.phone} placeholder="+254 7XX XXX XXX" />
      <TextField label="Email address *" name="email" type="email" value={form.email} onChange={update} error={errors.email} placeholder="admin@example.com" />
      <CountyField value={form.county} onChange={update} error={errors.county} />
      <TextField label="Area / town *" name="area" value={form.area} onChange={update} error={errors.area} placeholder="Area or town" />
        <label className="nh-shared-field">Body type *<select value={form.bodyType} onChange={(event) => update("bodyType", event.target.value)}><option value="">Select body type</option>{bodyTypes.map((type) => <option key={type} value={type}>{type}</option>)}</select><FieldError>{errors.bodyType}</FieldError></label>
      <label className="nh-shared-field model-full-field">Agency description<textarea rows="4" value={form.description} onChange={(event) => update("description", event.target.value)} placeholder="A short description of your agency" /><FieldError>{errors.description}</FieldError></label>
      <div className="model-full-field"><ImagePicker label="Agency logo (optional)" value={form.logo} onChange={(file) => update("logo", file)} error={errors.logo} /></div>
    </div> : <>
      <div className="model-step-heading"><h2>{steps[step].title}</h2><p>{steps[step].subtitle}</p></div>
      {step === 0 && <div className="form-grid model-form-grid">
        <TextField label="Display name *" name="displayName" value={form.displayName} onChange={update} error={errors.displayName} placeholder="Name shown on profile" />
        <TextField label="Phone number *" name="phone" value={form.phone} onChange={update} error={errors.phone} placeholder="+254 7XX XXX XXX" />
        <TextField label="Age *" name="age" type="number" min="18" value={form.age} onChange={update} error={errors.age} placeholder="18 or older" />
        <CountyField value={form.county} onChange={update} error={errors.county} />
        <TextField label="Area / town *" name="area" value={form.area} onChange={update} error={errors.area} placeholder="Area or town" />
        <label className="nh-shared-field">Gender *<select value={form.gender} onChange={(event) => update("gender", event.target.value)}><option value="">Select gender</option><option value="Female">Female</option><option value="Male">Male</option><option value="Trans">Trans</option></select><FieldError>{errors.gender}</FieldError></label>
        <label className="nh-shared-field model-full-field">Profile description<textarea rows="4" value={form.description} onChange={(event) => update("description", event.target.value)} placeholder="Write a short introduction for the profile" /><FieldError>{errors.description}</FieldError></label>
        <div className="model-full-field"><ImagePicker value={form.profileImage} onChange={(file) => update("profileImage", file)} required error={errors.profileImage} /></div>
        <label className="checkline model-full-field model-consent"><Checkbox checked={form.adultConfirmed} onCheckedChange={(checked) => update("adultConfirmed", checked === true)} /><span>I confirm that this profile belongs to an adult aged 18 or over and that I am authorised to submit it.</span></label>
        <div className="model-full-field"><FieldError>{errors.adultConfirmed}</FieldError></div>
      </div>}
      {step === 1 && <><p className="model-field-hint">Select all that apply.</p><MultiChoice options={interestedInOptions} value={form.interestedIn} onChange={(value) => update("interestedIn", value)} /><FieldError>{errors.interestedIn}</FieldError></>}
      {step === 2 && <><p className="model-field-hint">Select the services to display on the profile.</p><MultiChoice options={services} value={form.services} onChange={(value) => update("services", value)} /><FieldError>{errors.services}</FieldError></>}
      {step === 3 && <RadioGroup className="model-plan-grid" value={form.plan} onValueChange={(value) => update("plan", value)} aria-label="Subscription plan">{plans.map((plan) => <label className={"model-plan-card " + (form.plan === plan.id ? "selected" : "")} key={plan.id} htmlFor={"plan-" + plan.id}><RadioGroupItem id={"plan-" + plan.id} value={plan.id} /><span className="model-plan-name">{plan.name}</span><span className="model-plan-description">{plan.description}</span><span className="model-plan-select">{form.plan === plan.id ? "Selected" : "Choose plan"}</span></label>)}</RadioGroup>}
      {step === 4 && <><p className="model-field-hint">Choose the days available and optionally add working hours.</p><MultiChoice options={weekdays} value={form.workingDays} onChange={(value) => update("workingDays", value)} /><FieldError>{errors.workingDays}</FieldError><label className="nh-shared-field model-hours-field">Working hours (optional)<input value={form.workingHours} onChange={(event) => update("workingHours", event.target.value)} placeholder="e.g. 10:00 AM – 8:00 PM" /></label></>}
      {step === 5 && <div className="model-review">
        <div><h3>Profile</h3><p>{form.displayName} · {form.age} years · {form.phone}</p><p>{form.area}, {form.county} · {form.gender} · {form.bodyType}</p><p>{form.description || "No description added."}</p>{form.profileImage && <p>Profile image: {form.profileImage.name}</p>}</div>
        <div><h3>Interested in</h3><p>{form.interestedIn.join(", ")}</p></div><div><h3>Services</h3><p>{form.services.join(", ")}</p></div>
        <div><h3>Subscription</h3><p>{plans.find((plan) => plan.id === form.plan)?.name}</p></div><div><h3>Working days</h3><p>{form.workingDays.join(", ")}{form.workingHours ? " · " + form.workingHours : ""}</p></div>
      </div>}
    </>}

    {generalError && <p className="model-form-error" role="alert">{generalError}</p>}
    <div className="model-form-actions">
      {!isAgency && <button className="button" type="button" disabled={step === 0} onClick={() => { setGeneralError(""); setStep((current) => current - 1); }}>Back</button>}
      {isAgency ? <button className="button primary" type="button" onClick={submit}>Create agency</button>
        : step < stepCount - 1 ? <button className="button primary" type="button" onClick={continueStep}>Continue</button>
        : <button className="button primary" type="button" onClick={submit}>{isAgencyEscort ? "Add escort" : "Submit application"}</button>}
    </div>
    <p className="model-demo-note">Demo form: details and selected images are validated locally; they are not uploaded until the API is connected.</p>
  </form></main>;
}
