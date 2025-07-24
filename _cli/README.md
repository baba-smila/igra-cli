cli3
=================

A new CLI generated with oclif


[![oclif](https://img.shields.io/badge/cli-oclif-brightgreen.svg)](https://oclif.io)
[![Version](https://img.shields.io/npm/v/cli3.svg)](https://npmjs.org/package/cli3)
[![Downloads/week](https://img.shields.io/npm/dw/cli3.svg)](https://npmjs.org/package/cli3)


<!-- toc -->
* [Usage](#usage)
* [Commands](#commands)
<!-- tocstop -->
# Usage
<!-- usage -->
```sh-session
$ npm install -g @igrajs/cli
$ igra COMMAND
running command...
$ igra (--version)
@igrajs/cli/1.3.7 linux-x64 node-v20.9.0
$ igra --help [COMMAND]
USAGE
  $ igra COMMAND
...
```
<!-- usagestop -->
# Commands
<!-- commands -->
* [`igra dev [sketch]`](#igra-dev-sketch)
* [`igra help [COMMAND]`](#igra-help-command)
* [`igra run [sketch]`](#igra-run-sketch)

## `igra dev [sketch]`

Run the development server for the current project.

```
USAGE
  $ igra dev [sketch]

ARGUMENTS
  SKETCH  Specify a sketch to serve as the main sketch in the index of the server. If not provided, first sketch will be
          used.

FLAGS
  -c, --config=<value>       Path to config file (default: igra.config.{ts,js,json})
  -h, --help                 Show CLI help.
  -l, --logLevel=<value>     Log level (default: all)
  -p, --project=<value>      Path to project folder (default: current folder)
      --backendPort=<value>  Port for the backend server (default: 13373)
      --base=<value>         Public base path (default: /)
      --host=<value>         Host to run on (default: localhost)
      --open                 Open browser on startup (default: true)
      --port=<value>         Port to run on (default: 1337)
      --root=<value>         Root directory (default: current folder)
      --strictBackendPort    Exit if backend port is already in use (default: false)
      --strictPort           Exit if port is already in use (default: false)
      --throw                Throw full errors

EXAMPLES
  First sketch detected will be used as the main sketch in the index of the server

    $ igra dev

  Specify a sketch to serve as the main sketch in the index of the server

    $ igra dev my-sketch
```

_See code: [src/commands/dev.ts](https://github.com/baba-smila/igrajs/blob/v1.3.7/src/commands/dev.ts)_

## `igra help [COMMAND]`

Display help for igra.

```
USAGE
  $ igra help [COMMAND...] [-n]

ARGUMENTS
  COMMAND...  Command to show help for.

FLAGS
  -n, --nested-commands  Include all nested commands in the output.

DESCRIPTION
  Display help for igra.
```

_See code: [@oclif/plugin-help](https://github.com/oclif/plugin-help/blob/v6.2.20/src/commands/help.ts)_

## `igra run [sketch]`

Run the production server for the current project.

```
USAGE
  $ igra run [sketch]

ARGUMENTS
  SKETCH  Specify a sketch to serve as the main sketch in the index of the server. If not provided, first sketch will be
          used.

FLAGS
  -c, --config=<value>       Path to config file (default: igra.config.{ts,js,json})
  -h, --help                 Show CLI help.
  -l, --logLevel=<value>     Log level (default: all)
  -p, --project=<value>      Path to project folder (default: current folder)
      --backendPort=<value>  Port for the backend server (default: 13373)
      --base=<value>         Public base path (default: /)
      --host=<value>         Host to run on (default: localhost)
      --open                 Open browser on startup (default: true)
      --port=<value>         Port to run on (default: 1337)
      --root=<value>         Root directory (default: current folder)
      --strictBackendPort    Exit if backend port is already in use (default: false)
      --strictPort           Exit if port is already in use (default: false)
      --throw                Throw full errors

EXAMPLES
  First sketch detected will be used as the main sketch in the index of the server

    $ igra run

  Specify a sketch to serve as the main sketch in the index of the server

    $ igra run my-sketch
```

_See code: [src/commands/run.ts](https://github.com/baba-smila/igrajs/blob/v1.3.7/src/commands/run.ts)_
<!-- commandsstop -->
