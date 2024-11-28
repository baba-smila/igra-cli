import _ from 'lodash';

export function defaultBool(value: boolean | undefined, defaultValue: boolean) {
  return value === undefined ? defaultValue : value;
}

export function plusMinus(value = 1): number {
  return Math.random() > 0.5 ? value : -value;
}

export function randPlusMinus(min = 0, max = 1): number {
  return plusMinus(_.random(min, max));
}

// export function createScriptWorker(script: Function) {
//   var blobURL = URL.createObjectURL(
//     new Blob(['(', script.toString(), ')()'], {
//       type: 'application/javascript',
//     }),
//   );

//   return new Worker(blobURL);
// }

// export function downloadObjAsJsonFile(filename: string, obj: object): void {
//   const blob = new Blob([JSON.stringify(obj, null, 4)], {
//     type: 'text/json',
//   });
//   const link = document.createElement('a');

//   link.download = `${filename}.json`;
//   link.href = URL.createObjectURL(blob);
//   link.dataset.downloadurl = ['text/json', link.download, link.href].join(':');

//   const evt = new MouseEvent('click', {
//     view: window,
//     bubbles: true,
//     cancelable: true,
//   });

//   link.dispatchEvent(evt);
//   link.remove();
// }
