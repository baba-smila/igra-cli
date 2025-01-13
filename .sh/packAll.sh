#!/bin/bash
dir=$(dirname "$BASH_SOURCE")
cd $dir/..

./core/pack.sh
echo
./cli/pack.sh
echo
./plugins/pack.sh