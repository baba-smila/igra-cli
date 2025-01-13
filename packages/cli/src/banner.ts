import figlet from 'figlet';

export function banner() {
  console.log(
    figlet.textSync('ARGI', {
      font: 'Ivrit',
      horizontalLayout: 'full',
      width: 120,
    }),
  );
  console.log();
}
