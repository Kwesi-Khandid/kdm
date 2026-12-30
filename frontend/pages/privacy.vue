<template>
  <div class="privacy-page">

    <!-- Header -->
    <header class="page-header">
      <div class="container">
        <div class="header-content">
          <NuxtLink to="/" class="brand">
            <div class="brand-icon">
              <i class="fa fa-shopping-cart"></i>
            </div>

            <div>
              <h1>KhanDMart</h1>
              <span>Privacy Policy</span>
            </div>
          </NuxtLink>

          <NuxtLink to="/" class="back-btn">
            <i class="fa fa-arrow-left"></i>
            Back Home
          </NuxtLink>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="container">
      <section class="privacy-card">

        <div class="privacy-heading">
          <div class="heading-icon">
            <i class="fa fa-shield"></i>
          </div>

          <div>
            <span class="eyebrow">LEGAL &amp; PRIVACY</span>
            <h2>Privacy Statement</h2>
            <p>
              Your privacy and the security of your personal information matter
              to us.
            </p>
          </div>
        </div>

        <div class="divider"></div>

        <!-- Introduction -->
        <section class="policy-section">
          <p>
            <strong>KhanDMart</strong> is committed to protecting your privacy.
            This privacy statement explains how we collect, use, and disclose
            personal information from visitors to our website.
          </p>
        </section>

        <!-- Information We Collect -->
        <section class="policy-section">
          <div class="section-title">
            <span class="section-number">01</span>
            <h3>Information We Collect</h3>
          </div>

          <p>
            We may collect the following personal information when you interact
            with our website:
          </p>

          <ul>
            <li>
              <i class="fa fa-check-circle"></i>
              Contact information such as your name, email address, and phone
              number.
            </li>
          </ul>
        </section>

        <!-- How We Use Your Information -->
        <section class="policy-section">
          <div class="section-title">
            <span class="section-number">02</span>
            <h3>How We Use Your Information</h3>
          </div>

          <p>
            The information we collect may be used for the following purposes:
          </p>

          <ul>
            <li>
              <i class="fa fa-check-circle"></i>
              To respond to your inquiries or requests.
            </li>

            <li>
              <i class="fa fa-check-circle"></i>
              To improve our website and user experience.
            </li>

            <li>
              <i class="fa fa-check-circle"></i>
              To send newsletters or marketing materials if you opt in.
            </li>
          </ul>
        </section>

        <!-- Information Sharing -->
        <section class="policy-section">
          <div class="section-title">
            <span class="section-number">03</span>
            <h3>Information Sharing</h3>
          </div>

          <p>
            We do not share your personal information with third-party
            companies or individuals, except in the following circumstances:
          </p>

          <ul>
            <li>
              <i class="fa fa-check-circle"></i>
              To comply with legal obligations or requests from authorities.
            </li>

            <li>
              <i class="fa fa-check-circle"></i>
              To protect our rights, property, or safety.
            </li>
          </ul>
        </section>

        <!-- Data Security -->
        <section class="policy-section">
          <div class="section-title">
            <span class="section-number">04</span>
            <h3>Data Security</h3>
          </div>

          <p>
            We implement appropriate technical and organizational measures to
            protect your personal information from unauthorized access,
            disclosure, alteration, or use.
          </p>
        </section>

        <!-- Your Rights -->
        <section class="policy-section">
          <div class="section-title">
            <span class="section-number">05</span>
            <h3>Your Rights</h3>
          </div>

          <p>
            You have certain rights regarding the personal information we hold
            about you, including:
          </p>

          <ul>
            <li>
              <i class="fa fa-check-circle"></i>
              The right to access your personal information.
            </li>

            <li>
              <i class="fa fa-check-circle"></i>
              The right to correct inaccurate personal information.
            </li>

            <li>
              <i class="fa fa-check-circle"></i>
              The right to request deletion of your personal information.
            </li>

            <li>
              <i class="fa fa-check-circle"></i>
              The right to object to or opt out of marketing communications.
            </li>
          </ul>
        </section>

        <!-- Changes -->
        <section class="policy-section">
          <div class="section-title">
            <span class="section-number">06</span>
            <h3>Changes to This Privacy Statement</h3>
          </div>

          <p>
            We may update this privacy statement from time to time. We will
            notify users of significant changes by posting an appropriate notice
            on our website.
          </p>
        </section>

        <!-- Contact -->
        <section class="contact-section">
          <div class="contact-icon">
            <i class="fa fa-envelope"></i>
          </div>

          <div>
            <span class="eyebrow">GET IN TOUCH</span>
            <h3>Contact Us</h3>

            <p>
              If you have questions or concerns about our privacy statement,
              please contact us at:
            </p>

            <div class="contact-links">
              <a href="mailto:khandidmart@gmail.com">
                <i class="fa fa-envelope"></i>
                khandidmart@gmail.com
              </a>

              <a href="mailto:khandmart@kdmgh.sbs">
                <i class="fa fa-envelope"></i>
                khandmart@kdmgh.sbs
              </a>
            </div>
          </div>
        </section>

      </section>
    </main>

    <!-- Footer -->
    <footer class="footer">
      <div class="container">

        <div class="footer-brand">
          <div class="footer-logo">
            <i class="fa fa-shopping-cart"></i>
          </div>

          <h3>KhanDMart</h3>
        </div>

        <div class="footer-links">
          <NuxtLink to="/">Home</NuxtLink>
          <NuxtLink to="/privacy">Privacy Policy</NuxtLink>
          <NuxtLink to="/contact">Contact</NuxtLink>
        </div>

        <div class="social-links">
          <a href="#" aria-label="Facebook">
            <i class="fa fa-facebook"></i>
          </a>

          <a href="#" aria-label="Twitter">
            <i class="fa fa-twitter"></i>
          </a>

          <a href="#" aria-label="Instagram">
            <i class="fa fa-instagram"></i>
          </a>
        </div>

        <p class="copyright">
          © {{ new Date().getFullYear() }} KhanDMart. All rights reserved.
        </p>

      </div>
    </footer>

  </div>
