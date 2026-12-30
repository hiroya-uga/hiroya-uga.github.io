export const formatStringToNumericString = (value: string) => {
  return value
    .replace(/[０-９ー]/g, (c) => {
      return String.fromCharCode(c.charCodeAt(0) - 0xfee0);
    })
    .replace(/^0+|[^0-9-]/g, '');
};

export const formattedTimeStampString = (date: Date) =>
  new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    fractionalSecondDigits: 3,
    timeZone: 'Asia/Tokyo',
  }).format(date);

export const formattedDateString = (date: Date) =>
  new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Tokyo',
  })
    .format(date)
    .replace('/', '年')
    .replace('/', '月') + '日';

const formatDateTime = (date: Date) => {
  const parts = new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Tokyo',
  }).formatToParts(date);
  const pick = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? '';

  return { year: pick('year'), month: pick('month'), day: pick('day') };
};

export const getDotDateString = (date: Date) => {
  const { year, month, day } = formatDateTime(date);

  return `${year}.${month}.${day}`;
};

export const getIsoDateString = (date: Date) => {
  const { year, month, day } = formatDateTime(date);

  return `${year}-${month}-${day}`;
};

export const formattedTimeString = (date: Date) =>
  new Intl.DateTimeFormat('ja-JP', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Tokyo',
  })
    .format(date)
    .replace(':', '時') + '分';

export const formattedLogTimeString = (date: Date) => {
  const hh = `${date.getHours()}`.padStart(2, '0');
  const mm = `${date.getMinutes()}`.padStart(2, '0');
  const ss = `${date.getSeconds()}`.padStart(2, '0');
  const ms = `${date.getMilliseconds()}`.padStart(3, '0');
  return `${hh}:${mm}:${ss}.${ms}`;
};

export const formatHexString = (input: string) => {
  const value = input.trim().replace(/^#/, '');

  if (/^[0-9a-f]+$/i.test(value)) {
    if (value.length === 6) {
      return `#${value.toLowerCase()}`;
    }

    if (value.length === 3) {
      const [r, g, b] = value.split('');
      return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
    }
  }

  return null;
};

export const formatValidStringArray = (value: string | string[]): string[] => {
  if (value === '') {
    return [];
  }

  if (typeof value === 'string') {
    return [value];
  }

  return value;
};

interface FormatUrlParams {
  pathname: string;
  query?: string | URLSearchParams;
  hash?: string;
}

export const formatUrl = ({ pathname, query, hash }: FormatUrlParams) => {
  const stringQuery = typeof query === 'object' ? query.toString() : query;
  const normalizedQuery = stringQuery === undefined || stringQuery === '' ? '' : `?${stringQuery}`;
  const normalizedHash = hash === undefined || hash === '' ? '' : `#${hash}`;

  return `${pathname}${normalizedQuery}${normalizedHash}`;
};
