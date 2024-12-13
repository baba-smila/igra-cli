import { SacredLineOptions, SacredPetalOptions } from './Sacred.types';
import { alternateArrays, zipArrays } from '@sacredjs/common/extensions/array';
import { applyStrokeStyle } from '@sacredjs/frontend/style';
import '@sacredjs/common/extensions';
import { Sacred } from './Sacred';
import { SacredPetal } from './SacredPetal';
import { Vector } from '@sacredjs/common/class';
import { DrawingContext } from '@sacredjs/frontend/dContext';

export class SacredLines {
  constructor(parent: Sacred) {
    this.parent = parent;
  }

  parent: Sacred;

  draw(
    dContext: DrawingContext,
    petals: SacredPetal[],
    lineOptions: SacredLineOptions,
    petalOptions: SacredPetalOptions,
  ) {
    const { p } = dContext;
    const { style, strategy, neighbours, externalCircles, enable, zero } =
      lineOptions;

    if (!enable) return;

    p.noFill();
    applyStrokeStyle(dContext, style);

    if (zero) this.drawZero(dContext, petals, lineOptions, petalOptions);

    switch (strategy) {
      case 'all':
        if (!zero) this.drawZero(dContext, petals, lineOptions, petalOptions);
        if (neighbours)
          this.drawNeighbours(dContext, petals, lineOptions, petalOptions);
        else throw new Error('Not implemented');
        break;
      case 'node':
      case 'circle':
        if (neighbours) {
          this.drawNeighbourGroups(
            dContext,
            petals,
            lineOptions,
            petalOptions,
            strategy,
          );
        } else {
          this.drawGroups(
            dContext,
            petals,
            lineOptions,
            petalOptions,
            strategy,
          );
        }
        break;
    }

    if (externalCircles) {
      for (let circle = 0; circle < externalCircles.amount; circle++) {
        applyStrokeStyle(dContext, externalCircles.style, {
          position: circle,
          length: externalCircles.amount,
        });
        this.drawGroup(
          dContext,
          petals,
          lineOptions,
          petalOptions,
          'circle',
          petalOptions.circles,
          circle * (externalCircles.offset ?? 20),
        );
      }
    }
  }

  private drawZero(
    dContext: DrawingContext,
    petals: SacredPetal[],
    lineOptions: SacredLineOptions,
    petalOptions: SacredPetalOptions,
  ) {
    const petal = petals[0];

    this.drawNeighbours(
      dContext,
      [petal],
      lineOptions,
      petalOptions,
      lineOptions.alternate,
    );
  }

  private drawNeighbours(
    dContext: DrawingContext,
    petals: SacredPetal[],
    lineOptions: SacredLineOptions,
    petalOptions: SacredPetalOptions,
    alternate: boolean | 'invert' = false,
  ) {
    applyStrokeStyle(dContext, lineOptions.style);

    petals.forEach((petal) => {
      petal.neighbours.forEach((neighbour, index) => {
        if (alternate && (index + (alternate == 'invert' ? 0 : 1)) % 2 == 0)
          return;
        this.drawLines(
          dContext,
          [petal, neighbour],
          lineOptions,
          petalOptions,
          false,
        );
      });
    });
  }

  private drawGroups(
    dContext: DrawingContext,
    petals: SacredPetal[],
    lineOptions: SacredLineOptions,
    petalOptions: SacredPetalOptions,
    group: 'circle' | 'node',
  ) {
    const { alternate, neighbours } = lineOptions;
    for (
      let index = alternate == 'invert' ? 2 : 1;
      index <=
      petalOptions[`${group}s`] - (group == 'circle' && !neighbours ? 1 : 0);
      index += alternate ? 2 : 1
    ) {
      this.drawGroup(dContext, petals, lineOptions, petalOptions, group, index);
    }
  }

  private drawGroup(
    dContext: DrawingContext,
    petals: SacredPetal[],
    lineOptions: SacredLineOptions,
    petalOptions: SacredPetalOptions,
    group: 'circle' | 'node',
    id: number,
    additionalOffset = 0,
  ) {
    petals = petals.filter((petal) => petal[group] === id);
    applyStrokeStyle(dContext, lineOptions.style, {
      position: id - 1,
      length: petalOptions[`${group}s`] - 1,
    }); // Not zero based
    this.drawLines(
      dContext,
      petals,
      lineOptions,
      petalOptions,
      group == 'circle',
      additionalOffset,
    );
  }

