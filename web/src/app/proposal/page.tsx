import { pageMetadata } from '@/lib/metadata';
import { ProposalForm } from './ProposalForm';

export const metadata = pageMetadata({
  path: '/proposal',
  title: 'Get a proposal | Kohedha One',
  description: 'Answer nine quick questions about your event and see which gate plan fits.',
  image: 'proposal',
});

export default function Proposal() {
  return <ProposalForm />;
}
