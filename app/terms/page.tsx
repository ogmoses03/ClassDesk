import type { Metadata } from "next";
import { Contact, H2, LegalPage, UL } from "@/components/legal-page";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use">
      <p>
        By signing in to or using {SITE.name} you agree to these terms. If you do not agree, please do not use it. See our Privacy Policy for how we
        handle your information.
      </p>

      <H2>1. What ClassDesk is</H2>
      <p>
        {SITE.name} helps class representatives share updates and answer students&apos; questions in one place. Unless a notice says otherwise, it is not
        an official system of any university. Always confirm important academic information (registration, exams, fees) with your department.
      </p>

      <H2>2. Your account</H2>
      <UL>
        <li>You sign in with your own Google account. Keep it secure. Do not let others use your account.</li>
        <li>Give your real name, phone number and your own matric or JAMB registration number. Using someone else&apos;s number is not allowed.</li>
        <li>Join only the class you belong to. Class codes are for your classmates.</li>
        <li>You must be at least 16.</li>
      </UL>

      <H2>3. How to behave</H2>
      <p>Do not:</p>
      <UL>
        <li>harass, threaten or insult anyone, or send spam or the same message again and again;</li>
        <li>pretend to be someone else, or claim to be a rep when you are not;</li>
        <li>share other people&apos;s private information, or share your class code outside your class;</li>
        <li>try to break, overload or get around the security of the service, or access information that is not yours;</li>
        <li>post anything unlawful, hateful, sexual or misleading.</li>
      </UL>

      <H2>4. Reps</H2>
      <p>
        Class Reps, Assistant Class Reps and Faculty Reps are approved by the ClassDesk team. Reps agree to use students&apos; information, including
        phone numbers, only to answer their questions, and never to share it. A rep who breaks this can be removed immediately.
      </p>

      <H2>5. Your content</H2>
      <p>
        You own what you write. You allow us to store it and show it to the people it is meant for, so the service can work. Reps may publish an answer as
        an FAQ with the student&apos;s details removed.
      </p>

      <H2>6. Moderation</H2>
      <p>
        To keep ClassDesk useful for everyone, reps and the ClassDesk team may pause your ability to send messages, remove you from a class, or close your
        account if you break these terms. You can ask us to review a decision.
      </p>

      <H2>7. Phone alerts</H2>
      <p>Alerts are optional. They depend on your phone and network, so we cannot promise every alert arrives or arrives on time.</p>

      <H2>8. Availability</H2>
      <p>
        We work to keep ClassDesk running, but we cannot promise it will always be available or error-free. We may change or stop parts of the service. We
        will try to give notice of big changes.
      </p>

      <H2>9. Responsibility</H2>
      <p>
        ClassDesk is provided as it is. To the extent the law allows, we are not responsible for losses that come from using it or not being able to use it,
        or from information given by reps or other students. Nothing here limits any right you have that the law does not allow us to limit.
      </p>

      <H2>10. Ending your use</H2>
      <p>You can stop at any time and delete your account from your Profile. We may suspend or end accounts that break these terms.</p>

      <H2>11. Law</H2>
      <p>These terms are governed by the laws of the Federal Republic of Nigeria.</p>

      <H2>12. Questions</H2>
      <Contact />
    </LegalPage>
  );
}
