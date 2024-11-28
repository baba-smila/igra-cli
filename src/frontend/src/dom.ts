import $ from 'jquery';
import { Dimensions } from '@sacredjs/common/types';

export function equationTextArea(
  input: HTMLTextAreaElement | HTMLInputElement,
) {
  $(input).on('keydown', (ev) => {
    if (ev.key == 'Enter' && ev.shiftKey) {
      ev.preventDefault();
      ev.target.blur();
    }

    if (ev.key.in('ArrowUp', 'ArrowDown') && ev.shiftKey) {
      ev.preventDefault();

      const input = ev.target;
      const start = input.selectionStart;
      const value = input.value;

      // Get the strings before and after the cursor
      const before = value.slice(0, start);
      const after = value.slice(start);

      // Parse the numbers before and after the cursor
      const beforeMatch = /([\d\.-]+)$/.exec(before);
      const afterMatch = /^([\d\.-]+)/.exec(after);

      if (beforeMatch || afterMatch) {
        // Combine the numbers before and after the cursor into one number
        const number = parseFloat(
          (beforeMatch ? beforeMatch[1] : '') +
            (afterMatch ? afterMatch[1] : ''),
        );
        // Create a new number by increasing or decreasing the old number - the amount depends on the ctrl and shift keys
        const newNumber =
          ev.key == 'ArrowUp' ? number.increase() : number.decrease();

        // Combine the strings before and after the cursor with the new number
        const newValue =
          before.slice(
            0,
            before.length - (beforeMatch ? beforeMatch[1].length : 0),
          ) +
          newNumber +
          after.slice(afterMatch ? afterMatch[1].length : 0);

        // Set the new value of the input
        input.value = newValue;

        // Set the cursor position to the end of the new number
        const numStr = number.toString();
        const newNumStr = newNumber.toString();
        input.setSelectionRange(
          start + newNumStr.length - numStr.length,
          start + newNumStr.length - numStr.length,
        );

        // Trigger the change event of the input
        $(input).trigger('change');
      }
    }
  });
}

export async function tryThenOnBodyClick(callback: () => Promise<void>) {
  try {
    return await callback();
  } catch {
    return await onBodyClick(callback);
  }
}

export async function onBodyClick(callback: () => void) {
  return new Promise<void>((resolve) => {
    $('body').one('click', () => {
      resolve(callback());
    });
  });
}

export function onKeyUp(
  key: KeyboardKeys,
  callback: () => void,
  namespace?: string,
) {
  const handler = (e) => {
    if (e.key === key) callback();
  };

  $(document).on(namespace ? `keyup.${namespace}` : 'keyup', handler);

  return handler;
}

export function createVideoElement(dimensions: Dimensions) {
  const element = document.createElement('video');
  element.width = dimensions.width;
  element.height = dimensions.height;

  return element;
}

export type KeyboardKeys =
  | 'Backspace'
  | 'Tab'
  | 'Enter'
  | 'Shift'
  | 'Control'
  | 'Alt'
  | 'Pause'
  | 'CapsLock'
  | 'Escape'
  | ' '
  | 'PageUp'
  | 'PageDown'
  | 'End'
  | 'Home'
  | 'ArrowLeft'
  | 'ArrowUp'
  | 'ArrowRight'
  | 'ArrowDown'
  | 'Insert'
  | 'Delete'
  | '0'
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | 'a'
  | 'b'
  | 'c'
  | 'd'
  | 'e'
  | 'f'
  | 'g'
  | 'h'
  | 'i'
  | 'j'
  | 'k'
  | 'l'
  | 'm'
  | 'n'
  | 'o'
  | 'p'
  | 'q'
  | 'r'
  | 's'
  | 't'
  | 'u'
  | 'v'
  | 'w'
  | 'x'
  | 'y'
  | 'z'
  | 'Meta'
  | 'ContextMenu'
  | 'F1'
  | 'F2'
  | 'F3'
  | 'F4'
  | 'F5'
  | 'F6'
  | 'F7'
  | 'F8'
  | 'F9'
  | 'F10'
  | 'F11'
  | 'F12'
  | 'NumLock'
  | 'ScrollLock';
