// =====================================================================
// site.js
// Business details used by the booking form and the footer.
// EDIT THIS FILE to change contact details, links and credits.
// =====================================================================

export const BUSINESS = {
  name: 'FORGE MOTION',
  descriptor: 'Premium Mobility & Rentals',
  tagline: 'Move With Distinction.',

  phone: '+234 909 475 6569',
  // The WhatsApp number: country code first, digits only (no + or spaces).
  // The booking form's "Send on WhatsApp" button uses it too.
  whatsapp: '2349094756569',
  email: 'festusakinboye@gmail.com',
  address: ['Ibadan', 'Oyo State, Nigeria'],
  hours: 'Open daily, 7am to 9pm', // PLACEHOLDER: only keep it if it is true
};

// The message that is already typed in when someone taps the footer's WhatsApp link
export const WHATSAPP_PUSH_MESSAGE = 'Hello Ak_Forge, I have an idea I want you to Forge to life';

// The designer of the site (the fixed badge at the bottom right, and the pop-ups)
export const DESIGNER = {
  name: 'Ak_Forge',
  url: 'https://festusakinboye-akforge.vercel.app/',
  icon: '/brand/akforge.png',
};

// Social links
export const SOCIALS = [
  { label: 'X', url: 'https://x.com/Phesto5707' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/festus-akinboye-7b14a0311/' }, // PLACEHOLDER: add the link, or delete this line
];

// The three legal links. Each one opens a pop-up (see LegalModal.jsx)
export const LEGAL_LINKS = ['Terms', 'Privacy', 'Rental agreement'];

// The 3D models are licensed CC BY 4.0, which REQUIRES a credit on the site.
// (These come from the files' own information. Keep them in the footer.)
export const CREDITS = [
  {
    title: 'LEXUS LX 600',
    author: 'Es-star kings',
    url: 'https://sketchfab.com/3d-models/lexus-lx-600-3780684a306b4549af6a258036d7ab27',
  },
  {
    title: '2022 Toyota Hilux',
    author: 'BHP3D',
    url: 'https://sketchfab.com/3d-models/2022-toyota-hilux-82bd37c5065040098fb0b86e07fcb959',
  },
];
