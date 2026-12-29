import { AreaPreview } from '../src/features/areas/AreaPreview';
import { areas } from '../src/features/areas/catalog';

export default function Route() {
  return <AreaPreview area={areas.routines} />;
}
