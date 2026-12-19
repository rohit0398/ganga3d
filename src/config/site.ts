export const site = {
  name: 'Ganga3D',
  description:
    '3D printing services, printers, scanners and materials in Ludhiana. Discuss prototypes, tooling, models and your next printing setup with Ganga3D.',
  address: '1201/1, Janta Nagar, Bhagwan Chowk, Ludhiana',
  email: 'printofy3d@gmail.com',
  phones: [
    { label: '+91 78372 18919', href: 'tel:+917837218919' },
    { label: '+91 96536 50123', href: 'tel:+919653650123' },
  ],
  map: 'https://www.google.com/maps/search/?api=1&query=1201%2F1%20Janta%20Nagar%20Bhagwan%20Chowk%20Ludhiana',
};

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
}
export const isPublicProduction = () =>
  process.env.VERCEL_ENV === 'production' && Boolean(process.env.NEXT_PUBLIC_SITE_URL);