  private drawNeighbourGroups(
    dContext: DrawingContext,
    petals: SacredPetal[],
    lineOptions: SacredLineOptions,
    petalOptions: SacredPetalOptions,
    group: 'circle' | 'node',
  ) {
    const { alternate } = lineOptions;
    for (
      let id = alternate == 'invert' ? 2 : 1;
      id <= petalOptions[`${group}s`];
      id += alternate ? 2 : 1
    ) {
      this.drawNeighbourGroup(
        dContext,
        petals,
        lineOptions,
        petalOptions,
        group,
        id,
      );
    }
  }
  private drawNeighbourGroup(
    dContext: DrawingContext,
    petals: SacredPetal[],
    lineOptions: SacredLineOptions,
    petalOptions: SacredPetalOptions,
    group: 'circle' | 'node',
    id: number,
  ) {
    const { bothWays, style, neighbours, forceCloseNeighbours } = lineOptions;

    if (typeof neighbours == 'boolean') {
      if (!neighbours) return;
    } else {
      const groupPetals = petals.filter((petal) => petal[group] === id);
      const groups = petalOptions[`${group}s`];
      if (!forceCloseNeighbours && group == 'circle' && id == groups) return;
      const neighbourId = (id % petalOptions[`${group}s`]) + 1;
      let neighbourPetals = petals.filter(
        (petal) => petal[group] === neighbourId,
      );

      if (neighbourPetals.length == 0) return;

      applyStrokeStyle(dContext, style, {
        position: id,
        length: groups,
        zeroBased: false,
      }); // Not zero based

      const neighboursPerPetal = neighbourPetals.length / groupPetals.length;
      if (!neighboursPerPetal.isRound())
        throw new Error('Cannot use this line strategy');
      neighbourPetals = neighbourPetals.filter(
        (_, index) => index % neighboursPerPetal == 0,
      );

      const arrFunc = neighbours.includes('alternate')
        ? alternateArrays
        : zipArrays;

      const first = neighbours.includes('invert')
        ? neighbourPetals
        : groupPetals;
      const second = neighbours.includes('invert')
        ? groupPetals
        : neighbourPetals;

      this.drawLines(
        dContext,
        arrFunc(first, second),
        lineOptions,
        petalOptions,
        group == 'circle',
      );
      if (bothWays)
        this.drawLines(
          dContext,
          arrFunc(second, first),
          lineOptions,
          petalOptions,
          group == 'circle',
        );
    }
  }

  private drawLines(
    dContext: DrawingContext,
    petals: SacredPetal[],
    lineOptions: SacredLineOptions,
    petalOptions: SacredPetalOptions,
    circular: boolean,
    additionalOffset = 0,
  ) {
    const { p } = dContext;
    const { radius } = petalOptions;
    const { vertex } = lineOptions;
    const vertexFunc = vertex === 'curved' ? 'curveVertex' : 'vertex';
    const baseOffset = lineOptions.baseOffset.calculate({
      radius,
      diameter: radius * 2,
    }).first;
    const drawn: { [key: number]: { [key: number]: boolean } } = {};
    let lastPetal: SacredPetal;

    p.beginShape();
    for (let index = 0; index < petals.length; index++) {
      const petal = petals[index];

      drawn[petal.index] = drawn[petal.index] ?? {};
      if (lastPetal) {
        drawn[lastPetal.index] = drawn[lastPetal.index] ?? {};
        if (
          drawn[lastPetal.index][petal.index] ||
          drawn[petal.index][lastPetal.index]
        )
          return;

        drawn[petal.index][lastPetal.index] = true;
        drawn[lastPetal.index][petal.index] = true;
      }

      this.drawLine(dContext, petal, vertexFunc, baseOffset, additionalOffset);

      lastPetal = petal;
    }

    if (circular) {
      this.drawLine(
        dContext,
        petals[0],
        vertexFunc,
        baseOffset,
        additionalOffset,
      );

      if (vertex == 'curved') {
        this.drawLine(
          dContext,
          petals[1],
          'curveVertex',
          baseOffset,
          additionalOffset,
        );
        this.drawLine(
          dContext,
          petals[2],
          'curveVertex',
          baseOffset,
          additionalOffset,
        );
      }
    }

    p.endShape();
  }

  private drawLine(
    dContext: DrawingContext,
    petal: SacredPetal,
    vertexFunc: string,
    baseOffset: number,
    additionalOffset: number,
  ) {
    const { p } = dContext;
    const petalOffset = petal.getOffset();
    baseOffset = petal.isMain ? 0 : baseOffset;

    p[vertexFunc](
      petal.position.add(
        petal.angle.offset(baseOffset + petalOffset + additionalOffset),
      ),
    );
  }
}
