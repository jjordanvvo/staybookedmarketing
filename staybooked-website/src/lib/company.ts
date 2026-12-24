/**
 * The company's contact details, one source for every page (search engines compare them between places).
 * The brand is written "StayBooked"; only the registered company name is "Stay Booked Marketing LLC".
 * index.html, public/404.html and public/growth-calculator carry their own copies (plain HTML): change those too.
 */
export const COMPANY = {
  legalName: 'Stay Booked Marketing LLC',
  email: 'hello@staybookedmarketing.com',
  phone: '(813) 480-5818',
  phoneHref: 'tel:+18134805818',
  street: '1645 Abyss Drive',
  city: 'Odessa',
  state: 'FL',
  zip: '33556',
  address: '1645 Abyss Drive, Odessa, FL 33556',
}

/** The same details for structured data (schema.org). */
export const COMPANY_SCHEMA = {
  legalName: COMPANY.legalName,
  telephone: '+1-813-480-5818',
  email: COMPANY.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: COMPANY.street,
    addressLocality: COMPANY.city,
    addressRegion: COMPANY.state,
    postalCode: COMPANY.zip,
    addressCountry: 'US',
  },
}

/** What Google shows for the home page. index.html has the same words. */
export const HOME_TITLE = 'A New Way to Scale Your Business | StayBooked Marketing'
export const HOME_DESCRIPTION =
  'We help businesses attract high-quality leads through AI-powered lead generation systems and strategic social media marketing.'
