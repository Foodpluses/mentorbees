import { updateMentorProfile } from "@/app/mentor/actions";
import { Field } from "@/components/admin/AdminForm";
import { DeskScene } from "@/components/illustrations/LearningScenes";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MentorProfilePage() {
  const session = await auth();
  if (!session?.user) return null;

  const [user, skills] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      include: { mentorProfile: { include: { skills: true } } },
    }),
    prisma.skill.findMany({ orderBy: { name: "asc" }, take: 50 }),
  ]);
  if (!user) return null;

  const selected = new Set(user.mentorProfile?.skills.map((s) => s.id));

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div>
          <h1 className="font-display text-3xl text-navy">Profile</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Keep your public mentor card accurate for mentees.
          </p>
        </div>
        <DeskScene className="hidden max-h-[140px] lg:block" />
      </div>

      <form
        action={updateMentorProfile}
        className="space-y-4 rounded-xl border border-line bg-white p-5 sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name">
            <input name="firstName" required defaultValue={user.firstName} className="input-field" />
          </Field>
          <Field label="Last name">
            <input name="lastName" required defaultValue={user.lastName} className="input-field" />
          </Field>
          <Field label="Mobile">
            <input name="mobile" defaultValue={user.mobile || ""} className="input-field" />
          </Field>
          <Field label="Designation">
            <input
              name="designation"
              defaultValue={user.mentorProfile?.designation || ""}
              className="input-field"
            />
          </Field>
          <Field label="Town / City">
            <input name="townCity" defaultValue={user.townCity || ""} className="input-field" />
          </Field>
          <Field label="Country">
            <input name="country" defaultValue={user.country || ""} className="input-field" />
          </Field>
          <Field label="Company worked">
            <input
              name="companyWorked"
              defaultValue={user.mentorProfile?.companyWorked || ""}
              className="input-field"
            />
          </Field>
          <Field label="Availability note">
            <input
              name="availability"
              defaultValue={user.mentorProfile?.availability || ""}
              className="input-field"
            />
          </Field>
          <Field label="Hourly rate">
            <input
              name="hourlyRate"
              type="number"
              step="0.01"
              defaultValue={Number(user.mentorProfile?.hourlyRate || 0)}
              className="input-field"
            />
          </Field>
          <Field label="Years experience">
            <input
              name="yearsExperience"
              type="number"
              defaultValue={user.mentorProfile?.yearsExperience || 0}
              className="input-field"
            />
          </Field>
          <Field label="Bio" className="sm:col-span-2">
            <textarea
              name="bio"
              rows={4}
              defaultValue={user.mentorProfile?.bio || ""}
              className="input-field"
            />
          </Field>
        </div>

        <div>
          <p className="mb-2 text-[12px] font-semibold text-navy">Skills</p>
          <div className="grid max-h-48 grid-cols-2 gap-2 overflow-y-auto rounded-md border border-line p-3 sm:grid-cols-3">
            {skills.map((s) => (
              <label key={s.id} className="flex items-center gap-2 text-[12px] text-ink-soft">
                <input
                  type="checkbox"
                  name="skillIds"
                  value={s.id}
                  defaultChecked={selected.has(s.id)}
                />
                {s.name}
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex h-10 items-center rounded-md bg-navy px-4 text-[13px] font-semibold text-white"
          style={{ color: "#ffffff" }}
        >
          Save profile
        </button>
      </form>
    </div>
  );
}
