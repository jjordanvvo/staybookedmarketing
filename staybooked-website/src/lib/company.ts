/**
 * The company's contact details, exactly as they are on its Google, Facebook and LinkedIn listings and its Florida LLC
 * filing. Search engines compare these between places, so every page takes them from here. index.html carries its own
 * copy (it is plain HTML): change both.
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
