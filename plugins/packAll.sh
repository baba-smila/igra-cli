#!/bin/bash
dir=$(dirname "$BASH_SOURCE")
cd $dir

script=$(readlink -f "$0")
here=$(dirname "$script")
cd $here

for dir in */; do
    dir=${dir%*/} 
    ./pack.sh $dir
done