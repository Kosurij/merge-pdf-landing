<script setup lang="ts">
import { RouterLink } from 'vue-router'
import PolicyPage from './PolicyPage.vue'
</script>

<template>
  <PolicyPage title="Privacy Policy" updated="December 22, 2026">
    <p>This policy covers the Combine PDF Chrome extension, the combinepdf.now website, and our account, payment and support services.</p>
    <p>Combine PDF (the "Service") is operated under Kobaltstack LLC ("Company," "we," "our," or "us"). This Privacy Policy explains how we collect, use, and disclose personal information when you use Combine PDF.</p>
    <p>By accessing or using Combine PDF, you agree to the collection, storage, use, and disclosure of your information as described in this Privacy Policy and in our <RouterLink to="/terms/">Terms of Service</RouterLink>.</p>
    <h2>Definitions</h2>
    <ul>
      <li>Company: Kobaltstack LLC, the entity responsible for your information under this Privacy Policy.</li>
      <li>Service: Combine PDF, including its website and application.</li>
      <li>Device: any internet-connected device used to access the Service.</li>
      <li>Personal Data: any information that, directly or indirectly, allows for the identification of a natural person.</li>
      <li>You: the individual or entity using the Service.</li>
    </ul>
    <h2>Information we collect</h2>
    <p>When you visit Combine PDF, create an account, or make a purchase, we may collect:</p>
    <ul>
      <li>Name / username</li>
      <li>Email address</li>
      <li>Billing address</li>
      <li>Payment card details (processed via our payment provider)</li>
      <li>Password / account credentials</li>
      <li>Usage data related to the Service</li>
    </ul>
    <h3>Your PDFs and downloads</h3>
    <p>Chrome reads the files you select and stores working copies, file names, page selections and generated results locally so you can preview pages, resume editing and save your work. The extension does not upload your PDFs for processing. Inactive editing sessions expire after seven days and are removed when the extension next checks for expired sessions. Copies you download remain where you save them until you delete them.</p>
    <p>The extension uses Chrome’s side panel to display its tools, a background document to prepare downloads, and the downloads permission to save the result and check whether the download finished. Chrome also stores preferences and a count of completed free downloads on your device.</p>
    <h3>Free downloads, paid access and accounts</h3>
    <p>Where the free download limit applies, you can complete three downloads at no charge. Further downloads require a monthly or yearly subscription or a one-time lifetime purchase. The checkout shows the price and billing terms before you pay.</p>
    <p>Combine PDF uses Monetize.software to check which offer applies and whether you have paid access. This check can occur before you sign in. Monetize processes an anonymous or signed-in account identifier, device and browser information, and the country inferred from your IP address. When you sign in, it also handles your email address, display name if provided, and the credentials or sign-in tokens needed to authenticate you. Chrome stores session information to keep you signed in.</p>
    <p>When you buy or manage a plan, Monetize and its checkout provider process your selected plan, transaction identifiers, payment status and subscription status. Freemius and its payment providers process the billing and payment details you enter at checkout. The extension receives the purchase status it needs to unlock downloads. It does not receive your full card number or security code.</p>
    <h3>Extension analytics</h3>
    <p>We use Amplitude to see which PDF tools people use and diagnose failures. Events include a pseudonymous identifier, the time of the action, and details such as the merge mode, file or page count, file size, rating, or whether a download completed, failed or was cancelled. For example, Amplitude may receive an event recording that a two-file merge succeeded. The PDF itself stays in Chrome.</p>
    <p>Starting with version 1.9.4, when Monetize returns an estimated country during an access check, we include that country, its pricing tier when available, and the offer eligibility group in related Amplitude events. These events cover access checks, downloads, the free limit, plan views, checkout and purchase or restore results. We use them to compare how often people see plans and complete purchases across countries and to diagnose problems with access and downloads.</p>
    <p>The extension does not request GPS access. It does not include your IP address, city, region or coordinates in analytics events or ask Amplitude to determine your location from your IP address. As with other internet requests, the server receiving the connection can see its source IP address. If Monetize cannot determine a country, the extension leaves the country out of those events.</p>
    <p>In version 1.7 and later, the extension uses a random installation identifier. Analytics exclude file names, paths, document contents and free-text error messages. Earlier versions can also send device information and diagnostic messages. The extension does not monitor your browsing history or collect content from other tabs for analytics.</p>
    <h3>Support, feedback and website visits</h3>
    <p>If you contact support, we and our support providers process your email address, message and any attachments you choose to send so we can respond. A file you deliberately attach to a support ticket is sent to Monetize. You can also choose to submit feedback through Google Forms or post a public review in the Chrome Web Store.</p>
    <p>On combinepdf.now, we use Yandex Metrica to understand how visitors use the site. Metrica uses cookies and receives information such as page views, referral information, device information and link clicks. Click maps and session replay record interactions on the website. The site also embeds a YouTube demo and a Google feedback form. When your browser loads these services, Google receives the connection information needed to display them. You can manage cookies through your browser settings.</p>
    <h2>How we use this information</h2>
    <p>We use the information we collect to:</p>
    <ul>
      <li>Provide and operate the Service</li>
      <li>Process transactions and manage your subscription</li>
      <li>Respond to support requests</li>
      <li>Improve and personalize the Service</li>
      <li>Send service-related and, where you've opted in, marketing emails</li>
    </ul>
    <h2>Sharing of information</h2>
    <p>We may share your information with trusted third-party service providers who help us operate the Service — including hosting, payment processing, analytics, and customer support tools. We do not sell your personal information.</p>
    <p>We may disclose information where required to comply with legal obligations, enforce our agreements, or protect the rights, safety, or property of the Company, our users, or the public.</p>
    <p>If Combine PDF or Kobaltstack LLC is involved in a merger, acquisition, or asset sale, your information may be transferred as part of that transaction, subject to this Privacy Policy.</p>
    <h3>Chrome Web Store Limited Use</h3>
    <p>We use and share extension data to provide the PDF tools you request, manage access and purchases, respond to support requests, and measure and improve the reliability of PDF tools and checkout across countries. Our use and transfer of information received from Google APIs complies with the <a href="https://developer.chrome.com/docs/webstore/program-policies/limited-use">Chrome Web Store User Data Policy, including its Limited Use requirements</a>.</p>
    <p>We do not sell extension user data, transfer it for unrelated purposes, use it for advertising, or use or transfer it to determine creditworthiness or make lending decisions. We may also disclose information where required by law or where necessary to address fraud or protect users and the service.</p>
    <h2>Data retention</h2>
    <p>We retain your information only as long as necessary to provide the Service and fulfil the purposes described in this policy, or as required by law. When no longer needed, we delete or de-identify it.</p>
    <p>You can clear the extension’s local data by removing it from Chrome. If you have a recurring subscription, manage or cancel it in the billing portal. Removing the extension does not cancel the subscription.</p>
    <p>We retain account and billing records as needed to provide paid access, resolve billing questions and meet legal obligations. We retain support correspondence as needed to handle requests. Amplitude retains analytics according to the project’s retention settings. Providers receive data over encrypted connections and may process it in countries other than yours, subject to applicable data protection requirements.</p>
    <h2>Security</h2>
    <p>We use reasonable technical and organizational measures — including encryption in transit — to protect your information. No method of transmission or storage is completely secure, and we cannot guarantee absolute security.</p>
    <h2>International data transfers</h2>
    <p>Your information may be processed and stored in countries other than your own, including countries that may have different data protection laws. By using the Service, you consent to this transfer.</p>
    <h2>Your rights</h2>
    <p>Depending on your location, you may have the right to access, correct, delete, or restrict the use of your personal information. To exercise these rights, contact us at <a href="mailto:kosurij.dm@gmail.com">kosurij.dm@gmail.com</a>.</p>
    <h3>European Economic Area (GDPR)</h3>
    <p>If you are located in the EEA, you have the right to access, port, correct, delete, or restrict the processing of your personal data, as provided under the GDPR. We process personal data on the legal bases of contract performance, legitimate interest, and consent, as applicable.</p>
    <h3>California residents (CCPA)</h3>
    <p>California residents have the right to know what personal information is collected, request its deletion, and opt out of its sale. We do not sell personal information. To exercise these rights, contact us at <a href="mailto:kosurij.dm@gmail.com">kosurij.dm@gmail.com</a>.</p>
    <p>Where applicable, you may also object to processing, withdraw consent or complain to a data protection authority. For an account request, include the email address associated with the account so we can locate it.</p>
    <h2>Cookies</h2>
    <p>Combine PDF uses cookies and similar technologies to operate the Service, remember your preferences, and understand usage. You can control cookies through your browser settings; disabling them may limit some functionality.</p>
    <h2>Children's privacy</h2>
    <p>The Service is not directed to individuals under the age of 13, and we do not knowingly collect personal information from children under 13. If you believe a child has provided us with personal data, please contact us at <a href="mailto:kosurij.dm@gmail.com">kosurij.dm@gmail.com</a>.</p>
    <p>Combine PDF is intended for adults. If a child has provided personal information, we will investigate and, where appropriate, delete it.</p>
    <h2>Changes to this policy</h2>
    <p>We may update this Privacy Policy from time to time. Changes will be posted on this page with a revised "Last updated" date. Continued use of the Service after changes take effect constitutes acceptance of the updated policy.</p>
    <p>If our handling of extension data changes materially, we will provide any additional notice or obtain consent as required.</p>
    <h2>Contact us</h2>
    <p>If you have questions about this Privacy Policy or how your data is handled, contact us at: <a href="mailto:kosurij.dm@gmail.com">kosurij.dm@gmail.com</a></p>
  </PolicyPage>
</template>
