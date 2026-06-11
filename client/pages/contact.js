function Contact() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-teal-50/30 dark:from-able-navy dark:via-able-navy-light dark:to-able-navy px-4 py-16">
      <div className="max-w-2xl mx-auto">

        {/* Page header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-able-teal to-able-purple shadow-lg shadow-able-teal/25 mb-4">
            <span className="text-2xl" aria-hidden="true">📬</span>
          </div>
          <h1 className="text-4xl font-outfit font-bold gradient-text mb-3">Contact Us</h1>
          <p className="text-gray-500 dark:text-gray-400 leading-relaxed max-w-md mx-auto">
            Please fill this form and we&apos;ll get back to you as soon as possible. We&apos;re here to help!
          </p>
        </div>

        {/* Form card */}
        <form
          name="contact-form"
          action="https://formsubmit.co/7a6d73c92be6ee12b6dcf928175c5777"
          method="POST"
          className="bg-white dark:bg-gray-800/70 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-xl shadow-teal-500/5 p-8 space-y-6"
          aria-label="Contact form"
        >
          {/* Email */}
          <div className="space-y-1.5">
            <label htmlFor="floating_email" className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
              Email Address <span className="text-red-400" aria-hidden="true">*</span>
            </label>
            <input
              type="email"
              name="floating_email"
              id="floating_email"
              required
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-able-teal focus:border-able-teal transition text-sm"
            />
          </div>

          {/* Name row */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="floating_first_name" className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                First Name <span className="text-red-400" aria-hidden="true">*</span>
              </label>
              <input
                type="text"
                name="floating_first_name"
                id="floating_first_name"
                required
                placeholder="John"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-able-teal focus:border-able-teal transition text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="floating_last_name" className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Last Name <span className="text-red-400" aria-hidden="true">*</span>
              </label>
              <input
                type="text"
                name="floating_last_name"
                id="floating_last_name"
                required
                placeholder="Doe"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-able-teal focus:border-able-teal transition text-sm"
              />
            </div>
          </div>

          {/* Phone + Company row */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="floating_phone" className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Phone Number
              </label>
              <input
                type="tel"
                name="floating_phone"
                id="floating_phone"
                placeholder="123-456-7890"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-able-teal focus:border-able-teal transition text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="floating_company" className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Organisation
              </label>
              <input
                type="text"
                name="floating_company"
                id="floating_company"
                placeholder="e.g. Google"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-able-teal focus:border-able-teal transition text-sm"
              />
            </div>
          </div>

          {/* Message */}
          <div className="space-y-1.5">
            <label htmlFor="message" className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
              Message <span className="text-red-400" aria-hidden="true">*</span>
            </label>
            <textarea
              id="message"
              name="message"
              rows="5"
              required
              placeholder="Tell us how we can help you..."
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-able-teal focus:border-able-teal transition text-sm resize-none"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="btn-primary w-full justify-center text-base py-3.5"
          >
            <span>Send Message</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </form>

        {/* Contact info chips */}
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          {[
            { icon: '🕐', text: 'Typically replies within 24 hours' },
            { icon: '🔒', text: 'Your data is safe with us' },
          ].map(({ icon, text }) => (
            <div key={text} className="flex items-center gap-2 text-sm text-gray-400 dark:text-gray-500">
              <span>{icon}</span> {text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Contact;
