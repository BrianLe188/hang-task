export function objectToSearchParam(obj: Record<string, string>) {
  return Object.entries(obj)
    .map(([key, value]) => `${key} ${value}`)
    .join(',');
}

export function searchParamsToObject(param?: string | null) {
  if (!param) return {};
  return param.split(',').reduce((prev, next) => {
    const [key, value] = next.trim().split(' ');
    prev[key] = value;
    return prev;
  }, {});
}

export function searchParamsToArray(param?: string | null) {
  if (!param) return [];
  return param.split(',').map((item) => {
    const [key, value] = item.trim().split(' ');

    return { [key]: value };
  });
}
