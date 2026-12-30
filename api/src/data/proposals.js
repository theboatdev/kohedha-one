/**
 * @typedef {object} Proposal
 * @property {string} code
 * @property {string} leadId The lead's reference.
 * @property {1 | 2 | 3} plan
 * @property {number} priceLkr Whole rupees.
 * @property {string} notes
 * @property {string} validUntil YYYY-MM-DD
 * @property {Date} createdAt
 */

/** @param {import('mongodb').Db} db */
export function proposalStore(db) {
  const proposals = /** @type {import('mongodb').Collection<Proposal>} */ (
    db.collection('proposals')
  );

  return {
    createIndexes: async () => {
      await proposals.createIndexes([{ key: { code: 1 }, unique: true }, { key: { leadId: 1 } }]);
    },
    /** @param {Proposal} proposal */
    insert: async (proposal) => {
      await proposals.insertOne({ ...proposal });
    },
    /** @param {string} code */
    findByCode: (code) => proposals.findOne({ code }),
  };
}

/** @typedef {ReturnType<typeof proposalStore>} ProposalStore */
