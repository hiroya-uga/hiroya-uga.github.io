import { ContentsSkip } from '@/components/structures/ContentsSkip';

import { VISION_DEFICIENCY_CONTROLLER_ID } from '@/constants/id';

export default function Skip() {
  return <ContentsSkip targets={[{ id: VISION_DEFICIENCY_CONTROLLER_ID, label: '表示切り替えUI' }]} />;
}
