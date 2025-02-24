#!/bin/bash
dir=$(dirname "$BASH_SOURCE")
cd $dir

# Style
source ../.sh/style.sh

mkdir ../packages/plugins 2> /dev/null

for dir in */; do
    dir=${dir%*/} 
    ./pack.sh $dir true &
done

wait