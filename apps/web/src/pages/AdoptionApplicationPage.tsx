import { useState, type FormEvent } from 'react';
import { Link, useParams } from '@petworld/ui';
import { ArrowLeft, CheckCircle2, Heart } from 'lucide-react';
import {
  Button,
  Card,
  FormInput,
  FormSelect,
  FormTextarea,
  StatusBadge,
} from '@petworld/ui';
import { petworldApi } from '../lib/api';

export function AdoptionApplicationPage() {
  const { id = '' } = useParams();
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    homeType: 'APARTMENT',
    ownership: 'OWNED',
    hasFencedYard: false,
    landlordAllowsPets: true,
    householdAdults: '2',
    householdChildren: '0',
    hasOwnedPetsBefore: true,
    hoursAlonePerDay: '4',
    motivation: '',
    homeVisitConsent: false,
    welfareCommitment: false,
    accurateInfoDeclaration: false,
  });

  const update = (key: string, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (
      !form.homeVisitConsent ||
      !form.welfareCommitment ||
      !form.accurateInfoDeclaration
    ) {
      setErrorMsg('Please confirm all three welfare & verification agreements.');
      return;
    }

    setSubmitting(true);
    try {
      await petworldApi.submitAdoptionApplication(id, {
        applicantInfo: {
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          address: form.address,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
        },
        housingInfo: {
          homeType: form.homeType,
          ownership: form.ownership,
          hasFencedYard: form.hasFencedYard,
          landlordAllowsPets: form.landlordAllowsPets,
          householdAdults: Number(form.householdAdults),
          householdChildren: Number(form.householdChildren),
        },
        petExperience: {
          hasOwnedPetsBefore: form.hasOwnedPetsBefore,
          hoursAlonePerDay: Number(form.hoursAlonePerDay),
        },
        motivation: form.motivation,
        agreements: {
          homeVisitConsent: form.homeVisitConsent,
          welfareCommitment: form.welfareCommitment,
          accurateInfoDeclaration: form.accurateInfoDeclaration,
        },
      });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Sign in with a customer account to submit this adoption application.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Card className="space-y-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-pw-teal">
            Application Submitted
          </h1>
          <p className="text-sm text-slate-600">
            Your application status is now <strong>SUBMITTED</strong>. Both the
            shelter and PetWorld admin team will review it.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link to="/my-adoption-applications">
              <Button>Track Applications</Button>
            </Link>
            <Link to="/adoption">
              <Button variant="outline">Back to Adoption</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <Link
        to={`/adoption/${id}`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-pw-teal hover:text-pw-cyan"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Pet Profile
      </Link>

      <div>
        <StatusBadge tone="success" className="mb-2">
          <Heart className="h-3 w-3 fill-emerald-600 text-emerald-600" />
          Verification Form
        </StatusBadge>
        <h1 className="text-3xl font-extrabold text-pw-teal">
          Adoption Application
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Submitted directly to POST /api/v1/adoption/{id}/applications. Requires
          an authenticated customer session once Auth is enabled.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="space-y-4">
          <h2 className="text-base font-bold text-pw-teal">Applicant Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput label="Full Name" required value={form.fullName} onChange={(e) => update('fullName', e.target.value)} />
            <FormInput label="Email" type="email" required value={form.email} onChange={(e) => update('email', e.target.value)} />
            <FormInput label="Phone (10-15 digits)" required value={form.phone} onChange={(e) => update('phone', e.target.value)} />
            <FormInput label="Pincode (6 digits)" required value={form.pincode} onChange={(e) => update('pincode', e.target.value)} />
            <FormInput label="City" required value={form.city} onChange={(e) => update('city', e.target.value)} />
            <FormInput label="State" required value={form.state} onChange={(e) => update('state', e.target.value)} />
          </div>
          <FormInput label="Street Address" required value={form.address} onChange={(e) => update('address', e.target.value)} />
        </Card>

        <Card className="space-y-4">
          <h2 className="text-base font-bold text-pw-teal">Home &amp; Experience</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormSelect label="Home Type" value={form.homeType} onChange={(e) => update('homeType', e.target.value)}>
              <option value="APARTMENT">Apartment</option>
              <option value="INDEPENDENT_HOUSE">Independent House</option>
              <option value="VILLA">Villa</option>
              <option value="FARMHOUSE">Farmhouse</option>
              <option value="OTHER">Other</option>
            </FormSelect>
            <FormSelect label="Ownership" value={form.ownership} onChange={(e) => update('ownership', e.target.value)}>
              <option value="OWNED">Owned</option>
              <option value="RENTED">Rented</option>
              <option value="FAMILY_OWNED">Family Owned</option>
            </FormSelect>
            <FormInput label="Adults in Household" type="number" min={1} value={form.householdAdults} onChange={(e) => update('householdAdults', e.target.value)} />
            <FormInput label="Children in Household" type="number" min={0} value={form.householdChildren} onChange={(e) => update('householdChildren', e.target.value)} />
            <FormInput label="Hours Pet Will Be Alone / Day" type="number" min={0} max={24} value={form.hoursAlonePerDay} onChange={(e) => update('hoursAlonePerDay', e.target.value)} />
          </div>
          <FormTextarea
            label="Why would you like to adopt this pet?"
            required
            minLength={20}
            value={form.motivation}
            onChange={(e) => update('motivation', e.target.value)}
            placeholder="Share your daily routine, pet experience, and living space..."
          />
          <div className="space-y-2.5 rounded-xl bg-pw-app p-4 text-xs text-slate-700">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input type="checkbox" className="mt-0.5 accent-[#0A3D52]" checked={form.homeVisitConsent} onChange={(e) => update('homeVisitConsent', e.target.checked)} />
              <span>I consent to a shelter/admin home verification check.</span>
            </label>
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input type="checkbox" className="mt-0.5 accent-[#0A3D52]" checked={form.welfareCommitment} onChange={(e) => update('welfareCommitment', e.target.checked)} />
              <span>I commit to lifelong veterinary care and animal welfare standards.</span>
            </label>
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input type="checkbox" className="mt-0.5 accent-[#0A3D52]" checked={form.accurateInfoDeclaration} onChange={(e) => update('accurateInfoDeclaration', e.target.checked)} />
              <span>I declare that all information provided in this application is accurate.</span>
            </label>
          </div>
        </Card>

        {errorMsg ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-700">
            {errorMsg}
          </div>
        ) : null}

        <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto">
          {submitting ? 'Submitting...' : 'Submit Adoption Application'}
        </Button>
      </form>
    </div>
  );
}
