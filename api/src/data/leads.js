/**
 * @typedef {object} Lead
 * @property {string} ref
 * @property {string} clientRequestId
 * @property {import('@kohedha-one/shared/options').LeadEvent} event
 * @property {{ name: string, phone: string }} contact
 * @property {1 | 2 | 3} plan
 * @property {boolean} standard
 * @property {{ utmSource?: string, utmMedium?: string, utmCampaign?: string, landingPath?: string }} source
 * @property {typeof import('@kohedha-one/shared/options').STATUSES[number]} status
 * @property {{ status: string, at: Date }[]} statusHistory
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/** @param {import('mongodb').Db} db */
export function leadStore(db) {
  const leads = /** @type {import('mongodb').Collection<Lead>} */ (db.collection('leads'));

  return {
    createIndexes: async () => {
      await leads.createIndexes([
        { key: { ref: 1 }, unique: true },
        { key: { clientRequestId: 1 }, unique: true },
        { key: { status: 1, createdAt: -1 } },
      ]);
    },

    /**
     * Saves a lead once per clientRequestId.
     * @param {Lead} lead
     * @returns {Promise<{ lead: Lead, created: boolean }>}
     */
    saveOnce: async (lead) => {
      try {
        await leads.insertOne({ ...lead });
        return { lead, created: true };
      } catch (err) {
        if (/** @type {{ code?: number }} */ (err).code !== 11000) throw err;
        const existing = await leads.findOne({ clientRequestId: lead.clientRequestId });
        if (!existing) throw err;
        return { lead: existing, created: false };
      }
    },

    /** @param {string} ref */
    findByRef: (ref) => leads.findOne({ ref }),

    /** @param {number} limit */
    latest: (limit) => leads.find().sort({ createdAt: -1 }).limit(limit).toArray(),

    /** Leads created, or moved on, since a date. @param {Date} since */
    activeSince: (since) =>
      leads
        .find({ $or: [{ createdAt: { $gte: since } }, { 'statusHistory.at': { $gte: since } }] })
        .toArray(),

    /** @param {string} ref @param {Lead['status']} status */
    setStatus: async (ref, status) => {
      const at = new Date();
      const result = await leads.updateOne(
        { ref },
        { $set: { status, updatedAt: at }, $push: { statusHistory: { status, at } } },
      );
      return result.matchedCount === 1;
    },
  };
}

/** @typedef {ReturnType<typeof leadStore>} LeadStore */
