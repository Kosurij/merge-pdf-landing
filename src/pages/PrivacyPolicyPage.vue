<template>
  <main class="privacy-policy">
    <div class="container">
      <div class="privacy-policy__content">
        <h1 class="privacy-policy__title">Privacy Policy</h1>
        <p class="privacy-policy__last-updated">Last updated December 11, 2026</p>

        <div class="privacy-policy__text">
          <p>This policy covers the Combine PDF Chrome extension, the combinepdf.now website, and our account, payment and support services. When you merge, split or rearrange a PDF, the extension processes the document on your device. The sections below explain which information stays in Chrome and which information our service providers receive.</p>

          <h2>Your PDFs and downloads</h2>
          <p>Chrome reads the files you select and stores working copies, file names, page selections and generated results locally so you can preview pages, resume editing and save your work. The extension does not upload your PDFs for processing. Inactive editing sessions expire after seven days and are removed when the extension next checks for expired sessions. Copies you download remain where you save them until you delete them.</p>
          <p>The extension uses Chrome’s side panel to display its tools, a background document to prepare downloads, and the downloads permission to save the result and check whether the download finished. Chrome also stores preferences and a count of completed free downloads on your device.</p>

          <h2>Free downloads, paid access and accounts</h2>
          <p>Where the free download limit applies, you can complete three downloads at no charge. Further downloads require a monthly or yearly subscription or a one-time lifetime purchase. The checkout shows the price and billing terms before you pay.</p>
          <p>Combine PDF uses Monetize.software to check which offer applies and whether you have paid access. This check can occur before you sign in. Monetize processes an anonymous or signed-in account identifier, device and browser information, and the country inferred from your IP address. When you sign in, it also handles your email address, display name if provided, and the credentials or sign-in tokens needed to authenticate you. Chrome stores session information to keep you signed in.</p>
          <p>When you buy or manage a plan, Monetize and its checkout provider process your selected plan, transaction identifiers, payment status and subscription status. Stripe collects the billing and card details you enter on its checkout page. The extension receives the purchase status it needs to unlock downloads. It does not receive your full card number or security code.</p>

          <h2>Extension analytics</h2>
          <p>We use Amplitude to see which PDF tools people use and diagnose failures. Events include a pseudonymous identifier, the time of the action, and details such as the merge mode, file or page count, file size, rating, or whether a download completed, failed or was cancelled. For example, Amplitude may receive an event recording that a two-file merge succeeded. The PDF itself stays in Chrome.</p>
          <p>In version 1.7 and later, the extension uses a random installation identifier. Analytics exclude file names, paths, document contents and free-text error messages. Earlier versions can also send device information and diagnostic messages. The extension does not monitor your browsing history or collect content from other tabs for analytics.</p>

          <h2>Support, feedback and website visits</h2>
          <p>If you contact support, we and our support providers process your email address, message and any attachments you choose to send so we can respond. A file you deliberately attach to a support ticket is sent to Monetize. You can also choose to submit feedback through Google Forms or post a public review in the Chrome Web Store.</p>
          <p>On combinepdf.now, we use Yandex Metrica to understand how visitors use the site. Metrica uses cookies and receives information such as page views, referral information, device information and link clicks. Click maps and session replay record interactions on the website. The site also embeds a YouTube demo and a Google feedback form. When your browser loads these services, Google receives the connection information needed to display them. You can manage cookies through your browser settings.</p>

          <h2>Sharing and Chrome Web Store Limited Use</h2>
          <p>We use and share extension data to provide the PDF tools you request, manage access and purchases, respond to support requests, and measure and improve the tools’ reliability. Our use and transfer of information received from Google APIs complies with the <a href="https://developer.chrome.com/docs/webstore/program-policies/limited-use">Chrome Web Store User Data Policy, including its Limited Use requirements</a>.</p>
          <p>We do not sell extension user data, transfer it for unrelated purposes, use it for advertising, or use or transfer it to determine creditworthiness or make lending decisions. We may also disclose information where required by law or where necessary to address fraud or protect users and the service.</p>

          <h2>Retention and security</h2>
          <p>You can clear the extension’s local data by removing it from Chrome. If you have a recurring subscription, manage or cancel it in the billing portal. Removing the extension does not cancel the subscription.</p>
          <p>We retain account and billing records as needed to provide paid access, resolve billing questions and meet legal obligations. We retain support correspondence as needed to handle requests. Amplitude retains analytics according to the project’s retention settings. Providers receive data over encrypted connections and may process it in countries other than yours, subject to applicable data protection requirements.</p>

          <h2>Your choices and privacy rights</h2>
          <p>Depending on where you live, you may ask to access, correct, delete or receive a copy of personal information, object to or restrict its processing, withdraw consent, or complain to a data protection authority. Where applicable, we process information to provide the service you request, comply with legal obligations, and pursue legitimate interests in securing and improving the service. We rely on consent where required.</p>
          <p>For privacy questions or requests, email <a href="mailto:kosurij.dm@gmail.com">kosurij.dm@gmail.com</a>. For an account request, include the email address associated with the account so we can locate it.</p>

          <h2>Children and policy updates</h2>
          <p>Combine PDF is intended for adults. If you believe a child has provided personal information, contact us so we can investigate and, where appropriate, delete it.</p>
          <p>We will publish changes here and update the date above. If our handling of extension data changes materially, we will provide any additional notice or obtain consent as required.</p>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'

// Скроллим в начало страницы при загрузке
onMounted(() => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
})
</script>

<style scoped>
.privacy-policy {
  padding: 2rem 0;
  min-height: 100vh;
  background: var(--color-background);
  color: var(--color-text-primary);
}

.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 1rem;
}

.privacy-policy__content {
  background: var(--color-background-secondary);
  border-radius: 12px;
  padding: 3rem;
  box-shadow: var(--shadow-lg);
  margin: 2rem 0;
  border: 1px solid var(--color-border);
}

.privacy-policy__title {
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--color-text-primary);
  margin-bottom: 0.5rem;
  text-align: center;
}

.privacy-policy__last-updated {
  color: var(--color-text-secondary);
  font-size: 0.9rem;
  text-align: center;
  margin-bottom: 2rem;
  font-style: italic;
}

.privacy-policy__text {
  line-height: 1.7;
  color: var(--color-text-secondary);
}

.privacy-policy__text h2 {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--color-text-primary);
  margin: 2rem 0 1rem 0;
  padding-top: 1rem;
  border-top: 2px solid var(--color-border);
}

.privacy-policy__text h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-text-primary);
  margin: 1.5rem 0 0.75rem 0;
}

.privacy-policy__text h4 {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  margin: 1.25rem 0 0.5rem 0;
}

.privacy-policy__text p {
  margin-bottom: 1rem;
  text-align: justify;
}

.privacy-policy__text ul {
  margin: 1rem 0;
  padding-left: 1.5rem;
}

.privacy-policy__text li {
  margin-bottom: 0.5rem;
}

.privacy-policy__text a {
  color: var(--color-accent);
  text-decoration: none;
  font-weight: 500;
  transition: color 0.15s ease;
}

.privacy-policy__text a:hover {
  color: var(--color-accent-hover);
  text-decoration: underline;
}

@media (max-width: 768px) {
  .privacy-policy__content {
    padding: 1.5rem;
    margin: 1rem 0;
  }
  
  .privacy-policy__title {
    font-size: 2rem;
  }
  
  .privacy-policy__text h2 {
    font-size: 1.25rem;
  }
  
  .privacy-policy__text h3 {
    font-size: 1.1rem;
  }
}
</style>
