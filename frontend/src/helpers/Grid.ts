import { defaultBool } from '@sacredjs/common/util';
import { DrawingContext } from '@sacredjs/frontend/context';

export type GridOptions = Partial<GridProps> & {
  translate?: boolean;
};

export type GridSettings = {
  grid: GridOptions;
};

export type GridProps = {
  width: number;
  height: number;
  rows: number;
  cols: number;
  cells: number;
  cellWidth: number;
  cellHeight: number;
};

export type GridCellProps = {
  x: number;
  y: number;
  col: number;
  row: number;
  cell: number;
};

export class Grid {
  constructor(context: DrawingContext, options: GridOptions) {
    this.context = context;
    this.options = options;
    this.translate = defaultBool(this.options.translate, true);

    const props: GridProps = {} as any;

    // Width and height
    props.width = options.width ?? context.p.width;
    props.height = options.height ?? context.p.height;

    // If cellWidth is defined, calculate cols
    if (options.cellWidth)
      props.cols = Math.floor(props.width / options.cellWidth);
    // If cols is defined, use it
    else props.cols = options.cols ?? props.width;
    // Finally, calculate cellWidth precisely
    props.cellWidth = props.width / props.cols;

    // If cellHeight is defined, calculate rows
    if (options.cellHeight)
      props.rows = Math.floor(props.height / options.cellHeight);
    // If rows is defined, use it
    else props.rows = options.rows ?? props.height;
    // Finally, calculate cellHeight precisely
    props.cellHeight = props.height / props.rows;

    // Calculate cells
    props.cells = props.cols * props.rows;

    this.props = props;
  }

  context: DrawingContext;
  options: GridOptions;
  translate: boolean;
  props: GridProps;

  draw(drawCell: (props: GridProps & GridCellProps) => void) {
    const { p } = this.context;
    const { cellWidth, cellHeight, cells, cols } = this.props;

    for (let cell = 0; cell < cells; cell++) {
      const col = cell % cols;
      const row = Math.floor(cell / cols);

      const x = col * cellWidth;
      const y = row * cellHeight;

      if (this.translate) {
        p.push();
        p.translate(x, y);
      }

      drawCell({
        cell,
        x,
        y,
        col,
        row,
        ...this.props,
      });

      if (this.translate) p.pop();
    }
  }
}
