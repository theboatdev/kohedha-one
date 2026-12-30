// The exact options from design/Proposal.dc.html.
export const KINDS = /** @type {const} */ (['Party', 'Live music', 'Festival', 'Something else']);
export const AREAS = /** @type {const} */ (['Negombo', 'Down South', 'Colombo', 'Somewhere else']);
export const SIZES = /** @type {const} */ (['Under 500', '500 to 1,000', 'Over 1,000', 'Not sure']);
export const GATES = /** @type {const} */ (['1', '2', '3 or more']);
export const SELLERS = /** @type {const} */ (['My team', 'Mine, with your manager', 'Your team']);
export const PRESALES = /** @type {const} */ (['No, only at the gate', 'Yes, or passes']);
export const STATUSES = /** @type {const} */ (['new', 'proposal_sent', 'won', 'lost']);

/**
 * @typedef {object} LeadEvent
 * @property {typeof KINDS[number]} kind
 * @property {typeof AREAS[number]} area
 * @property {string} date YYYY-MM-DD
 * @property {typeof SIZES[number]} size
 * @property {typeof GATES[number]} gates
 * @property {typeof SELLERS[number]} seller
 * @property {typeof PRESALES[number]} presales
 */
