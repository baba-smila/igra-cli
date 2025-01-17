import $ from 'jquery';

export async function tryThenOnBodyClick<T>(callback: () => Promise<T>) {
  try {
    return await callback();
  } catch {
    return await onBodyClick(callback);
  }
}

export async function onBodyClick<T>(callback: () => T) {
  return new Promise<T>((resolve) => {
    $('body').one('click', () => {
      resolve(callback());
    });
  });
}
