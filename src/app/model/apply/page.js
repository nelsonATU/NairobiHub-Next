"use client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const steps = [
  { title: "Your details", subtitle: "Basic information for your profile" },
  { title: "Interests", subtitle: "Choose the interests that describe you" },
  { title: "Services", subtitle: "Select the services you offer" },
  { title: "Subscription", subtitle: "Choose how your profile will be listed" },
  { title: "Working days", subtitle: "Set your availability" },
  { title: "Review", subtitle: "Check your application before submitting" },
];

const interestOptions = ["Casual dating", "Companionship", "Travel", "Dinner dates", "Events", "Conversation"];
const serviceOptions = ["In-call", "Out-call", "Overnight", "Massage", "Travel companion", "Video call"];
const plans = [
  { id: "basic", name: "Basic", description: "A standard profile listing." },
  { id: "featured", name: "Featured", description: "Extra visibility in directory listings." },
  { id: "premium", name: "Premium", description: "Priority placement and enhanced profile visibility." },
];
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function ChoiceList({ options, selected, onToggle }) {
  return <div className="model-choice-grid">{options.map((option) => {
    const id = `choice-${option.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    return <label className={`model-choice ${selected.includes(option) ? "selected" : ""}`} htmlFor={id} key={option}>
      <Checkbox id={id} checked={selected.includes(option)} onCheckedChange={() => onToggle(option)} />
      <span>{option}</span>
    </label>;
  })}</div>;
}

export default function ModelApply() {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    displayName: "", phone: "", age: "", county: "", area: "", gender: "", description: "",
    interests: [], services: [], plan: "basic", workingDays: [], workingHours: "",
    adultConfirmed: false,
  });
  const [error, setError] = useState("");

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const toggle = (field, value) => update(field, form[field].includes(value)
    ? form[field].filter((item) => item !== value)
    : [...form[field], value]);

  function next() {
    setError("");
    if (step === 0) {
      if (!form.displayName.trim() || !form.phone.trim() || !form.age || Number(form.age) < 18 || !form.county.trim() || !form.area.trim() || !form.adultConfirmed) {
        setError("Complete the required details and confirm that you are at least 18.");
        return;
      }
    }
    if (step === 1 && !form.interests.length) return setError("Choose at least one interest.");
    if (step === 2 && !form.services.length) return setError("Choose at least one service.");
    if (step === 4 && !form.workingDays.length) return setError("Choose at least one working day.");
    setStep((current) => Math.min(current + 1, steps.length - 1));
  }

  function submit() {
    setSubmitted(true);
    setError("");
  }

  if (submitted) return <main className="auth-wrap"><section className="auth-card wide model-apply-card">
    <div className="eyebrow">MODEL PROGRAM</div><h1>Application ready</h1>
    <p>Your details have been collected in this demo form. Online submission will be enabled when the application API is connected.</p>
    <button className="button primary" type="button" onClick={() => { setSubmitted(false); setStep(0); }}>Back to application</button>
  </section></main>;

  return <main className="auth-wrap">
    <form className="auth-card wide model-apply-card" onSubmit={(event) => event.preventDefault()}>
      <div className="eyebrow">MODEL PROGRAM</div>
      <h1>Apply to join</h1>
      <p className="model-apply-intro">Complete your profile in a few steps. Your progress stays here while you move through the form.</p>
      <div className="model-stepper" aria-label={`Step ${step + 1} of ${steps.length}`}>
        <div className="model-stepper-track"><span style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>
        <div className="model-stepper-meta"><span>STEP {step + 1} OF {steps.length}</span></div>
        <div className="model-stepper-dots">{steps.map((item, index) => <span key={item.title} className={index <= step ? "active" : ""} />)}</div>
      </div>
      <div className="model-step-heading"><h2>{steps[step].title}</h2><p>{steps[step].subtitle}</p></div>

      {step === 0 && <div className="form-grid model-form-grid">
        <label>Display name *<input value={form.displayName} onChange={(e) => update("displayName", e.target.value)} placeholder="Name shown on profile" required /></label>
        <label>Phone number *<input type="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+254 7XX XXX XXX" required /></label>
        <label>Age *<input type="number" min="18" value={form.age} onChange={(e) => update("age", e.target.value)} placeholder="18 or older" required /></label>
        <label>County *<input value={form.county} onChange={(e) => update("county", e.target.value)} placeholder="County" required /></label>
        <label>Area / town *<input value={form.area} onChange={(e) => update("area", e.target.value)} placeholder="Area or town" required /></label>
        <label>Gender<input value={form.gender} onChange={(e) => update("gender", e.target.value)} placeholder="Enter gender" /></label>
        <label className="model-full-field">Profile description<textarea rows="4" value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Write a short introduction for your profile" /></label>
        <label className="checkline model-full-field model-consent" htmlFor="adult-confirmation"><Checkbox id="adult-confirmation" checked={form.adultConfirmed} onCheckedChange={(checked) => update("adultConfirmed", checked === true)} /> <span>I confirm that I am at least 18 years old and consent to this application.</span></label>
      </div>}

      {step === 1 && <><p className="model-field-hint">Select all that apply.</p><ChoiceList options={interestOptions} selected={form.interests} onToggle={(value) => toggle("interests", value)} /></>}
      {step === 2 && <><p className="model-field-hint">Select the services you want displayed on your profile.</p><ChoiceList options={serviceOptions} selected={form.services} onToggle={(value) => toggle("services", value)} /></>}
      {step === 3 && <RadioGroup className="model-plan-grid" value={form.plan} onValueChange={(value) => update("plan", value)} aria-label="Subscription plan">{plans.map((plan) => <label className={`model-plan-card ${form.plan === plan.id ? "selected" : ""}`} key={plan.id} htmlFor={`plan-${plan.id}`}>
        <RadioGroupItem id={`plan-${plan.id}`} value={plan.id} />
        <span className="model-plan-name">{plan.name}</span><span className="model-plan-description">{plan.description}</span>
        <span className="model-plan-select">{form.plan === plan.id ? "Selected" : "Choose plan"}</span>
      </label>)}</RadioGroup>}
      {step === 4 && <><p className="model-field-hint">Choose the days you are available and optionally add your working hours.</p><ChoiceList options={weekdays} selected={form.workingDays} onToggle={(value) => toggle("workingDays", value)} /><label className="model-hours-field">Working hours (optional)<input value={form.workingHours} onChange={(e) => update("workingHours", e.target.value)} placeholder="e.g. 10:00 AM – 8:00 PM" /></label></>}
      {step === 5 && <div className="model-review">
        <div><h3>Profile details</h3><p>{form.displayName} · {form.age} years · {form.phone}</p><p>{form.area}, {form.county}{form.gender ? ` · ${form.gender}` : ""}</p><p>{form.description || "No description added."}</p></div>
        <div><h3>Interests</h3><p>{form.interests.join(", ") || "None selected"}</p></div>
        <div><h3>Services</h3><p>{form.services.join(", ") || "None selected"}</p></div>
        <div><h3>Subscription plan</h3><p>{plans.find((plan) => plan.id === form.plan)?.name}</p></div>
        <div><h3>Working days</h3><p>{form.workingDays.join(", ") || "None selected"}{form.workingHours ? ` · ${form.workingHours}` : ""}</p></div>
        <p className="model-review-note">Please review your information. You can go back to any step to make changes.</p>
      </div>}

      {error && <p className="model-form-error" role="alert">{error}</p>}
      <div className="model-form-actions">
        <button className="button" type="button" disabled={step === 0} onClick={() => { setError(""); setStep((current) => current - 1); }}>Back</button>
        {step < steps.length - 1
          ? <button className="button primary" type="button" onClick={next}>Continue</button>
          : <button className="button primary" type="button" onClick={submit}>Submit application</button>}
      </div>
      <p className="model-demo-note">Demo form: applications are not sent to a server yet.</p>
    </form>
  </main>;
}
