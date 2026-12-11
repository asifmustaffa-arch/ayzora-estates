import type { CustomerEnquiry } from '../types/admin';

/**
 * Temporary mock enquiries for Admin Dashboard development.
 * Replaced by Cloudflare D1 queries once backend is integrated.
 */
export const MOCK_ENQUIRIES: CustomerEnquiry[] = [
  {
    id: 'enq-01',
    customerName: 'Venkateshwar Reddy (Sample)',
    phone: '+91 90000 11111',
    message: 'Interested in visiting the 240 Sq. Yards east-north corner plot near Ananthagiri this Saturday morning.',
    propertyId: 'prop-vk-01',
    propertyTitle: 'Ananthagiri Ridge East-Facing Corner Plot (Sample)',
    propertySlug: 'ananthagiri-ridge-corner-residential-plot',
    status: 'new',
    createdAt: '2026-12-06 10:15 AM',
    isSample: true,
  },
  {
    id: 'enq-02',
    customerName: 'Anitha Kulkarni (Sample)',
    phone: '+91 90000 22222',
    message: 'Please share patta extent and borewell yield details for the Dharur mango orchard.',
    propertyId: 'prop-vk-02',
    propertyTitle: 'Fertile Red-Soil Mango Orchard & Drip Farm (Sample)',
    propertySlug: 'dharur-red-soil-mango-orchard-farmland',
    status: 'contacted',
    createdAt: '2026-12-05 04:40 PM',
    isSample: true,
  },
];
