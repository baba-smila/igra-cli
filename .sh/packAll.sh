#!/bin/bash
dir=$(dirname "$BASH_SOURCE")
cd $dir/..

script=$(readlink -f "$0")
here=$(dirname "$script")
cd $here

./core/pack.sh
./plugins/packAll.sh