</template>

<script setup>
useHead({
  title: 'Privacy Policy | KhanDMart',
  meta: [
    {
      name: 'description',
      content:
        'KhanDMart privacy policy explaining how we collect, use, protect, and manage personal information.'
    }
  ],
  link: [
    {
      rel: 'stylesheet',
      href: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css'
    },
    {
      rel: 'preconnect',
      href: 'https://fonts.googleapis.com'
    },
    {
      rel: 'preconnect',
      href: 'https://fonts.gstatic.com',
      crossorigin: ''
    },
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Fredoka+One&family=Play&display=swap'
    }
  ]
})
</script>

<style scoped>
/* ================================
   PAGE
================================ */

.privacy-page {
  min-height: 100vh;
  background: #f5f7fa;
  color: #202124;
  font-family:
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    Roboto,
    Oxygen,
    Ubuntu,
    Cantarell,
    "Open Sans",
    sans-serif;
}

/* ================================
   CONTAINER
================================ */

.container {
  width: min(1100px, calc(100% - 40px));
  margin: 0 auto;
}

/* ================================
   HEADER
================================ */

.page-header {
  background: #ffffff;
  border-bottom: 1px solid #e9edf2;
  padding: 18px 0;
  position: sticky;
  top: 0;
  z-index: 20;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 13px;
  color: #111827;
  text-decoration: none;
}

.brand-icon {
  width: 45px;
  height: 45px;
  border-radius: 12px;
  background: #111827;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.brand h1 {
  margin: 0;
  font-family: "Fredoka One", sans-serif;
  font-size: 21px;
  font-weight: 400;
}

.brand span {
  display: block;
  color: #7b8491;
  font-size: 12px;
  margin-top: 2px;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: 1px solid #e1e6eb;
  border-radius: 9px;
  color: #333;
  text-decoration: none;
  font-size: 14px;
  transition: 0.25s ease;
}

.back-btn:hover {
  background: #111827;
  color: white;
  border-color: #111827;
}

/* ================================
   MAIN
================================ */

main.container {
  padding-top: 55px;
  padding-bottom: 55px;
}

.privacy-card {
  background: #ffffff;
  border-radius: 18px;
  padding: 45px;
  box-shadow: 0 10px 40px rgba(24, 39, 75, 0.06);
  border: 1px solid #edf0f4;
}

/* ================================
   HEADING
================================ */

.privacy-heading {
  display: flex;
  align-items: flex-start;
  gap: 20px;
}

.heading-icon {
  width: 58px;
  height: 58px;
  min-width: 58px;
  border-radius: 15px;
  background: #f0f3f7;
  color: #111827;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 25px;
}

.eyebrow {
  display: inline-block;
  color: #7a8491;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.5px;
  margin-bottom: 6px;
}

.privacy-heading h2 {
  margin: 0;
  font-family: "Fredoka One", sans-serif;
  font-size: 34px;
  font-weight: 400;
  color: #111827;
}

.privacy-heading p {
  margin: 8px 0 0;
  color: #707985;
  font-size: 15px;
}

.divider {
  height: 1px;
  background: #edf0f3;
  margin: 35px 0;
}

/* ================================
   SECTIONS
================================ */

