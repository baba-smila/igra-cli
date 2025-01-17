#!/bin/bash
dir=$(dirname "$BASH_SOURCE")
cd $dir

dir=$1
packages=../packages

package=$packages/plugins/$dir
../.sh/pack.sh plugins/$dir plugins/$dir
../.sh/mergeModules.sh ../core $package
../.sh/mergeModules.sh ../base $package