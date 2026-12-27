"use client";

import { useActionState } from "react";
import {
  submitBusinessInterest,
  submitCallbackRequest,
  submitFoundingApplication,
  type ActionResult,
} from "@/app/actions/acquisition";
import { FormFeedback } from "@/components/acquisition/form-feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initial: ActionResult | null = null;

type Option = { id: string; label: string };

export function BusinessInterestForm({
  towns,
  categories,
}: {
  towns: Option[];
  categories: { slug: string; name: string }[];
}) {
  const [state, action, pending] = useActionState(submitBusinessInterest, initial);

  return (
    <form action={action} className="space-y-4 rounded-2xl border bg-card p-6">
      <div>
        <h3 className="font-heading text-xl font-semibold">Register your interest</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Tell us about your business. No payment is taken at this stage.
        </p>
      </div>
      <FormFeedback result={state} />
      <Field label="Business name" name="businessName" required />
      <Field label="Your name" name="contactName" required />
      <Field label="Email" name="email" type="email" required />
      <Field label="Phone" name="phone" />
      <SelectField name="townId" label="Primary town" options={towns} />
      <div className="space-y-2">
        <Label htmlFor="categorySlug">Category</Label>
        <select
          id="categorySlug"
          name="categorySlug"
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          defaultValue=""
        >
          <option value="">Select category</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <FormTextarea name="message" label="How can we help?" />
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="wantsFounding" className="mt-1 size-4 rounded border" />
        <span>Apply for founding business membership (admin review)</span>
      </label>
      <Button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Submit interest"}
      </Button>
    </form>
  );
}

export function CallbackForm() {
  const [state, action, pending] = useActionState(submitCallbackRequest, initial);

  return (
    <form action={action} className="space-y-4 rounded-2xl border bg-card p-6">
      <FormHeader
        title="Request a callback"
        description="Speak with our partnerships team about joining the marketplace."
      />
      <FormFeedback result={state} />
      <Field label="Your name" name="contactName" required />
      <Field label="Email" name="email" type="email" required />
      <Field label="Phone" name="phone" required />
      <FormTextarea name="preferredTimes" label="Preferred call times" />
      <FormTextarea name="notes" label="Notes" />
      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? "Sending…" : "Request callback"}
      </Button>
    </form>
  );
}

export function FoundingApplicationForm({ towns }: { towns: Option[] }) {
  const [state, action, pending] = useActionState(
    submitFoundingApplication,
    initial,
  );

  return (
    <form action={action} className="space-y-4 rounded-2xl border border-primary/20 bg-primary/5 p-6">
      <FormHeader
        title="Founding business application"
        description="Founding members receive introductory terms set by administrators. You will not be charged until subscriptions are tested and you actively opt in."
      />
      <FormFeedback result={state} />
      <Field label="Business name" name="businessName" required />
      <Field label="Contact name" name="contactName" required />
      <Field label="Email" name="email" type="email" required />
      <Field label="Phone" name="phone" />
      <SelectField name="townId" label="Town" options={towns} />
      <Field label="Website" name="website" type="url" />
      <FormTextarea
        name="pitch"
        label="Why join as a founder?"
        required
        rows={5}
      />
      <Button type="submit" disabled={pending}>
        {pending ? "Submitting…" : "Apply for founding membership"}
      </Button>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type={type} required={required} />
    </div>
  );
}

function FormHeader({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <h3 className="font-heading text-xl font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground mt-1">{description}</p>
    </div>
  );
}

function FormTextarea({
  name,
  label,
  required,
  rows = 3,
}: {
  name: string;
  label: string;
  required?: boolean;
  rows?: number;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Textarea id={name} name={name} required={required} rows={rows} />
    </div>
  );
}

function SelectField({
  name,
  label,
  options,
}: {
  name: string;
  label: string;
  options: Option[];
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <select
        id={name}
        name={name}
        className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
        defaultValue=""
      >
        <option value="">Select town</option>
        {options.map((t) => (
          <option key={t.id} value={t.id}>
            {t.label}
          </option>
        ))}
      </select>
    </div>
  );
}