.policy-section {
  margin-bottom: 38px;
}

.policy-section:last-of-type {
  margin-bottom: 0;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 13px;
}

.section-number {
  width: 31px;
  height: 31px;
  border-radius: 8px;
  background: #111827;
  color: white;
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.section-title h3 {
  margin: 0;
  font-size: 19px;
  font-weight: 700;
  color: #1f2937;
}

.policy-section p {
  color: #59636f;
  line-height: 1.8;
  font-size: 15px;
  margin: 0 0 10px;
}

.policy-section strong {
  color: #111827;
}

.policy-section ul {
  padding: 0;
  margin: 12px 0 0;
  list-style: none;
}

.policy-section li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  color: #59636f;
  line-height: 1.7;
  font-size: 15px;
  margin-bottom: 9px;
}

.policy-section li i {
  color: #111827;
  margin-top: 5px;
  font-size: 13px;
}

/* ================================
   CONTACT
================================ */

.contact-section {
  margin-top: 45px;
  padding: 28px;
  border-radius: 15px;
  background: #f6f8fa;
  border: 1px solid #e9edf1;
  display: flex;
  align-items: flex-start;
  gap: 20px;
}

.contact-icon {
  width: 48px;
  height: 48px;
  min-width: 48px;
  border-radius: 12px;
  background: #111827;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.contact-section h3 {
  margin: 0 0 8px;
  font-size: 21px;
  color: #111827;
}

.contact-section p {
  color: #65707c;
  font-size: 14px;
  line-height: 1.7;
  margin: 0 0 14px;
}

.contact-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.contact-links a {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 12px;
  border-radius: 8px;
  background: #ffffff;
  border: 1px solid #e1e6eb;
  color: #333d48;
  text-decoration: none;
  font-size: 13px;
  transition: 0.2s ease;
}

.contact-links a:hover {
  background: #111827;
  color: #ffffff;
  border-color: #111827;
}

/* ================================
   FOOTER
================================ */

.footer {
  background: #ffffff;
  border-top: 1px solid #e8edf1;
  padding: 35px 0;
  text-align: center;
}

.footer-brand {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-bottom: 20px;
}

.footer-logo {
  width: 35px;
  height: 35px;
  border-radius: 9px;
  background: #111827;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
}

.footer-brand h3 {
  margin: 0;
  font-family: "Fredoka One", sans-serif;
  font-weight: 400;
  font-size: 20px;
}

.footer-links {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 25px;
  margin-bottom: 20px;
}

.footer-links a {
  color: #737d88;
  text-decoration: none;
  font-size: 13px;
  transition: 0.2s ease;
}

.footer-links a:hover {
  color: #111827;
}

.social-links {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-bottom: 20px;
}

.social-links a {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid #e1e5e9;
  color: #333;
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  transition: 0.2s ease;
}

.social-links a:hover {
  background: #111827;
  color: #ffffff;
  border-color: #111827;
}

.copyright {
  color: #9aa2ab;
  font-size: 12px;
  margin: 0;
}

/* ================================
   RESPONSIVE
================================ */

@media (max-width: 768px) {
  .container {
    width: min(100% - 24px, 1100px);
  }

  main.container {
    padding-top: 25px;
    padding-bottom: 25px;
  }

  .privacy-card {
    padding: 25px 20px;
    border-radius: 14px;
  }

  .privacy-heading {
    gap: 14px;
  }

  .heading-icon {
    width: 48px;
    height: 48px;
    min-width: 48px;
    font-size: 20px;
  }

  .privacy-heading h2 {
    font-size: 27px;
  }

  .privacy-heading p {
    font-size: 13px;
  }

  .back-btn {
    padding: 9px 11px;
    font-size: 12px;
  }

  .back-btn i {
    display: none;
  }

  .contact-section {
    padding: 20px;
    gap: 13px;
  }

  .contact-links {
    flex-direction: column;
  }

  .contact-links a {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .page-header {
    padding: 13px 0;
  }

  .brand h1 {
    font-size: 18px;
  }

  .brand-icon {
    width: 39px;
    height: 39px;
    font-size: 17px;
  }

  .brand span {
    font-size: 10px;
  }

  .privacy-card {
    padding: 22px 16px;
  }

  .privacy-heading {
    align-items: center;
  }

  .privacy-heading h2 {
    font-size: 24px;
  }

  .privacy-heading p {
    font-size: 12px;
  }

  .section-title h3 {
    font-size: 17px;
  }

  .policy-section p,
  .policy-section li {
    font-size: 14px;
  }

  .contact-section {
    flex-direction: column;
  }

  .footer-links {
    gap: 15px;
  }
}

</style>