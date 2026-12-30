/** @typedef {1 | 2 | 3} Plan */

/** @param {string} seller @returns {Plan} */
export function planForSeller(seller) {
  if (seller === 'Your team') return 3;
  if (seller === 'Mine, with your manager') return 2;
  return 1;
}

/**
 * @param {{ seller: string, size: string, gates: string, area: string }} event
 * @returns {{ plan: Plan, standard: boolean }}
 */
export function suggestPlan({ seller, size, gates, area }) {
  return {
    plan: planForSeller(seller),
    standard:
      size === 'Under 500' && gates === '1' && (area === 'Negombo' || area === 'Down South'),
  };
}

/** What the visitor reads about each plan, from the form design. */
export const PLAN_COPY = {
  1: {
    title: 'Your team sells. That’s Plan 1.',
    text: 'We set up the software and train your cashiers. You bring the devices and a network at the gate.',
  },
  2: {
    title: 'Your team, our manager. That’s Plan 2.',
    text: 'Your cashiers sell and our manager is there all night. You bring the devices and a network at the gate.',
  },
  3: {
    title: 'Our team sells. That’s Plan 3.',
    text: 'We bring the manager, cashiers, devices, cash box and network. You bring the tickets or wristbands.',
  },
};
