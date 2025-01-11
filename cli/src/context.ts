import path from 'path';
import { findInDir, ifExists } from '@igrajs/common/file';
import { ParserOutput } from '@oclif/core/lib/interfaces';
import { IgraConfig } from '@igrajs/core/config';
import { DEFAULT } from './defaults';

type Paths = {
  cli: string;
  user: {
    current: string;
    node_modules: string;
    config: string;
    igra: string;
    vite: string;
  };
};

type Vars = {
  config: string;
};

export class Context {
  constructor(public parserOutput: ParserOutput = null) {
    this.load();
  }

  config: IgraConfig;
  vars: Vars;
  paths: Paths;

  private load() {
    this.vars = {} as any;
    this.paths = {
      user: {
        current: process.cwd(),
      },
    } as any;

    this.loadVars();
    this.loadConfig();
    this.loadPaths();
  }

  private loadVars() {
    this.vars = {
      config: this.parserOutput?.flags.config ?? DEFAULT.CONFIG,
    };
  }

  private loadConfig() {
    // Determine config path - if exists
    this.paths.user.config = findInDir(
      this.paths.user.current,
      this.vars.config,
      'start',
    );

    const configPath = this.paths.user.config;

    if (!configPath) return;

    this.config = require(configPath) as IgraConfig;
  }

  private loadPaths() {
    // CLI related
    // Main folder
    this.paths.cli = __dirname.split(/(src\/|dist\/)/)[0];

    // User related
    const { user } = this.paths;
    // Node modules
    user.node_modules = ifExists(path.join(user.current, 'node_modules'));
    // Igra module folder
    user.igra = findInDir(user.node_modules, 'igra', 'end');
    // Vite module folder
    user.vite = user.igra && findInDir(user.igra, 'vite');
  }
}

export const context = (parserOutput?: ParserOutput) =>
  new Context(parserOutput);
