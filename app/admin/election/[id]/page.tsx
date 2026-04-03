import { ElectionManagementPageView } from '@/sections/admin/election/view';

export const metadata = {
  title: 'Admin : Election Setup'
};

export default function page({ params }: { params: { id: string } }) {
  return <ElectionManagementPageView electionId={params.id} />;
}
