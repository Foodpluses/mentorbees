import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Field } from "@/components/admin/AdminForm";
import { updateMenteeProfile } from "@/app/mentee/actions";

export const dynamic = "force-dynamic";

export default async function MenteeProfilePage() {
  const session = await auth();
  if (!session?.user) return null;

  const [user, skills, technologies] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        menteeProfile: { include: { skills: true, technologies: true } },
      },
    }),
    prisma.skill.findMany({ orderBy: { name: "asc" }, take: 40 }),
    prisma.technology.findMany({ orderBy: { name: "asc" }, take: 40 }),
  ]);

  if (!user) return null;

  const selectedSkills = new Set(user.menteeProfile?.skills.map((s) => s.id));
  const selectedTech = new Set(
    user.menteeProfile?.technologies.map((t) => t.id),
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl text-navy">Profile</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Keep your details current so mentors can help you faster.
        </p>
      </div>

      <form
        action={updateMenteeProfile}
        className="space-y-4 rounded-xl border border-line bg-white p-5 sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name">
            <input
              name="firstName"
              required
              defaultValue={user.firstName}
              className="input-field"
            />
          </Field>
          <Field label="Last name">
            <input
              name="lastName"
              required
              defaultValue={user.lastName}
              className="input-field"
            />
          </Field>
          <Field label="Email" className="sm:col-span-2">
            <input
              value={user.email}
              disabled
              className="input-field bg-[#f4f6f8]"
            />
          </Field>
          <Field label="Mobile">
            <input
              name="mobile"
              defaultValue={user.mobile || ""}
              className="input-field"
            />
          </Field>
          <Field label="Currency">
            <select
              name="currency"
              defaultValue={user.currency}
              className="input-field"
            >
              <option value="GBP">GBP</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </Field>
          <Field label="Town / City">
            <input
              name="townCity"
              defaultValue={user.townCity || ""}
              className="input-field"
            />
          </Field>
          <Field label="Country">
            <input
              name="country"
              defaultValue={user.country || ""}
              className="input-field"
            />
          </Field>
          <Field label="Postal code" className="sm:col-span-2">
            <input
              name="postalCode"
              defaultValue={user.postalCode || ""}
              className="input-field"
            />
          </Field>
          <Field label="Bio" className="sm:col-span-2">
            <textarea
              name="bio"
              rows={4}
              defaultValue={user.menteeProfile?.bio || ""}
              className="input-field"
              placeholder="What are you preparing for?"
            />
          </Field>
        </div>

        <div>
          <p className="label-field">Skills</p>
          <div className="mt-2 grid max-h-48 grid-cols-1 gap-2 overflow-y-auto rounded-md border border-line p-3 sm:grid-cols-2">
            {skills.map((skill) => (
              <label
                key={skill.id}
                className="flex items-center gap-2 text-[13px] text-ink-soft"
              >
                <input
                  type="checkbox"
                  name="skillIds"
                  value={skill.id}
                  defaultChecked={selectedSkills.has(skill.id)}
                />
                {skill.name}
              </label>
            ))}
          </div>
        </div>

        <div>
          <p className="label-field">Technologies</p>
          <div className="mt-2 grid max-h-48 grid-cols-1 gap-2 overflow-y-auto rounded-md border border-line p-3 sm:grid-cols-2">
            {technologies.map((tech) => (
              <label
                key={tech.id}
                className="flex items-center gap-2 text-[13px] text-ink-soft"
              >
                <input
                  type="checkbox"
                  name="technologyIds"
                  value={tech.id}
                  defaultChecked={selectedTech.has(tech.id)}
                />
                {tech.name}
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex h-11 items-center rounded-md bg-navy px-5 text-[13px] font-semibold text-white"
          style={{ color: "#ffffff" }}
        >
          Save profile
        </button>
      </form>
    </div>
  );
}
