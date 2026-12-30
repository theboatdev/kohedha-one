import { todayInColombo } from '@kohedha-one/shared/date';
import { suggestPlan } from '@kohedha-one/shared/plan';
import { leadInputSchema } from '@kohedha-one/shared/schemas';
import { Router } from 'express';
import { sendError } from './errors.js';
import { newRef } from './ids.js';
import { rateLimit } from './rateLimit.js';

/**
 * @param {object} deps
 * @param {import('./data/leads.js').LeadStore} deps.leads
 * @param {import('./data/proposals.js').ProposalStore} deps.proposals
 * @param {(lead: import('./data/leads.js').Lead) => Promise<void>} deps.alert
 * @param {{ max: number, windowMs: number }} deps.limit
 */
export function v1Routes({ leads, proposals, alert, limit }) {
  const router = Router();

  router.post('/leads', rateLimit(limit), async (req, res) => {
    const input = leadInputSchema.safeParse(req.body);
    if (!input.success) {
      const issue = input.error.issues[0];
      // The field name lets the form send the visitor back to the right step.
      const field = String(issue.path.at(-1) ?? '');
      const message = ['date', 'name', 'phone'].includes(field)
        ? issue.message
        : 'Some answers are missing or wrong.';
      sendError(res, 400, `invalid_${field || 'request'}`, message);
      return;
    }

    const { clientRequestId, event, contact, source } = input.data;
    const now = new Date();
    const { lead, created } = await leads.saveOnce({
      ref: newRef(),
      clientRequestId,
      event,
      contact,
      ...suggestPlan(event),
      source,
      status: 'new',
      statusHistory: [{ status: 'new', at: now }],
      createdAt: now,
      updatedAt: now,
    });

    if (created) {
      try {
        await alert(lead);
      } catch (err) {
        const reason = err instanceof Error ? err.message : 'unknown';
        req.log.error({ ref: lead.ref, reason }, 'lead saved but the alert failed');
      }
    }

    res
      .status(created ? 201 : 200)
      .json({ ref: lead.ref, plan: lead.plan, standard: lead.standard });
  });

  router.get('/leads/:ref', async (req, res) => {
    const lead = await leads.findByRef(req.params.ref);
    if (!lead) {
      sendError(res, 404, 'not_found', 'No request with that reference.');
      return;
    }
    const { ref, plan, standard, event } = lead;
    res.json({ ref, plan, standard, event });
  });

  router.get('/proposals/:code', async (req, res) => {
    res.set('cache-control', 'no-store');
    const proposal = await proposals.findByCode(req.params.code);
    const lead = proposal && (await leads.findByRef(proposal.leadId));
    if (!proposal || !lead) {
      sendError(res, 404, 'not_found', 'No proposal with that code.');
      return;
    }
    const { plan, priceLkr, notes, validUntil } = proposal;
    const expired = validUntil < todayInColombo();
    res.json({
      plan,
      priceLkr: expired ? null : priceLkr,
      expired,
      notes,
      validUntil,
      event: lead.event,
    });
  });

  return router;
}
