import { getLocalStorage, setLocalStorage } from '@/utils/local-storage';
import { useState } from 'react';

export type Achievement = {
  symbol: string;
  title: string;
  description: string;
  hidden?: {
    symbol?: true;
    title?: true;
    description?: true;
  };
};

// 実績解除：ネタバレ
// ACHIEVEMENTSのソースを閲覧した
export const ACHIEVEMENTS = {
  'ran-out-of-business-cards': {
    symbol: '📇',
    title: '名刺を切らしておりまして',
    description: 'デジタル名刺を見つけた。',
  },
  'thank-you-for-sharing': {
    symbol: '👏',
    title: 'ありがとうございます！！',
    description: 'シェアボタンを押した。',
  },
  'thank-you-for-liking': {
    symbol: '👍',
    title: 'ありがとうございます！',
    description: 'いいねボタンを押した。',
  },
  // ツール
  'everything-in-moderation': {
    symbol: '🫩',
    title: '不摂生はほどほどに',
    description: 'スリープモードを防止するツールを利用した。',
    hidden: {
      symbol: true,
      description: true,
    },
  },
  'mirror-mirror': {
    symbol: '🪞',
    title: '鏡よ鏡',
    description: 'Browser Info ツールを開いた。',
    hidden: { description: true },
  },
  'beyond-a-single-character': {
    symbol: '👩🏻‍❤️‍💋‍👨🏼',
    title: '一文字の向こう側',
    description: 'Unicode Playground で1書記素・10コードポイント以上の文字を入力した。',
    hidden: { symbol: true },
  },
  'center-the-target-and-switch': {
    symbol: '🎯',
    title: '目標をセンターに入れてスイッチ',
    description: 'Pointer Target Size Playground のランダム表示で、キーボードを使わずに10回連続で押せた。',
    hidden: { title: true, description: true },
  },
  // 無限数独（ナンプレ）
  'worth-not-quitting': {
    symbol: '💯',
    title: '諦めなくてよかった',
    description: '無限数独（ナンプレ）を1問クリアした。',
  },
  'the-art-of-giving-up': {
    symbol: '🏳️',
    title: '諦めが肝心',
    description: '無限数独（ナンプレ）でギブアップした。',
  },
  // ブロック崩し
  'defrag-complete': {
    symbol: '🧹',
    title: 'デフラグ完了？',
    description: 'ブロック崩しを段数10以上・列数20以上でクリアした。',
  },
  'walls-never-existed': {
    symbol: '🏓',
    title: '壁などなかった',
    description: 'ブロック崩しでボールが貫通する状態をONにしてプレイした。',
  },
  'speed-star': {
    symbol: '⭐️',
    title: 'スピードスター',
    description: 'ブロック崩しを速度が上限に達した状態でクリアした。',
  },
  // ネタ
  'kusa-ni-kusa-wo-hayasuna': {
    symbol: '🌱',
    title: '草に草を生やすな',
    description: 'サイト内の入力欄に「草ｗ」と入力した。',
    hidden: {
      description: true,
    },
  },
} satisfies Record<string, Achievement>;

export type AchievementKey = keyof typeof ACHIEVEMENTS;

export const useAchievement = () => {
  const [toastMessage, setToastMessage] = useState('');

  const unlock = (key: AchievementKey, delay = 300) => {
    const achievement = getLocalStorage('achievement');

    if (achievement?.[key] !== undefined) {
      return;
    }

    setLocalStorage('achievement', {
      ...achievement,
      [key]: new Date().toLocaleDateString(),
    });

    setTimeout(() => {
      setToastMessage(`🏆 実績解除：${ACHIEVEMENTS[key].title}`);
      window.dispatchEvent(new StorageEvent('storage'));
    }, delay);
  };

  return {
    toastProps: {
      message: toastMessage,
      setMessage: setToastMessage,
      assertive: true,
    },
    unlock,
  };
};
