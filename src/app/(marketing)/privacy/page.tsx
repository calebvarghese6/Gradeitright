const EFFECTIVE_DATE = "July 22, 2026";
const CONTACT_EMAIL = "calebkvarghese@gmail.com";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-2xl font-bold tracking-tight">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Effective {EFFECTIVE_DATE}
      </p>

      <div className="mt-8 flex flex-col gap-8 text-sm leading-relaxed text-foreground">
        <section>
          <p>
            This policy covers GradeItRight (gradeitright.com) and the
            GradeItRight Sync Chrome extension (together, the
            &quot;Service&quot;). It explains what data we collect, why, and how
            you can control it.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold">Information we collect</h2>
          <ul className="mt-3 flex flex-col gap-3 text-muted-foreground">
            <li>
              <span className="font-medium text-foreground">
                Account information —
              </span>{" "}
              when you sign in with Google, we receive your email address, name,
              and profile photo from Google via Supabase Authentication. If you
              sign up with a password instead, we store your email and an
              encrypted password hash.
            </li>
            <li>
              <span className="font-medium text-foreground">Grade data —</span>{" "}
              classes, categories, assignments, scores, and target grades you
              enter manually, or that the Chrome extension syncs on your behalf
              from Infinite Campus. We use this data solely to calculate grades
              and show you what you need to hit your target.
            </li>
            <li>
              <span className="font-medium text-foreground">
                Authentication tokens —
              </span>{" "}
              the Chrome extension copies your GradeItRight session token into
              the browser&apos;s local extension storage so it can call our sync
              API on your behalf. This token never leaves your browser except in
              requests to gradeitright.com, and is never sent to Infinite Campus
              or any other site.
            </li>
            <li>
              <span className="font-medium text-foreground">
                Billing information —
              </span>{" "}
              if you upgrade to a paid plan, payment is handled entirely by
              Stripe. We never see or store your card number — we only receive
              your subscription status (active, canceled, etc.) from Stripe so
              we can enable premium features.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold">
            How the Chrome extension works
          </h2>
          <p className="mt-3 text-muted-foreground">
            The extension only runs on Infinite Campus gradebook pages and
            gradeitright.com. On an Infinite Campus page, it reads the grade
            data already visible in your own gradebook and, only when you click
            &quot;Sync Now&quot;, sends it to your GradeItRight account. It does
            not run in the background, does not track your browsing, and does
            not collect data from any other site.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold">
            How we use your information
          </h2>
          <p className="mt-3 text-muted-foreground">
            We use your data to operate the Service: authenticating you,
            calculating and displaying your grades, syncing grades from Infinite
            Campus when you request it, and managing your subscription. We do
            not sell your data or share it with advertisers.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold">Who we share data with</h2>
          <p className="mt-3 text-muted-foreground">
            We use a small number of service providers to run GradeItRight, each
            of whom only receives the data needed to perform their function:
            Supabase (database and authentication), Google (sign-in), Stripe
            (billing), and Vercel (hosting). We do not share your data with
            anyone else.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold">Data security</h2>
          <p className="mt-3 text-muted-foreground">
            Your data is stored in a Postgres database with row-level security
            enabled, meaning the database itself enforces that you can only ever
            read or write your own records. All traffic between your browser,
            the extension, and our servers is encrypted with HTTPS.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold">Your choices</h2>
          <p className="mt-3 text-muted-foreground">
            You can edit or delete your grade data at any time from your
            dashboard, uninstall the Chrome extension at any time to stop
            syncing, and cancel a paid subscription from the billing settings
            page. To delete your account entirely, contact us at{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-primary underline-offset-4 hover:underline"
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold">Children&apos;s privacy</h2>
          <p className="mt-3 text-muted-foreground">
            GradeItRight is intended for middle school, high school, and college
            students. If you believe a child has provided us with personal
            information without a parent or guardian&apos;s consent, contact us
            and we&apos;ll delete it.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold">Changes to this policy</h2>
          <p className="mt-3 text-muted-foreground">
            If we make material changes to this policy, we&apos;ll update the
            effective date above and, where appropriate, notify you in the app.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold">Contact us</h2>
          <p className="mt-3 text-muted-foreground">
            Questions about this policy or your data? Email{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-primary underline-offset-4 hover:underline"
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
